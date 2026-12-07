import {ALERTS, DRY_MAINTENANCE, GROWING_RAM, LB_KG, MAINTENANCE, MALE_BOVINE, MALE_GOAT_ENERGY, MATURE_RAM, MILK,
  POLICY, PREGNANCY, SMALL_RUMINANTS, SPECIES} from './data.mjs';
import {maximize} from './linear.mjs';
import {speciesAlert} from './health.mjs';
import {isMonogastric, monogastricAmounts, monogastricReference} from './monogastric.mjs';

export const nutrientKeys = ['dm','me','cp','ca','p','ndf','forageNdf','roughage'];
const feedKeys = ['dm','me','cp','ca','p','ndf'];
const forage = feed => ['fresh','dry'].includes(feed.group);
const finite = value => typeof value === 'number' && Number.isFinite(value);

export function feedAlerts(feed, species) {
  return feed.alerts.flatMap(id => {
    const definition = speciesAlert(id,ALERTS[id],species);
    return definition ? [{id,feed,...definition}] : [];
  });
}

function interpolate(table, value) {
  const i = table.findIndex(row => row[0] >= value);
  if (i < 0 || value < table[0][0]) return null;
  if (table[i][0] === value) return table[i].slice(1);
  const low = table[i - 1];
  const high = table[i];
  const share = (value - low[0]) / (high[0] - low[0]);
  return high.slice(1).map((item, j) => low[j + 1] + (item - low[j + 1]) * share);
}

function profileContext(profile) {
  const reasons = [];
  const assumptions = [];
  if (profile.estimatedWeight) assumptions.push('weightEstimate');
  if (profile.concern) reasons.push('healthReview');
  if (profile.recentChange) reasons.push('transitionReview');
  if (profile.grazing) reasons.push('grazingReview');
  if ((profile.sex ?? 'female') === 'female' && profile.pregnancy === 'unknown') reasons.push('pregnancyUnknown');
  return {reasons, assumptions};
}

function referenceFrom(profile, amounts, reasons, assumptions, milkFat, sources) {
  const [dm, me, cp, ca, p] = amounts;
  const small = SPECIES[profile.species].earlyWeeks;
  const fibre = small ? POLICY.smallRuminantFibre : POLICY;
  return {values:{dm,me,cp,ca,p,ndf:fibre.minNdf,forageNdf:fibre.minForageNdf,roughage:fibre.minRoughage},
    reasons, assumptions, milkFat, species:profile.species, stage:profile.stage, recentChange:Boolean(profile.recentChange),
    maxNdf:small ? fibre.maxNdf : fibre.maxNdf[profile.stage], starchReview:POLICY.starchReview[profile.stage], sources};
}

function smallTargets(profile) {
  const {species, stage, pregnancy, fresh, weight} = profile;
  const table = SMALL_RUMINANTS[species];
  const {reasons, assumptions} = profileContext(profile);
  if (!['none','unknown','early','late'].includes(pregnancy)) return {error:'pregnancyRange'};
  let phase = 'dry';
  if (stage === 'lactating') {
    phase = fresh === 'lateLactation' ? 'later' : 'lactating';
    reasons.push('smallProductionReview');
    if (!['established','lateLactation'].includes(fresh)) reasons.push('freshReview');
    if (pregnancy === 'early' || pregnancy === 'late') reasons.push('pregnancyReview');
    assumptions.push(phase === 'later' ? 'smallLaterReference' : 'smallLactationReference');
  } else if (pregnancy === 'late') {
    phase = 'gestation';
    reasons.push('pregnancyReview');
  } else if (pregnancy === 'early') {
    reasons.push('smallPregnancyReview');
  }
  const amounts = interpolate(table[phase] ?? table.gestation, weight);
  if (!amounts) return {error:'smallWeightRange'};
  return referenceFrom(profile,amounts,reasons,assumptions,null,
    species === 'sheep' && phase !== 'later' ? ['sheepIcar','kearl','smallTables','copper','nddb']
      : ['kearl','smallTables',...(species === 'sheep' ? ['copper'] : []),'nddb']);
}

function maleTargets(profile) {
  const {species,sex,weight,goatType = 'meat',maleStage = 'maintenance',dailyGain} = profile;
  const {reasons,assumptions} = profileContext(profile);
  const values = {};
  const sources = ['nddb'];
  let referenceGain;
  if (species === 'cow' || species === 'buffalo') {
    sources.push('icar');
    const work = profile.workLevel ?? 'light';
    const table = sex === 'male' && maleStage === 'breeding' ? MALE_BOVINE.breeding
      : sex === 'castrated' && maleStage === 'working' && ['light','heavy'].includes(work) ? MALE_BOVINE[work] : null;
    const row = table && interpolate(table,weight);
    if (row) {
      [values.dm,values.me,values.cp] = row;
      assumptions.push('maleCattleReference');
    }
  }
  if (species === 'buffalo' && maleStage === 'working') sources.push('workBuffalo');
  if (species === 'sheep') {
    sources.push('copper');
    if (sex === 'male') {
      if (maleStage === 'growing') {
        const row = interpolate(GROWING_RAM,weight);
        if (row) {
          [referenceGain,values.dm,values.me,values.cp,values.ca,values.p] = row;
          assumptions.push('growingRamReference');
          sources.push('growingRam');
        }
      } else if (Object.hasOwn(MATURE_RAM,maleStage)) {
        const row = interpolate(MATURE_RAM[maleStage],weight / LB_KG);
        if (row) {
          const [dm,cp,ca,p] = row;
          Object.assign(values,{dm:dm * LB_KG,cp:cp * LB_KG * 1000,ca,p});
          assumptions.push('ramReference');
          sources.push('matureRam');
        }
      }
    }
  }
  if (species === 'goat' || species === 'sheep') sources.push('urinaryStones');
  if (species === 'goat' && Object.hasOwn(MALE_GOAT_ENERGY.weightRanges,maleStage)
      && ['meat','dairy'].includes(goatType)) {
    const [lower,upper] = MALE_GOAT_ENERGY.weightRanges[maleStage];
    if (weight >= lower && weight <= upper) {
      const growth = maleStage === 'growing';
      if (growth && (!finite(dailyGain) || dailyGain < 1 || dailyGain > MALE_GOAT_ENERGY.maxGain)) {
        return {error:'gainRange'};
      }
      const rate = MALE_GOAT_ENERGY[goatType][maleStage][sex];
      values.me = (rate * weight ** .75 + (growth ? MALE_GOAT_ENERGY.growthPerGram * dailyGain : 0)) / 1000;
      sources.push('buckEnergy');
      assumptions.push(goatType === 'meat' ? 'goatMeatEnergy' : 'goatDairyEnergy');
    }
  }
  reasons.push(Object.keys(values).length ? 'malePartialReference' : 'maleNoReference');
  return {values,reasons,assumptions,sources,species,sex,stage:maleStage,referenceGain,screenOnly:true,
    recentChange:Boolean(profile.recentChange),starchReview:POLICY.starchReview.dry};
}

export function targets(profile) {
  const {species, stage, weight, milk, fat, fresh, pregnancy} = profile;
  if (isMonogastric(species)) return monogastricReference(profile);
  if (!Object.hasOwn(SPECIES, species) || !finite(weight) || weight <= 0) {
    return {error:'invalidProfile'};
  }
  if (['male','castrated'].includes(profile.sex)) return maleTargets(profile);
  if (!['dry','lactating'].includes(stage)) return {error:'invalidProfile'};
  if (Object.hasOwn(SMALL_RUMINANTS,species)) return smallTargets(profile);
  const lactating = stage === 'lactating';
  const maintenance = interpolate(MAINTENANCE, weight);
  const dry = lactating ? null : interpolate(DRY_MAINTENANCE, weight);
  if (!maintenance || (!lactating && !dry)) return {error:'weightRange'};
  let [dm, me, cp] = lactating ? maintenance : [...dry, maintenance[2]];
  const milkFat = fat ?? POLICY.referenceFat[species];
  const {reasons, assumptions} = profileContext(profile);
  if (!lactating) assumptions.push('dryReference');
  if (lactating) {
    const production = interpolate(MILK[species], milkFat);
    if (!production || !finite(milk) || milk <= 0 || milk > POLICY.milkMax[species]) return {error:'milkRange'};
    dm += production[0] * milk;
    me += production[1] * milk;
    cp += production[2] * milk;
    if (fat == null) assumptions.push('fatEstimate');
    if (fresh !== 'established') reasons.push('freshReview');
  }
  const minerals = POLICY.mineral;
  let ca = weight * (lactating ? minerals.milkingCa : minerals.dryCa);
  let p = weight * minerals.p;
  if (lactating) {
    ca += milk * (species === 'cow' ? minerals.milkCowCa : minerals.milkBuffaloCa);
    p += milk * minerals.milkP;
  }
  if (pregnancy === 'early') {
    ca += minerals.earlyCa;
    p += minerals.earlyP;
  } else if (pregnancy !== 'none' && pregnancy !== 'unknown') {
    const allowance = PREGNANCY[species].find(row => String(row[0]) === pregnancy);
    if (!allowance) return {error:'pregnancyRange'};
    dm += allowance[1];
    me += allowance[2];
    cp += allowance[3];
    ca += minerals.lateCa;
    p += minerals.lateP;
    reasons.push('pregnancyReview');
  }
  return referenceFrom(profile,[dm,me,cp,ca,p],reasons,assumptions,milkFat,['manage','icar','dry','ndf','nddb']);
}

export function rowNutrients(quantity, feed) {
  const dm = finite(feed.dm) ? quantity * feed.dm / 100 : null;
  const fromDm = (key, factor) => dm != null && finite(feed[key]) ? dm * feed[key] * factor : null;
  const ndf = fromDm('ndf', 0.01);
  return {dm, me:fromDm('me', 1 / POLICY.energyUnit), cp:fromDm('cp', 10),
    ca:fromDm('ca', 1), p:fromDm('p', 1), ndf,
    forageNdf:forage(feed) ? ndf : 0, roughage:forage(feed) ? dm : 0};
}

export function assess(rows, catalog, reference) {
  const totals = Object.fromEntries(nutrientKeys.map(key => [key, 0]));
  const incomplete = new Set();
  const alerts = [];
  const portions = [];
  let cost = 0;
  let priced = true;
  let starchDm = 0;
  let starchComplete = true;
  for (const row of rows) {
    if (!finite(row.qty) || row.qty <= 0) continue;
    const feed = catalog[row.id] ?? catalog.unknown ?? {id:row.id,name:['Unidentified feed','अज्ञात आहार'],alerts:['unknown']};
    const values = rowNutrients(row.qty, feed);
    for (const key of nutrientKeys) {
      if (values[key] == null) incomplete.add(key);
      else totals[key] += values[key];
    }
    if (finite(row.price) && row.price >= 0) cost += row.price * row.qty;
    else priced = false;
    if (values.dm == null || !finite(feed.starch)) starchComplete = false;
    else starchDm += values.dm * feed.starch / 100;
    alerts.push(...feedAlerts(feed,reference?.species).map(alert => ({...alert,row})));
    if (row.condition && row.condition !== 'normal') {
      alerts.push({id:'suspect',feed,row,...ALERTS.suspect});
    }
    portions.push({feed, row, values});
  }
  const result = {alerts, portions, cost:priced && portions.length ? cost : null, empty:!portions.length};
  if (reference?.mono && reference.values) {
    return {...result,...monogastricAmounts(portions,reference),hold:alerts.some(alert => alert.level === 'hold')};
  }
  for (const key of ['ndf','forageNdf','roughage']) {
    if (incomplete.has('dm') || totals.dm === 0) incomplete.add(key);
    totals[key] = incomplete.has(key) ? null : 100 * totals[key] / totals.dm;
  }
  const values = reference?.values;
  const low = [];
  const high = [];
  if (values && portions.length) {
    for (const key of nutrientKeys) {
      if (incomplete.has(key) || !finite(values[key]) || (key === 'dm' && reference.screenOnly)) continue;
      const minimum = key === 'dm' ? values.dm * POLICY.dryIntakeRange[0] : values[key];
      if (totals[key] < minimum - POLICY.displayTolerance[key]) low.push(key);
    }
    for (const [key, multiplier] of [['dm',POLICY.dryIntakeRange[1]], ['me',POLICY.energyUpper], ['cp',POLICY.proteinUpper]]) {
      if (!reference.screenOnly && !incomplete.has(key) && finite(values[key])
          && totals[key] > values[key] * multiplier + POLICY.displayTolerance[key]) high.push(key);
    }
    if (!incomplete.has('ndf') && finite(reference.maxNdf) && totals.ndf > reference.maxNdf + POLICY.displayTolerance.ndf) high.push('ndf');
  }
  const knownStarch = !incomplete.has('dm') && totals.dm > 0 ? 100 * starchDm / totals.dm : null;
  const mixAlert = id => alerts.push({id,feed:null,...ALERTS[id]});
  if (values && portions.length) {
    if (low.includes('forageNdf') || knownStarch > reference.starchReview) mixAlert('rumenStarch');
    if (reference.recentChange) mixAlert('rumenChange');
    if (alerts.some(alert => alert.id === 'npn') && alerts.some(alert => alert.id === 'trypsin')) mixAlert('npnSoy');
    if (reference.sex && ['goat','sheep'].includes(reference.species)) mixAlert('maleUrinary');
  }
  return {...result, totals, incomplete, low, high, starch:starchComplete ? knownStarch : null,
    starchMinimum:knownStarch, hold:alerts.some(alert => alert.level === 'hold')};
}

export function plan(available, catalog, reference, current, method = 'nearby') {
  if (!reference?.values || reference.mono || reference.reasons.length) return {status:'restricted', excluded:[]};
  if (current.some(row => row.qty > 0 && ['suspect','uncertain'].includes(row.condition))) return {status:'suspectPlan', excluded:[]};
  const target = reference.values;
  const unique = [...new Map(available.map(row => [row.id, row])).values()];
  const eligible = unique.filter(row => {
    const feed = catalog[row.id];
    return feed && !feed.custom && feed.solverEligible !== false && row.condition === 'normal' && finite(row.max) && row.max > 0
      && feedKeys.every(key => finite(feed[key])) && !feedAlerts(feed,reference.species).some(alert => alert.level === 'hold');
  });
  const eligibleIds = new Set(eligible.map(row => row.id));
  const excluded = unique.filter(row => !eligibleIds.has(row.id));
  if (!eligible.length) return {status:'noEligible', excluded};
  if (method === 'cost' && eligible.some(row => !finite(row.price) || row.price < 0)) return {status:'needsPrices', excluded};

  const count = eligible.length;
  const nearby = method !== 'cost';
  const matrix = [];
  const bounds = [];
  const coefficients = eligible.map(row => rowNutrients(1, catalog[row.id]));
  const terms = key => coefficients.map(x => x[key]);
  const add = (row, bound) => {
    matrix.push(nearby && row.length === count ? [...row, ...Array(count).fill(0)] : row);
    bounds.push(bound);
  };
  const minimum = (key, bound) => add(terms(key).map(x => -x), -bound);
  const maximum = (key, bound) => add(terms(key), bound);
  minimum('dm', target.dm * POLICY.dryIntakeRange[0]);
  maximum('dm', target.dm * POLICY.dryIntakeRange[1]);
  for (const key of ['me','cp','ca','p']) minimum(key, target[key]);
  maximum('me', target.me * POLICY.energyUpper);
  maximum('cp', target.cp * POLICY.proteinUpper);
  for (const key of ['ndf','forageNdf','roughage']) {
    add(terms('dm').map((dm, i) => target[key] / 100 * dm - coefficients[i][key]), 0);
  }
  add(terms('dm').map((dm, i) => coefficients[i].ndf - reference.maxNdf / 100 * dm), 0);
  const straw = row => catalog[row.id].straw;
  const grain = row => catalog[row.id].group === 'energy' && catalog[row.id].starch >= 35;
  add(terms('dm').map((dm,i) => (Number(grain(eligible[i])) - POLICY.grainMaxShare) * dm),0);
  add(terms('dm').map((dm,i) => ((catalog[eligible[i].id].starch ?? 0) - reference.starchReview) * dm),0);
  if (reference.stage === 'lactating') {
    add(terms('dm').map((dm, i) => (Number(straw(eligible[i])) - POLICY.lactatingStrawMaxShare) * dm), 0);
  }
  const currentById = new Map();
  for (const row of current) currentById.set(row.id, (currentById.get(row.id) ?? 0) + (row.qty || 0));
  eligible.forEach((row, i) => {
    const variable = eligible.map((_, j) => Number(j === i));
    add(variable, row.max);
    const maxShare = POLICY.ingredientMaxShare[row.id];
    if (maxShare) add(terms('dm').map((dm, j) => (Number(j === i) - maxShare) * dm), 0);
    if (nearby) {
      const deviation = eligible.map((_, j) => -Number(j === i));
      add([...variable, ...deviation], currentById.get(row.id) ?? 0);
      add([...variable.map(x => -x), ...deviation], -(currentById.get(row.id) ?? 0));
    }
  });
  const objective = nearby ? [...eligible.map(() => -0.0001), ...terms('dm').map(dm => -dm)] : eligible.map(row => -row.price - 0.000001);
  const solution = maximize(matrix, bounds, objective);
  if (!solution) return {status:'infeasible', excluded};
  // Recheck the display quantities, including user stock and ingredient limits.
  const amounts = eligible.map((row, i) => Math.min(row.max, Math.round(solution[i] * 1000) / 1000));
  const rows = eligible.map((row, i) => ({...row, qty:amounts[i]})).filter(row => row.qty > 0);
  const check = assess(rows, catalog, reference);
  const excessive = eligible.some((row, i) => {
    const limit = POLICY.ingredientMaxShare[row.id];
    return limit && amounts[i] * coefficients[i].dm > limit * check.totals.dm + 0.002;
  });
  const strawDm = rows.filter(straw).reduce((total,row) => total + rowNutrients(row.qty,catalog[row.id]).dm, 0);
  const grainDm = rows.filter(grain).reduce((total,row) => total + rowNutrients(row.qty,catalog[row.id]).dm, 0);
  const excessStraw = reference.stage === 'lactating' && strawDm > POLICY.lactatingStrawMaxShare * check.totals.dm + 0.002;
  const excessGrain = grainDm > POLICY.grainMaxShare * check.totals.dm + 0.002;
  if (check.empty || check.low.length || check.high.length || excessive || excessStraw || excessGrain || check.starchMinimum > reference.starchReview + 0.01) {
    return {status:'infeasible', excluded};
  }
  return {status:'found', rows, check, excluded};
}

import {ALERTS, DRY_MAINTENANCE, MAINTENANCE, MILK, POLICY, PREGNANCY, SMALL_RUMINANTS, SPECIES} from './data.mjs';
import {maximize} from './linear.mjs';

export const nutrientKeys = ['dm','me','cp','ca','p','ndf','forageNdf','roughage'];
const feedKeys = ['dm','me','cp','ca','p','ndf'];
const forage = feed => ['fresh','dry'].includes(feed.group);
const finite = value => typeof value === 'number' && Number.isFinite(value);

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
  if (profile.grazing) reasons.push('grazingReview');
  if (profile.pregnancy === 'unknown') reasons.push('pregnancyUnknown');
  return {reasons, assumptions};
}

function referenceFrom(profile, amounts, reasons, assumptions, milkFat, sources) {
  const [dm, me, cp, ca, p] = amounts;
  const small = SPECIES[profile.species].earlyWeeks;
  const fibre = small ? POLICY.smallRuminantFibre : POLICY;
  return {values:{dm,me,cp,ca,p,ndf:fibre.minNdf,forageNdf:fibre.minForageNdf,roughage:fibre.minRoughage},
    reasons, assumptions, milkFat, species:profile.species, stage:profile.stage,
    maxNdf:small ? fibre.maxNdf : fibre.maxNdf[profile.stage], sources};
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

export function targets(profile) {
  const {species, stage, weight, milk, fat, fresh, pregnancy} = profile;
  if (!Object.hasOwn(SPECIES, species) || !['dry','lactating'].includes(stage) || !finite(weight)) {
    return {error:'invalidProfile'};
  }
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
  for (const row of rows) {
    if (!finite(row.qty) || row.qty <= 0) continue;
    const feed = catalog[row.id];
    if (!feed) {
      nutrientKeys.forEach(key => incomplete.add(key));
      continue;
    }
    const values = rowNutrients(row.qty, feed);
    for (const key of nutrientKeys) {
      if (values[key] == null) incomplete.add(key);
      else totals[key] += values[key];
    }
    if (finite(row.price) && row.price >= 0) cost += row.price * row.qty;
    else priced = false;
    const alertsForFeed = new Set(feed.alerts);
    if (row.condition && row.condition !== 'normal') alertsForFeed.add('suspect');
    for (const id of alertsForFeed) {
      alerts.push({id, feed, row, ...ALERTS[id]});
    }
    portions.push({feed, row, values});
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
      if (incomplete.has(key)) continue;
      const minimum = key === 'dm' ? values.dm * POLICY.dryIntakeRange[0] : values[key];
      if (totals[key] < minimum - POLICY.displayTolerance[key]) low.push(key);
    }
    for (const [key, multiplier] of [['dm',POLICY.dryIntakeRange[1]], ['me',POLICY.energyUpper], ['cp',POLICY.proteinUpper]]) {
      if (!incomplete.has(key) && totals[key] > values[key] * multiplier + POLICY.displayTolerance[key]) high.push(key);
    }
    if (!incomplete.has('ndf') && totals.ndf > reference.maxNdf + POLICY.displayTolerance.ndf) high.push('ndf');
  }
  return {totals, incomplete, low, high, alerts, portions, cost:priced && portions.length ? cost : null,
    hold:alerts.some(alert => alert.level === 'hold'), empty:!portions.length};
}

export function plan(available, catalog, reference, current, method = 'nearby') {
  if (!reference?.values || reference.reasons.length) return {status:'restricted', excluded:[]};
  const target = reference.values;
  const unique = [...new Map(available.map(row => [row.id, row])).values()];
  const eligible = unique.filter(row => {
    const feed = catalog[row.id];
    return feed && !feed.custom && row.condition === 'normal' && finite(row.max) && row.max > 0
      && feedKeys.every(key => finite(feed[key])) && !feed.alerts.some(id => ALERTS[id].level === 'hold');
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
  const straw = row => ['wheatStraw','riceStraw'].includes(row.id);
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
  const excessStraw = reference.stage === 'lactating' && strawDm > POLICY.lactatingStrawMaxShare * check.totals.dm + 0.002;
  if (check.empty || check.low.length || check.high.length || excessive || excessStraw) return {status:'infeasible', excluded};
  return {status:'found', rows, check, excluded};
}

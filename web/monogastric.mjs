// Chicken: BIS IS 1374:2024 Tables 1–2. All concentrations except moisture are on DM.
// Pig: NRC 2012 tables reproduced by Merck. Concentrations are at 90% DM.
const chicken = (cp, cf, ca, p, availableP, lys, meth, saa, thr, me) => ({
  min:{cp, ca, p, availableP, lys, meth, saa, thr, me}, max:{cf, moisture:11},
});
const pig = (me, ca, p, sttdP, lys, meth, saa, thr, cp) => ({
  min:{me,ca,p,sttdP,lys,meth,saa,thr}, max:{}, info:{cp},
});

export const CHICKEN_STAGES = {
  broilerStarter: chicken(22.5,5,1,.8,.48,1.3,.5,.96,.86,3000),
  broilerGrower: chicken(21,5,1,.75,.46,1.2,.5,.92,.78,3050),
  broilerFinisher: chicken(19.5,5,1,.7,.44,1,.45,.85,.74,3100),
  layerChick: chicken(20,7,1,.7,.45,1,.4,.65,.68,2800),
  layerGrower: chicken(16,9,1,.65,.4,.7,.35,.59,.58,2500),
  layerPreLay: chicken(16,9,2,.65,.4,.7,.35,.59,.58,2500),
  layerEarly: chicken(18,9,3.75,.65,.35,.7,.35,.65,.52,2600),
  layerLate: chicken(16,10,4,.65,.33,.65,.3,.61,.52,2400),
};

export const PIG_BANDS = [
  [5,7,pig(3400,.85,.70,.45,1.70,.49,.96,1.05,[24,26])],
  [7,11,pig(3400,.80,.65,.40,1.53,.44,.87,.95,[22,24])],
  [11,25,pig(3350,.70,.60,.33,1.40,.40,.79,.87,[21,23])],
  [25,50,pig(3300,.66,.56,.31,1.12,.32,.65,.72,19.3)],
  [50,75,pig(3300,.59,.52,.27,.97,.28,.57,.64,17.1)],
  [75,100,pig(3300,.52,.47,.24,.84,.25,.50,.56,15.2)],
  [100,135,pig(3300,.46,.43,.21,.71,.21,.43,.49,13.4)],
];

export const PIG_SOW_STAGES = {
  giltEarly: pig(3300,.61,.49,.27,.61,.18,.41,.46,11.9),
  giltLate: pig(3300,.83,.62,.36,.80,.23,.54,.58,14.7),
  sowEarly: pig(3300,.49,.41,.21,.45,.13,.32,.37,9.6),
  sowLate: pig(3300,.72,.55,.31,.62,.18,.44,.48,12),
  sowFirstLactation: pig(3300,.71,.62,.36,.93,.25,.51,.62,16.6),
  sowLactation: pig(3300,.68,.60,.34,.90,.24,.49,.60,16.1),
};

export const MONO_METRICS = {
  me:['Metabolizable energy','चयापचय ऊर्जा'],
  cp:['Crude protein','कच्चा प्रोटीन'],
  cf:['Crude fibre','कच्चा रेशा'],
  ca:['Calcium','कैल्शियम'],
  p:['Total phosphorus','कुल फॉस्फोरस'],
  availableP:['Available phosphorus (chicken)','उपलब्ध फॉस्फोरस (मुर्गी)'],
  sttdP:['Digestible phosphorus (pig STTD)','पाच्य फॉस्फोरस (सूअर STTD)'],
  lys:['Total lysine','कुल लाइसिन'],
  meth:['Total methionine','कुल मेथियोनीन'],
  saa:['Methionine + cystine','मेथियोनीन + सिस्टीन'],
  thr:['Total threonine','कुल थ्रियोनीन'],
  moisture:['Moisture (actual mix)','नमी (बनाया गया मिश्रण)'],
};

export const isMonogastric = species => species === 'chicken' || species === 'pig';

export function monogastricReference(profile) {
  const {species, weight, monoStage} = profile;
  if (species === 'pig' && monoStage === 'pigAdultMale' && ['male','castrated'].includes(profile.sex)) {
    const metricKeys = ['me','cp','ca','p','sttdP','lys','meth','saa','thr'];
    return {species,mono:true,stage:monoStage,standard:{min:{},max:{}},weighting:.9,energyKey:'pigMe',
      values:{},metricKeys,reasons:[...(profile.concern ? ['healthReview'] : []),'maleNoReference'],
      assumptions:['pigReferenceAssumption'],sources:['managePig']};
  }
  let standard;
  let weighting;
  let energyKey;
  if (species === 'chicken') {
    if (!Object.hasOwn(CHICKEN_STAGES,monoStage)) return {error:'monoStageRequired'};
    standard = CHICKEN_STAGES[monoStage];
    weighting = 1;
    energyKey = monoStage.startsWith('broiler') || ['layerChick','layerGrower','layerPreLay'].includes(monoStage) ? 'broilerMe' : 'adultChickenMe';
  } else {
    if (Object.hasOwn(PIG_SOW_STAGES,monoStage) && ['male','castrated'].includes(profile.sex)) return {error:'monoStageRequired'};
    if (monoStage === 'pigGrowth') {
      if (!Number.isFinite(weight) || weight < 5 || weight > 135) return {error:'pigWeightRange'};
      standard = PIG_BANDS.find(([, upper]) => weight < upper || upper === 135)?.[2];
    } else if (Object.hasOwn(PIG_SOW_STAGES,monoStage)) {
      standard = PIG_SOW_STAGES[monoStage];
    }
    if (!standard) return {error:'monoStageRequired'};
    weighting = .9;
    energyKey = 'pigMe';
  }
  return {
    species, mono:true, stage:monoStage, standard, weighting, energyKey,
    values:{...standard.min,...standard.max,...standard.info},
    reasons:['monoFormulationReview',...(profile.concern ? ['healthReview'] : []),...(profile.grazing ? ['unmeasuredIntake'] : [])],
    assumptions:species === 'pig' ? ['pigReferenceAssumption'] : [],
    sources:species === 'chicken' ? ['bisChicken','nianpPoultry'] : [monoStage === 'pigGrowth' ? 'pigNrcGrowth' : 'pigNrcSow','managePig'],
  };
}

function ingredientValue(feed, key, energyKey) {
  if (key === 'me') return feed[energyKey];
  if (key === 'ca' || key === 'p') return Number.isFinite(feed[key]) ? feed[key] / 10 : null;
  return feed[key];
}

export function monogastricAmounts(portions, reference) {
  const {energyKey, standard, weighting} = reference;
  const keys = reference.metricKeys ?? Object.keys(MONO_METRICS).filter(key => Object.hasOwn(reference.values,key));
  const weight = portions.reduce((total,{row}) => total + row.qty, 0);
  const dryMatters = portions.map(({feed,row}) => Number.isFinite(feed.dm) ? row.qty * feed.dm / 100 : null);
  const allKnown = dryMatters.every(value => value != null);
  const dm = dryMatters.reduce((total,value) => total + (value ?? 0), 0);
  const totals = {};
  const incomplete = new Set();
  const low = [];
  const high = [];
  const knownShare = {};
  for (const key of keys) {
    if (key === 'moisture') {
      totals[key] = weight > 0 && allKnown ? 100 * (1 - dm / weight) : null;
      if (totals[key] == null) incomplete.add(key);
    } else {
      let sum = 0;
      let known = 0;
      portions.forEach(({feed}, i) => {
        const value = ingredientValue(feed,key,energyKey);
        if (!Number.isFinite(value) || dryMatters[i] == null) return;
        sum += value * dryMatters[i];
        known += dryMatters[i];
      });
      knownShare[key] = allKnown && dm > 0 ? known / dm : null;
      if (knownShare[key] == null || knownShare[key] < 1 - 1e-10) incomplete.add(key);
      totals[key] = !incomplete.has(key) ? weighting * sum / dm : null;
    }
    if (!incomplete.has(key)) {
      if (Object.hasOwn(standard.min,key) && totals[key] < standard.min[key] - 1e-8) low.push(key);
      if (Object.hasOwn(standard.max,key) && totals[key] > standard.max[key] + 1e-8) high.push(key);
    }
  }
  return {totals, incomplete, low, high, knownShare, mixKg:weight, dmKg:allKnown ? dm : null};
}

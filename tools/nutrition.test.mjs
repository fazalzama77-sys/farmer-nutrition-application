import test from 'node:test';
import assert from 'node:assert/strict';
import {ALERTS, FEEDS, GROUPS, SOURCES} from '../web/data.mjs';
import {assess, feedAlerts, plan, rowNutrients, targets} from '../web/nutrition.mjs';
import {chartPositions, comparison} from '../web/comparison.mjs';

const catalog = Object.fromEntries(FEEDS.map(feed => [feed.id,feed]));
const buffalo = {species:'buffalo',stage:'lactating',weight:400,milk:8,fat:7,fresh:'established',pregnancy:'none'};
const stock = [
  ['wheatStraw',7,7],['maizeGreen',24,3],['silage',26,5],['berseemHay',6,16],
  ['bran',4,24],['corn',4,25],['soyMeal',2.5,42],['mustard',1.5,35],
].map(([id,max,price]) => ({id,max,price,condition:'normal'}));
const current = [
  ['wheatStraw',5],['maizeGreen',14],['bran',1.5],['mustard',0.5],
].map(([id,qty]) => ({id,qty,condition:'normal'}));
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} differs from ${expected}`);

test('male goat profiles use sex and stage-specific energy and omit unsupported nutrient targets', () => {
  const wether = {species:'goat',sex:'castrated',weight:30,goatType:'meat',maleStage:'maintenance',pregnancy:'unknown'};
  const reference = targets(wether);
  near(reference.values.me,101 * 30 ** .75 / 1000);
  near(targets({...wether,sex:'male'}).values.me,116 * 30 ** .75 / 1000);
  near(targets({...wether,maleStage:'growing',dailyGain:100}).values.me,(108 * 30 ** .75 + 552) / 1000);
  assert.equal(targets({...wether,maleStage:'growing'}).error,'gainRange');
  assert.deepEqual(targets({...wether,weight:5}).values,{});
  assert.deepEqual(reference.reasons,['malePartialReference']);
  assert.equal(reference.values.cp,undefined);
  const check = assess([{id:'corn',qty:1}],catalog,reference);
  assert.ok(check.alerts.some(alert => alert.id === 'maleUrinary'));
  assert.equal(comparison(check,reference,'cp').status,'Guide');
  assert.equal(plan(stock,catalog,reference,current).status,'restricted');
});

test('male classes use their own sources and pig profiles cannot select a sow stage', () => {
  const male = {species:'buffalo',sex:'male',weight:400,maleStage:'breeding'};
  near(targets(male).values.me,13.8);
  const work = {...male,sex:'castrated',maleStage:'working'};
  near(targets(work).values.me,16.6);
  near(targets({...work,workLevel:'heavy'}).values.me,22.1);
  assert.deepEqual(targets({...male,weight:800}).values,{});
  const ram = targets({species:'sheep',sex:'male',maleStage:'growing',weight:50});
  near(ram.values.me,3.48);
  near(ram.referenceGain,100);
  assert.equal(targets({species:'pig',sex:'male',monoStage:'sowLate'}).error,'monoStageRequired');
  const boar = targets({species:'pig',sex:'male',monoStage:'pigAdultMale'});
  assert.deepEqual(boar.values,{});
  near(assess([{id:'corn',qty:5}],catalog,boar).totals.me,.9 * catalog.corn.pigMe);
});

test('a nutrient chart keeps its reference marker and leaves missing data unfilled', () => {
  const reference = targets(buffalo);
  const value = comparison(assess(current,catalog,reference),reference,'me');
  assert.equal(value.status,'Missing');
  assert.ok(value.amount > 0);
  assert.equal(chartPositions(value).fill,null);
  assert.ok(chartPositions(value).min > 0);
  assert.ok(chartPositions(value).max > chartPositions(value).min);
});

test('the expanded catalogue has unique bilingual entries and traceable references', () => {
  assert.equal(new Set(FEEDS.map(feed => feed.id)).size, FEEDS.length);
  for (const feed of FEEDS) {
    assert.ok(feed.name.every(Boolean) && GROUPS[feed.group], feed.id);
    assert.ok(feed.alerts.every(code => Object.hasOwn(ALERTS,code)), feed.id);
    if (feed.dm != null) assert.ok(feed.dm > 0 && feed.dm <= 100 && feed.form && Number.isInteger(feed.source), feed.id);
    if (typeof feed.source === 'string') assert.ok(SOURCES[feed.source], feed.id);
  }
  near(catalog.corn.broilerMe, 14.9 * 1000 / 4.184);
  assert.notEqual(catalog.ricePolish.cf,catalog.riceHull.cf);
  assert.equal(catalog.riceDdgs.dm,null);
  assert.equal(catalog.soyRaw.broilerMe,null);
});

test('chicken and pig references keep their stages, units and phosphorus systems distinct', () => {
  const chicken = targets({species:'chicken',monoStage:'layerPreLay'});
  assert.equal(chicken.values.ca,2);
  assert.equal(chicken.values.availableP,.40);
  assert.equal(chicken.values.moisture,11);
  assert.equal(chicken.values.sttdP,undefined);
  const pig = targets({species:'pig',monoStage:'pigGrowth',weight:25});
  assert.equal(pig.values.me,3300);
  assert.equal(pig.values.sttdP,.31);
  assert.equal(pig.values.availableP,undefined);
  assert.equal(targets({species:'pig',monoStage:'pigGrowth',weight:4.9}).error,'pigWeightRange');
  assert.equal(targets({species:'pig',monoStage:'sowLactation'}).values.sttdP,.34);
  assert.equal(targets({species:'chicken',monoStage:'constructor'}).error,'monoStageRequired');
  assert.equal(plan(stock,catalog,pig,current).status,'restricted');
});

test('batch estimates weight concentrations by dry matter and preserve incomplete ingredient values', () => {
  const feeds = {
    x:{...catalog.corn,dm:90,cp:10,cf:4,p:3,availableP:.20,sttdP:.22,broilerMe:3500,pigMe:3400},
    y:{...catalog.soyMeal,dm:80,cp:50,cf:8,p:8,sttdP:.70,broilerMe:2000,pigMe:3000},
  };
  const rows = [{id:'x',qty:60,price:20},{id:'y',qty:40,price:50}];
  const broiler = assess(rows,feeds,targets({species:'chicken',monoStage:'broilerStarter'}));
  near(broiler.totals.cp,(54 * 10 + 32 * 50) / 86);
  near(broiler.totals.moisture,14);
  near(broiler.totals.me,(54 * 3500 + 32 * 2000) / 86);
  assert.equal(broiler.totals.availableP,null);
  near(broiler.knownShare.availableP,54 / 86);
  assert.ok(broiler.high.includes('moisture'));
  assert.equal(broiler.cost,3200);
  const pig = assess(rows,feeds,targets({species:'pig',monoStage:'pigGrowth',weight:30}));
  near(pig.totals.sttdP,.9 * (54 * .22 + 32 * .70) / 86);
  near(pig.totals.p,.9 * (54 * .3 + 32 * .8) / 86);
  near(pig.totals.me,.9 * (54 * 3400 + 32 * 3000) / 86);
  assert.ok(!pig.low.includes('cp'));
});

test('rumen and batch alerts respond to different species and gate unsafe comparisons', () => {
  const risky = [{id:'corn',qty:8},{id:'bran',qty:1},{id:'cotton',qty:1}];
  const check = assess(risky,catalog,targets({...buffalo,recentChange:true}));
  assert.ok(check.alerts.some(alert => alert.id === 'rumenStarch' && alert.feed === null));
  assert.ok(check.alerts.some(alert => alert.id === 'rumenChange'));
  assert.ok(!check.alerts.some(alert => alert.id === 'phytate'));
  const pig = assess(risky,catalog,targets({species:'pig',monoStage:'pigGrowth',weight:35}));
  assert.ok(pig.alerts.some(alert => alert.id === 'phytate' && /STTD/.test(alert.text[0])));
  assert.ok(pig.alerts.some(alert => alert.id === 'cerealMold' && /vomitoxin/.test(alert.text[0])));
  assert.ok(!pig.alerts.some(alert => ['rumenStarch','starch'].includes(alert.id)));
  assert.notEqual(feedAlerts(catalog.cotton,'buffalo')[0].text[0],feedAlerts(catalog.cotton,'chicken')[0].text[0]);
  assert.match(feedAlerts(catalog.sorghum,'buffalo')[0].text[0],/convert nitrate to nitrite/);
  const unknown = assess([{id:'missing',qty:10}],catalog,targets({species:'chicken',monoStage:'broilerStarter'}));
  assert.equal(unknown.totals.moisture,null);
  assert.equal(unknown.hold,true);
  const suspect = current.map((row,i) => i ? row : {...row,condition:'uncertain'});
  assert.equal(plan(stock,catalog,targets(buffalo),suspect).status,'suspectPlan');
  const combo = [{id:'feedUrea',qty:.01},{id:'soyRaw',qty:2}];
  assert.ok(assess(combo,catalog,targets(buffalo)).alerts.some(alert => alert.id === 'npnSoy'));
});

test('400 kg established buffalo matches the hand calculation', () => {
  const {values,reasons} = targets(buffalo);
  near(values.dm, 14.56);
  near(values.me, 25.66);
  near(values.cp, 1428);
  near(values.ca, 56.4);
  near(values.p, 22.4);
  assert.deepEqual(reasons,[]);
});

test('cow milk allowance interpolates, dry uses a separate DM and ME table', () => {
  const cow = {...buffalo,species:'cow',weight:375,milk:10,fat:4.5};
  near(targets(cow).values.me, (10.67 + 11.82) / 2 + (1.20 + 1.34) / 2 * 10);
  const dry = targets({...cow,stage:'dry',weight:450});
  near(dry.values.dm,6);
  near(dry.values.me,12.4);
  assert.ok(dry.assumptions.includes('dryReference'));
  assert.equal(targets({...cow,stage:'dry',weight:650}).error,'weightRange');
  assert.equal(targets({...cow,fat:7.5}).error,'milkRange');
});

test('later pregnancy and transition scenarios still allow a reference but gate suggestions', () => {
  const pregnant = targets({...buffalo,pregnancy:'8'});
  near(pregnant.values.me,29.32);
  assert.ok(pregnant.reasons.includes('pregnancyReview'));
  for (const profile of [
    {...buffalo,fresh:'recent'}, {...buffalo,pregnancy:'unknown'}, {...buffalo,concern:true},
    {...buffalo,grazing:true}, {...buffalo,pregnancy:'8'},
  ]) {
    assert.equal(plan(stock,catalog,targets(profile),current).status,'restricted');
  }
});

test('nutrient intake is dry-matter based and incomplete data are carried through', () => {
  const wheat = rowNutrients(5,catalog.wheatStraw);
  near(wheat.dm,4.55);
  near(wheat.cp,191.1);
  near(wheat.me,4.55 * 6.8 / 4.184);
  const check = assess(current,catalog,targets(buffalo));
  assert.ok(check.incomplete.has('me'));
  assert.ok(check.incomplete.has('ndf'));
  assert.equal(check.totals.ndf,null);
  assert.ok(check.alerts.some(alert => alert.id === 'glucosinolate'));
  const unknown = assess([{id:'unknown',qty:1,condition:'suspect'}],catalog,targets(buffalo));
  assert.equal(unknown.incomplete.size,8);
  assert.ok(unknown.alerts.some(alert => alert.id === 'suspect'));
  assert.equal(unknown.hold,true);
});

test('both recommendations satisfy constraints and least-cost uses the user prices', () => {
  const reference = targets(buffalo);
  const closest = plan(stock,catalog,reference,current);
  const cheapest = plan(stock,catalog,reference,current,'cost');
  for (const result of [closest,cheapest]) {
    assert.equal(result.status,'found');
    assert.deepEqual(result.excluded.map(row => row.id),['mustard']);
    assert.deepEqual(result.check.low,[]);
    assert.deepEqual(result.check.high,[]);
    assert.ok(result.rows.every(row => row.qty <= row.max && row.id !== 'mustard'));
    assert.ok(result.check.totals.ndf <= 48.1);
  }
  assert.ok(cheapest.check.cost <= closest.check.cost);
  assert.equal(plan([{...stock[0],max:0.5}],catalog,reference,current).status,'infeasible');
  assert.equal(plan(stock.map(row => ({...row,price:null})),catalog,reference,current,'cost').status,'needsPrices');
  assert.equal(plan([{...stock[0],condition:'uncertain'}],catalog,reference,current).status,'noEligible');
});

test('goat and sheep have separate stages, weights and mineral references', () => {
  const goat = {species:'goat',stage:'dry',weight:30,pregnancy:'none'};
  const ewe = {...goat,species:'sheep'};
  near(targets(goat).values.dm,.74);
  near(targets(goat).values.me,1.33);
  near(targets(goat).values.cp,56);
  near(targets(ewe).values.me,1.60);
  near(targets(ewe).values.ca,4.4);
  assert.equal(targets(ewe).values.roughage,55);
  near(targets({...ewe,pregnancy:'late'}).values.cp,128);
  near(targets({...goat,stage:'lactating',fresh:'established'}).values.me,3.29);
  near(targets({...goat,stage:'lactating',fresh:'lateLactation'}).values.me,2.71);
  near(targets({...ewe,stage:'lactating',fresh:'lateLactation'}).values.me,3.42);
  assert.ok(targets({...ewe,stage:'lactating',fresh:'established'}).reasons.includes('smallProductionReview'));
  assert.equal(targets({...ewe,weight:55}).error,'smallWeightRange');
  assert.equal(targets({...goat,weight:55}).error,undefined);
  const available = ['wheatStraw','berseemHay','alfalfaHay','bran','maizeGreen'].map(id =>
    ({id,max:3,condition:'normal'}));
  for (const profile of [goat,ewe]) {
    const candidate = plan(available,catalog,targets(profile),[]);
    assert.equal(candidate.status,'found');
    assert.ok(candidate.check.totals.roughage >= 54.9);
  }
  assert.equal(plan(available,catalog,targets({...ewe,pregnancy:'late'}),[]).status,'restricted');
});

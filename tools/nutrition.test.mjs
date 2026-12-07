import test from 'node:test';
import assert from 'node:assert/strict';
import {FEEDS} from '../web/data.mjs';
import {assess, plan, rowNutrients, targets} from '../web/nutrition.mjs';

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

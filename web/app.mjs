import {DATA_VERSION, FEEDS, GROUPS, MALE_GOAT_ENERGY, NUTRIENTS, POLICY, SOURCES, SPECIES} from './data.mjs';
import {assess, feedAlerts, nutrientKeys, plan, targets} from './nutrition.mjs';
import {CHICKEN_STAGES, isMonogastric, MONO_METRICS, PIG_SOW_STAGES} from './monogastric.mjs';
import {HEALTH_STRINGS} from './health-strings.mjs';
import {chartPositions, comparison} from './comparison.mjs';
import {STRINGS} from './strings.mjs';
import {escape, icon} from './ui.mjs';

const app = document.querySelector('#app');
const storageKey = 'pashu-aahar.v1';
const blankProfile = () => ({species:'buffalo', name:'', weight:null, estimatedWeight:false,
  sex:'female', stage:'lactating', maleStage:'maintenance', monoStage:'', milk:null, fat:null, fresh:'unknown', pregnancy:'unknown', grazing:false, concern:false, recentChange:false});
const blankDraft = () => ({profile:blankProfile(), current:[], custom:[], stock:[], method:'nearby', sample:false});
let localAvailable = true;
let stored = {};
try { stored = JSON.parse(localStorage.getItem(storageKey) ?? '{}') ?? {}; }
catch { localAvailable = false; }
let language = stored.language === 'hi' ? 'hi' : 'en';
let draft = stored.draft ?? blankDraft();
const speciesDrafts = stored.speciesDrafts ?? {};
let products = stored.products ?? [];
let saved = stored.saved ?? [];
let catalog;
let view = 'ration';
let step = 'profile';
let resultTab = 'current';
let resultPlan = null;
let dialog = null;
let message = '';
let libraryQuery = '';
let libraryGroup = 'all';
let librarySpecies = '';
let libraryFlagged = false;

const index = () => Number(language === 'hi');
const pick = pair => pair[index()];
const t = key => pick(HEALTH_STRINGS[key] ?? STRINGS[key] ?? [key,key]);
const fmt = (value, digits = 2) => new Intl.NumberFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {maximumFractionDigits:digits}).format(value);
const quantity = number => fmt(number, 3);
const feedName = feed => pick(feed.name);
const nutrientName = (key, mono = false) => (mono ? MONO_METRICS : NUTRIENTS)[key][index()];
const nutrientUnit = key => NUTRIENTS[key][2 + index()];
const batch = () => isMonogastric(draft.profile.species);
const qtyUnit = () => t(batch() ? 'kgShort' : 'kgDay');
const number = value => value == null || value === '' ? null : Number(value);
const batchFields = ['cf','availableP','sttdP','lys','meth','saa','thr','broilerMe','adultChickenMe','pigMe'];
const rowId = () => globalThis.crypto?.randomUUID?.() ?? String(Date.now() + Math.random());
const copy = value => JSON.parse(JSON.stringify(value));
const selected = (a,b) => a === b ? ' selected' : '';
const checked = value => value ? ' checked' : '';
const action = (name, label, type = 'secondary', glyph = '') => `<button type="button" class="button ${type}" data-action="${name}">${glyph ? icon(glyph) : ''}${escape(label)}</button>`;
const sourceData = key => typeof key === 'number' ? [`Feedipedia · ${key}`, `https://www.feedipedia.org/node/${key}`] : SOURCES[key];
const sourceLink = (key, label) => {
  const source = sourceData(key);
  return source ? `<a href="${source[1]}" target="_blank" rel="noopener noreferrer">${escape(label ?? source[0])}</a>` : '';
};

function rebuildCatalog() {
  catalog = Object.fromEntries([...FEEDS, ...products].map(feed => [feed.id, feed]));
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({language, draft, speciesDrafts, products, saved}));
    localAvailable = true;
  } catch { localAvailable = false; }
}

function profileName() {
  return draft.profile.name.trim() || t(draft.profile.species);
}

function profileLine() {
  const p = draft.profile;
  return [profileName(), p.weight == null ? null : `${fmt(p.weight)} ${nutrientUnit('dm')}`,
    batch() ? p.monoStage && t(p.monoStage) : p.sex && p.sex !== 'female' ? t(p.sex) :
      p.stage === 'lactating' && !SPECIES[p.species].earlyWeeks && p.milk != null ? `${fmt(p.milk)} ${t('kgMilkDay')}` : t(p.stage)]
    .filter(Boolean).join(' · ');
}

function header() {
  const nav = [['ration','grid'],['library','leaf'],['saved','bookmark']];
  return `<header class="site-header"><div class="header-inner">
    <button class="brand" type="button" data-action="profile" aria-label="${t('brand')}"><img src="assets/feed.svg" alt="" width="36" height="36"><strong>${t('brand')}</strong></button>
    <nav aria-label="${t('ration')}">${nav.map(([key,glyph]) => `<button type="button" data-view="${key}" title="${t(key)}" aria-label="${t(key)}" ${view === key ? 'aria-current="page"' : ''}>${icon(glyph)}<span class="nav-wide">${t(key)}</span>${key !== 'ration' ? `<span class="nav-compact">${t(key + 'Compact')}</span>` : ''}</button>`).join('')}</nav>
    <div class="language"><select id="language" aria-label="${t('language')}"><option value="en"${selected('en',language)}>EN</option><option value="hi"${selected('hi',language)}>हिं</option></select></div>
  </div></header>`;
}

function hero() {
  return `<section class="hero"><div class="hero-copy">
    <h1>${t('hero')}</h1>
    ${action('example', t('example'), 'hero-button', 'next')}
  </div><img class="hero-photo" src="assets/buffalo-farm.webp" alt="${t('buffaloPhoto')}" width="1500" height="900"></section>`;
}

function sectionTitle(title, body, glyph) {
  return `<div class="section-title"><span class="section-icon">${icon(glyph)}</span><div><h2>${t(title)}</h2><p>${t(body)}</p></div></div>`;
}

function actionCallout(key, urgent = false, feeds = []) {
  const description = key === 'vetNow' ? 'sickBrief' : key === 'suspectAction' ? 'suspectBrief' : key + 'Text';
  return `<div class="safety-callout ${urgent ? 'urgent' : ''}">${icon('alert')}<div><h3>${t(key)}</h3><p>${t(description)}</p>
    ${feeds.length ? `<p><strong>${escape(feeds.join(', '))}</strong></p>` : ''}</div></div>`;
}

function profileForm() {
  const p = draft.profile;
  const species = SPECIES[p.species];
  const small = Boolean(species.earlyWeeks);
  const male = !batch() && ['male','castrated'].includes(p.sex);
  const input = (key, label, props) => `<label class="field">${t(label)}<input data-profile="${key}" ${props} value="${escape(p[key])}"></label>`;
  const select = (key, label, options, valueNow = p[key]) => `<label class="field">${t(label)}<select data-profile="${key}">${options.map(([value,text]) =>
    `<option value="${value}"${selected(value,valueNow)}>${text}</option>`).join('')}</select></label>`;
  const toggle = (key,label = key) => `<label class="checkbox"><input type="checkbox" data-profile="${key}"${checked(p[key])}> ${t(label)}</label>`;
  const milkBounds = p.species === 'cow' ? [3,7] : [4,10];
  const pregnancyOptions = [['unknown',t('unknown')],['none',t('none')],['early',t(small ? 'smallEarly' : 'early')],
    ...(small ? [['late',t(p.species === 'goat' ? 'smallLateGoat' : 'smallLateSheep')]]
      : (p.species === 'buffalo' ? [6,7,8,9] : [6,7,8]).map(value => [String(value), `${value} ${t('months')}`]))];
  const smallStages = small ? [['unknown',t('unknown')],['recent',t('recent')],
    ['established',`3–${species.earlyWeeks} ${t('weeksAfter')}`], ['lateLactation',`${species.earlyWeeks}+ ${t('overWeeks')}`]] : [];
  const poultry = p.species === 'chicken';
  const birdUse = p.birdUse || (p.monoStage?.startsWith('broiler') ? 'broiler' : p.monoStage?.startsWith('layer') ? 'layer' : '');
  const phaseNames = {
    broilerStarter:'chickPhase',broilerGrower:'growingPhase',broilerFinisher:'meatFinisher',
    layerChick:'chickPhase',layerGrower:'growingPhase',layerPreLay:'beforeEggs',layerEarly:'earlyEggs',layerLate:'lateEggs',
  };
  const phases = poultry ? Object.keys(CHICKEN_STAGES).filter(key => birdUse && key.startsWith(birdUse))
    : ['pigGrowth', ...(['male','castrated'].includes(p.sex) ? ['pigAdultMale'] : Object.keys(PIG_SOW_STAGES))];
  const bovine = ['cow','buffalo'].includes(p.species);
  const goals = ['maintenance','growing',...(p.sex === 'male' ? ['breeding'] : []),
    ...(p.sex === 'castrated' && bovine ? ['working'] : [])];
  const batchProfile = `
    ${!poultry ? select('sex','animalSex',[['group',t('group')],['female',t('female')],['male',t('male')],['castrated',t('castrated')]],p.sex ?? 'group') : ''}
    ${phases.length ? select('monoStage','monoStage',[['',t('choosePhase')],...phases.map(key => [key,t(phaseNames[key] ?? key)])]) : ''}
    ${p.monoStage === 'pigGrowth' ? input('weight','weight','type="number" inputmode="decimal" min="5" max="135" step="any" placeholder="35" required') : ''}`;
  return `<section class="panel">
    <h2 class="form-title">${t('chooseAnimal')}</h2>
    <form id="profile-form">
      <div class="animal-choices">${Object.keys(SPECIES).map(key => `<button type="button" class="animal-choice" data-species="${key}" aria-pressed="${p.species === key}">
        <span class="animal-symbol">${icon(key,'animal-icon')}</span><span>${t(key)}</span>
      </button>`).join('')}</div>
      ${poultry ? `<fieldset class="bird-choice"><legend>${t('birdUse')}</legend>
        ${[['broiler','meatBirds','chicken'],['layer','eggBirds','egg']].map(([key,label,glyph]) => `
          <button type="button" data-bird-use="${key}" aria-pressed="${birdUse === key}">${icon(glyph)}${t(label)}</button>`).join('')}
      </fieldset>` : ''}
      <div class="form-grid">${batch() ? batchProfile : `
        ${select('sex','animalSex',[['female',t('female')],['male',t('male')],['castrated',t('castrated')]],p.sex ?? 'female')}
        ${input('weight','weight',`type="number" inputmode="decimal" step="any" min="${male ? 1 : species.weight[0]}" max="${male ? 1500 : p.stage === 'dry' ? species.dryMax : species.weight[1]}" placeholder="${species.exampleWeight}" required`)}
        ${male ? `
        ${select('maleStage','feedingGoal',goals.map(key => [key,t(key)]),goals.includes(p.maleStage) ? p.maleStage : 'maintenance')}
        ${p.species === 'goat' && (!p.maleStage || ['maintenance','growing'].includes(p.maleStage)) ? select('goatType','goatType',[['meat',t('meatType')],['dairy',t('dairyType')]],p.goatType ?? 'meat') : ''}
        ${p.species === 'goat' && p.maleStage === 'growing' ? input('dailyGain','dailyGain',`type="number" min="1" max="${MALE_GOAT_ENERGY.maxGain}" step="any" inputmode="decimal" placeholder="100" required`) : ''}
        ${bovine && p.maleStage === 'working' ? select('workLevel','workLevel',[['light',t('lightWork')],['heavy',t('heavyWork')]],p.workLevel ?? 'light') : ''}` : `
        ${select('stage',small ? 'smallStage' : 'stage',[['lactating',t('lactating')],['dry',t('dry')]])}
        ${select('pregnancy','pregnancy',pregnancyOptions)}
        ${p.stage === 'lactating' && small ? select('fresh','smallFresh',smallStages) : ''}
        ${p.stage === 'lactating' && !small ? `
          ${input('milk','milk',`type="number" inputmode="decimal" min="0.1" max="${POLICY.milkMax[p.species]}" step="any" placeholder="8" required`)}
          ${select('fresh','fresh',[['unknown',t('unknown')],['established',t('established')],['recent',t('recent')]])}` : ''}
      `}`}</div>
      ${poultry && birdUse ? `<p class="field-hint">${t('phaseHint')}</p>` : ''}
      ${p.concern ? actionCallout('vetNow',true) : ''}
      <details class="profile-details" ${p.concern || p.grazing || p.recentChange || p.name ? 'open' : ''}><summary>${t('lessOptions')}</summary>
        <div class="checkboxes">${toggle('concern',batch() ? 'groupConcern' : 'concern')}${toggle('grazing',batch() ? 'extraIntake' : 'grazing')}${batch() ? '' : toggle('recentChange')}</div>
        ${poultry && birdUse === 'broiler' ? select('birdSex','animalSex',[['group',t('group')],['male',t('male')],['female',t('female')]],p.birdSex ?? 'group') : ''}
        ${!batch() && !male && !small && p.stage === 'lactating' ? input('fat','fat',`type="number" inputmode="decimal" min="${milkBounds[0]}" max="${milkBounds[1]}" step="any" placeholder="${milkBounds.join('–')}" title="${t('fatHint')}"`) : ''}
        ${input('name','animalName',`type="text" maxlength="50" placeholder="${t('nameHint')}"`)}${batch() ? '' : toggle('estimatedWeight')}
      </details>
      <div class="form-actions"><button class="button primary" type="submit">${t('next')}${icon('next')}</button></div>
    </form></section>`;
}

function rowsEditor(key) {
  const stock = key === 'stock';
  const rows = draft[key];
  const qtyKey = stock ? 'max' : 'qty';
  const changeUnit = !stock && (batch() || SPECIES[draft.profile.species].earlyWeeks);
  const qtyLabel = stock ? t('maxKg') : changeUnit ? t('mixWeightLabel') : qtyUnit();
  return rows.length ? `<div class="edit-rows">${rows.map((row,i) => {
    const feed = catalog[row.id];
    if (!feed) return '';
    const alerts = feedAlerts(feed,draft.profile.species);
    const flagged = row.condition !== 'normal';
    const grams = changeUnit && row.unit === 'g';
    const conversion = grams ? 1000 : 1;
    const displayed = row[qtyKey] == null ? '' : Number((row[qtyKey] * conversion).toFixed(6));
    return `<div class="edit-row">
      <div class="feed-caption"><span class="feed-mark ${feed.group}">${icon(feed.group === 'fresh' ? 'leaf' : 'layers')}</span><div>
        <strong>${escape(feedName(feed))}</strong>
        ${flagged || alerts.some(alert => alert.level === 'hold') ? `<span class="feed-alert">${icon('alert')}${t(flagged ? 'condition' : 'heldShort')}</span>` : ''}
      </div><button class="icon-button" type="button" data-remove="${key}:${i}" aria-label="${escape(t('remove') + ' ' + feedName(feed))}">${icon('x')}</button></div>
      <div class="quantity-fields">
        <label class="field">${qtyLabel}<input aria-label="${escape(feedName(feed) + ' ' + qtyLabel)}" data-row="${key}:${i}:${qtyKey}" type="number" min="${0.001 * conversion}" max="${(batch() ? 100000 : 150) * conversion}" step="any" inputmode="decimal" value="${displayed}" required></label>
        ${changeUnit ? `<label class="field quantity-unit"><span class="sr-only">${escape(feedName(feed))}</span><select aria-label="${escape(feedName(feed))} · ${t('mixWeightLabel')}" data-row="${key}:${i}:unit"><option value="kg"${selected(false,grams)}>${t('kgShort')}</option><option value="g"${selected(true,grams)}>${t('gramShort')}</option></select></label>` : ''}
      </div>
      <details class="row-details" ${row.condition !== 'normal' || (stock && draft.method === 'cost') ? 'open' : ''}>
        <summary>${t('feedIssue')}</summary><div class="form-grid">
          <label class="field">${t('price')}<input data-row="${key}:${i}:price" type="number" min="0" max="10000" step="any" inputmode="decimal" value="${escape(row.price)}"></label>
          <label class="field">${t('condition')}<select data-row="${key}:${i}:condition">${['normal','suspect','uncertain'].map(value =>
            `<option value="${value}"${selected(value,row.condition)}>${t(value)}</option>`).join('')}</select></label>
        </div>
      </details>
    </div>`;
  }).join('')}</div>` : `<div class="empty-box">${t(stock ? 'stockEmpty' : 'currentEmpty')}</div>`;
}

function currentForm() {
  const suspect = draft.current.some(row => row.condition && row.condition !== 'normal');
  return `<section class="panel">
    <div class="flow-heading"><div><p class="profile-chip">${icon(draft.profile.species)}${escape(profileLine())}</p><h2>${t(batch() ? 'mixEditorTitle' : 'feedEditorTitle')}</h2></div>
      ${action('profile',t('editAnimal'),'quiet','edit')}</div>
    <p class="field-hint">${t(batch() ? 'mixExample' : 'dailyHint')}</p>
    ${draft.profile.concern ? actionCallout('vetNow',true) : suspect ? actionCallout('suspectAction',true) : ''}
    <form id="current-form">
      ${rowsEditor('current')}
      <div class="form-actions feed-actions">${action('pick-current',t('addFeed'),'secondary','plus')}<button type="submit" class="button primary" ${draft.current.length ? '' : 'disabled'}>${t('checkRation')}${icon('next')}</button></div>
      ${batch() && draft.current.length ? `<p class="mix-total" data-total="current">${mixTotal('current')}</p>` : ''}
    </form>
  </section>`;
}

function mixTotal(key) {
  const weight = draft[key].reduce((sum,row) => sum + (row.qty || 0),0);
  return `${t('mixTotal')} · ${quantity(weight)} ${t('kgShort')}`;
}

function nutrientTable(check, reference) {
  const mono = reference.mono;
  const unit = key => mono ? key === 'me' ? 'kcal/kg' : '%' : nutrientUnit(key);
  return `<div class="table-wrap"><table class="nutrients"><thead><tr><th scope="col">${t('supply')}</th>
    <th scope="col">${t('reference')}</th><th scope="col">${t('status')}</th></tr></thead><tbody>
    ${(mono ? reference.metricKeys ?? Object.keys(MONO_METRICS).filter(key => Object.hasOwn(reference.values,key)) : nutrientKeys).map(key => {
      const {incomplete,amount,status,bounds} = comparison(check,reference,key);
      const known = mono && incomplete && check.knownShare[key] != null
        ? `<small class="coverage">${fmt(100 * check.knownShare[key],0)}% ${t('completeCoverage')}</small>` : '';
      return `<tr><th scope="row"><span>${nutrientName(key,mono)}</span><strong>${amount == null ? '—' : `${incomplete ? '≥ ' : ''}${fmt(amount)} ${unit(key)}`}</strong>${known}</th>
        <td>${formattedBounds(bounds)} ${bounds ? `<small>${unit(key)}</small>` : ''}</td><td><span class="state chart-${status.toLowerCase()}">${t('chart' + status)}</span></td></tr>`;
    }).join('')}</tbody></table></div>`;
}

function formattedBounds(bounds, divide = 1) {
  if (!bounds) return '—';
  const value = x => fmt(x / divide);
  const {min,max,guide} = bounds;
  if (Array.isArray(guide)) return guide.map(value).join('–');
  if (guide != null) return `≈ ${value(guide)}`;
  if (min != null && max != null) return `${value(min)}–${value(max)}`;
  return min != null ? `≥ ${value(min)}` : `≤ ${value(max)}`;
}

function nutrientChart(check, reference) {
  const keys = reference.species === 'chicken' ? [['me','energyShort'],['cp','proteinShort'],['ca','calciumShort'],['availableP','phosphorusShort']]
    : reference.species === 'pig' ? [['me','energyShort'],['lys','lysineShort'],['ca','calciumShort'],['sttdP','digestiblePhosphorusShort']]
    : [['dm'],['me','energyShort'],['cp','proteinShort'],['forageNdf','fibreShort']];
  return `<section class="nutrient-overview" aria-labelledby="nutrient-heading">
    <header class="chart-head"><h3 id="nutrient-heading">${t('chartHeading')}</h3>
      ${reference.mono ? `<p>${t(reference.species === 'chicken' ? 'chickenChartBasis' : 'pigChartBasis')}</p>` : ''}</header>
    <div class="nutrient-chart">${keys.map(([key,label]) => {
      const values = comparison(check,reference,key);
      const {amount,incomplete,bounds,status} = values;
      const {fill,min,max} = chartPositions(values);
      const chickenEnergy = reference.species === 'chicken' && key === 'me';
      const divide = chickenEnergy ? 10 : 1;
      const unit = chickenEnergy ? t('per100g') : reference.mono ? key === 'me' ? 'kcal/kg' : '%' : nutrientUnit(key);
      const ticks = [min,max].filter(mark => mark != null).map(mark =>
        `<line class="chart-marker" x1="${mark}%" x2="${mark}%" y1="0" y2="100%"/>`).join('');
      return `<article class="metric chart-${status.toLowerCase()}" data-nutrient="${key}">
        <div class="metric-label"><h4>${label ? t(label) : nutrientName(key)}</h4><span class="metric-status">${t('chart' + status)}</span></div>
        <div class="metric-numbers"><div><b>${amount == null ? '—' : `${incomplete ? '≥ ' : ''}${fmt(amount / divide)}`}</b> <small>${unit}</small></div>
          <small class="metric-reference">${t('targetShort')} ${formattedBounds(bounds,divide)}</small></div>
        <svg class="metric-bar" aria-hidden="true" width="100%" height="9"><rect class="chart-track" width="100%" height="8" rx="4"/>
          ${fill != null ? `<rect class="chart-fill" width="${fill}%" height="8" rx="4"/>` : ''}${ticks}</svg>
      </article>`;
    }).join('')}</div>
    ${reference.species === 'chicken' ? `<details class="energy-help"><summary>${t('energyShort')} · kcal / 100 g</summary><p>${t('energyGuide')}</p></details>` : ''}
  </section>`;
}

function alertCards(alerts) {
  return alerts.length ? `<div class="alert-list">${alerts.map(a => `<article class="alert-item ${a.level}">
    <span class="alert-icon">${icon(a.level === 'hold' ? 'alert' : 'info')}</span><div><strong>${escape(a.feed ? feedName(a.feed) : t('mixtureRisk'))} · ${pick(a.name)}</strong>
    <p>${pick(a.text)}</p>${a.sources.length ? `<small>${a.sources.map(key => sourceLink(key)).join(' · ')}</small>` : ''}</div></article>`).join('')}</div>`
    : `<div class="notice neutral">${icon('info')}${t('noAlerts')}</div>`;
}

function portions(check) {
  return `<details class="insight"><summary>${icon('flask')}${t('portions')}</summary><div>
    ${check.portions.map(({feed,row,values}) => `<div class="portion"><b>${escape(feedName(feed))} · ${quantity(row.qty)} ${qtyUnit()}</b>
    <p>${(batch() ? ['dm','cp','ca','p'] : ['dm','me','cp','ca','p']).map(n => `${nutrientName(n)} ${values[n] == null ? '—' : fmt(values[n]) + ' ' + nutrientUnit(n)}`).join(' · ')}</p>
    <small>${feed.custom ? escape(feed.form || t('lab')) : sourceLink(feed.source, feed.form)}</small></div>`).join('')}
  </div></details>`;
}

function safetySection(check, reference, mode) {
  const urgent = reference.reasons.includes('healthReview');
  const flagged = check.alerts.filter(alert => alert.id === 'suspect');
  const suspect = flagged.length > 0;
  const rumen = check.alerts.some(alert => ['rumenStarch','rumenChange'].includes(alert.id));
  const urinary = check.alerts.some(alert => alert.id === 'maleUrinary');
  const sheep = reference.species === 'sheep';
  const checked = check.alerts.length || sheep;
  if (!checked && !urgent) return '';
  const held = [...new Set(check.alerts.filter(alert => alert.level === 'hold' && alert.feed).map(alert => feedName(alert.feed)))];
  const key = urgent ? 'vetNow' : suspect ? 'suspectAction' : check.hold ? 'heldShort' : rumen ? 'rumenShort' : urinary ? 'urinaryShort' : 'healthDetails';
  const advice = urgent ? 'sickBrief' : suspect ? 'suspectBrief' : check.hold || rumen ? 'holdBrief' : urinary ? 'urinaryBrief' : null;
  const urgentState = urgent || suspect;
  const affected = held.length ? `${escape(held[0])}${held.length > 1 ? ` +${held.length - 1}` : ''}` : '';
  return `<section class="safety-review" aria-label="${t('hazardsFirst')}">
    <div class="safety-summary ${urgentState ? 'urgent' : ''}">
      ${icon(urgentState || check.hold || rumen ? 'alert' : 'info')}
      <div><h3>${t(key)}${affected ? ` <span>· ${affected}</span>` : ''}</h3>${advice ? `<p>${t(advice)}</p>` : ''}</div>
      ${checked ? `<button type="button" data-health="${mode}" aria-label="${t('healthDetails')}" title="${t('healthDetails')}">${check.alerts.length + Number(sheep)} ${icon('next')}</button>` : ''}
    </div>
  </section>`;
}

function costSummary(check, reference, mode) {
  if (check.cost == null) return '';
  const mono = reference.mono;
  const perKg = mono ? check.cost / check.mixKg : null;
  const previous = mode === 'current' ? null : assess(draft.current,catalog,reference);
  const priorCost = previous?.cost == null ? null : mono ? previous.cost / previous.mixKg : previous.cost;
  const delta = priorCost == null ? null : (perKg ?? check.cost) - priorCost;
  return `<div class="cost-detail">
    <p class="cost">${icon('wallet')}${t(mono ? 'mixCostShort' : 'costDayShort')} <strong>₹${fmt(perKg ?? check.cost)}</strong></p>
    ${mono ? `<p>${t('labelMixCost')} ₹${fmt(check.cost)}</p>` : ''}
    ${delta == null ? '' : `<p>${t('costChange')} <strong>${delta < -0.005 ? '−' : delta > 0.005 ? '+' : ''}₹${fmt(Math.abs(delta))}</strong> ${mono ? t('costKg') : ''}</p>`}
  </div>`;
}

function showCheck(check, reference, mode) {
  if (check.empty) return '';
  const reason = reference.reasons.find(key => !['healthReview','monoFormulationReview'].includes(key));
  return `<div class="result-body">
    ${safetySection(check,reference,mode)}
    ${reason ? `<p class="field-hint result-context">${t(reason)}</p>` : ''}
    ${reference.referenceGain != null ? `<p class="field-hint result-context">${t('referenceGain')} · ${fmt(reference.referenceGain)}</p>` : ''}
    ${nutrientChart(check,reference)}
    ${costSummary(check,reference,mode)}
    ${mode === 'planner' ? showMix(check,mode) : `<details class="insight result-details"><summary>${icon('layers')}${t('feedBreakdown')}</summary><div>${showMix(check,mode)}${portions(check)}</div></details>`}
    <details class="insight result-details"><summary>${icon('info')}${t('nutrientsAndSources')}</summary><div>
      ${nutrientTable(check,reference)}
      ${!reference.mono && check.starch != null ? `<p>${t('modeledStarch')} <strong>${fmt(check.starch)}%</strong></p>` : ''}
      <p>${t(reference.mono ? (reference.species === 'pig' ? 'pigBasis' : 'chickenBasis') : 'basisText')}</p>
      <p>${t('estimated')}</p>
      ${reference.reasons.filter(key => key !== 'healthReview' && key !== reason).map(key => `<p>${t(key)}</p>`).join('')}
      ${reference.assumptions.map(key => `<p>${t(key)}${key === 'fatEstimate' ? ' ' + fmt(reference.milkFat) + '%' : ''}</p>`).join('')}
      <p class="reference-links">${reference.sources.map(key => sourceLink(key)).join('<br>')}</p>
    </div></details>
    ${reference.mono || mode === 'planner' ? `<p class="field-hint review-note">${t('reviewBeforeUse')}</p>` : ''}
    <div class="actions">${action('listen',t('listen'),'secondary','speaker')}${action('save',t('save'),'secondary','bookmark')}</div>
  </div>`;
}

function showMix(check,mode) {
  const before = {};
  draft.current.forEach(row => { before[row.id] = (before[row.id] ?? 0) + (row.qty || 0); });
  const after = {};
  check.portions.forEach(({row}) => { after[row.id] = (after[row.id] ?? 0) + row.qty; });
  const ids = new Set([...Object.keys(after), ...(mode === 'current' ? [] : Object.keys(before))].filter(id => catalog[id]));
  const total = Object.values(after).reduce((sum,weight) => sum + weight,0);
  return `<div class="mix-list">${mode === 'planner' ? `<h3>${t('candidateAmounts')}</h3>` : ''}
    <p class="field-hint">${t('mixTotal')} · ${quantity(total)} ${qtyUnit()}</p>
    ${[...ids].map(id => {
    const amount = after[id] ?? 0;
    const change = amount - (before[id] ?? 0);
    return `<div><span><b>${escape(feedName(catalog[id]))}</b>
       <small>${amount && mode !== 'current' && !batch() ? `${t('currentDelta')} ${change > 0 ? '+' : ''}${quantity(change)} ${nutrientUnit('dm')}` : amount ? '' : t('notInMix')}</small>
       ${amount > 0 ? `<progress class="share-bar" max="${total}" value="${amount}" aria-label="${escape(feedName(catalog[id]))} · ${t('mixProportions')}"></progress>` : ''}</span>
       <strong>${quantity(amount)} <small>${qtyUnit()}</small></strong></div>`;
  }).join('')}</div>`;
}

function customForm() {
  return `<form id="custom-form">
    ${draft.custom.length ? '' : `<div class="actions">${action('custom-seed',t('useCurrent'),'secondary','layers')}</div>`}
    ${rowsEditor('custom')}
    <div class="form-actions feed-actions">${action('pick-custom',t('addFeed'),'secondary','plus')}<button class="button primary" type="submit" ${draft.custom.length ? '' : 'disabled'}>${t('checkRation')}${icon('next')}</button></div>
    ${batch() && draft.custom.length ? `<p class="mix-total" data-total="custom">${mixTotal('custom')}</p>` : ''}
  </form>`;
}

function stockForm(reference) {
  if (draft.current.some(row => row.qty > 0 && ['suspect','uncertain'].includes(row.condition))) {
    return `<div class="safety-callout urgent">${icon('alert')}<p>${t('suspectPlan')}</p></div>`;
  }
  if (reference.reasons.length) return `<div class="notice warning">${icon('alert')}<div>${t('restricted')}
    <ul>${reference.reasons.map(key => `<li>${t(key)}</li>`).join('')}</ul></div></div>`;
  return `<form id="stock-form"><div class="subheading"><h3>${t('buildHeading')}</h3><p>${t('buildHelp')}</p></div>
    <div class="actions">${action('stock-seed',t('stockFromCurrent'),'secondary','layers')}${action('pick-stock',t('addFeed'),'secondary','plus')}</div>
    ${rowsEditor('stock')}
    <div class="planner-controls"><label class="field"><select aria-label="${t('planner')}" id="method">
      <option value="nearby"${selected('nearby',draft.method)}>${t('nearest')}</option><option value="cost"${selected('cost',draft.method)}>${t('leastCost')}</option>
    </select></label><button class="button primary" type="submit">${t('calculate')}${icon('next')}</button></div>
  </form>`;
}

function resultPage() {
  const reference = targets(draft.profile);
  if (!reference.values) return profileForm();
  const check = resultTab === 'planner' ? resultPlan?.check
    : draft[resultTab].every(row => row.qty > 0) ? assess(draft[resultTab], catalog, reference) : null;
  return `<section class="panel result-panel">
    <div class="result-heading flow-heading"><div><p class="profile-chip">${icon(draft.profile.species)}${escape(profileLine())}</p><h2>${t('resultsTitle')}</h2></div>
    ${action('current',t('editFeed'),'quiet','edit')}</div>
    <div class="tabs" aria-label="${t('results')}">${(reference.mono || reference.screenOnly ? ['current','custom'] : ['current','custom','planner']).map(key =>
      `<button type="button" data-result="${key}" aria-pressed="${key === resultTab}">${t(key + 'Short')}</button>`).join('')}</div>
    ${resultTab === 'custom' ? customForm() : ''}
    ${resultTab === 'planner' ? stockForm(reference) : ''}
    ${resultTab === 'planner' && resultPlan?.excluded.length ? `<div class="notice warning">${icon('alert')}<div><strong>${t('exclude')}</strong>
      <p>${resultPlan.excluded.map(row => escape(feedName(catalog[row.id]))).join(', ')}</p></div></div>` : ''}
    ${check ? `<div id="analysis-result">${showCheck(check, reference, resultTab)}</div>` : ''}
  </section>`;
}

function searchable(query, group, use) {
  const terms = query.trim().toLowerCase().normalize('NFC').split(/\s+/).filter(Boolean);
  const species = use === 'library' && librarySpecies ? librarySpecies : draft.profile.species;
  let rows = Object.values(catalog).map(feed => ({feed,alerts:feedAlerts(feed,species)}))
    .filter(({feed,alerts}) => {
      if (group !== 'all' && group !== feed.group) return false;
      if (use === 'library' && libraryFlagged && !alerts.length) return false;
      const combined = [...feed.name,feed.aliases,feed.form,...GROUPS[feed.group],...alerts.flatMap(alert => alert.name)]
        .join(' ').toLowerCase().normalize('NFC');
      return terms.every(term => combined.includes(term));
    });
  const quick = use === 'picker' && !terms.length && group === 'all' && !dialog.showAll;
  if (quick) {
    const packaged = species === 'chicken' ? draft.profile.monoStage?.startsWith('layer') ? 'layerPellet' : 'broilerPellet' : 'pigPellet';
    const common = batch() ? [packaged,'corn','soyMeal','brokenRice','deOiledRice','bran','mustard','mineralMix','feedLimestone']
      : ['maizeGreen','wheatStraw','riceStraw','berseem','napier','bran','mustard','cotton','corn','dairyPellet'];
    rows = common.map(id => ({feed:catalog[id],alerts:feedAlerts(catalog[id],species)}));
  }
  return rows.length ? `${quick ? `<p class="picker-heading">${t('quickFeeds')}</p>` : ''}<div class="catalog-list">${rows.map(({feed,alerts}) => use === 'library' ? `<details class="catalog-card">
      <summary><span class="feed-mark ${feed.group}">${icon(feed.group === 'fresh' ? 'leaf' : 'layers')}</span><div><strong>${escape(feedName(feed))}</strong><small>${pick(GROUPS[feed.group])}</small></div>
      ${alerts.length ? `<span class="catalog-alert" aria-label="${t('antiFactors')}">${icon('alert')}</span>` : ''}</summary>
      <div class="catalog-detail">
        <p>${escape(feed.form || t('lab'))}</p>
        <p class="basis-note">${t(feed.dm == null ? 'catalogLabel' : 'catalogTypical')}</p>
        <p>${[[feed.dm,'DM %'],[feed.cp,'CP % DM'],[feed.me,'ME MJ/kg DM'],[feed.ndf,'NDF % DM'],[feed.ca,'Ca g/kg DM'],[feed.p,'P g/kg DM'],
          ...(isMonogastric(species) ? [[feed.cf,nutrientName('cf',true) + ' % DM'],[feed.lys,nutrientName('lys',true) + ' % DM']] : [])].map(([num,label]) =>
          `<span class="metric-chip">${label} <b>${num == null ? '—' : fmt(num)}</b></span>`).join('')}</p>
        ${feed.source ? `<p>${sourceLink(feed.source)}</p>` : ''}
        ${alerts.length ? alertCards(alerts) : `<p class="basis-note">${t('noSpeciesAlerts')}</p>`}
      </div></details>` :
      `<button type="button" class="catalog-choice" data-pick="${feed.id}"><span class="feed-mark ${feed.group}">${icon(feed.group === 'fresh' ? 'leaf' : 'layers')}</span>
        <span><strong>${escape(feedName(feed))}</strong><small>${pick(GROUPS[feed.group])}</small></span>${icon('plus')}</button>`).join('')}</div>
        ${quick ? action('picker-all',t('browseAllFeeds'),'quiet','next') : ''}`
    : `<div class="empty-box">${t('noMatches')}</div>`;
}

function searchBar(use, query, group) {
  return `<div class="search-bar"><label class="search-field">${icon('search')}<input type="search" data-search="${use}" placeholder="${t('search')}" aria-label="${t('search')}" value="${escape(query)}"></label>
    <select data-group="${use}" aria-label="${t('all')}">${[['all',t('all')],...Object.entries(GROUPS).map(([key,value]) => [key,pick(value)])].map(([key,label]) =>
      `<option value="${key}"${selected(key,group)}>${label}</option>`).join('')}</select></div>`;
}

function libraryPage() {
  return `<section class="panel">${sectionTitle('libraryHeading','libraryHint','leaf')}
    ${searchBar('library',libraryQuery,libraryGroup)}
    <div class="library-filters"><label class="field">${t('alertsFor')}<select id="library-species">
      ${Object.keys(SPECIES).map(key => `<option value="${key}"${selected(key,librarySpecies || draft.profile.species)}>${t(key)}</option>`).join('')}
    </select></label>
    <label class="checkbox"><input type="checkbox" id="library-flagged"${checked(libraryFlagged)}> ${t('flaggedRisks')}</label></div>
    <div id="library-results">${searchable(libraryQuery,libraryGroup,'library')}</div>
  </section>`;
}

function savedPage() {
  return `<section class="panel"><div class="section-title"><span class="section-icon">${icon('bookmark')}</span><h2>${t('savedHeading')}</h2></div>
    ${saved.length ? `<div class="saved-list">${saved.map((item,i) => `<div class="saved-item"><div><strong>${escape(item.name)}</strong>
      <small>${new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN',{dateStyle:'medium'}).format(item.date)}</small></div>
      <div class="actions"><button type="button" class="button secondary" data-open="${i}">${t('open')}</button><button type="button" class="button quiet" data-delete="${i}">${t('delete')}</button></div></div>`).join('')}</div>`
      : `<div class="empty-box">${t('savedEmpty')}</div>`}
  </section>`;
}

function modalContent() {
  const title = {label:'labHeading',save:'save',health:'healthDetails'}[dialog.type] ?? 'addFeed';
  let body;
  if (dialog.type === 'health') {
    const {alerts,sheep} = dialog;
    body = `${sheep ? `<p class="safety-note">${t('sheepCopper')}</p>` : ''}${alerts.length ? alertCards(alerts) : ''}`;
  } else if (dialog.type === 'label') {
    const keys = [['dm','labelDm',100],['cp','labelCp',100],['me','labelMe',30],['ndf','labelNdf',100],['ca','labelCa',1000],['p','labelP',1000]];
    body = `<p>${t('labHint')}</p><form id="lab-form"><div class="form-grid">
      <label class="field">${t('feedName')}<input type="text" name="name" maxlength="70" required></label>
      <label class="field">${t('sourceNote')}<input type="text" name="source" maxlength="100"></label>
      <label class="field">${t('feedType')}<select name="group">${Object.entries(GROUPS).map(([key,value]) => `<option value="${key}"${selected(key,'other')}>${pick(value)}</option>`).join('')}</select></label>
      <label class="field">${t('basedOn')}<select name="basedOn"><option value="">${t('ownProduct')}</option>${FEEDS.filter(feed => feed.id !== 'unknown').map(feed => `<option value="${feed.id}">${escape(feedName(feed))}</option>`).join('')}</select></label>
      ${keys.map(([key, label, max]) => `<label class="field">${t(label)}<input name="${key}" type="number" inputmode="decimal" step="any" min="${key === 'dm' ? 0.1 : 0}" max="${max}"></label>`).join('')}
      </div><details class="insight"><summary>${icon('flask')}${t('labelValues')}</summary><div>
        <p class="basis-note">${t('monoLabelHint')}</p><div class="form-grid">
        ${['starch',...batchFields].map(key => {
          const energy = key.endsWith('Me');
          const label = energy ? t(key) : key === 'starch' ? t('starchDm') : `${nutrientName(key,true)} (${t('advancedDm')})`;
          return `<label class="field">${label}<input name="${key}" type="number" inputmode="decimal" step="any" min="0" max="${energy ? 10000 : 100}"></label>`;
        }).join('')}
        </div></div></details><div class="form-actions">${action('back-picker',t('back'),'quiet','back')}<button type="submit" class="button primary">${t('addProduct')}</button></div></form>`;
  } else if (dialog.type === 'save') {
    body = `<form id="save-form"><label class="field">${t('displayName')}<input name="name" maxlength="80" value="${escape(profileName())}" required></label>
      <div class="form-actions"><button type="submit" class="button primary">${t('save')}</button></div></form>`;
  } else {
    body = `${searchBar('picker', dialog.query, dialog.group)}${action('label',t('addLabel'),'secondary','flask')}
      <div id="picker-results">${searchable(dialog.query,dialog.group,'picker')}</div>`;
  }
  return `<div class="modal-bar"><h2 id="modal-title">${t(title)}</h2><button type="button" data-action="close" class="icon-button" aria-label="${t('close')}">${icon('x')}</button></div>${body}`;
}

function render(scroll = false) {
  document.documentElement.lang = language;
  document.title = t('brand');
  app.innerHTML = `${header()}<main class="layout" id="main">
    ${view === 'ration' && step === 'profile' ? hero() : ''}
    <div id="notice" aria-live="polite">${message || !localAvailable ? `<p class="notice neutral">${icon('info')}${t(message || 'localStorageError')}</p>` : ''}</div>
    ${view === 'library' ? libraryPage() : view === 'saved' ? savedPage() : step === 'profile' ? profileForm() : step === 'current' ? currentForm() : resultPage()}
  </main><footer class="layout"><span>${t('brand')} · ${t('dataVersion')} ${DATA_VERSION}</span>
    <a href="https://github.com/fazalzama77-sys/farmer-nutrition-application/blob/main/DATA.md" target="_blank" rel="noopener noreferrer">${t('auditLink')}</a></footer>
  <dialog id="app-modal" aria-labelledby="modal-title">${dialog ? modalContent() : ''}</dialog>`;
  if (dialog) document.querySelector('#app-modal').showModal();
  if (scroll) window.scrollTo({top:0,behavior:'instant'});
}

function note(key) {
  message = key;
  const notice = document.querySelector('#notice');
  notice.innerHTML = key ? `<p class="notice neutral">${icon('info')}${t(key)}</p>` : '';
  if (key) notice.scrollIntoView({block:'nearest'});
}

let resumeFocus = null;
function closeModal() {
  dialog = null;
  render();
  if (resumeFocus) document.querySelector(resumeFocus)?.focus();
  resumeFocus = null;
}

function addRow(id, group) {
  if (!catalog[id] || !['current','custom','stock'].includes(group)) return;
  if (!draft[group].some(row => row.id === id)) draft[group].push({id, qty:null, max:null, condition:'normal', price:null});
  resultPlan = null;
  persist();
  closeModal();
  const key = group === 'stock' ? 'max' : 'qty';
  const i = draft[group].findIndex(row => row.id === id);
  document.querySelector(`[data-row="${group}:${i}:${key}"]`)?.focus();
}

function seedExample() {
  if ((draft.current.length || draft.profile.weight != null) && !window.confirm(t('draftWarning'))) return;
  const entry = (id, qty, max, price) => ({id, qty, max, price, condition:'normal'});
  draft = {
    profile:{...blankProfile(), name:t('exampleName'), weight:400, milk:8, fat:7, fresh:'established', pregnancy:'none'},
    current:[entry('wheatStraw',5,7,7),entry('maizeGreen',14,24,3),entry('bran',1.5,4,24),entry('mustard',0.5,1.5,35)],
    stock:[entry('wheatStraw',null,7,7),entry('maizeGreen',null,24,3),entry('silage',null,26,5),entry('berseemHay',null,6,16),
      entry('bran',null,4,24),entry('corn',null,4,25),entry('soyMeal',null,2.5,42),entry('mustard',null,1.5,35)],
    custom:[], method:'nearby', sample:true,
  };
  resultPlan = null;
  step = 'current';
  persist();
  render(true);
}

function speak() {
  const reference = targets(draft.profile);
  const check = resultTab === 'planner' ? resultPlan?.check : assess(draft[resultTab], catalog, reference);
  if (!check || check.empty) return;
  const status = check.hold || check.incomplete.size || reference.reasons.length ? 'needsReview' :
    check.low.length || check.high.length ? 'needsChange' : 'modeled';
  const list = check.portions.map(({feed,row}) => `${feedName(feed)}. ${quantity(row.qty)} ${qtyUnit()}.`);
  const gaps = [...check.low.map(key => `${nutrientName(key,reference.mono)} ${t('low')}.`), ...check.high.map(key => `${nutrientName(key,reference.mono)} ${t('high')}.`)];
  const holds = [...check.alerts].sort((a,b) => Number(b.id === 'suspect') - Number(a.id === 'suspect'))
    .map(a => `${a.feed ? feedName(a.feed) : t('mixtureRisk')}. ${pick(a.text)}`);
  const urgent = reference.reasons.includes('healthReview') ? [t('vetNowText')] : [];
  const words = [...urgent, ...holds, profileLine(), t(resultTab === 'planner' ? 'planVet' : status), ...reference.reasons.map(t), ...gaps, ...list].join('. ').slice(0, 3500);
  if (window.PashuAudio) return window.PashuAudio.speak(words, language);
  const voice = window.speechSynthesis?.getVoices().find(item => item.lang.toLowerCase().startsWith(language));
  if (!voice) return note('unavailableAudio');
  const utterance = new SpeechSynthesisUtterance(words);
  utterance.voice = voice;
  utterance.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function goRation(nextStep) {
  step = nextStep;
  view = 'ration';
  message = '';
  render(true);
}

function act(key) {
  switch (key) {
    case 'example': return seedExample();
    case 'profile': return goRation('profile');
    case 'current': return goRation('current');
    case 'picker-all':
      dialog.showAll = true;
      document.querySelector('#picker-results').innerHTML = searchable(dialog.query,dialog.group,'picker');
      return document.querySelector('[data-pick]')?.focus();
    case 'listen': return speak();
    case 'close': return closeModal();
    case 'save':
      resumeFocus = '[data-action="save"]';
      dialog = {type:'save'};
      return render();
    case 'back-picker':
    case 'label':
      dialog.type = key === 'label' ? 'label' : 'picker';
      return render();
    case 'custom-seed':
      if (draft.custom.length && !window.confirm(t('savedReopen'))) return;
      draft.custom = copy(draft.current);
      persist();
      return render();
    case 'stock-seed':
      draft.stock.push(...draft.current.filter(row => !draft.stock.some(existing => existing.id === row.id))
        .map(row => ({...row, max:row.qty})));
      resultPlan = null;
      persist();
      return render();
    default:
      if (!key.startsWith('pick-')) return;
      resumeFocus = `[data-action="${key}"]`;
      dialog = {type:'picker', group:'all', query:'', destination:key.slice(5)};
      return render();
  }
}

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.view) { view = data.view; message = ''; return render(true); }
  if (data.action) return act(data.action);
  if (data.species) {
    if (draft.profile.species === data.species) return;
    speciesDrafts[draft.profile.species] = draft;
    draft = speciesDrafts[data.species] ?? blankDraft();
    draft.profile.species = data.species;
    if (data.species === 'pig' && !speciesDrafts.pig) draft.profile.sex = 'group';
    resultPlan = null;
    persist();
    render();
    return document.querySelector(`[data-species="${data.species}"]`)?.focus();
  }
  if (data.birdUse) {
    const profile = draft.profile;
    if (!profile.monoStage?.startsWith(data.birdUse)) profile.monoStage = '';
    profile.birdUse = data.birdUse;
    persist();
    render();
    return document.querySelector(`[data-bird-use="${data.birdUse}"]`)?.focus();
  }
  if (data.result) {
    resultTab = data.result;
    message = '';
    render();
    return document.querySelector(`[data-result="${resultTab}"]`)?.focus();
  }
  if (data.health) {
    const reference = targets(draft.profile);
    const check = data.health === 'planner' ? resultPlan?.check : assess(draft[data.health],catalog,reference);
    if (!check) return;
    resumeFocus = `[data-health="${data.health}"]`;
    dialog = {type:'health',sheep:reference.species === 'sheep',alerts:[...check.alerts].sort((a,b) =>
      Number(b.id === 'suspect') - Number(a.id === 'suspect') || Number(b.level === 'hold') - Number(a.level === 'hold'))};
    return render();
  }
  if (data.pick) return addRow(data.pick, dialog.destination);
  if (data.remove) {
    const [key, i] = data.remove.split(':');
    draft[key].splice(Number(i),1);
    resultPlan = null;
    persist();
    return render();
  }
  if (data.open !== undefined) {
    if ((draft.current.length || draft.profile.weight != null) && !window.confirm(t('savedReopen'))) return;
    const item = saved[Number(data.open)];
    draft = copy(item.draft);
    resultTab = item.resultTab;
    resultPlan = resultTab === 'planner' ? plan(draft.stock,catalog,targets(draft.profile),draft.current,draft.method) : null;
    persist();
    return goRation('results');
  }
  if (data.delete !== undefined && window.confirm(t('deleteConfirm'))) {
    saved.splice(Number(data.delete),1);
    persist();
    return render();
  }
});

app.addEventListener('input', event => {
  const el = event.target;
  if (el.dataset.search) {
    if (el.dataset.search === 'picker') {
      dialog.query = el.value;
      document.querySelector('#picker-results').innerHTML = searchable(el.value,dialog.group,'picker');
    } else {
      libraryQuery = el.value;
      document.querySelector('#library-results').innerHTML = searchable(el.value,libraryGroup,'library');
    }
    return;
  }
  if (el.tagName === 'SELECT') return;
  if (el.dataset.profile) {
    draft.profile[el.dataset.profile] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? number(el.value) : el.value;
    resultPlan = null;
    persist();
  }
  if (el.dataset.row) {
    const [key, i, field] = el.dataset.row.split(':');
    const row = draft[key][i];
    const value = number(el.value);
    row[field] = value != null && field === 'qty' && row.unit === 'g' ? value / 1000 : value;
    const total = app.querySelector(`[data-total="${key}"]`);
    if (total) total.textContent = mixTotal(key);
    if (key !== 'current') document.querySelector('#analysis-result')?.replaceChildren();
    if (key === 'stock') resultPlan = null;
    persist();
  }
});

app.addEventListener('change', event => {
  const el = event.target;
  if (el.id === 'language') { language = el.value; persist(); return render(); }
  if (el.id === 'method') { draft.method = el.value; resultPlan = null; persist(); return render(); }
  if (el.dataset.profile === 'concern') {
    render();
    return document.querySelector('[data-profile="concern"]')?.focus();
  }
  if (el.id === 'library-species' || el.id === 'library-flagged') {
    if (el.id === 'library-species') librarySpecies = el.value;
    else libraryFlagged = el.checked;
    document.querySelector('#library-results').innerHTML = searchable(libraryQuery,libraryGroup,'library');
    return;
  }
  if (el.dataset.profile && el.tagName === 'SELECT') {
    const field = el.dataset.profile;
    const profile = draft.profile;
    profile[field] = el.value;
    if (field === 'sex') {
      if (profile.species === 'pig') {
        const male = ['male','castrated'].includes(el.value);
        if ((male && Object.hasOwn(PIG_SOW_STAGES,profile.monoStage)) || (!male && profile.monoStage === 'pigAdultMale')) {
          profile.monoStage = '';
        }
      }
      if ((profile.maleStage === 'breeding' && el.value !== 'male') || (profile.maleStage === 'working' && el.value !== 'castrated')) {
        profile.maleStage = 'maintenance';
      }
    }
    resultPlan = null;
    persist();
    if (['stage','monoStage','sex','maleStage'].includes(field)) {
      render();
      document.querySelector(`[data-profile="${el.dataset.profile}"]`)?.focus();
    }
  }
  if (el.dataset.row && el.tagName === 'SELECT') {
    const [key,i,field] = el.dataset.row.split(':');
    draft[key][i][field] = el.value;
    resultPlan = null;
    persist();
    render();
    document.querySelector(`[data-row="${el.dataset.row}"]`)?.focus();
  }
  if (el.dataset.group === 'picker') {
    dialog.group = el.value;
    document.querySelector('#picker-results').innerHTML = searchable(dialog.query,el.value,'picker');
  } else if (el.dataset.group === 'library') {
    libraryGroup = el.value;
    document.querySelector('#library-results').innerHTML = searchable(libraryQuery,el.value,'library');
  }
});

function showResult() {
  message = '';
  render();
  document.querySelector('#analysis-result')?.scrollIntoView({block:'start'});
}

app.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  const reference = targets(draft.profile);
  switch (form.id) {
    case 'profile-form':
      if (reference.error) return note(reference.error);
      return goRation('current');
    case 'current-form':
      if (!draft.current.length) return note('invalidRows');
      resultTab = 'current';
      return goRation('results');
    case 'custom-form':
      if (!draft.custom.length) return note('invalidRows');
      return showResult();
    case 'stock-form':
      resultPlan = plan(draft.stock,catalog,reference,draft.current,draft.method);
      if (resultPlan.status === 'found') return showResult();
      render();
      return note(resultPlan.status === 'infeasible' ? 'noPlan' : resultPlan.status);
    case 'lab-form': {
      const fields = new FormData(form);
      const name = fields.get('name').trim();
      if (!name) return;
      const base = FEEDS.find(feed => feed.id === fields.get('basedOn'));
      const alertIds = new Set(['unknown',...(base?.alerts ?? [])]);
      const product = {id:rowId(), name:[name,name], group:base?.group ?? fields.get('group'), aliases:'', source:null,
        custom:true, form:fields.get('source').trim(), alerts:[...alertIds]};
      for (const key of ['dm','cp','me','ndf','ca','p','starch',...batchFields]) product[key] = number(fields.get(key));
      products.push(product);
      rebuildCatalog();
      return addRow(product.id,dialog.destination);
    }
    case 'save-form': {
      const name = new FormData(form).get('name').trim();
      if (!name) return;
      saved.unshift({id:rowId(), name, date:Date.now(), resultTab, draft:copy(draft)});
      persist();
      closeModal();
      return note(localAvailable ? 'savedNotice' : 'localStorageError');
    }
  }
});

app.addEventListener('invalid', event => {
  const details = event.target.closest('details:not([open])');
  if (details) details.open = true;
},true);

app.addEventListener('cancel', event => {
  if (event.target.id === 'app-modal') {
    event.preventDefault();
    closeModal();
  }
}, true);

window.pashuBack = () => {
  if (dialog) { closeModal(); return true; }
  if (view !== 'ration') { goRation(step); return true; }
  if (step === 'results') { goRation('current'); return true; }
  if (step === 'current') { goRation('profile'); return true; }
  return false;
};

rebuildCatalog();
render();

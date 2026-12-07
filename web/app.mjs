import {ALERTS, DATA_VERSION, FEEDS, GROUPS, NUTRIENTS, POLICY, SOURCES, SPECIES} from './data.mjs';
import {assess, feedAlerts, nutrientKeys, plan, targets} from './nutrition.mjs';
import {CHICKEN_STAGES, isMonogastric, MONO_METRICS, PIG_SOW_STAGES} from './monogastric.mjs';
import {HEALTH_STRINGS} from './health-strings.mjs';
import {STRINGS} from './strings.mjs';
import {escape, icon} from './ui.mjs';

const app = document.querySelector('#app');
const storageKey = 'pashu-aahar.v1';
const blankProfile = () => ({species:'buffalo', name:'', weight:null, estimatedWeight:false,
  stage:'lactating', monoStage:'', milk:null, fat:null, fresh:'unknown', pregnancy:'unknown', grazing:false, concern:false, recentChange:false});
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
const qtyUnit = () => t(batch() ? 'kgBatch' : 'kgDay');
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
    batch() ? p.monoStage && t(p.monoStage) : p.stage === 'lactating' && !SPECIES[p.species].earlyWeeks && p.milk != null
      ? `${fmt(p.milk)} ${t('milk').toLocaleLowerCase(language)}` : t(p.stage)].filter(Boolean).join(' · ');
}

function header() {
  const nav = [['ration','grid'],['library','leaf'],['saved','bookmark']];
  return `<header class="site-header"><div class="header-inner">
    <button class="brand" type="button" data-view="ration" aria-label="${t('brand')}"><img src="assets/feed.svg" alt="" width="42" height="42"><span><strong>${t('brand')}</strong><small>${t('dairy')}</small></span></button>
    <nav aria-label="${t('ration')}">${nav.map(([key,glyph]) => `<button type="button" data-view="${key}" ${view === key ? 'aria-current="page"' : ''}>${icon(glyph)}${t(key)}</button>`).join('')}</nav>
    <div class="language">${icon('globe')}<select id="language" aria-label="${t('language')}"><option value="en"${selected('en',language)}>English</option><option value="hi"${selected('hi',language)}>हिन्दी</option></select></div>
  </div></header>`;
}

function hero() {
  return `<section class="hero"><div class="hero-copy">
    <h1>${t('hero')}</h1><p>${t('heroText')}</p>
    ${action('example', t('example'), 'hero-button', 'next')}
  </div><img class="hero-photo" src="assets/buffalo-farm.webp" alt="${t('buffaloPhoto')}" width="1500" height="900"></section>`;
}

function stages() {
  const sequence = ['profile','current','results'];
  const active = sequence.indexOf(step);
  return `<ol class="stages">${sequence.map((key, i) => `<li><button type="button" data-step="${key}" ${active === i ? 'aria-current="step"' : ''} ${i > active ? 'disabled' : ''}>
    <span>${i < active ? icon('check') : i + 1}</span>${t(key)}
  </button></li>`).join('')}</ol>`;
}

function sectionTitle(title, body, glyph) {
  return `<div class="section-title"><span class="section-icon">${icon(glyph)}</span><div><h2>${t(title)}</h2><p>${t(body)}</p></div></div>`;
}

function actionCallout(key, urgent = false, feeds = []) {
  return `<div class="safety-callout ${urgent ? 'urgent' : ''}">${icon('alert')}<div><h3>${t(key)}</h3><p>${t(key + 'Text')}</p>
    ${feeds.length ? `<p><strong>${escape(feeds.join(', '))}</strong></p>` : ''}</div></div>`;
}

function profileForm() {
  const p = draft.profile;
  const species = SPECIES[p.species];
  const small = Boolean(species.earlyWeeks);
  const input = (key, label, props) => `<label class="field">${t(label)}<input data-profile="${key}" ${props} value="${escape(p[key])}"></label>`;
  const select = (key, label, options) => `<label class="field">${t(label)}<select data-profile="${key}">${options.map(([value,text]) =>
    `<option value="${value}"${selected(value,p[key])}>${text}</option>`).join('')}</select></label>`;
  const toggle = (key,label = key) => `<label class="checkbox"><input type="checkbox" data-profile="${key}"${checked(p[key])}> ${t(label)}</label>`;
  const milkBounds = p.species === 'cow' ? [3,7] : [4,10];
  const pregnancyOptions = [['unknown',t('unknown')],['none',t('none')],['early',t(small ? 'smallEarly' : 'early')],
    ...(small ? [['late',t(p.species === 'goat' ? 'smallLateGoat' : 'smallLateSheep')]]
      : (p.species === 'buffalo' ? [6,7,8,9] : [6,7,8]).map(value => [String(value), `${value} ${t('months')}`]))];
  const smallStages = small ? [['unknown',t('unknown')],['recent',t('recent')],
    ['established',`3–${species.earlyWeeks} ${t('weeksAfter')}`], ['lateLactation',`${species.earlyWeeks}+ ${t('overWeeks')}`]] : [];
  const phases = p.species === 'chicken' ? Object.keys(CHICKEN_STAGES) : ['pigGrowth',...Object.keys(PIG_SOW_STAGES)];
  const batchProfile = `${select('monoStage','monoStage',[['',t('choosePhase')],...phases.map(key => [key,t(key)])])}
    ${p.monoStage === 'pigGrowth' ? input('weight','weight','type="number" inputmode="decimal" min="5" max="135" step="any" placeholder="35" required') : ''}`;
  return `<section class="panel">
    ${sectionTitle('animalHeading','animalHint','cow')}
    ${draft.sample ? `<p class="notice neutral">${icon('info')}${t('useExample')}</p>` : ''}
    <form id="profile-form">
      <div class="animal-choices">${Object.keys(SPECIES).map(key => `<button type="button" class="animal-choice" data-species="${key}" aria-pressed="${p.species === key}">
        ${icon(key,'animal-icon')}<span>${t(key)}</span><span class="choice-mark">${p.species === key ? icon('check') : ''}</span>
      </button>`).join('')}</div>
      <div class="form-grid">${batch() ? batchProfile : `
        ${input('weight','weight',`type="number" inputmode="decimal" step="any" min="${species.weight[0]}" max="${p.stage === 'dry' ? species.dryMax : species.weight[1]}" placeholder="${species.exampleWeight}" required`)}
        ${select('stage',small ? 'smallStage' : 'stage',[['lactating',t('lactating')],['dry',t('dry')]])}
        ${select('pregnancy','pregnancy',pregnancyOptions)}
        ${p.stage === 'lactating' && small ? select('fresh','smallFresh',smallStages) : ''}
        ${p.stage === 'lactating' && !small ? `
          ${input('milk','milk',`type="number" inputmode="decimal" min="0.1" max="${POLICY.milkMax[p.species]}" step="any" placeholder="8" required`)}
          ${input('fat','fat',`type="number" inputmode="decimal" min="${milkBounds[0]}" max="${milkBounds[1]}" step="any" placeholder="${milkBounds.join('–')}" title="${t('fatHint')}"`)}
          ${select('fresh','fresh',[['unknown',t('unknown')],['established',t('established')],['recent',t('recent')]])}` : ''}
      `}</div>
      <div class="checkboxes">${toggle('concern',batch() ? 'groupConcern' : 'concern')}${toggle('grazing',batch() ? 'extraIntake' : 'grazing')}${batch() ? '' : toggle('recentChange')}</div>
      ${p.concern ? actionCallout('vetNow',true) : ''}
      <details class="profile-details" ${p.name || p.estimatedWeight ? 'open' : ''}><summary>${t('moreProfile')}</summary>
        ${input('name','animalName',`type="text" maxlength="50" placeholder="${t('nameHint')}"`)}${batch() ? '' : toggle('estimatedWeight')}
      </details>
      <div class="form-actions"><button class="button primary" type="submit">${t('next')}${icon('next')}</button></div>
    </form></section>`;
}

function rowsEditor(key) {
  const stock = key === 'stock';
  const rows = draft[key];
  const qtyKey = stock ? 'max' : 'qty';
  const qtyLabel = stock ? t('maxKg') : qtyUnit();
  return rows.length ? `<div class="edit-rows">${rows.map((row,i) => {
    const feed = catalog[row.id];
    if (!feed) return '';
    const alerts = feedAlerts(feed,draft.profile.species);
    const hasAlerts = alerts.length > 0 || row.condition !== 'normal';
    return `<div class="edit-row">
      <div class="feed-caption"><span class="feed-mark ${feed.group}">${icon(feed.group === 'fresh' ? 'leaf' : 'layers')}</span><div>
        <strong>${escape(feedName(feed))}</strong><small>${pick(GROUPS[feed.group])}</small>
        ${hasAlerts ? `<span class="feed-alert">${icon('alert')}${alerts.map(alert => escape(pick(alert.name))).concat(row.condition !== 'normal' ? [t('suspect')] : []).join(' · ')}</span>` : ''}
      </div><button class="icon-button" type="button" data-remove="${key}:${i}" aria-label="${escape(t('remove') + ' ' + feedName(feed))}">${icon('x')}</button></div>
      <label class="field">${qtyLabel}<input aria-label="${escape(feedName(feed) + ' ' + qtyLabel)}" data-row="${key}:${i}:${qtyKey}" type="number" min="0.001" max="${batch() ? 100000 : 150}" step="any" inputmode="decimal" value="${escape(row[qtyKey])}" required></label>
      <details class="row-details" ${row.condition !== 'normal' || (stock && draft.method === 'cost') ? 'open' : ''}>
        <summary>${t('rowDetails')}</summary><div class="form-grid">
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
    ${sectionTitle(batch() ? 'batchHeading' : 'dailyHeading',batch() ? 'batchHint' : 'dailyHint','layers')}
    <p class="profile-chip">${icon(draft.profile.species)}${escape(profileLine())}</p>
    ${SPECIES[draft.profile.species].earlyWeeks ? `<p class="short-note">${t('gramsTip')}</p>` : ''}
    ${draft.profile.concern ? actionCallout('vetNow',true) : suspect ? actionCallout('suspectAction',true) : ''}
    <form id="current-form">
      ${rowsEditor('current')}
      <div class="actions">${action('pick-current',t('addFeed'),'secondary','plus')}</div>
      <div class="form-actions">${action('profile',t('back'),'quiet','back')}<button type="submit" class="button primary">${t('checkRation')}${icon('next')}</button></div>
    </form>
  </section>`;
}

function nutrientTable(check, reference) {
  const mono = reference.mono;
  const unit = key => mono ? key === 'me' ? 'kcal/kg' : '%' : nutrientUnit(key);
  const refValue = key => {
    if (mono) {
      const value = reference.values[key];
      const prefix = Object.hasOwn(reference.standard.min,key) ? '≥ ' : Object.hasOwn(reference.standard.max,key) ? '≤ ' : '≈ ';
      return prefix + (Array.isArray(value) ? value.map(item => fmt(item)).join('–') : fmt(value));
    }
    if (key === 'dm') return `${fmt(reference.values.dm * POLICY.dryIntakeRange[0])}–${fmt(reference.values.dm * POLICY.dryIntakeRange[1])}`;
    return key === 'ndf' ? `${fmt(reference.values.ndf)}–${fmt(reference.maxNdf)}` : fmt(reference.values[key]);
  };
  return `<div class="table-wrap"><table class="nutrients"><thead><tr><th scope="col">${t('supply')}</th>
    <th scope="col">${t('reference')}</th><th scope="col">${t('status')}</th></tr></thead><tbody>
    ${(mono ? Object.keys(MONO_METRICS).filter(key => Object.hasOwn(reference.values,key)) : nutrientKeys).map(key => {
      const incomplete = check.incomplete.has(key);
      const amount = check.totals[key];
      const info = mono && Object.hasOwn(reference.standard.info ?? {},key);
      const level = incomplete ? 'unknownValue' : info ? 'monoReferenceOnly' : check.low.includes(key) ? 'low' : check.high.includes(key) ? 'high' : 'within';
      const known = mono && incomplete && check.knownShare[key] != null
        ? `<small class="coverage">${fmt(100 * check.knownShare[key],0)}% ${t('completeCoverage')}</small>` : '';
      return `<tr><th scope="row"><span>${nutrientName(key,mono)}</span><strong>${amount == null || (incomplete && amount === 0) ? '—' : `${incomplete ? '≥ ' : ''}${fmt(amount)} ${unit(key)}`}</strong>${known}</th>
        <td>${refValue(key)} <small>${unit(key)}</small></td><td><span class="state ${level}">${t(level)}</span></td></tr>`;
    }).join('')}</tbody></table></div>`;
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

function safetySection(check, reference) {
  const urgent = reference.reasons.includes('healthReview');
  const flagged = check.alerts.filter(alert => alert.id === 'suspect');
  const suspect = flagged.length > 0;
  const rumen = check.alerts.some(alert => ['rumenStarch','rumenChange'].includes(alert.id));
  const sheep = reference.species === 'sheep';
  const priority = check.alerts.filter(alert => alert.id !== 'suspect' && (alert.level === 'hold' || !alert.feed));
  const watches = check.alerts.filter(alert => alert.level !== 'hold' && alert.feed);
  const key = urgent ? 'vetNow' : suspect ? 'suspectAction' : check.hold || sheep ? 'holdAction' : rumen ? 'rumenAction' : '';
  if (!key && !watches.length) return '';
  return `<section class="safety-review" aria-label="${t('hazardsFirst')}">
    ${key ? actionCallout(key,urgent || suspect,[...new Set(flagged.map(alert => feedName(alert.feed)))]) : ''}
    ${sheep ? `<p class="safety-note">${t('sheepCopper')}</p>` : ''}
    ${priority.length ? alertCards(priority) : ''}
    ${watches.length ? `<details class="insight"><summary>${icon('info')}${t('hazardMore')} (${watches.length})</summary><div>${alertCards(watches)}</div></details>` : ''}
  </section>`;
}

function costSummary(check, reference, mode) {
  if (check.cost == null) return `<p class="basis-note">${t('costMissing')}</p>`;
  const mono = reference.mono;
  const perKg = mono ? check.cost / check.mixKg : null;
  const previous = mode === 'current' ? null : assess(draft.current,catalog,reference);
  const priorCost = previous?.cost == null ? null : mono ? previous.cost / previous.mixKg : previous.cost;
  const delta = priorCost == null ? null : (perKg ?? check.cost) - priorCost;
  return `<div class="cost-detail">
    <p class="cost">${icon('wallet')}${t(mono ? 'batchCost' : 'actualCost')} <strong>₹${fmt(check.cost)}</strong>
      ${mono ? `<small>₹${fmt(perKg)} ${t('costKg')}</small>` : ''}</p>
    ${delta == null ? '' : `<p>${t('costChange')} <strong>${delta < -0.005 ? '−' : delta > 0.005 ? '+' : ''}₹${fmt(Math.abs(delta))}</strong> ${mono ? t('costKg') : ''}</p>`}
  </div>`;
}

function showCheck(check, reference, mode) {
  if (check.empty) return '';
  const review = check.hold || check.incomplete.size || reference.reasons.length || check.alerts.some(alert => !alert.feed);
  const changes = check.low.length || check.high.length;
  const subtitle = reference.mono ? check.incomplete.size ? 'monoMissing' : 'monoGuide'
    : mode === 'planner' ? 'reviewMix' : check.hold ? 'checkHold' : check.incomplete.size ? 'checkMissing' :
    reference.reasons.length ? reference.reasons[0] : check.alerts.some(alert => alert.id === 'rumenStarch') ? 'rumenActionText' : changes ? 'checkGap' : 'checkModeled';
  const tips = [];
  if (check.low.some(key => ['ndf','forageNdf','roughage'].includes(key))) tips.push('forageAdvice');
  if (check.low.some(key => ['me','cp'].includes(key))) tips.push('denseAdvice');
  if (check.low.some(key => ['ca','p'].includes(key))) tips.push('mineralAdvice');
  if (check.high.includes('ndf')) tips.push('bulkyAdvice');
  return `<div class="result-body">
    ${safetySection(check,reference)}
    <div class="verdict ${review || changes ? 'caution' : 'good'}">
      <span>${icon(review || changes ? 'alert' : 'check')}</span><div>
        <h3>${t(reference.mono ? 'batchNutrition' : mode === 'planner' ? 'planVet' : review ? 'needsReview' : changes ? 'needsChange' : 'modeled')}</h3>
        <p>${t(subtitle)}</p>
      </div>
    </div>
    ${reference.reasons.filter(key => key !== subtitle && key !== 'healthReview').map(key => `<p class="notice warning">${icon('alert')}${t(key)}</p>`).join('')}
    ${mode !== 'current' ? showMix(check,mode) : ''}
    ${reference.assumptions.filter(key => key !== 'dryReference').map(key => `<div class="notice neutral">${icon('info')}${t(key)}${key === 'fatEstimate' ? ' ' + fmt(reference.milkFat) + '%' : ''}</div>`).join('')}
    ${costSummary(check,reference,mode)}
    ${reference.mono ? `<p class="basis-note">${t(reference.species === 'pig' ? 'pigBasis' : 'chickenBasis')}</p>` : ''}
    ${nutrientTable(check, reference)}
    ${!reference.mono && check.starch != null ? `<p class="basis-note">${t('modeledStarch')} <strong>${fmt(check.starch)}%</strong></p>` : ''}
    ${!reference.mono && !check.hold && !reference.reasons.length && tips.length ? `<div class="next-advice"><h3>${t('whatNow')}</h3><ul>${tips.map(key => `<li>${t(key)}</li>`).join('')}</ul></div>` : ''}
    ${portions(check)}
    <details class="insight"><summary>${icon('info')}${t('modelSources')}</summary><div>
      <p>${t(reference.mono ? (reference.species === 'pig' ? 'pigBasis' : 'chickenBasis') : 'basisText')}</p><p>${t('estimated')}</p>
      ${reference.assumptions.map(key => `<p>${t(key)}${key === 'fatEstimate' ? ' ' + fmt(reference.milkFat) + '%' : ''}</p>`).join('')}
      <p class="reference-links">${reference.sources.map(key => sourceLink(key)).join('<br>')}</p>
    </div></details>
    <div class="actions">${action('listen',t('listen'),'secondary','speaker')}${action('save',t('save'),'secondary','bookmark')}</div>
  </div>`;
}

function showMix(check,mode) {
  const before = {};
  draft.current.forEach(row => { before[row.id] = (before[row.id] ?? 0) + (row.qty || 0); });
  const after = {};
  check.portions.forEach(({row}) => { after[row.id] = (after[row.id] ?? 0) + row.qty; });
  const ids = new Set([...Object.keys(after), ...Object.keys(before)].filter(id => catalog[id]));
  return `<div class="mix-list"><h3>${t(mode === 'planner' ? 'candidateAmounts' : 'recordedMix')}</h3>${batch() ? `<p>${t('mixedWeight')} · ${quantity(check.mixKg)} ${nutrientUnit('dm')}</p>` : ''}${[...ids].map(id => {
    const amount = after[id] ?? 0;
    const change = amount - (before[id] ?? 0);
    return `<div><span><b>${escape(feedName(catalog[id]))}</b>
       <small>${amount && !batch() ? `${t('currentDelta')} ${change > 0 ? '+' : ''}${quantity(change)} ${nutrientUnit('dm')}` : amount ? '' : t('notInMix')}</small></span>
       <strong>${quantity(amount)} <small>${qtyUnit()}</small></strong></div>`;
  }).join('')}</div>`;
}

function customForm() {
  return `<form id="custom-form"><div class="subheading"><h3>${t(batch() ? 'monoCompare' : 'customHeading')}</h3><p>${t(batch() ? 'monoCustomHelp' : 'customHelp')}</p></div>
    <div class="actions">${action('custom-seed',t('useCurrent'),'secondary','layers')}${action('pick-custom',t('addFeed'),'secondary','plus')}</div>
    ${rowsEditor('custom')}
    <div class="actions"><button class="button primary" type="submit">${t('checkRation')}${icon('next')}</button></div>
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
    <div class="result-heading"><div><p class="profile-chip">${icon(draft.profile.species)}${escape(profileLine())}</p><h2>${t('resultHeading')}</h2></div>
    ${action('profile',t('edit'),'quiet','edit')}</div>
    <div class="tabs" aria-label="${t('results')}">${(reference.mono ? ['current','custom'] : ['current','custom','planner']).map(key => `<button type="button" data-result="${key}" aria-pressed="${key === resultTab}">${t(key)}</button>`).join('')}</div>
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
  const rows = Object.values(catalog).map(feed => ({feed,alerts:feedAlerts(feed,species)}))
    .filter(({feed,alerts}) => {
      if (group !== 'all' && group !== feed.group) return false;
      if (use === 'library' && libraryFlagged && !alerts.length) return false;
      const combined = [...feed.name,feed.aliases,feed.form,...GROUPS[feed.group],...alerts.flatMap(alert => alert.name)]
        .join(' ').toLowerCase().normalize('NFC');
      return terms.every(term => combined.includes(term));
    });
  return rows.length ? `<div class="catalog-list">${rows.map(({feed,alerts}) => use === 'library' ? `<details class="catalog-card">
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
        <span><strong>${escape(feedName(feed))}</strong><small>${pick(GROUPS[feed.group])}${alerts.length ? ' · ' + t('safety') : ''}</small></span>${icon('plus')}</button>`).join('')}</div>`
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
  const title = dialog.type === 'label' ? 'labHeading' : dialog.type === 'save' ? 'save' : 'addFeed';
  let body;
  if (dialog.type === 'label') {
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
    ${view === 'ration' ? stages() : ''}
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
  if (data.step) return goRation(data.step);
  if (data.action) return act(data.action);
  if (data.species) {
    if (draft.profile.species === data.species) return;
    speciesDrafts[draft.profile.species] = draft;
    draft = speciesDrafts[data.species] ?? blankDraft();
    draft.profile.species = data.species;
    resultPlan = null;
    persist();
    render();
    return document.querySelector(`[data-species="${data.species}"]`)?.focus();
  }
  if (data.result) { resultTab = data.result; message = ''; return render(); }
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
    draft[key][i][field] = number(el.value);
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
    draft.profile[el.dataset.profile] = el.value;
    resultPlan = null;
    persist();
    if (['stage','monoStage'].includes(el.dataset.profile)) {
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

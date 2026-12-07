import {POLICY} from './data.mjs';

export function comparisonBounds(reference, key) {
  const value = reference.values[key];
  if (value == null) return null;
  if (reference.mono) {
    if (Object.hasOwn(reference.standard.min,key)) return {min:value};
    if (Object.hasOwn(reference.standard.max,key)) return {max:value};
    return {guide:value};
  }
  if (key === 'dm') return reference.screenOnly ? {guide:value}
    : {min:value * POLICY.dryIntakeRange[0],max:value * POLICY.dryIntakeRange[1]};
  if (key === 'ndf') return {min:value,max:reference.maxNdf};
  if (!reference.screenOnly && key === 'me') return {min:value,max:value * POLICY.energyUpper};
  if (!reference.screenOnly && key === 'cp') return {min:value,max:value * POLICY.proteinUpper};
  return {min:value};
}

export function comparison(check, reference, key) {
  const bounds = comparisonBounds(reference,key);
  const incomplete = check.incomplete.has(key);
  const total = check.totals[key];
  const amount = Number.isFinite(total) && !(incomplete && total === 0) ? total : null;
  const status = incomplete ? 'Missing' : bounds?.guide != null || bounds == null ? 'Guide'
    : check.low.includes(key) ? 'Low' : check.high.includes(key) ? 'High' : 'Within';
  return {bounds, incomplete, amount, status};
}

// Round the visual coordinates only. The comparison above always uses the full precision.
export function chartPositions({amount, bounds, incomplete}) {
  const guide = Number.isFinite(bounds?.guide) ? bounds.guide : null;
  const upper = bounds?.max ?? bounds?.min ?? guide ?? 0;
  const limit = Math.max(upper,amount ?? 0,Number.EPSILON) * 1.13;
  const percent = value => value == null ? null : Math.round(value * 1000 / limit) / 10;
  return {
    fill:incomplete ? null : percent(amount),
    min:percent(bounds?.min ?? guide),
    max:percent(bounds?.max),
  };
}

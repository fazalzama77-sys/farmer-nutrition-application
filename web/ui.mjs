const icons = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  leaf:'<path d="M3 20c3-6 7-9 12-12M7 16C2 7 13 4 21 4c0 8-3 17-14 12Z"/>',
  bookmark:'<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>',
  next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  cow:'<path d="M7 8c-2-1-3-3-3-5 2 1 4 1 5 3m8 2c2-1 3-3 3-5-2 1-4 1-5 3M7 9l-3 2 2 4 2-1m9-5 3 2-2 4-2-1M7 11c0-3 2-5 5-5s5 2 5 5l-1 6a4 4 0 0 1-8 0l-1-6Z"/><path d="M10 17h.01m4 0h.01"/>',
  buffalo:'<path d="M8 8C3 8 1 4 3 2c0 4 4 5 6 3m7 3c5 0 7-4 5-6 0 4-4 5-6 3M7 10 4 12l3 2m10-4 3 2-3 2M8 9c0-2 2-4 4-4s4 2 4 4l1 7a5 5 0 0 1-10 0l1-7Z"/><path d="M10 17h.01m4 0h.01"/>',
  goat:'<path d="M8 8C7 5 8 3 9.5 2M16 8c1-3 0-5-1.5-6M7.5 9c-2.1-.3-3.1-1-4.5-2-.3 2.2 1.4 4.7 4.4 4.9M16.5 9c2.1-.3 3.1-1 4.5-2 .3 2.2-1.4 4.7-4.4 4.9M7.5 10c.2-3 8.8-3 9 0l-1 5a3.6 3.6 0 0 1-7 0l-1-5Zm4.5 8.3 .1 3.7m-2.6-10h.01m5 0h.01"/>',
  sheep:'<path d="M7 8A2.7 2.7 0 0 1 7.8 3a3 3 0 0 1 4.2-.5 3 3 0 0 1 4.2.5A2.7 2.7 0 0 1 17 8m-9 1c-2.5-.6-4.8.4-4.8 2.4 0 1.3 2 2.3 4.3 1.3M16 9c2.5-.6 4.8.4 4.8 2.4 0 1.3-2 2.3-4.3 1.3M8 8.5c1.9 1.3 6.1 1.3 8 0l.3 6.1A4.5 4.5 0 0 1 12 20a4.5 4.5 0 0 1-4.3-5.4l.3-6.1Zm1.7 4.1h.01m4.6 0h.01M11 16.5h2"/>',
  chicken:'<path d="M5 12c3 1 6 0 7-3l.6-2A3.3 3.3 0 0 1 19 8l2 1-2 1c0 5-3 8-7 8S5 16 4 12l-.8-2.6L5 12Zm10-6-.6-2M17 5l1-2M10 18v3m4-3v3m3-13h.01"/>',
  pig:'<path d="M5 8 4 4c2 0 3.5 1 4.5 2.4a11 11 0 0 1 7 0C16.5 5 18 4 20 4l-1 4c1.4 1.2 2 2.7 2 4.5C21 17 17 20 12 20S3 17 3 12.5C3 11 3.8 9.2 5 8Z"/><ellipse cx="12" cy="15" rx="4" ry="2.6"/><path d="M10.5 15h.01m3 0h.01M8 11h.01m8 0h.01"/>',
  egg:'<path d="M19 13.5a7 7 0 0 1-14 0C5 9.9 8.2 3 12 3s7 6.9 7 10.5ZM8 14c0 1.6 1 2.9 2.5 3.4"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  alert:'<path d="M10.3 4.5 2.8 18a1.3 1.3 0 0 0 1.1 2h16.2a1.3 1.3 0 0 0 1.1-2L13.7 4.5a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  speaker:'<path d="M3 9v6h4l5 4V5L7 9H3Zm13 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
  search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  flask:'<path d="M9 3h6m-5 0v7l-6 8a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-8V3m-6 12h8"/>',
  edit:'<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4"/>',
  dots:'<path d="M4 12h.01m8 0h.01m8 0h.01" stroke-width="3"/>',
  wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8V6l13-3v3m5 6h-6v4h6m-4-2h.01"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 4-9 5-9-5"/>',
};

export const icon = (name, className = '') => `<svg class="icon ${className}" viewBox="0 0 24 24"
  fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? icons.info}</svg>`;

export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[c]));

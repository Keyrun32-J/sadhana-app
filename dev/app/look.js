// Icons of the menu, and the colours that the drawings share with app.css. Change the look there
const ICON = {
  lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  today: '<path fill="currentColor" fill-opacity=".28" d="M4 10.800 12 4l8 6.800V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9.500 20v-5h5v5"/>', course: '<path fill="currentColor" fill-opacity=".28" d="M12 7C10 5.300 7 4.800 3.500 5v13.200c3.500-.2 6.500.3 8.500 1.800 2-1.500 5-2 8.500-1.800V5C17 4.800 14 5.300 12 7z"/><path d="M12 7v13"/>',
  practice: '<rect fill="currentColor" fill-opacity=".28" x="8.800" y="3" width="6.400" height="11.500" rx="3.200"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', tuner: '<path fill="currentColor" fill-opacity=".28" d="M3.500 17.500a8.500 8.500 0 0 1 17 0z"/><path d="M12 17.500 15.500 11"/>',
};
ICON.songs = '<path d="M9 17.500V6.500L20 4v11.500"/><circle fill="currentColor" fill-opacity=".28" cx="6.300" cy="17.500" r="2.700"/><circle fill="currentColor" fill-opacity=".28" cx="17.300" cy="15.500" r="2.700"/>';
const icon = (k) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
ICON.progress = '<path d="M4 20h16"/><path fill="currentColor" fill-opacity=".28" d="M5 16.500 9.500 12l3.500 3L20 7v9.500z" stroke="none"/><path d="M5 16.500 9.500 12l3.500 3L20 7M15.500 7H20v4.500"/>'; ICON.face = '<circle cx="12" cy="8.500" r="3.800"/><path d="M4.800 20c.8-4 3.600-6 7.200-6s6.400 2 7.200 6"/>'; ICON.shut = '<path d="M7 7l10 10M17 7 7 17"/>';
ICON.play = '<path d="M7 4.6v14.8L19.5 12z" fill="currentColor"/>'; ICON.left = '<path d="M15 5l-7 7 7 7"/>'; ICON.tick = '<path d="M5 12.5l4.6 4.6L19 7.5"/>'; ICON.set = '<path d="M4 8h9M18 8h2M4 16h2M11 16h9"/><circle cx="15.5" cy="8" r="2.4"/><circle cx="8.5" cy="16" r="2.4"/>';
ICON.down = '<path d="M6 9.5l6 6 6-6"/>';
// three soft layers of a wave closed into a circle, with n crests: the sign of a stage, or of a kind of practice
const glyph = (n) => `<svg class="glyph" viewBox="0 0 100 100" aria-hidden="true">${[46, 36, 25].map((r, j) => `<path fill="#fff" fill-opacity=".5" d="M${Array.from({ length: 72 }, (_, i) => { const q = i / 36 * Math.PI, d = r * (1 - .1 + .1 * Math.sin(n * q + j * 1.7)); return `${(50 + d * Math.cos(q)).toFixed(1)} ${(50 + d * Math.sin(q)).toFixed(1)}`; }).join('L')}z"/>`).join('')}</svg>`;
// light or dark. Auto follows the phone. The choice stands in Settings; index.html sets it before the first paint
let OK, SUN, SUNT, INK, SOFT, VOICE, FAR; const MODES = { light: 'Light', dark: 'Dark', auto: 'Auto' }, dusk = matchMedia('(prefers-color-scheme:dark)');
let MODE = 'dark'; // the new journey is drawn for the evening only (way.css). To bring the choice back: read 'sadhana-mode' here and in index.html, and put modeRow() into Settings
const paintMode = () => {
  const r = document.documentElement; r.dataset.mode = MODE === 'auto' ? (dusk.matches ? 'dark' : 'light') : MODE; const c = getComputedStyle(r); [OK, SUN, SUNT, INK, SOFT, VOICE, FAR] = ['ok', 'sun', 'sunt', 'ink', 'soft', 'voice', 'bad'].map((n) => c.getPropertyValue('--' + n).trim());
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', r.dataset.mode === 'light' ? '#bfe0fc' : '#1a2750'); window.SadhanaPhone?.look?.(r.dataset.mode === 'light'); // the bars of an Android phone, from version 1.2
};
paintMode();
// the new look opens as a circle from the button b, where the browser can do that. Not in Safari's engine: a test browser with it crashed there
const setMode = (m, b) => {
  MODE = m; try { localStorage.setItem('sadhana-mode', m); } catch (e) {} const r = document.documentElement, was = r.dataset.mode;
  const go = () => { paintMode(); if (r.dataset.mode !== was && !les) home(); document.querySelectorAll('[data-md]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.md === m)); };
  const same = m === 'auto' ? (dusk.matches ? 'dark' : 'light') === was : m === was; if (same || !b || !document.startViewTransition || /^Apple/.test(navigator.vendor) || matchMedia('(prefers-reduced-motion:reduce)').matches) return go();
  const q = b.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(go).ready.then(() => r.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};
dusk.addEventListener('change', () => { if (MODE === 'auto') { paintMode(); if (!les) home(); } });
const modeRow = () => `<div class="lang" role="group" aria-label="Look">${Object.entries(MODES).map(([k, t]) => `<button type="button" data-md="${k}" aria-pressed="${MODE === k}">${t}</button>`).join('')}</div>`;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-md]'); if (b) setMode(b.dataset.md, b); });
const FONT = 'Inter,-apple-system,BlinkMacSystemFont,Inter,system-ui,"Noto Sans","Noto Sans Devanagari",sans-serif';


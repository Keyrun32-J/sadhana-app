// The language of the app: English, Hindi or Marathi. The app is written in English. When another language is chosen, every text that comes onto the page
// is looked up in words.js and replaced before it is painted, so the rest of the code only knows English. Loaded before everything else but config.js.
// New English words need a line in words.js: node tests/lang.cjs lists the ones that have none. What has no line stays English.
// To keep something as it is (a name, what a person wrote), put translate="no" on it.
const LANGS = { en: 'English', hi: 'हिन्दी', mr: 'मराठी' };
let LANG = 'en', langAsk = true; try { LANG = localStorage.getItem('sadhana-lang') || 'en'; langAsk = !localStorage.getItem('sadhana-lang'); const l = new URLSearchParams(location.search).get('l'); if (langAsk && Object.hasOwn(LANGS, l)) { langAsk = false; localStorage.setItem('sadhana-lang', LANG = l); } } catch (e) {} // langAsk: nobody has chosen yet, so the welcome asks
 if (!LANGS[LANG]) LANG = 'en';
document.documentElement.lang = LANG;
if (LANG !== 'en') document.write('<script src="words.js"><\/script>');

const T = (() => {
  // a line of words.js: English|Hindi|Marathi. {n} stands for a number, {k} for a key of the harmonium, {} for anything; {1}, {2} put them into the translation
  const NOTE = { Sa: 'सा', Re: 'रे', Ga: 'ग', Ma: 'म', Pa: 'प', Dha: 'ध', Ni: 'नि', re: 'रे॒', ga: 'ग॒', dha: 'ध॒', ni: 'नि॒' }, LETTER = { S: 'सा', R: 'रे', G: 'ग', M: 'म', P: 'प', D: 'ध', N: 'नि' };
  const ONE = '(?:(?:[Kk]omal |[Tt]ivra )?(?:Sa|Re|Ga|Ma|Pa|Dha|Ni|re|ga|dha|ni))', LINE = new RegExp(`^${ONE}(?:(?:, | )${ONE})*(?: \\.\\.\\.)?$`);
  let exact, forms, from = null, memo = new Map(); const missed = new Set();
  const read = () => {
    if (from === LANG || !window.WORDS) return; from = LANG; memo = new Map(); exact = new Map(); forms = []; const col = LANG === 'mr' ? 2 : 1;
    for (const l of WORDS.split('\n')) {
      const p = l.split('|'); if (p.length !== 3) continue; if (!/\{[nk]?\}/.test(p[0])) { exact.set(p[0], p[col]); continue; }
      const re = p[0].replace(/[.*+?^$()[\]\\]/g, '\\$&').replace(/\{n\}/g, '(₹?-?\\d[\\d.,:]*)').replace(/\{k\}/g, '([A-G][#♯]?\\d?)').replace(/\{\}/g, '(.+?)'); forms.push([new RegExp(`^${re}$`), p[col], p[0].replace(/\{[nk]?\}/g, '').length]);
    }
    forms.sort((a, b) => b[2] - a[2]); // the form with the most words of its own comes first
  };
  const notes = (s) => s.replace(/[Kk]omal /g, 'कोमल ').replace(/[Tt]ivra /g, 'तीव्र ').replace(/\b(Sa|Re|Ga|Ma|Pa|Dha|Ni|re|ga|dha|ni)\b/g, (m) => NOTE[m]);
  const flip = (s) => (s[0] === s[0].toUpperCase() ? s[0].toLowerCase() : s[0].toUpperCase()) + s.slice(1);
  const find = (s) => {
    if (exact.has(s)) return exact.get(s); if (LINE.test(s)) return notes(s); if (exact.has(flip(s))) return exact.get(flip(s));
    for (const [re, to] of forms) { const m = re.exec(s); if (m) return to.replace(/\{(\d)\}/g, (_, i) => look(m[i]) ?? m[i]); }
    if (s.includes('; ')) { const q = s.replace(/\.$/, '').split('; ').map(look); if (q.every((x) => x != null)) return q.join('; ') + (s.endsWith('.') ? (LANG === 'hi' ? '।' : '.') : ''); }
    const parts = s.match(/[^.?!]+(?:[.?!]+|$)(?:\s|$)*/g); if (parts?.length > 1 && parts.join('') === s) for (let i = parts.length - 1; i; i--) { const a = look(parts.slice(0, i).join('').trim()), b = a == null ? a : look(parts.slice(i).join('').trim()); if (b != null) return a + ' ' + b; }
    if (/[^.]\.$/.test(s) && !/\. /.test(s)) { const q = look(s.slice(0, -1)); if (q != null) return q + (LANG === 'hi' ? '।' : '.'); }
    return null;
  };
  const look = (s) => { if (!/[A-Za-z]/.test(s)) return s; if (memo.has(s)) return memo.get(s); if (memo.size > 4000) memo.clear(); const r = find(s); memo.set(s, r); return r; };
  const T = (s, quiet) => {
    if (LANG === 'en' || !window.WORDS || typeof s !== 'string' || !/[A-Za-z]/.test(s)) return s; read(); const k = s.replace(/\s+/g, ' ').trim(), r = look(k);
    if (r == null) { if (!quiet && /[A-Za-z]{2}/.test(k)) missed.add(k); return s; } return s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
  };

  // ---- the page
  const was = new WeakMap(), ATTR = ['aria-label', 'placeholder', 'alt', 'title', 'aria-valuetext'], SKIP = 'script,style,textarea,[translate="no"]'; // was: the English of what has been replaced
  const text = (n) => {
    const p = n.parentElement; if (!p || p.closest(SKIP)) return; const w = was.get(n), en = w && w[1] === n.data ? w[0] : n.data; // w[1] !== n.data: the app has written something new
    const to = p.classList.contains('nt') ? (LANG === 'en' ? en : LETTER[en.trim()] || NOTE[en.trim()] || en) : T(en); if (to === en) was.delete(n); else was.set(n, [en, to]); if (n.data !== to) n.data = to;
  };
  const attrs = (e) => { for (const a of ATTR) { const v = e.getAttribute(a); if (v === null || e.closest(SKIP)) continue; const all = was.get(e) || {}, w = all[a], en = w && w[1] === v ? w[0] : v, to = T(en); all[a] = [en, to]; was.set(e, all); if (v !== to) e.setAttribute(a, to); } };
  const walk = (n) => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; attrs(n); const w = document.createTreeWalker(n, 5); for (let x; x = w.nextNode();) x.nodeType === 3 ? text(x) : attrs(x); };
  const eye = new MutationObserver((L) => { if (LANG !== 'en' && window.WORDS) { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'attributes') attrs(m.target); else text(m.target); eye.takeRecords(); } });
  eye.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  // drawings
  const C = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'measureText']) { const old = C[f]; C[f] = function (s, ...a) { return old.call(this, T(s), ...a); }; }
  // dates: the names of days and months. The digits stay 0 to 9
  for (const f of ['toLocaleDateString', 'toLocaleString']) { const old = Date.prototype[f]; Date.prototype[f] = function (l, o) { return old.call(this, LANG !== 'en' && /^en/.test(l || 'en') ? LANG + '-IN-u-nu-latn' : l, o); }; }
  T.page = () => { walk(document.documentElement); eye.takeRecords(); };
  if (LANG !== 'en') document.addEventListener('DOMContentLoaded', T.page); // what was on the page before this file
  T.missed = missed;
  T.en = (n) => { const x = was.get(n); return x && x[1] === n.data ? x[0] : n.data; }; // the English of one piece of text
  T.said = (e) => { if (!e) return ''; let s = ''; const w = document.createTreeWalker(e, 4); for (let n; n = w.nextNode();) { const x = was.get(n); s += x && x[1] === n.data ? x[0] : n.data; } return s; };
  return T;
})();
const said = T.said; // the English of what an element says: use it instead of textContent when the app compares its own words

// ---- the choice: on the welcome and in Settings
const langRow = () => `<div class="lang" role="group" aria-label="Language" translate="no">${Object.entries(LANGS).map(([k, t]) => `<button type="button" data-lang="${k}" lang="${k}" aria-pressed="${LANG === k}">${t}</button>`).join('')}</div>`;
const setLang = async (k) => {
  if (k === LANG) try { localStorage.setItem('sadhana-lang', k); } catch (e) {} if (k === LANG || !LANGS[k]) return;
  if (k !== 'en' && !window.WORDS) { const ok = await new Promise((r) => { const s = document.createElement('script'); s.src = 'words.js'; s.onload = () => r(1); s.onerror = () => { s.remove(); r(0); }; document.head.append(s); }); if (!ok) return; }
  LANG = k; try { localStorage.setItem('sadhana-lang', k); } catch (e) {} document.documentElement.lang = k;
  if (!les) home(); if ($('hi').open) hello(); T.page(); document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === k)); phonePlan();
  (document.querySelector('dialog[open] [aria-pressed="true"][data-lang]') || document.body).focus({ preventScroll: true });
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) { e.stopPropagation(); setLang(b.dataset.lang); } }, true);

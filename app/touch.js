// How the app feels under the finger. An iPhone and an Android phone each get what their owners know from other apps: touch.css has the looks, by html[data-os].
// Everything else, lessons and sound included, is the same. To see the other one on any device: add ?os=android or ?os=ios to the address
const OS = /[?&]os=(ios|android)/.exec(location.search)?.[1] || (window.SADHANA_APK || /Android/.test(navigator.userAgent) ? 'android' : 'ios');
document.documentElement.dataset.os = OS;
// ---- sliders: the part before the handle is filled
const fillRange = (e) => e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min || 1));
{
const still = matchMedia('(prefers-reduced-motion:reduce)'), SPRING = 'cubic-bezier(.3,1.35,.45,1)';
const fillAll = (n) => { if (n.nodeType === 1) { if (n.matches('input[type=range]')) fillRange(n); else n.querySelectorAll('input[type=range]').forEach(fillRange); } };
document.addEventListener('input', (e) => { if (e.target.type === 'range') fillRange(e.target); }, true);
new MutationObserver((L) => { for (const m of L) m.addedNodes.forEach(fillAll); }).observe(document.body, { childList: true, subtree: true }); fillAll(document.body);
// ---- switches and choices glide from the old place to the new one, also when the page is drawn again
const GROUP = '.lang,.len', keyOf = (b) => (b.id ? '#' + b.id : [...b.attributes].filter((a) => a.name.startsWith('data-')).map((a) => `[${a.name}="${a.value}"]`)[0]);
const glide = (b, from) => { const r = b.getBoundingClientRect(); if (still.matches || !r.width || Math.abs(from.x - r.x) < 2) return; b.animate([{ transform: `translateX(${from.x - r.x}px) scaleX(${from.width / r.width})` }, { transform: 'none' }], { duration: 420, easing: SPRING, pseudoElement: '::before' }); };
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('button'), g = b?.closest(GROUP), sw = b?.matches('.sw'); if (!g && !sw) return; const k = keyOf(b), was = b.getAttribute('aria-pressed'), old = g?.querySelector('[aria-pressed=true]'), from = old && (old.lift || old.getBoundingClientRect()); if (!k) return;
  setTimeout(() => { const n = document.querySelector(k); if (!n || n.getAttribute('aria-pressed') === was) return; if (from) glide(n, from);
    else if (sw && !still.matches) n.animate([{ transform: `translateX(${was === 'true' ? 20 : -20}px) scaleX(1.25)` }, { transform: 'none' }], { duration: 320, easing: SPRING, pseudoElement: '::after' }); });
}, true);
// ---- slide a finger along the menu or a choice, and let go where you want to be
let drag = null, eat = 0;
document.addEventListener('pointerdown', (e) => { const g = e.target.closest?.('#nav,' + GROUP); drag = g && e.isPrimary && !e.button ? { g, x: e.clientX, y: e.clientY, on: false } : null; }, true);
document.addEventListener('pointermove', (e) => {
  if (!drag) return; const { g } = drag; if (!g.isConnected) return void (drag = null); if (!drag.on) { if (Math.abs(e.clientX - drag.x) < 9) return; drag.on = true; g.classList.add('drag'); }
  const L = [...g.querySelectorAll('button')], q = g.getBoundingClientRect(), p = L.find((b) => b.matches('[aria-current],[aria-pressed=true]')); if (!p) return; const w = p.offsetWidth, x = Math.max(q.x + 4, Math.min(q.right - w - 4, e.clientX - w / 2));
  drag.to = L.find((b) => { const r = b.getBoundingClientRect(); return e.clientX >= r.x && e.clientX < r.right; }) || (e.clientX < q.x + q.width / 2 ? L[0] : L.at(-1));
  if (g.id === 'nav') { const d = $('drop'); d.style.left = x - q.x + (w - d.offsetWidth) / 2 + 'px'; } else { p.style.setProperty('--dx', x - p.getBoundingClientRect().x + 'px'); p.lift = { x, width: w }; }
  for (const b of L) b.classList.toggle('here', b === drag.to);
}, true);
const letGo = (e) => {
  const d = drag; drag = null; if (!d?.on) return; d.g.classList.remove('drag'); const p = d.g.querySelector('[aria-current],[aria-pressed=true]'); for (const b of d.g.querySelectorAll('.here')) b.classList.remove('here');
  eat = Date.now(); setTimeout(() => { const at = p?.lift; eat = 0; if (e.type === 'pointerup' && d.to?.isConnected && d.to !== p) d.to.click(); else if (d.g.id === 'nav') dock(); else if (at && p.isConnected) glide(p, at); if (p) { p.style.removeProperty('--dx'); delete p.lift; } }, 30);
};
document.addEventListener('pointerup', letGo, true); document.addEventListener('pointercancel', letGo, true);
document.addEventListener('click', (e) => { if (eat && Date.now() - eat < 30 && e.isTrusted) { e.stopPropagation(); e.preventDefault(); } }, true);
// ---- pull a sheet down to close it. Not while something typed would be lost
{
  const d = document.getElementById('sheet'); let s = null;
  const inside = (n) => { for (; n && n !== d.parentNode; n = n.parentElement) if (n.scrollTop > 0) return true; return false; };
  d.addEventListener('touchstart', (e) => { const t = e.touches[0]; s = e.touches.length > 1 || e.target.closest('input,textarea,.lang,.len') || inside(e.target) ? null : { x: t.clientX, y: t.clientY, at: Date.now(), dy: 0 }; }, { passive: true });
  d.addEventListener('touchmove', (e) => {
    if (!s) return; const t = e.touches[0], dy = t.clientY - s.y; if (!s.on) { if (dy < -4 || Math.abs(t.clientX - s.x) > 12) return void (s = null); if (dy < 7) return; s.on = true; }
    if (e.cancelable) e.preventDefault(); s.dy = Math.max(0, dy); d.style.transform = `translateY(${s.dy}px)`;
  }, { passive: false });
  const end = () => {
    if (!s?.on) return void (s = null); const { dy, at } = s, typed = [...d.querySelectorAll('input:not([type=range]),textarea')].some((x) => x.value !== x.defaultValue), shut = !typed && (dy > 130 || (dy > 40 && dy / (Date.now() - at) > .5)); s = null;
    const back = () => { d.style.transform = ''; if (!still.matches) d.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 380, easing: SPRING }); }; if (!shut) return back();
    const done = () => { d.click(); d.style.transform = ''; }; if (still.matches) return done(); d.animate([{ transform: `translateY(${dy}px)` }, { transform: `translateY(${d.offsetHeight}px)` }], { duration: 200, easing: 'ease-in' }).finished.then(done, done); d.style.transform = `translateY(${d.offsetHeight}px)`;
  };
  d.addEventListener('touchend', end); d.addEventListener('touchcancel', end);
}
if (OS === 'ios') {
  // the name of the page moves into a bar of glass at the top when the page scrolls. A tap on it goes back up
  const bar = document.createElement('button'); bar.id = 'tb'; bar.tabIndex = -1; bar.setAttribute('aria-hidden', 'true'); document.body.append(bar); bar.onclick = () => scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });
  const see = () => { const on = scrollY > 54; if (on && !bar.classList.contains('on')) { const t = $('home').querySelector('.top h1')?.textContent || 'Sadhana'; if (bar.textContent !== t) bar.textContent = t; } bar.classList.toggle('on', on); };
  addEventListener('scroll', see, { passive: true });
  // back: a swipe from the left edge, on pages that have a Back button. Safari has its own swipe, so only from the Home Screen icon
  if (navigator.standalone) { let x = null, y; addEventListener('touchstart', (e) => { const t = e.touches[0]; x = t.clientX < 26 && !document.querySelector('dialog[open],#les:not([hidden])') ? t.clientX : null; y = t.clientY; }, { passive: true }); addEventListener('touchend', (e) => { const t = e.changedTouches[0]; if (x !== null && t.clientX - x > 80 && Math.abs(t.clientY - y) < 60) document.querySelector('.bk1')?.click(); x = null; }); }
} else {
  // a wave of light from the finger
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest?.('button'); if (!b || b.disabled || still.matches || b.matches('.sw,.key,#keys *') || getComputedStyle(b).position === 'static') return; const r = b.getBoundingClientRect(), R = Math.hypot(r.width, r.height), i = document.createElement('i'), w = document.createElement('i'); i.className = 'rip'; w.style.cssText = `left:${e.clientX - r.x - R}px;top:${e.clientY - r.y - R}px;width:${2 * R}px;height:${2 * R}px`; i.append(w); b.append(i); setTimeout(() => i.remove(), 600);
  }, true);
}
}

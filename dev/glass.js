// The look of the website: light and dark, the bending glass of the bar, and what moves while the page is scrolled. The flower on top is bloom.js
{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement, bar = $('header'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, dusk = matchMedia('(prefers-color-scheme:dark)');

  // ---- light and dark. The new look opens as a circle from the button. Until somebody chooses, the page follows the phone
  const paint = (m) => { root.dataset.mode = m; bar.dataset.mode = m; $('meta[name=theme-color]')?.setAttribute('content', m === 'dark' ? '#101b46' : '#a9d6fb'); };
  paint(root.dataset.mode);
  $('#mode').onclick = (e) => {
    const m = root.dataset.mode === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('sadhana-mode', m); } catch (x) {}
    if (calm || !document.startViewTransition || /^Apple/.test(navigator.vendor)) return paint(m);
    const q = $('#mode').getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => paint(m)).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };
  dusk.addEventListener('change', () => { let m; try { m = localStorage.getItem('sadhana-mode'); } catch (x) {} if (!m) paint(dusk.matches ? 'dark' : 'light'); });

  // ---- the bar bends what lies behind its edge, like thick glass: a picture tells the browser how far to move each point. Chromium only, others keep the frosted glass
  if (/Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)')) {
    const EDGE = 24, POWER = 70; let last = '';
    const bend = () => {
      const w = bar.offsetWidth, h = bar.offsetHeight; if (!w || last === w + 'x' + h) return; last = w + 'x' + h;
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), r = Math.min(parseFloat(getComputedStyle(bar).borderTopLeftRadius) || 0, h / 2);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = i + .5 - Math.max(r, Math.min(w - r, i + .5)), dy = j + .5 - Math.max(r, Math.min(h - r, j + .5)), l = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - Math.max(0, r - l) / EDGE) ** 2, o = (j * w + i) * 4; im.data[o] = 128 - dx / l * k * 127; im.data[o + 1] = 128 - dy / l * k * 127; im.data[o + 2] = 128; im.data[o + 3] = 255; }
      g.putImageData(im, 0, 0); $('#lens')?.closest('svg').remove();
      document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lens" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/><feDisplacementMap in="b" in2="m" scale="${POWER}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
      bar.style.backdropFilter = 'url(#lens) saturate(1.6)';
    };
    new ResizeObserver(bend).observe(bar);
  }

  // ---- what comes in as it is reached
  const seen = new IntersectionObserver((L) => L.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('seen'); seen.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.up').forEach((e) => seen.observe(e));

  // ---- the sections that stand still while the page moves on: --p goes from 0 to 1. Nothing is drawn while nothing changes
  const T = $$('[data-p]'), hero = $('.hero'), how = $('.how'), modes = $('.modes'), steps = $$('.steps>div'), scr = $$('.stack .scr'); let last = -1, still = null;
  if (T.length) {
    addEventListener('resize', () => { last = -1; still = null; });
    const frame = (t) => {
      requestAnimationFrame(frame); const y = scrollY;
      if (y !== last) {
        // the chat button steps aside while reading on, and where the contact buttons are; scrolling back brings it back
        if (last >= 0 && Math.abs(y - last) > 2) root.classList.toggle('down', y > last); root.classList.toggle('there', $('#contact').getBoundingClientRect().top < innerHeight * .8);
        last = y; root.classList.toggle('first', y < innerHeight * .4); for (const s of T) { const b = s.getBoundingClientRect(), way = b.height - innerHeight; s.p = way > 0 ? Math.max(0, Math.min(1, -b.top / way)) : 0; s.style.setProperty('--p', s.p.toFixed(4)); }
        const k = Math.min(2, Math.floor(how.p * 3)); steps.forEach((e, i) => { e.classList.toggle('on', i === k); e.classList.toggle('past', i < k); }); scr.forEach((e, i) => e.classList.toggle('on', i % 3 === k));
      }
      const m = modes.getBoundingClientRect(), w = m.top < 40 && m.bottom > 40 ? (modes.p < .79 ? 'light' : 'dark') : root.dataset.mode; if (bar.dataset.mode !== w) bar.dataset.mode = w;
      if (typeof Bloom !== 'undefined' && Bloom && hero.p < 1) { const now = root.dataset.mode + hero.p; if (!calm || still !== now) { still = now; Bloom.draw(t, hero.p, root.dataset.mode === 'dark', calm); } }
    };
    requestAnimationFrame(frame);
  }
}

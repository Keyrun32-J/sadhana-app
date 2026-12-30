// The look of the website: light and dark, the bending glass of the bar, and the flower on top (bloom.js). The page scrolls as the browser scrolls it: nothing here moves with it
{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement, bar = $('header'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, dusk = matchMedia('(prefers-color-scheme:dark)');

  // ---- light and dark. Until somebody chooses, the page follows the phone
  let under = () => root.dataset.mode; // the look of what lies behind the bar
  const paint = (m) => { root.dataset.mode = m; bar.dataset.mode = under(); $('meta[name=theme-color]')?.setAttribute('content', m === 'dark' ? '#101b46' : '#a9d6fb'); };
  paint(root.dataset.mode);
  $('#mode').onclick = () => { const m = root.dataset.mode === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('sadhana-mode', m); } catch (x) {} paint(m); };
  dusk.addEventListener('change', () => { let m; try { m = localStorage.getItem('sadhana-mode'); } catch (x) {} if (!m) paint(dusk.matches ? 'dark' : 'light'); });

  // ---- the bar bends what lies behind its edge, like thick glass: a picture tells the browser how far to move each point. Chromium on a computer only: it is heavy to draw while scrolling, so phones and other browsers keep the frosted glass
  if (/Chrome\//.test(navigator.userAgent) && matchMedia('(hover:hover) and (pointer:fine)').matches && CSS.supports('backdrop-filter', 'url(#a)')) {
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

  const hero = $('.hero'), halves = $$('.half'), contact = $('#contact');
  if (hero) {
    // ---- the bar takes the look of the light or the dark half when it lies over one
    under = () => halves.find((h) => { const b = h.getBoundingClientRect(); return b.top < 43 && b.bottom > 43; })?.dataset.mode || root.dataset.mode;
    // ---- the chat button makes room for the download on top and for the contact buttons below (phones, site.css)
    let moved = -1e9; const look = () => { const m = under(); if (bar.dataset.mode !== m) bar.dataset.mode = m; root.classList.toggle('first', scrollY < innerHeight * .4); root.classList.toggle('there', contact.getBoundingClientRect().top < innerHeight * .8); };
    addEventListener('scroll', () => { moved = performance.now(); look(); }, { passive: true }); addEventListener('resize', look); look();
    // ---- the flower turns slowly while it is seen, and rests while the page is being scrolled, so that scrolling stays smooth
    if (typeof Bloom !== 'undefined' && Bloom) {
      let on = true, still = ''; new IntersectionObserver((L) => { on = L[L.length - 1].isIntersecting; }).observe(hero);
      const frame = (t) => { requestAnimationFrame(frame); const now = root.dataset.mode + innerWidth + 'x' + innerHeight; if (on && (still !== now || (!calm && performance.now() - moved > 150))) { still = now; Bloom.draw(t, 0, root.dataset.mode === 'dark', calm); } };
      requestAnimationFrame(frame);
    }
  }
}

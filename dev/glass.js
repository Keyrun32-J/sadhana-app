// The look of the website: light and dark, the flower on top (bloom.js), and a soft glide for the mouse wheel. Nothing on the page changes with the scroll
{
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement, bar = $('header'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, dusk = matchMedia('(prefers-color-scheme:dark)');

  // ---- light and dark. Until somebody chooses, the page follows the phone
  let under = () => root.dataset.mode; // the look of what lies behind the bar
  const paint = (m) => { root.dataset.mode = m; bar.dataset.mode = under(); $('meta[name=theme-color]')?.setAttribute('content', m === 'dark' ? '#101b46' : '#a9d6fb'); };
  paint(root.dataset.mode);
  $('#mode').onclick = () => { const m = root.dataset.mode === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('sadhana-mode', m); } catch (x) {} paint(m); };
  dusk.addEventListener('change', () => { let m; try { m = localStorage.getItem('sadhana-mode'); } catch (x) {} if (!m) paint(dusk.matches ? 'dark' : 'light'); });

  const hero = $('.hero'), halves = $$('.half'), contact = $('#contact');
  if (hero) {
    // ---- the bar takes the look of the light or the dark half when it lies over one
    under = () => halves.find((h) => { const b = h.getBoundingClientRect(); return b.top < 43 && b.bottom > 43; })?.dataset.mode || root.dataset.mode;
    // ---- the chat button makes room for the download on top and for the contact buttons below (phones, site.css)
    let moved = -1e9; const look = () => { const m = under(); if (bar.dataset.mode !== m) bar.dataset.mode = m; root.classList.toggle('first', scrollY < innerHeight * .4); root.classList.toggle('there', contact.getBoundingClientRect().top < innerHeight * .8); };
    addEventListener('scroll', () => { moved = performance.now(); look(); }, { passive: true }); addEventListener('resize', look); look();
    // ---- the flower turns slowly while it is seen, and rests while the page is being scrolled, so that scrolling stays smooth
    if (typeof Bloom !== 'undefined' && Bloom) {
      let on = true, still = '', clock = 0, was = 0; new IntersectionObserver((L) => { on = L[L.length - 1].isIntersecting; }).observe(hero);
      // its own clock, so that it goes on from where it rested instead of jumping
      const frame = (t) => { requestAnimationFrame(frame); const now = root.dataset.mode + innerWidth + 'x' + innerHeight, go = !calm && performance.now() - moved > 150; if (on && go) clock += Math.min(50, t - was); was = t; if (on && (go || still !== now)) { still = now; Bloom.draw(clock, 0, root.dataset.mode === 'dark', calm); } };
      requestAnimationFrame(frame);
    }
  }

  // ---- a mouse wheel moves a page in steps; here the page glides after it. Touch screens, touchpads, keys and the scroll bar stay the browser's own, and so does everything for people who asked for less motion
  if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let to = 0, mid = 0, at = 0, id = 0, was = 0; const stop = () => { cancelAnimationFrame(id); id = 0; };
    const step = (t) => {
      if (Math.abs(scrollY - at) > 2) return stop(); // something else moved the page: let it
      const k = 1 - Math.exp(-Math.max(0, Math.min(34, t - was)) / 65); was = t; mid += (to - mid) * k; at += (mid - at) * k; // twice, so that it also starts softly
      if (Math.abs(to - at) < .6 && Math.abs(to - mid) < .6) at = to;
      scrollTo({ top: at, behavior: 'instant' }); if (at === to) return stop(); id = requestAnimationFrame(step);
    };
    addEventListener('wheel', (e) => {
      const wheel = e.deltaMode === 1 || (e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && Math.abs(e.deltaY) >= 50); // a touchpad sends small, uneven steps
      if (!wheel || e.deltaX || e.ctrlKey || e.shiftKey || e.defaultPrevented || e.target.closest?.('dialog,#help,textarea')) return stop();
      e.preventDefault(); if (!id) { at = mid = to = scrollY; was = performance.now(); }
      to = Math.max(0, Math.min(root.scrollHeight - innerHeight, to + e.deltaY * (e.deltaMode === 1 ? 36 : 1))); if (!id) id = requestAnimationFrame(step);
    }, { passive: false });
    for (const k of ['pointerdown', 'keydown', 'resize', 'hashchange']) addEventListener(k, stop);
  }
}

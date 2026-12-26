// The flower: one living picture of the sound. It breathes with the harmonium, and the line around it is the voice.
// Every <canvas class="str"> is drawn from here while it can be seen. data-m says how:
// idle: at rest on a page. drone: always sounds. play: follows the practice screen through Str.at and Str.sing. join: the voice finds the note.
const Str = (() => {
  const all = document.getElementsByClassName('str'), root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)');
  const mem = new WeakMap(), live = { k: 0, amp: 0, at: 0, c: null, ok: false };
  let last = 0;
  const COL = [['#ffc27a', '#ffe3bd'], ['#f2a071', '#ffd9b8'], ['#7fb8f5', '#cfe6ff'], ['#e58a8a', '#ffd3c4'], ['#ffd9a0', '#fff']];

  function draw(cv, s, now, dt) {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1), m = cv.dataset.m, age = now - s.t0;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); s.rest = false; }
    if (s.rest) return;
    let amp = 0.2, k = 0, off = null, ok = false;
    if (m === 'idle') { amp = 0.6 + 0.25 * Math.sin(age * 0.9); if (age > 60) s.rest = true; }
    else if (m === 'drone') amp = 0.75;
    else if (m === 'join') { amp = 0.6; ok = age > 2; off = 160 * Math.exp(-age * 1.9); }
    else { k = live.k; amp = now - live.at < 0.3 ? live.amp : 0.25; off = live.c; ok = live.ok; }
    if (still.matches && m === 'idle') { amp = 0.7; s.rest = true; }
    const ease = (from, to, sec) => from + (to - from) * (1 - Math.exp(-dt / sec));
    s.amp = ease(s.amp, amp, 0.25); s.k = ease(s.k, k, 0.1); s.show = ease(s.show, off === null ? 0 : 1, 0.12); s.ok = ease(s.ok, off !== null && ok ? 1 : 0, 0.2);
    if (off !== null) s.off = m === 'join' ? off : ease(s.off, off, 0.06);

    // a higher note lifts the flower and opens it. In tune, its petals settle into one calm circle
    const g = cv.getContext('2d'), t = still.matches ? 0 : now, big = m === 'idle' ? 0.4 : 0.36, R = Math.min(w, h) * big * (0.94 + 0.08 * s.amp), cx = w / 2, cy = h / 2 - s.k * h * 0.004, deep = (0.008 + 0.02 * s.amp) * (1 - 0.75 * s.ok);
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    COL.forEach(([a, b], j) => {
      const turn = (j % 2 ? -1 : 1) * t * (0.1 + j * 0.03) + j * 1.3, size = R * (1.12 - j * 0.1), G = g.createRadialGradient(cx - size * 0.3, cy - size * 0.4, size * 0.05, cx, cy, size * 1.15);
      G.addColorStop(0, b); G.addColorStop(1, a); g.fillStyle = G; g.globalAlpha = j === 4 ? 0.7 : 0.5; g.beginPath();
      for (let i = 0; i <= 96; i++) { const q = i / 96 * Math.PI * 2, d = size * (1 + deep * Math.sin(6 * q + turn * 6) + deep * 0.4 * Math.sin(3 * q - turn * 4)); g.lineTo(cx + d * Math.cos(q), cy + d * Math.sin(q)); }
      g.fill();
    });
    // the voice: a line around the flower, above it when the voice is high and below when it is low
    if (s.show > 0.02) {
      s.away = ease(s.away, ok ? 0 : 1, 0.1); const y = cy - Math.tanh(s.off / 130) * R * 0.5 * s.away;
      g.globalAlpha = s.show; g.strokeStyle = ok ? OK : VOICE; g.lineWidth = 5; g.beginPath();
      for (let i = 0; i <= 96; i++) { const q = i / 96 * Math.PI * 2, d = R * 1.04 * (1 + 0.035 * s.away * Math.sin(8 * q + t * 9)); g.lineTo(cx + d * Math.cos(q), y + d * Math.sin(q)); }
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  function frame() {
    let seen = false;
    if (root.dataset.skin === 'res' && !document.hidden) {
      const now = performance.now() / 1000, dt = Math.min(0.05, now - last); last = now;
      for (const cv of all) {
        if (!cv.clientWidth) { mem.delete(cv); continue; }
        let s = mem.get(cv);
        if (!s) mem.set(cv, s = { t0: now, amp: 0.2, k: 0, ok: 0, off: 0, show: 0, away: 1, rest: false });
        draw(cv, s, now, dt); if (!s.rest) seen = true;
      }
    }
    if (seen) requestAnimationFrame(frame); else setTimeout(() => requestAnimationFrame(frame), 250);
  }
  frame();
  return {
    // the note that sounds now, in semitones from Sa (null between notes), and how strongly
    at(k, amp) { if (k !== null) live.k = k; live.amp = amp; live.at = performance.now() / 1000; },
    // the voice, in cents from that note, or null when nobody sings
    sing(c, ok) { live.c = c; live.ok = !!ok; },
  };
})();

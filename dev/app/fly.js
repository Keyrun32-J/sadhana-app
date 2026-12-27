// The second way to see a lesson: flying notes. The notes come from the right and pass a line, each at the height of its pitch, and a ball
// flies up and down with the melody and the voice. It is drawn on the lesson's own card where there is one, and in place of the keys where there is none.
const flying = () => S.see === 'fly';
const flown = { past: [], was: null, lo: 0, hi: 12, y: null, gy: null, heard: [], at: 0 };
const ease = (a, b, k) => (a === null || Math.abs(b - a) > 60 ? b : a + (b - a) * k);
const ball = (g, x, y, r, col, solid) => {
  if (solid) { g.fillStyle = col + '38'; g.beginPath(); g.arc(x, y, r * 2, 0, 7); g.fill(); const f = g.createRadialGradient(x - r * .35, y - r * .4, 0, x, y, r); f.addColorStop(0, '#ffffff'); f.addColorStop(.55, col); f.addColorStop(1, col); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  else { g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
};
const rung = (g, n, y, w, main, name = true) => { g.strokeStyle = main ? SUN + '80' : INK + '26'; g.lineWidth = main ? 1.6 : 1; g.beginPath(); g.moveTo(48, y); g.lineTo(w, y); g.stroke(); if (name) mark(g, n, 25, y + 5, 14, main ? SUN : SOFT); };
const drawFly = (g, w, h) => {
  const F = flown, { L, T, bt, after } = view, now = view.still ? T + view.freeze * bt : ear(), t = (now - T) / bt;
  // a line that is over flies on to the left while the next one comes in
  if (F.was && F.was !== view && !view.still && !F.was.still && (F.was.L !== L || Math.abs(F.was.T - T) > .5)) F.past = [...F.past.filter((v) => v.bt === bt && now - v.T < (v.L.beats + 6) * bt), F.was].slice(-3); if (view.still) F.past = []; F.was = view;
  const all = [...L.n, ...(after?.L.n || [])], lo = Math.min(...all.map((n) => n.s)), hi = Math.max(...all.map((n) => n.s), lo + 5), words = view.how === 'words'; F.lo += (lo - F.lo) * .09; F.hi += (hi - F.hi) * .09;
  const x0 = Math.max(96, w * .3), min = Math.min(...L.n.map((n) => n.b)), ppb = clamp(30 / min, 52, 88), top = 40, bot = h - (words ? 42 : 24), X = (b) => x0 + (b - t) * ppb, Y = (s) => bot - (s - F.lo) / (F.hi - F.lo) * (bot - top), XT = (q) => x0 + (q - now) / bt * ppb;
  const names = new Map(L.n.map((n) => [n.s, n])); const told = []; for (const [s, n] of [...names].sort((a, b) => (b[1].k === 'S') - (a[1].k === 'S') || a[0] - b[0])) { const free = told.every((y) => Math.abs(y - Y(s)) > 17); if (free) told.push(Y(s)); rung(g, n, Y(s), w, n.k === 'S', free); } // a name only where there is room for it
  g.save(); g.beginPath(); g.rect(48, 0, w - 48, h); g.clip(); view.box = [];
  g.fillStyle = INK + '12'; g.fillRect(48, 0, x0 - 48, h);
  const lineOf = (v, dim) => {
    const o = (v.T - T) / bt; v.L.n.forEach((n, i) => {
      const a = X(n.at + o) + 2, z = X(n.at + n.b + o) - 2; if (z < 40 || a > w) return; const y = Y(n.s), on = v === view && t >= n.at && t < n.at + n.b, got = v.hit?.[i], col = got ? OK : on ? SUN : INK, H = on ? 20 : 15;
      if (n.at && n.bar !== v.L.n[i - 1].bar) { g.strokeStyle = INK + '24'; g.lineWidth = 1; g.beginPath(); g.moveTo(a - 2, 6); g.lineTo(a - 2, h - 6); g.stroke(); }
      if (v === view) view.box.push({ n, a, z, y }); g.globalAlpha = dim ? .5 : z < x0 && !got ? .55 : 1; if (on) { g.fillStyle = col + '40'; g.beginPath(); g.roundRect(a - 5, y - H / 2 - 5, z - a + 10, H + 10, 15); g.fill(); }
      g.fillStyle = on || got ? col : INK + '59'; g.beginPath(); g.roundRect(a, y - H / 2, z - a, H, H / 2); g.fill(); g.strokeStyle = '#ffffffb3'; g.lineWidth = 1.2; g.stroke();
      if (v.how === 'aa') g.globalAlpha *= .7; mark(g, n, (a + z) / 2, y - (n.oct < 0 ? 21 : 'rgdn'.includes(n.k) ? 18 : 15), 15, on ? SUN : got ? OK : INK);
      if (words && n.w) { g.font = `600 16px ${FONT}`; g.fillStyle = on ? SUN : INK; g.fillText(n.w === '-' ? '–' : n.w, (a + z) / 2, y + 28); } g.globalAlpha = 1;
    });
  };
  for (const v of F.past) lineOf(v, 1); if (after && !view.still) lineOf({ ...after, how: view.how }, 1); lineOf(view);
  g.strokeStyle = INK + '99'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, 6); g.lineTo(x0, h - 6); g.stroke();
  for (const v of [...F.past, view]) trail(g, v.p, XT, Y, now - 9, 1e9);
  // the ball: apricot leads with the melody, the voice has its own
  const n = L.n.find((q) => t < q.at + q.b) || after?.L.n[0] || L.n.at(-1), v = view.p.at(-1), here = v && now - v[0] < .3; F.gy = ease(F.gy, Y(n.s), .22); ball(g, x0, clamp(F.gy, 12, h - 12), here ? 14 : 11, SUN, view.play && !here && t >= 0);
  if (here) { F.y = ease(F.y, clamp(Y(v[1]), 12, h - 12), .45); ball(g, x0, F.y, 10, v[2] ? OK : VOICE, 1); } else F.y = null; g.restore();
};
// parts without a line of their own: what sounds, and the voice, as they pass
const flyFrame = () => {
  if (!flying() || !ec || $('pause').dataset.on || $('lane')) return; const c = pen('fly'); if (!c) return; const [g, w, h] = c, F = flown, now = ear(), secret = ['quiz', 'ear'].includes(cur?.k), on = amp > .5 && !secret, last = F.heard.at(-1);
  if (on) { if (last && last.s === ampK && now - last.z < .25) last.z = now; else F.heard.push({ s: ampK, a: now, z: now }); } F.heard = F.heard.filter((q) => now - q.z < 9 && q.a <= now + 1); if (F.heard.length > 60) F.heard.splice(0, 20);
  const s0 = secret ? 0 : ampK, lo = Math.min(-2, s0 - 1), hi = Math.max(7, s0 + 1), x0 = w * .72, k = x0 / 8, Y = (s) => h - 14 - (s - lo) / (hi - lo) * (h - 32), X = (q) => x0 + (q - now) * k;
  for (const [s, key] of [[0, 'S'], [7, 'P'], ...(hi > 11 ? [[12, 'S']] : [])]) rung(g, { k: key, oct: s === 12 ? 12 : 0 }, Y(s), w, !s);
  g.save(); g.beginPath(); g.rect(48, 0, w - 48, h); g.clip(); for (const q of F.heard) { g.fillStyle = SUN + (q === last ? 'ff' : '80'); g.beginPath(); g.roundRect(X(q.a), Y(q.s) - 6, Math.max(4, X(q.z) - X(q.a)), 12, 6); g.fill(); }
  F.p ??= []; let v = V === null || !hearing ? null : V; if (v !== null) { v = secret ? v : s0 + fold(v, s0); while (v > hi + 1) v -= 12; while (v < lo - 1) v += 12; F.p.push([now, v, !secret && Math.abs(v - s0) < .5]); } F.p = F.p.filter((q) => now - q[0] < 9 && q[0] <= now + 1); trail(g, F.p, X, Y, 0, 1e9);
  g.strokeStyle = INK + '66'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, 4); g.lineTo(x0, h - 4); g.stroke();
  if (!secret) { F.gy = ease(F.gy, Y(s0), .22); ball(g, x0, F.gy, v === null ? 9 : 12, SUN, on && v === null); } if (v !== null) ball(g, x0, clamp(Y(v), 9, h - 9), 8, F.p.at(-1)[2] ? OK : VOICE, 1); g.restore();
};
// the switch over the keys
ICON.keys = '<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><path d="M9.200 12v7M14.800 12v7"/><path d="M7.600 5h3.200v7H7.600zM13.200 5h3.200v7h-3.200z" fill="currentColor"/>'; ICON.fly = '<path d="M3 16h5M9.500 10h5M16 5.500h5" stroke-width="3.400"/><circle cx="17" cy="16" r="2.700" fill="currentColor"/>';
const seeing = () => { $('les').classList.toggle('fly', flying()); $('see').innerHTML = [['keys', 'Keys'], ['fly', 'Notes']].map(([k, t]) => `<button data-see="${k}" aria-pressed="${flying() === (k === 'fly')}" aria-label="${k === 'fly' ? 'Show flying notes' : 'Show the keyboard'}">${icon(k)}${t}</button>`).join(''); };
$('see').onclick = (e) => { const b = e.target.closest('[data-see]'); if (!b) return; S.see = b.dataset.see; save(); seeing(); flown.past = []; $('see').querySelector(`[data-see=${S.see}]`).focus({ preventScroll: true }); drawKeys(); };

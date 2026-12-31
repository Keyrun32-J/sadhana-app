// The practice screens of stages 2 to 6: lines to sing, beat cycles, ear quizzes, the ladder of notes and the performance.
// Times here are on the lesson clock, clk(), which runs with the sound, so voice, tabla and picture stay together.
const clk = () => ec.currentTime * SPEED;
// the clock of the sound moves in jumps: a phone makes its sound in pieces of up to a tenth of a second. Pictures that follow it directly jump too. This one goes with the screen's clock and is only drawn gently towards the sound
let drift = null, driftAt = 0;
const even = () => {
  const c = ec.currentTime, p = performance.now() / 1000; if (ec.state !== 'running') { drift = null; return c; }
  if (drift === null || Math.abs(c - p - drift) > .3) drift = c - p; else drift += (c - p - drift) * (1 - Math.exp((driftAt - p) / .6)); driftAt = p; return p + drift;
};
const ear = () => (even() - lag()) * SPEED; // the lesson clock as the learner hears it. Pictures and scores go by this one
const till = async (T) => { for (let d = T - clk(); d > .004 * SPEED; d = T - clk()) { if (ec.state !== 'running') ec.resume(); await wait(Math.max(d, .01)); } };
const TWELVE = ['Sa', 'komal Re', 'Re', 'komal Ga', 'Ga', 'Ma', 'tivra Ma', 'Pa', 'komal Dha', 'Dha', 'komal Ni', 'Ni'];

// ---- tabla: real strokes with their whole ring (tools/make_strokes.py), played one by one, so any speed works. Two takes of the main ones, so it never sounds like a machine
let sb = null, struck = 0; // one stroke every 3 s: na, tin, tin again, tun, tun again, ghe, ghe again, short ghe, ke
const drums = async () => { const me = run; if (!sb) sb = await ec.decodeAudioData(await (await fetch('strokes.mp3')).arrayBuffer()); if (me !== run) throw 'left'; };
const BOL = { Dha: ['na', 'ghe'], Dhin: ['tin', 'ghe'], Tin: ['tin'], Na: ['na'], Ta: ['na'], Tu: ['tun'], Ge: ['ge'], Ka: ['ke'] }, TAKE = { na: [0], tin: [1, 2], tun: [3, 4], ghe: [5, 6], ge: [7], ke: [8] }, FORCE = { na: .6, tin: .68, tun: .24, ghe: .6, ge: .45, ke: .5 };
const skin = [null, null]; // what is still ringing on the small and on the big drum: the next stroke on the same drum stops it, as the hand does
const hit = (bol, T, v = 1) => { v *= vol('d'); struck++; for (const k of BOL[bol]) {
  const big = k[0] === 'g' || k === 'ke' ? 1 : 0, t = Math.max(ec.currentTime, T / SPEED), n = ec.createBufferSource(), g = ec.createGain(), sa = ((S.sa + 6) % 12 + 12) % 12 - 6, i = TAKE[k][struck % TAKE[k].length], was = skin[big];
  if (was && was.at < t && was.at + 3 > t && playing.includes(was.pair)) was.pair[1].gain.setTargetAtTime(0, t, .025);
  n.buffer = sb; if (!big) n.playbackRate.value = 2 ** ((sa + .9) / 12); g.gain.value = v * FORCE[k] * (.94 + Math.random() * .08); n.connect(g).connect(main()); n.start(t, i * 3 + .1, 2.8); const pair = [n, g]; playing.push(pair); skin[big] = { at: t, pair };
} };
const SPLIT = { DhaGe: ['Dha', 'Ge'], TiRaKiTa: ['Ta', 'Ka', 'Ta', 'Ka'] }; // several strokes inside one beat
const tabla = (name, T, beats, bt, from = 0, v = 1) => { const t = TAAL[name]; for (let i = 0; i < beats; i++) { const b = (from + i) % t.n, s = SPLIT[t.b[b]] || [t.b[b]]; s.forEach((x, j) => hit(x, T + (i + j / s.length) * bt, v * (b === 0 ? 1 : .8) * (s.length > 2 ? .75 : 1))); } };
// a line on the harmonium, legato: the next reed opens while the last one closes, and the bellows never stop. A note that is struck again only dips
const notesOf = (L, bt, v, from, put) => L.n.forEach((n, i) => {
  const prev = L.n[i - 1], next = L.n[i + 1], T = (m) => m.at * bt / SPEED - from, len = (m) => m.b * bt / SPEED, x = (p, q) => clamp(Math.min(len(p), len(q)) * .4, .04, .1), again = (p, q) => p && q && p.s === q.s;
  const i0 = !prev ? 0 : again(prev, n) ? -.06 : -x(prev, n) / 2, o1 = !next ? .16 : again(n, next) ? .05 : x(n, next) / 2, a = T(n) + i0, z = T(n) + len(n) + o1; if (z <= .05) return;
  const s = Math.max(0, a); put(n.s, s, z - s, v, !prev ? .025 : again(prev, n) ? .05 : x(prev, n), !next ? Math.min(.6, len(n) / 2) : again(n, next) ? .07 : x(n, next), !!prev && !again(prev, n));
});
// the whole line is mixed into one piece of sound before it is needed. A slow phone then plays one recording, not twenty notes, and nothing can break between them
const baked = new Map(), lineKey = (L, bt) => [S.sa, bt / SPEED, ...L.n.map((n) => `${n.s},${n.at},${n.b}`)].join('|');
const bake = async (L, bt) => {
  const k = lineKey(L, bt); if (baked.has(k)) return baked.get(k); const R = ec.sampleRate, c = new OfflineAudioContext(2, Math.ceil((L.beats * bt / SPEED + 1.6) * R), R), out = room(c);
  notesOf(L, bt, 1, 0, (s, a, d, v, fi, fo, j) => sustain(s, a, d, v, fi, fo, null, j, c, out)); const b = await c.startRendering(); if (baked.size > 12) baked.delete(baked.keys().next().value); baked.set(k, b); return b;
};
const bakeAll = async (Ls, bt) => { const me = run; for (const L of Ls) { await bake(L, bt); if (me !== run) throw 'left'; } };
const harm = (L, T, bt, v) => { v *= vol('h');
  const b = baked.get(lineKey(L, bt)), late = ec.currentTime - T / SPEED; if (playing.length > 400) playing.splice(0, 150);
  if (!b) { notesOf(L, bt, v, late, (s, a, d, v, fi, fo, j) => sustain(s, a, d, v, fi, fo, playing, j)); return; }
  const n = ec.createBufferSource(), g = ec.createGain(), t = Math.max(ec.currentTime, T / SPEED), o = Math.max(0, late); n.buffer = b; g.gain.setValueAtTime(o ? 0 : v, t); if (o) g.gain.linearRampToValueAtTime(v, t + .03); n.connect(g).connect(main()); if (o < b.duration) { n.start(t, o); playing.push([n, g]); }
};

// ---- pictures
const pen = (id) => {
  const c = $(id); if (!c?.clientWidth) return null; const w = c.clientWidth, h = c.clientHeight, r = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d');
  if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; return [g, w, h];
};
// the name of a note as it is written in Indian notation: a line under a komal note, a stroke over tivra Ma, a dot for the octave
const mark = (g, n, x, y, size, color) => {
  const t = NAME[n.k][0].toUpperCase() + NAME[n.k].slice(1); g.font = `600 ${size}px ${FONT}`; g.fillStyle = g.strokeStyle = color; g.fillText(t, x, y); const w = g.measureText(t).width; g.lineWidth = 1.8; g.beginPath();
  if ('rgdn'.includes(n.k)) { g.moveTo(x - w / 2, y + 4); g.lineTo(x + w / 2, y + 4); } if (n.k === 'M#') { g.moveTo(x, y - size * .8); g.lineTo(x, y - size * 1.12); } g.stroke();
  if (n.oct) { g.beginPath(); g.arc(x + (n.k === 'M#' ? 8 : 0), n.oct > 0 ? y - size * .95 : y + ('rgdn'.includes(n.k) ? 10 : 7), 2.2, 0, 7); g.fill(); }
};
// rows of at most nine notes, cut at the bar lines where there are any
const rowsOf = (L) => {
  if (L.rows) return L.rows; const bars = []; L.n.forEach((n) => (bars[n.bar] ??= []).push(n)); const rows = [];
  for (const b of bars) { const last = rows.at(-1); if (last && last.length + b.length <= 9) last.push(...b); else if (b.length <= 9) rows.push([...b]); else { const c = Math.ceil(b.length / Math.ceil(b.length / 9)); for (let i = 0; i < b.length; i += c) rows.push(b.slice(i, i + c)); } }
  return (L.rows = rows.map((n) => ({ n, a: n[0].at, z: n.at(-1).at + n.at(-1).b })));
};
// view: { L, T, bt, how, hit[], p[] } for a line, or { set, p[], ... } for the ladder. The voice is drawn over it
let view = null;
const trail = (g, p, X, Y, a, z) => { g.lineWidth = 4; for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i]; if (v[0] - u[0] > .25 || u[0] < a || v[0] > z || Math.abs(v[1] - u[1]) > 4) continue; g.strokeStyle = v[2] ? OK : VOICE; g.beginPath(); g.moveTo(X(u[0]), Y(u[1])); g.lineTo(X(v[0]), Y(v[1])); g.stroke(); } };
const drawLane = () => {
  const c = pen('lane'); if (!c || !view) return; if (view.set) return drawLadder(...c); if (flying()) return drawFly(...c); const [g, w, h] = c, { L, T, bt } = view, rows = rowsOf(L), t = (ear() - T) / bt;
  const words = view.how === 'words' && L.n.some((n) => n.w), cur = rows.findIndex((r) => t < r.z), page = Math.floor((cur < 0 ? rows.length - 1 : cur) / 2), shown = rows.slice(page * 2, page * 2 + 2), H = Math.min(h / shown.length, 150), top0 = (h - H * shown.length) / 2;
  const lo = Math.min(...L.n.map((n) => n.s)), hi = Math.max(...L.n.map((n) => n.s)), span = Math.max(5, hi - lo);
  view.box = []; shown.forEach((r, i) => {
    const top = top0 + i * H + 30, bot = top0 + (i + 1) * H - (words ? 28 : 14), X = (b) => 6 + (b - r.a) / (r.z - r.a) * (w - 12), Y = (s) => bot - (s - lo) / span * (bot - top);
    for (const n of r.n) {
      const at = L.n.indexOf(n), on = t >= n.at && t < n.at + n.b, got = view.hit?.[at], a = X(n.at) + 3, z = X(n.at + n.b) - 3, y = Y(n.s), col = got ? OK : on ? SUN : INK;
      if (n.at > r.a && n.bar !== L.n[at - 1].bar) { g.strokeStyle = INK + '2e'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(n.at), top0 + i * H + 8); g.lineTo(X(n.at), top0 + (i + 1) * H - 4); g.stroke(); }
      view.box.push({ n, a, z, y }); g.strokeStyle = col; g.globalAlpha = on || got ? 1 : .5; g.lineWidth = on || got ? 5 : 2.5; const amp_ = on && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 3 * Math.sin(clk() * 40 / SPEED) : 0; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + z) / 2, y + amp_ * 2, z, y); g.stroke();
      g.globalAlpha = view.how === 'aa' ? .6 : 1; mark(g, n, (a + z) / 2, y - (n.oct < 0 ? 15 : 'rgdn'.includes(n.k) ? 12 : 9), Math.min(17, words ? 15 : 17), on ? SUN : got ? OK : INK); g.globalAlpha = 1;
      if (words) { g.font = `500 17px ${FONT}`; g.fillStyle = on ? SUN : INK; g.fillText(n.w === '-' ? '–' : n.w, (a + z) / 2, top0 + (i + 1) * H - 6); }
    }
    if (t >= r.a && t < r.z) { g.strokeStyle = INK + '80'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(t), top0 + i * H + 4); g.lineTo(X(t), top0 + (i + 1) * H - 4); g.stroke(); }
    trail(g, view.p, (q) => X((q - T) / bt), Y, T + r.a * bt, T + r.z * bt);
    const v = view.p.at(-1); if (v && ear() - v[0] < .3 && v[0] >= T + r.a * bt && v[0] < T + r.z * bt) { const x = X((v[0] - T) / bt), y = clamp(Y(v[1]), 6, h - 6); g.fillStyle = (v[2] ? OK : VOICE) + '40'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = v[2] ? OK : VOICE; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); } // where the voice is now
  });
};
// the strings stand at even distances. rungAt gives the place of a pitch between them, 0 for the lowest and 1 for the highest
const rungAt = (R, s) => { const i = clamp(R.findIndex((n) => n.s > s) - 1, -1, R.length - 2), k = s >= R.at(-1).s ? R.length - 2 : Math.max(0, i); return clamp((k + (s - R[k].s) / (R[k + 1].s - R[k].s)) / (R.length - 1), -.04, 1.04); };
const drawLadder = (g, w, h) => {
  const { rungs, p } = view, Y = (s) => h - 14 - rungAt(rungs, s) * (h - 36), T = even() * SPEED, X = (q) => w - 10 - (T - q) / 7 * (w - 62), v = view.v;
  for (const n of rungs) { const on = v !== null && Math.abs(v - n.s) < .5; g.strokeStyle = on ? OK : n.k === 'S' ? SUN + 'aa' : INK + '4d'; g.lineWidth = on ? 4 : n.k === 'S' ? 2.4 : 1.6; g.beginPath(); g.moveTo(50, Y(n.s)); g.lineTo(w - 4, Y(n.s)); g.stroke(); mark(g, n, 24, Y(n.s) + 5, clamp((h - 36) / (rungs.length - 1) - 1, 12, 16), on ? OK : INK); }
  view.p = p.filter((q) => T - q[0] < 7); trail(g, view.p, X, Y, 0, 1e9);
};
const rungsOf = (set, raag) => { const ks = set.split(' '), all = []; for (const oct of [-12, 0, 12]) for (const k of ks) all.push({ k, oct, s: SEMI[k] + oct }); return all.filter((n) => n.s >= (raag ? -3 : 0) && n.s <= (raag ? 14 : 12)); };
const ladderView = (set, raag) => ({ set, rungs: rungsOf(set, raag), p: [], v: null, been: new Set() });

// ---- the live line: which note the voice is on, its pitch, and how much was in tune so far
const liveLine = '<div id="live"><span id="ln" aria-hidden="true"></span><span id="lh" aria-hidden="true"></span><span id="lp" aria-hidden="true"></span><button id="fix" hidden></button></div>';
let liveAt = 0;
const showLive = (v, pct) => { const n = performance.now(); if (n - liveAt < 120 || !$('ln')) return; liveAt = n; const k = v === null ? null : Math.round(v); $('ln').textContent = k === null ? (mic ? 'Listening' : '') : TWELVE[(k % 12 + 12) % 12]; $('lh').textContent = k === null ? '' : Math.round(D3 * 2 ** ((v + S.sa) / 12)) + ' Hz'; if (pct !== undefined) $('lp').textContent = pct === null ? '' : pct + '% in tune'; };
let tgt = null; // the note to sing at this moment, in semitones from Sa

// ---- singing a line. Every note counts as hit when enough of it was in tune, a little early or late
const score = (view_, long) => {
  const { L, T, bt } = view_, got = L.n.map(() => ({ good: 0, all: 0, sum: 0, abs: 0, wt: 0, ws: 0, wq: 0 })), hits = (view_.hit = []);
  hearing = (v, dt) => {
    const now = ear() - .07, t = (now - T) / bt, i = L.n.findIndex((n) => t < n.at + n.b), n = L.n[i < 0 ? L.n.length - 1 : i]; showLive(v); if (v === null) return Str.sing(null, false);
    let ok = false; L.n.forEach((m, k) => { const a = T + m.at * bt, d = m.b * bt; if (now < a || now > a + d + Math.min(.3, d * .4)) return; const c = fold(v, m.s) * 100, band = d < .45 ? 85 : 60; if (now > a + Math.min(.2, d * .3) && now < a + d) { got[k].all += dt; got[k].sum += c * dt; got[k].abs += Math.abs(c) * dt; if (now > a + d * .35) wobble(got[k], c, dt); } if (Math.abs(c) <= band) { got[k].good += dt; if (k === i) ok = true; } if (got[k].good >= (long && d >= 3 ? d * .45 : Math.min(.35, d * .35))) hits[k] = true; });
    view_.p.push([now, n.s + fold(v, n.s), ok]);
  };
  return got;
};
const spoken = (n) => SPOKEN[n.k] || NAME[n.k];
const worstNote = (L, got, hits) => { let w = -1; got.forEach((x, i) => { if (!hits[i] && x.all > .05 && (w < 0 || x.all > got[w].all)) w = i; }); return w < 0 ? null : L.n[w]; };
// what the voice did, note by note: S.now for the end of the day, S.notes for the practice page, where older singing slowly counts less
const keepNotes = (L, hits) => { keepTune(hits.filter(Boolean).length, L.n.length); L.n.forEach((n, i) => { for (const key of ['notes', 'now']) { const x = ((S[key] ??= {})[n.k] ??= [0, 0]); if (key === 'notes' && x[1] > 80) { x[0] *= .7; x[1] *= .7; } x[0] += hits[i] ? 1 : 0; x[1]++; } }); };
const rank = (o) => Object.entries(o || {}).filter((x) => x[1][1] >= 4).map(([k, [a, b]]) => [k, a / b]).sort((a, b) => b[1] - a[1]);
const verdict2 = (L, got, hits) => {
  const h = hits.filter(Boolean).length, n = L.n.length, heard = got.reduce((c, x) => c + x.all, 0); if (heard < .4) return [0, 'I cannot hear you yet. Come closer, or sing a little louder.'];
  if (h === n) return [h, 'Every note in tune.']; const miss = {}; got.forEach((x, i) => { if (!hits[i] && x.all > .05) { const m = (miss[spoken(L.n[i])] ??= [0, 0]); m[0] += x.all; m[1] += x.sum; } });
  const worst = Object.entries(miss).sort((a, b) => b[1][0] - a[1][0])[0]; return [h, `${h} of ${n} notes in tune.` + (worst ? ` Try ${worst[0]} a little ${worst[1][1] < 0 ? 'higher' : 'lower'}.` : ' Sing all the way to the end.')];
};
const WITH = .52; // how loud the harmonium is while the learner sings with it
const HOW2 = { names: 'Sing the names', aa: 'Sing it on aa', words: 'Sing the words' };
const tempo = (bt) => bt * (S.slow ? 1.35 : 1);
// what a practice with n turns needs around it
const controls = (n, q) => {
  startAt(n);
  if (P && !P.min && q.k === 'phrase' && q.how !== 'words') { const r = document.createElement('div'); r.className = 'row opt'; r.innerHTML = `<button id="oa" aria-pressed="${q.how === 'aa'}">On aa</button><button id="ob" aria-pressed="${!!(q.both || q.with)}">Harmonium</button>`; $('mid').append(r); $('oa').onclick = () => { q.was ??= q.how === 'aa' ? 'names' : q.how; q.how = q.how === 'aa' ? q.was : 'aa'; redo(); }; $('ob').onclick = () => { const on = q.both || q.with; q.both = 0; q.with = on ? 0 : 1; redo(); }; }
};
// ---- help with a line: stop it, repeat it, touch its notes, or work on one note alone
let rep = false; // the same line again and again
const cap = (k) => { const x = SPOKEN[k] || NAME[k]; return x[0].toUpperCase() + x.slice(1); };
const redo = () => { quiet(playing); view = picture = null; step(() => STEP[cur.k](cur)); };
const pause = () => {
  if ($('pause').dataset.on) { playIcon(true); return redo(); }
  run++; hearing = ring = tgt = null; inGap = false; hush(); playIcon(false); cue('Paused', 'q');
  if (view?.L) { const t = (ear() - view.T) / view.bt; view = { ...view, freeze: clamp(t, 0, Math.max(0, view.L.beats - 1)), T: clk() + 1e7, p: [], still: 1 }; tip('Touch any note to hear it.'); } else { picture = null; tip('Take your time.'); }
};
const touchNote = (e) => {
  if (!view?.still) return; const r = $('lane').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, d = 60;
  for (const c of view.box) { const k = Math.hypot(clamp(x, c.a, c.z) - x, (c.y - y) * .7); if (k < d) { d = k; best = c.n; } }
  if (best) { quiet(playing); sustain(best.s, 0, 1.8, .8, .08, .5); cue(cap(best.k), 'ok'); }
};
const offerFix = (n) => { const b = $('fix'); if (!b) return; b.hidden = !n; if (!n) return; const t = S.turn; b.textContent = `Fix ${NAME[n.k][0].toUpperCase() + NAME[n.k].slice(1)}`; b.setAttribute('aria-label', `Practise ${spoken(n)} alone`); b.onclick = () => fix(n, () => { S.turn = t; redo(); }); };
// one note alone, until it has been held in tune for two seconds. Then back to the line
const fix = (n, back) => {
  hearing = ring = tgt = picture = view = null; quiet(playing); $('turns').textContent = ''; playIcon(true); $('pause').disabled = true;
  step(async () => {
    $('mid').innerHTML = voice(NAME[n.k][0].toUpperCase() + NAME[n.k].slice(1)) + status + '<div class="row"><button id="fh">Hear it</button><button id="fb">Back</button></div>';
    const done = () => { line = null; dress(); back(); }, hear = () => { quiet(playing); ampK = n.s; amp = .8; sustain(n.s, .05, 2.2, .8, .1, .5); }; let held = 0, told = 0;
    $('fb').onclick = done; await warm(); drone(true); $('fh').onclick = hear; ring = () => held / 2; cue('Listen', 'q'); hear(); await wait(2.4); amp = .15; cue('Now sing it and stay');
    if (!mic) return tip('Hear it as often as you like.');
    mic.leak = .012; const me = run;
    await new Promise((ok) => { judge(() => n.s, 50).each = (z, on) => { held = z.run; const t = performance.now(); if (on && t - told > 700) { told = t; tip(z.ok ? 'There. Stay.' : z.cents < 0 ? 'A little higher.' : 'A little lower.'); } if (held >= 2) { hearing = null; ok(); } }; });
    if (me !== run) throw 'left'; ring = () => 1; cue('That is it.', 'ok'); tip(cur?.k === 'one' ? 'Well held.' : 'Now sing it in the line again.'); await wait(1.6); done();
  });
};
// a long note is held for five seconds (KJ). Only where there is no beat to keep, and not in tunes and songs
const HOLD = 5, held5 = (L, q) => { if (q.taal || q.both || q.song || q.how === 'words' || q.bt !== 1 || !L.n.some((n) => n.b >= 3 && n.b < HOLD)) return L; let at = 0; const n = L.n.map((x) => { const y = { ...x, at, b: x.b >= 3 ? Math.max(HOLD, x.b) : x.b }; at += y.b; return y; }); return { ...L, n, beats: at, rows: null }; };
const place = (i, n) => { const e = $('turns'); if (e) e.textContent = `${i + 1} of ${n}`; at_ = { i, n, t: 0 }; };
const lyric = (it) => { const e = $('txt'); if (e) e.innerHTML = it[2] ? `<span lang="hi">${it[2]}</span><small>${it[3]}</small>` : ''; };
const laneHtml = (q) => `<div id="strip" aria-hidden="true"></div>${q.how === 'words' ? '<p id="txt"></p>' : ''}<canvas id="lane" role="img" aria-label="The notes of this line"></canvas>${liveLine}${status}`;

// a small strip with one piece for each line: green went well, apricot halfway, red not yet
const grade = (x) => (x === undefined ? '' : x >= .8 ? 'g3' : x >= .5 ? 'g2' : 'g1');
const strip = (q, n, at) => { const e = $('strip'); if (e) e.innerHTML = n < 2 ? '' : Array.from({ length: n }, (_, i) => `<i class="${grade(q.got[i])} ${i === at ? 'at' : ''}"></i>`).join(''); };

Object.assign(STEP, {
  // a line: the harmonium sings it, then the learner does. With both, they sing it together
  async phrase(q) {
    const items = q.L.map((x) => [].concat(x)), Ls = items.map((x) => held5(line_(x[0], x[1]), q)), bt = tempo(q.bt), with_ = !!q.with && !q.both, one = q.both ? 1 : q.solo ? 3 : 2, gap = q.taal ? 0 : .9, rest = .6;
    const wait5 = (L) => (with_ && !q.taal ? Math.max(0, Math.ceil((5 - L.beats * bt) / bt - .01)) * bt : gap); // with the harmonium: no breath, only until the line has been there for five seconds
    const long = Ls.reduce((c, L) => c + L.beats * bt * one + (q.taal ? 0 : wait5(L) + rest), 0), more = Ls.reduce((c, L) => c + L.beats * bt + (q.taal ? 0 : rest), 0);
    // a new line is sung together once before the learner sings it alone, where there is time for it
    const lead = !with_ && q.m === 3 && !P && !q.mem && !q.both && !q.solo && more + long < q.m * 60 + 10, rounds = Math.max(1, Math.floor((q.m * 60 + 4 - (lead ? more : 0)) / long)), n = rounds * Ls.length; if (S.turn >= n) S.turn = 0; if (q.mem) S.turn -= S.turn % Ls.length;
    $('mid').innerHTML = laneHtml(q); controls(n, q); $('lane').onpointerdown = touchNote; if (q.hint || !S.seen) tip(q.hint || 'Your voice draws a line. It turns green when you are in tune.'); S.seen = 1; await warm(); drone(true); if (q.taal) await drums(); const me0 = run; if (!q.solo || !q.both) { await bake(Ls[S.turn % Ls.length], bt); if (me0 !== run) throw 'left'; bakeAll(Ls, bt).catch(() => {}); } let next = 0; // next: the line whose sound is already waiting
    q.got ??= []; if (q.got.length > Ls.length) q.got = []; strip(q, Ls.length, -1);
    const sum = (q.sum = { h: 0, n: 0, best: q.mem?.best || 0 }), total = Ls.reduce((c, L) => c + L.n.length, 0); let T = clk() + .25, rh = 0, rn = 0;
    // the sound of the next line is set half a second before it is due. Then it does not matter if the phone is busy at that moment
    const following = () => S.turn + (rep && !q.mem ? 0 : 1), ahead = (at) => { const i = following(); next = i + 1; if (i < n) open(i, at); };
    const open = (i, at) => { const L = Ls[i % Ls.length], w = lead && i < Ls.length; harm(L, at, bt, q.both ? .7 : .8); if (with_ && !q.taal) harm(L, at + L.beats * bt + wait5(L), bt, WITH); if (q.taal) { tabla(q.taal, at, L.beats * (one + w), bt, 0, .9); if (with_) harm(L, at + L.beats * bt, bt, WITH); if (w) harm(L, at + L.beats * bt, bt, .45); } };
    if (q.taal && q.both) { const c = TAAL[q.taal].n === 6 ? 6 : 4; view = { L: Ls[S.turn % Ls.length], T: T + c * bt, bt, how: q.how, p: [] }; lyric(items[S.turn % Ls.length]); tabla(q.taal, T, c, bt, TAAL[q.taal].n - c); cue('Get ready', 'q'); place(S.turn, n); T += c * bt; await till(T - .1); }
    if (S.turn < n) open(S.turn, T); next = S.turn + 1;
    for (; S.turn < n; S.turn = next - 1) {
      const L = Ls[S.turn % Ls.length], len = L.beats * bt; place(S.turn, n); strip(q, Ls.length, S.turn % Ls.length); lyric(items[S.turn % Ls.length]);
      const pass = q.taal ? 0 : wait5(L), rests = q.taal ? 0 : rest, same = (at) => ({ L, T: at }), nextOne = (at) => { const i = following(); return i < n ? { L: Ls[i % Ls.length], T: at } : null; }; // what comes after, for the flying notes
      const sung = async (how, v, last) => {
        view = { L, T, bt, how: q.how, p: [], play: !!v, after: last ? nextOne(T + len + rests) : same(T + len + rests) }; cue(how); if (mic && (q.taal || v) && !with_) mic.leak = .012;
        const w = view, got = mic ? score(w) : null; tgt = () => { const t = (clk() - T) / bt; return L.n.find((x) => t >= x.at && t < x.at + x.b)?.s ?? null; };
        if (q.taal && last) { await till(T + len - .6); ahead(T + len); }
        await till(T + len + (q.taal ? 0 : .12)); hearing = tgt = null; T += len;
        if (!got) tip(v ? 'Let the harmonium carry you.' : 'Did it match what you heard?');
        else { const [h, say] = verdict2(L, got, w.hit); if ((!v || with_ || q.both) && !/^I cannot/.test(say)) { q.got[S.turn % Ls.length] = h / L.n.length; strip(q, Ls.length, S.turn % Ls.length); } if ((!v || with_ && sure()) && !/^I cannot/.test(say)) { keepNotes(L, w.hit); keepLean(L, got); keepGrowth(L, got, w.hit); keepLine(q, items[S.turn % Ls.length], h / L.n.length); offerFix(q.mem ? null : worstNote(L, got, w.hit)); } if (v && !with_) tip(h / L.n.length >= .6 ? 'You and the harmonium moved together.' : 'Lovely. Let the harmonium lead you.'); else { tip(with_ && /^I cannot/.test(say) ? unheard() : say); sum.h += h; sum.n += L.n.length; rh += h; rn += L.n.length; if ($('lp')) $('lp').textContent = Math.round(sum.h / sum.n * 100) + '% in tune'; } cue(h === L.n.length ? 'Yes.' : h / L.n.length >= .6 ? 'Good.' : v && !with_ ? 'Again, on your own' : 'Not quite yet', h / L.n.length >= .6 ? 'ok' : 'q'); }
      };
      if (!q.both) { view = { L, T, bt, how: q.how, p: [], play: 1, after: same(T + len + pass) }; await till(T - .02); cue('Listen', 'q'); if (with_) { await till(T + .3); echoOn(); await till(T + len - .1); echoOff(WITH / .8); } await till(T + len); T += len; }
      if (with_ && !q.taal) { await till(T + pass - .02); T += pass; } else if (!q.taal) { cue('Breathe in', 'q'); view = { L, T: T + gap, bt, how: q.how, p: [] }; if (lead && S.turn < Ls.length) harm(L, T + gap, bt, .45); await till(T + .35); gapLeak = 0; inGap = !!mic; await till(T + gap); if (inGap) { mic.leak = clamp(gapLeak, .001, .018); inGap = false; } T = Math.max(T + gap, clk()); }
      if (lead && S.turn < Ls.length) { await sung('Sing together', .45); if (!q.taal) { await till(T + rest); T += rest; } }
      await sung(with_ ? (q.how === 'aa' ? 'Sing along on aa' : 'Sing along') : q.both ? 'Sing together' : HOW2[q.how], q.both ? .7 : with_ ? WITH : 0, q.both || !q.solo); if (q.solo && !q.both) { if (!q.taal) { await till(T + rest); T += rest; } await sung('Once more, on your own', 0, 1); }
      if (!q.taal) { ahead(T + rest); await till(T + rest - .06); T += rest; } if ((S.turn + 1) % Ls.length === 0) { if (rn >= total) { sum.best = Math.max(sum.best, rh / rn); if (q.song) setBest(q.song, rh / rn); if (q.mem) q.mem.best = sum.best; } rh = rn = 0; } if (!P) save();
    }
    quiet(playing); if (q.then) return q.then(sum); $('turns').textContent = ''; cue(sum.n && sum.h / sum.n > .8 ? 'Beautifully in tune.' : 'Well done.', 'ok'); ready();
  },
  // one note on its own, from the practice page
  async one(q) { fix(q.n, close); },
  // a beat cycle: watch it, then clap with it, or say the strokes
  async taal(q) {
    const t = TAAL[q.taal], bt = tempo(t.bt), cyc = t.n * bt, n = Math.max(3, Math.floor(q.m * 60 / cyc)), watch = t.n > 8 ? 1 : 2; if (S.turn >= n) S.turn = 0; let good = 0, all = 0, T = 0, taps = [];
    $('mid').innerHTML = `<canvas id="wheel" role="img" aria-label="${q.taal}, ${t.n} beats"></canvas>${status}${q.speak ? '' : '<button class="go" id="tap">Tap with each clap</button>'}`; controls(n, q);
    await warm(); await drums(); drone(true); T = clk() + .4 - S.turn * cyc; tabla(q.taal, T + S.turn * cyc, t.n, bt);
    picture = () => {
      const c = pen('wheel'); if (!c) return; const [g, w, h] = c, R = Math.min(w, h) / 2 - 22, cx = w / 2, cy = h / 2, b = Math.floor((ear() - T) / bt), now = b < 0 ? -1 : b % t.n;
      for (let i = 0; i < t.n; i++) { const a = i / t.n * 2 * Math.PI - Math.PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), clap = t.clap.includes(i), wave = waves(t).includes(i), on = i === now, z = Math.min(1, R / (t.n > 10 ? 92 : 70)), r = (clap || wave ? 17 : 11) * z;
        g.beginPath(); g.arc(x, y, r + (on ? 3 : 0), 0, 7); g.fillStyle = on ? SUN : clap ? SUN + '40' : INK + '1f'; g.fill(); g.lineWidth = clap ? 2.5 : 1.5; g.setLineDash(wave ? [4, 5] : []); g.strokeStyle = clap || wave ? SUN : INK + '80'; g.stroke(); g.setLineDash([]); g.fillStyle = on ? SUNT : INK; g.font = `600 ${15 * z}px ${FONT}`; g.fillText(i + 1, x, y + 5 * z); }
      g.fillStyle = INK; const word = now < 0 ? '' : t.b[now]; g.font = `500 44px ${FONT}`; const size = Math.min(44, 44 * (2 * R - 56) / (g.measureText(word).width || 1)); g.font = `500 ${size}px ${FONT}`; g.fillText(word, cx, cy + 8); g.fillStyle = SOFT; g.font = `500 16px ${FONT}`; g.fillText(now < 0 ? 'Ready' : t.clap.includes(now) ? 'Clap' : waves(t).includes(now) ? 'Wave' : '', cx, cy + 36);
    };
    if ($('tap')) { const on = () => { taps.push(ear() - .03); $('tap').classList.add('hit'); setTimeout(() => $('tap')?.classList.remove('hit'), 90); }; $('tap').onpointerdown = on; $('tap').onclick = (e) => { if (e.detail === 0) on(); }; }
    for (; S.turn < n; S.turn++) {
      const A = T + S.turn * cyc; place(S.turn, n); const w = S.turn < watch; taps = taps.filter((x) => x > A - .3);
      cue(w ? 'Watch and listen' : q.speak ? 'Say each name' : 'Clap, and tap the button', w ? 'q' : ''); if (w) tip(q.speak ? 'The word in the middle is the name of the drum sound.' : 'Full circles are claps. The dotted one is a wave of the hand.'); else if (q.speak) tip('Speak lightly, right with the drum.');
      await till(A + cyc - .6); if (S.turn + 1 < n) tabla(q.taal, A + cyc, t.n, bt); await till(A + cyc - .12); if (!w && !q.speak) { const h = t.clap.filter((c) => taps.some((x) => Math.abs(x - (A + c * bt)) < .2)).length; good += h; all += t.clap.length; if (taps.length) keepBeat(h, t.clap.length); tip(taps.length ? (h === t.clap.length ? 'Right on the beat.' : `${h} of ${t.clap.length} with the drum. Listen for beat 1.`) : 'Tap the button as you clap, if you like.'); } if (!P) save();
    }
    $('turns').textContent = ''; cue(all && good / all > .7 ? 'You kept the beat.' : 'You stayed with the cycle.', 'ok'); ready();
  },
  async quiz(q) {
    const label = { raag: (o) => raagOf(o).n, note: (o) => (q.opts.length > 7 ? cap(o) : NAME[o]) }[q.kind] || ((o) => o), t0 = { v: 0 }, other = ['G M P D N D P:2', 'P M G R S:2', "P D N S' N D P:2", 'S R G M P:2'], pickOf = (a) => a[Math.floor(Math.random() * a.length)];
    $('mid').innerHTML = `${strings('play')}${status}<div class="row${q.kind === 'taal' ? ' beat' : ''}${q.opts.length > 5 && (q.opts.length > 7 || q.kind === 'taal') ? ' many' : q.kind === 'raag' && q.opts.length > 3 ? ' pair' : ''}" id="opts">${q.opts.map((o, i) => `<button data-i="${i}" disabled>${label(o)}</button>`).join('')}</div><button class="text" id="rep">Hear it again</button>`;
    await warm(); if (q.kind === 'taal') await drums(); drone(true); t0.v = clk(); let answer = null, last = -1, right = 0, asked = 0; const B = [...$('opts').children], free = (x) => B.forEach((b) => { b.disabled = !x; });
    $('opts').onclick = (e) => { const b = e.target.closest('button'); if (b) answer?.(+b.dataset.i); }; $('rep').onclick = () => answer?.(-1);
    while (asked < 4 || clk() - t0.v < q.m * 60 - 8 && asked < 14) {
      let i; do i = Math.floor(Math.random() * q.opts.length); while (i === last && Math.random() < .7); last = i; const o = q.opts[i];
      const L = q.kind !== 'taal' && line_(q.kind === 'note' ? `S:2 ${o === 'S' && Math.random() < .5 ? "S'" : o}:2.6` : q.kind === 'pair' ? q.lines[i] : q.kind === 'raag' ? pickOf([raagOf(o).aroh, raagOf(o).avaroh, RAAG[o] ? RAAG[o].song[0] : raagOf(o).pakad[0]]) : i === 0 ? pickOf([...RAAG.bhupali.pakad, RAAG.bhupali.aroh, RAAG.bhupali.avaroh]) : pickOf(other)), bt = q.kind === 'note' ? .55 : q.kind === 'pair' ? .8 : .5;
      const hear = async () => { quiet(playing); free(false); cue('Listen', 'q'); if (q.kind === 'taal') { const t = TAAL[o], n = Math.max(t.n, 16 - 16 % t.n), T = clk() + .3; tabla(o, T, n, t.bt); for (let b = 0; b < n; b++) { await till(T + b * t.bt); amp = b % t.n ? .45 : .95; } await till(T + n * t.bt); amp = .1; return; } await bake(L, bt); const T = clk() + .15; harm(L, T, bt, .8); amp = .8; for (const n of L.n) { await till(T + n.at * bt); ampK = n.s; } await till(T + L.beats * bt + .1); amp = .1; };
      let a = -1; tip(''); while (a < 0) { await hear(); cue(q.kind === 'note' ? 'Which note was it?' : 'Which one was it?'); free(true); const me = run; a = await new Promise((ok) => { answer = ok; }); if (me !== run) throw 'left'; }
      answer = null; free(false); asked++; keepEar(a === i); if (a === i) { right++; cue(`Yes, ${label(o)}.`, 'ok'); await wait(1.3); } else { cue(`It was ${label(o)}. Listen again.`, 'q'); await wait(1); await hear(); await wait(.5); } $('turns').textContent = `${right} of ${asked}`;
    }
    $('rep').hidden = true; cue('Good listening.', 'ok'); tip(right / asked > .75 ? 'Your ear is getting sharp.' : 'The listening matters more than the score.'); ready();
  },
  // free singing over the drone. A string sounds when it is touched, and lights when the voice is on it
  async ladder(q) {
    at_ = null; $('mid').innerHTML = `<canvas id="lane" class="tall" role="img" aria-label="Your notes, low to high"></canvas>${liveLine}${status}`; await warm(); drone(true); view = ladderView(q.set, q.raag); const T = clk(), end = T + q.m * 60; if (mic) mic.leak = .008; follow();
    $('lane').onpointerdown = (e) => { const r = $('lane').getBoundingClientRect(), y = e.clientY - r.top, { rungs } = view, n = rungs[clamp(Math.round((r.height - 14 - y) / (r.height - 36) * (rungs.length - 1)), 0, rungs.length - 1)]; quiet(playing); sustain(n.s, 0, 2, .7, .08, .5); };
    cue('Sing when you like', ''); tip('Touch a string to hear its note.'); for (; clk() < end; await wait(1)) $('turns').textContent = mmss(Math.max(0, end - clk())); $('turns').textContent = ''; cue('That was yours.', 'ok'); if (view?.been.size > 2) tip(`Your voice visited ${view.been.size} notes.`); ready();
  },
  // the end of a stage: the same call and answer, with a soft pass
  async gate(q) {
    q.mem ??= { best: 0 }; await STEP.phrase({ how: 'names', hint: 'Six notes in ten in tune is enough to go on.', ...q, k: 'gate', bt: q.bt || .8, then: async (sum) => {
      const n = S.day; let ok = sum.n ? sum.best >= .6 : null;
      if (ok === null) { cue('Did it feel in tune?'); const r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<button id="yes">Yes</button><button id="no">Not yet</button>'; $('mid').append(r); const me = run; ok = await new Promise((f) => { $('yes').onclick = () => f(true); $('no').onclick = () => f(false); }); if (me !== run) throw 'left'; r.remove(); }
      // the check on day 10 never sends anybody back: the first raag always comes on day 11 (KJ)
      const g = (S.gates ??= {}), tries = (g[n]?.tries || 0) + 1, open = ok || tries > 1 || n === GATES[0]; $('turns').textContent = ''; g[n] = { tries, ok: open }; S.extra = open ? [] : [n - 4, n - 2, n - 1, n]; S.turn = 0; save();
      cue(ok ? 'This is yours now.' : open ? 'You are ready to go on.' : 'It is growing.', 'ok'); tip(ok ? (sum.n ? `${Math.round(sum.best * 100)}% of the notes in tune.` : 'Trust that feeling.') : open ? 'You will keep singing it, so it keeps growing.' : 'Let us give it three more days. Then we try again.'); ready();
    } });
  },
  async raag() {
    const K = Object.keys(RAAG), mood = { bhupali: 'Five notes. Open and serene.', yaman: 'Seven notes. Evening light.', kafi: 'Soft notes. Like a folk song.' };
    $('mid').innerHTML = strings('play') + `<div class="stack">${K.map((k) => `<button class="wide pickr" data-r="${k}" aria-pressed="${S.raag === k}"><b>${RAAG[k].n}</b><small>${mood[k]}</small></button>`).join('')}</div>${status}`; await warm(); await drums(); drone(true); cue('Tap to hear each one'); if (S.raag) ready();
    $('mid').querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { S.raag = b.dataset.r; save(); $('mid').querySelectorAll('[data-r]').forEach((x) => x.setAttribute('aria-pressed', x === b)); quiet(playing); const r = RAAG[S.raag], T = clk() + .15; for (const i of [0, 1]) { harm(line_(r.song[i]), T + i * 16 * .68, .68, .8); tabla('Teentaal', T + i * 16 * .68, 16, .68, 0, .7); } amp = .7; cue(`${r.n} is chosen`, 'ok'); tip('Tap another to change.'); ready(); }; });
  },
  // the performance, or some parts of it, without a stop
  async perform(q) {
    const r = RAAG[q.raag || S.raag || 'bhupali'], bt = .74, song = r.song.map((x, i) => line_(x, r.words[i])), taan = r.taan.map((x) => line_(x)), ending = line_(r.tihai), half = { n: song[0].n.filter((n) => n.at < 8), beats: 8 }; ending.n = [...half.n, ...ending.n.map((n) => ({ ...n, at: n.at + 8, bar: n.bar + 2 }))]; ending.beats += 8;
    const s1 = (i) => ({ L: song[i], c: 'Sing the words', t: i, how: 'words' }), parts = {
      alaap: [{ alaap: q.short ? 45 : 75, part: 'Alaap' }], sthayi: [0, 1, 0, 1].map((i) => ({ ...s1(i), part: 'The song' })), antara: [2, 3, 0].map((i) => ({ ...s1(i), part: 'The song goes up' })),
      taans: [0, 1].flatMap((i) => [{ L: taan[i], c: 'Run, on aa', how: 'aa', part: 'A run' }, { ...s1(0), part: 'Home to line one' }]), own: [0, 1].flatMap(() => [{ own: 1, part: 'Yours' }, { ...s1(0), part: 'Home to line one' }]), end: [{ ...s1(0), part: 'Last time' }, { L: ending, c: 'Three times, then stay on Sa', how: 'words', part: 'The ending', last: 1 }] };
    let seq = q.parts.flatMap((p) => parts[p]); if (q.parts[0] === 'own') seq = [{ ...s1(0), part: 'Line one' }, ...seq]; const secs = seq.reduce((c, x) => c + (x.alaap || (x.L?.beats || 16) * bt), 0), times = Math.max(1, Math.floor(q.m * 60 / (secs + 4))); seq = Array.from({ length: times }, () => seq).flat();
    if (S.turn >= seq.length) S.turn = 0; let recd = null, chunks = [];
    if (!q.go) { // nothing starts by itself, and nothing is recorded without a tap
      const can = q.rec && mic && canRecord(); $('mid').innerHTML = strings('join') + status + `<div class="stack">${can ? '<button class="go" id="gr">Begin and record</button><button class="wide" id="gg">Begin without recording</button>' : '<button class="go" id="gg">Begin</button>'}</div>`; tip(q.parts.length > 5 ? 'Alaap, song, runs, your own cycle, the ending. The screen shows you each part.' : 'The screen shows you each part.');
      const me = run; cur = q = { ...q, go: 1 }; q.rec_ = await new Promise((ok) => { if (can) $('gr').onclick = () => ok(1); $('gg').onclick = () => ok(0); }); if (me !== run) throw 'left'; if (q.rec_) $('pause').disabled = $('pos').disabled = true;
    }
    $('mid').innerHTML = laneHtml({ how: 'words' }); controls(seq.length, q); await warm(); await drums(); drone(true); const run0 = run, start = S.turn;
    if (q.rec_ && mic) { recd = newRecorder(); recd.ondataavailable = (e) => chunks.push(e.data); recd.start(); const z = setInterval(() => { if (run0 !== run && recd.state === 'recording') { recd.onstop = null; recd.stop(); } if (recd.state !== 'recording') clearInterval(z); }, 300); }
    await bakeAll([...new Set(seq.map((x) => x.L).filter(Boolean))], bt); let T = clk() + .3, beat = false; const sound = (i, at) => { const x = seq[i]; if (!x || x.alaap) return; tabla('Teentaal', at, x.last ? 17 : 16, bt); if (x.L) harm(x.L, at, bt, lev); }; hits = 0, all = 0; const lev = q.soft ? .22 : .5;
    for (; S.turn < seq.length; S.turn++) {
      const x = seq[S.turn]; place(S.turn, seq.length); $('turns').textContent = x.part; lyric([]); hearing = null; $('txt').hidden = !x.L; $('lane').classList.toggle('mid', !x.L);
      if (x.alaap) {
        view = ladderView(r.set, 1); follow(); if (mic) mic.leak = .008; const say = ['Sing Sa. Let it settle', 'Stay low, and leave silences', 'Rise, one note at a time', 'Touch the high Sa', 'Come home to Sa'], at = [0, .16, .42, .66, .82]; for (let i = 0; i < 5; i++) { cue(say[i]); tip(i === 1 ? 'The phrases you know are enough.' : i === 4 ? 'The tabla will bring you in.' : ''); await till(T + x.alaap * (at[i + 1] || 1)); } T += x.alaap; beat = false; hearing = null; continue;
      }
      if (!beat) { beat = true; T = Math.max(T, clk() + .1); tabla('Teentaal', T, 4, bt, 12); if (x.L) { view = { L: x.L, T: T + 4 * bt, bt, how: x.how, p: [] }; if (x.t !== undefined) lyric([0, 0, r.text[x.t], r.mean[x.t]]); } cue('Get ready', 'q'); tip(''); T += 4 * bt; sound(S.turn, T); await till(T - .1); }
      if (x.own) { view = ladderView(r.set, 1); if (mic) mic.leak = .012; follow(); cue('Yours. Anything in the raag'); for (let i = 0; i < 4; i++) { tip(i < 3 ? `${3 - i} more bar${i === 2 ? '' : 's'} for you` : 'Now come home to line one'); if (i === 3) { await till(T + 16 * bt - .6); sound(S.turn + 1, T + 16 * bt); } await till(T + (i + 1) * 4 * bt); } T += 16 * bt; continue; }
      view = { L: x.L, T, bt, how: x.how, p: [], play: 1, after: !x.last && seq[S.turn + 1]?.L ? { L: seq[S.turn + 1].L, T: T + x.L.beats * bt } : null }; if (x.t !== undefined) lyric([0, 0, r.text[x.t], r.mean[x.t]]); cue(x.c); tip(''); if (mic) mic.leak = .012; const w = view, me = T, L = x.L;
      if (mic) score(w); tgt = () => { const t = (clk() - me) / bt; return L.n.find((z) => t >= z.at && t < z.at + z.b)?.s ?? null; }; await till(T + x.L.beats * bt - .6); if (!x.last) sound(S.turn + 1, T + x.L.beats * bt); await till(T + x.L.beats * bt); hearing = tgt = null; T += x.L.beats * bt; if (mic) { hits += w.hit.filter(Boolean).length; all += L.n.length; } if (x.last) beat = false;
    }
    if (q.song && all) setBest(q.song, hits / all); $('turns').textContent = ''; view = null; lyric([]); $('lane').hidden = true; const full = q.parts.length > 5 && start === 0; cue(full ? 'You sang it all.' : 'Well done.', 'ok'); tip(all && hits ? `${Math.round(hits / all * 100)}% of the written notes were in tune.` : full ? 'From the first Sa to the last.' : '');
    if (recd?.state === 'recording') { await new Promise((ok) => { recd.onstop = ok; recd.stop(); }); try { await box('readwrite', (o) => o.put(new Blob(chunks, { type: recd.mimeType }), q.rec)); tip('Your singing is saved on this device.'); if (q.song) { const d = document.createElement('div'); $('mid').append(d); mine(q.rec, d, 'Hear yourself'); } } catch (e) { tip('The recording could not be saved here.'); } }
    ready();
  },
});
// the voice on the ladder
const follow = () => { hearing = (v, dt) => { showLive(v); if (!view?.rungs) return; if (v === null) { view.v = null; return; } const lo = view.rungs[0].s, hi = view.rungs.at(-1).s; let s = v; while (s < lo - 1.5) s += 12; while (s > hi + 1.5) s -= 12; const n = view.rungs.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a)), ok = Math.abs(n.s - s) < .5; view.v = s; view.p.push([clk(), s, ok]); if (ok) { view.stay = view.at === n.s ? (view.stay || 0) + dt : 0; view.at = n.s; if (view.stay > .3) view.been.add(n.s); } }; };

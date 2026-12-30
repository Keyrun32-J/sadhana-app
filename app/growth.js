// What the app hears, kept session by session and day by day, and the Progress page made from it. Numbers only: no sound is kept here.
// S.hist[day]: p [notes in tune, notes sung], n { note: [seconds, cents, cents away, in tune, sung] }, w [wobble x seconds, seconds], e [right, asked], b [claps on the beat, claps], h longest breath
// S.byl[lesson]: [notes in tune, notes sung] in the course itself
const hist = () => ((S.hist ??= {})[dayKey()] ??= {}), add = (o, k, ...v) => { const x = (o[k] ??= v.map(() => 0)); v.forEach((y, i) => { x[i] = Math.round((x[i] + y) * 100) / 100; }); };
const dateOf = (k) => { const [y, m, d] = k.split('-').map(Number); return +new Date(y, m - 1, d, 12); };
for (const [d, x] of Object.entries(S.tune || {})) if (!S.hist?.[d]) (S.hist ??= {})[d] = { p: [...x] }; // singing from before this page existed
const keepLesson = (h, n) => { if (!P) add((S.byl ??= {}), lessonOf(S.day), h, n); };
// steadiness is taken from the later part of a note, so that sliding into it is not counted as a wobble
const wobble = (g, c, dt) => { if (Math.abs(c) > 120) return; g.wt += dt; g.ws += c * dt; g.wq += c * c * dt; };
const heardNote = (d, k, g, hit, steady) => {
  const mean = g.all ? g.sum / g.all : 0, fine = g.all >= .15 && Math.abs(mean) <= 250; add((d.n ??= {}), k, fine ? g.all : 0, fine ? g.sum : 0, fine ? g.abs : 0, hit ? 1 : 0, 1);
  if (steady && fine && g.wt >= .4) add(d, 'w', Math.sqrt(Math.max(0, g.wq / g.wt - (g.ws / g.wt) ** 2)) * g.wt, g.wt); // how much the voice moves around its own middle
};
// S.sess: one entry for every lesson, riyaaz or practice in which something was heard: { t when it began, k its name, and the same numbers as a day }. The numbers go into both
let sitting = { t: 0, k: '' }; const HALF = 18e5;
const sitDown = (k) => { const x = S.sess?.at(-1); sitting = x && x.k === k && Date.now() - (x.z || x.t) < HALF ? { t: x.t, k } : { t: Date.now(), k }; }; // a lesson that is taken up again within half an hour is the same session
const session = () => { const L = (S.sess ??= []); let x = L.at(-1); if (x?.t !== sitting.t) { L.push((x = { t: sitting.t, k: sitting.k })); if (L.length > 150) L.splice(3, 1); } x.z = Date.now(); return x; };
const books = () => [hist(), session()];
if (!S.sess && S.hist) S.sess = Object.entries(S.hist).map(([k, d]) => ({ t: dateOf(k), k: 'Practice', ...JSON.parse(JSON.stringify(d)) })).sort((a, b) => a.t - b.t); // days from before sessions were kept
const keepGrowth = (L, got, hits) => { const h = hits.filter(Boolean).length; for (const d of books()) { add(d, 'p', h, L.n.length); L.n.forEach((n, i) => heardNote(d, n.k, got[i], hits[i], 1)); } keepLesson(h, L.n.length); };
const keepHold = (j, how) => { if (j.all < .8) return; const h = j.good / j.all >= .5 ? 1 : 0; for (const d of books()) { add(d, 'p', h, 1); heardNote(d, 'S', j, h, !['slide', 'srs', 'open', 'vowels'].includes(how)); } keepLesson(h, 1); };
const keepEar = (yes) => books().forEach((d) => add(d, 'e', yes ? 1 : 0, 1)), keepBeat = (h, n) => books().forEach((d) => add(d, 'b', h, n)), keepBreath = (s) => books().forEach((d) => { d.h = Math.max(d.h || 0, s); });

// ---- the skills. get(day) answers [sum, weight]; least = the weight a day needs before it counts
const pct = (v) => Math.round(v * 100) + '%', cents = (v) => Math.round(v) + ' cents';
const SKILLS = {
  tune: { t: 'Notes in tune', get: (d) => d.p, least: 5, up: 1, f: pct, max: 1, d: 'How many of the notes you sang met the harmonium.', act: 'Sing now', go: () => (S.again?.length ? practise(againStep()) : doFlow(10)) },
  near: { t: 'Close to the note', get: (d) => { const N = Object.values(d.n || {}); return [N.reduce((a, x) => a + x[2], 0), N.reduce((a, x) => a + x[0], 0)]; }, least: 3, f: cents, d: 'How far your voice was from the middle of each note. Lower is better. 100 cents is one key.', act: 'Sing now', go: () => doFlow(10) },
  hold: { t: 'Steady voice', get: (d) => d.w, least: 3, f: cents, d: 'How much your voice moves up and down while you hold one note. Lower is steadier.', act: 'Hold long notes, 3 minutes', go: () => practise(sing(3, 8, 10, 'aa', 'Long notes', 'Easy and plain. Stay on one line.')) },
  breath: { t: 'One breath', get: (d) => (d.h ? [d.h, 1] : null), least: 1, up: 1, f: (v) => Math.round(v) + ' s', d: 'How long you can hold Sa on one easy breath.', act: 'Try one breath', go: () => practise({ ...holdStep }) },
  beat: { t: 'Keeping the beat', get: (d) => d.b, least: 4, up: 1, f: pct, max: 1, d: 'How many of your claps fell on the beat of the tabla.', act: 'Clap with the tabla', go: () => practise(taal('Dadra', 'Dadra', 'Clap on 1. Wave on 4.', { m: 3 })) },
  ear: { t: 'Listening', get: (d) => d.e, least: 4, up: 1, f: pct, max: 1, d: 'How often you knew the right answer when the app played notes to you.', act: 'Name the note, 3 minutes', go: () => practise(quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G', 'P'], { m: 3 })) },
};
const noteSkill = (k) => ({ t: cap(k), get: (d) => (d.n?.[k] ? [d.n[k][3], d.n[k][4]] : null), least: 2, up: 1, f: pct, max: 1, d: `How often your ${cap(k)} was in tune.`, act: `Practise ${cap(k)}`, go: () => practise(growNote(k)) });
let sample = null; const from = () => sample || S; // sample: made-up numbers, only from the test tools
const turnsOf = (s) => (from().sess || []).map((d, i) => [d, s.get(d), i + 1]).filter(([, x]) => x && x[1] >= s.least).map(([d, x, i]) => ({ i, t: d.t, k: d.k, v: x[0] / x[1], a: x[0], b: x[1] }));
const pool = (l) => l.reduce((c, x) => c + x.a, 0) / l.reduce((c, x) => c + x.b, 0);
// the first sessions against the last ones, up to three of each, never the same one in both
const thenNow = (s) => { const D = turnsOf(s); if (!D.length) return null; const n = Math.min(3, D.length >> 1); return n ? { then: pool(D.slice(0, n)), now: pool(D.slice(-n)), D } : { now: D[0].v, D }; };
const moved = (s, x) => { if (x.then === undefined) return 'Your starting point'; const k = s.max ? 100 : 1, c = Math.round(x.now * k) - Math.round(x.then * k), good = s.up ? c > 0 : c < 0; return Math.abs(c) < (s.max ? 3 : 2) ? `Steady, ${s.f(x.then)} at first` : `${good ? 'Better' : 'Off a little'}, ${s.f(x.then)} at first`; };
const spark = (D) => { const v = D.slice(-20).map((d) => d.v), lo = Math.min(...v), hi = Math.max(...v), W = 84, H = 34, X = (i) => 5 + (v.length > 1 ? i / (v.length - 1) : 1) * (W - 10), Y = (y) => (hi > lo ? H - 6 - (y - lo) / (hi - lo) * (H - 12) : H / 2); return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">${v.length > 1 ? `<polyline points="${v.map((y, i) => X(i).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ')}"/>` : ''}<circle cx="${X(v.length - 1)}" cy="${Y(v.at(-1))}" r="4"/></svg>`; };

// ---- one skill over the sessions. Tap or slide over the line to read a session
const shortDay = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const chart = (s, D, w) => {
  const H = 190, L = 44, R = 14, T = 16, B = 26, n = D.length, top = s.max || Math.max(...D.map((d) => d.v)) * 1.15, steps = s.max ? [0, .5, 1] : [0, top / 2, top], X = (i) => (n > 1 ? L + 6 + i / (n - 1) * (w - L - R - 6) : (L + w - R) / 2), Y = (v) => T + (1 - v / top) * (H - T - B), few = n < 21, a = D[0], z = D.at(-1);
  return { X, svg: `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="${s.t}: ${s.f(a.v)} in session ${a.i}, ${s.f(z.v)} in session ${z.i}">${steps.map((v) => `<line class="grid" x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="0" y="${Y(v) + 4}">${s.max ? pct(v) : Math.round(v)}</text>`).join('')}<polyline points="${D.map((d, i) => X(i).toFixed(1) + ',' + Y(d.v).toFixed(1)).join(' ')}"/>${D.map((d, i) => (few || i === n - 1 ? `<circle cx="${X(i)}" cy="${Y(d.v)}" r="4"/>` : '')).join('')}<text x="${n > 1 ? L : X(0)}" y="${H - 6}" text-anchor="${n > 1 ? 'start' : 'middle'}">Session ${a.i}</text>${n > 1 ? `<text x="${w - R}" y="${H - 6}" text-anchor="end">Session ${z.i}</text>` : ''}<g id="pin" hidden><line x1="0" x2="0" y1="${T}" y2="${H - B}"/><circle r="6"/></g></svg>`, Y };
};
// puts the line into #chart, with the session under the finger written into #read
const draw10 = (s, D) => {
  const w = $('chart').clientWidth, c = chart(s, D, w); $('chart').innerHTML = c.svg; const pin = $('pin'), read = (d) => { $('read').textContent = `Session ${d.i}, ${shortDay(d.t)}: ${s.f(d.v)}`; }; read(D.at(-1));
  $('chart').onpointermove = $('chart').onpointerdown = (e) => { const p = e.clientX - $('chart').getBoundingClientRect().left, i = D.reduce((a, _, b) => (Math.abs(c.X(b) - p) < Math.abs(c.X(a) - p) ? b : a), 0), d = D[i]; read(d); pin.removeAttribute('hidden'); pin.setAttribute('transform', `translate(${c.X(i)} 0)`); pin.querySelector('circle').setAttribute('cy', c.Y(d.v)); };
};
const thenNowHtml = (s, x) => { const n = Math.min(3, x.D.length >> 1), u = s.max ? '' : 'unit'; return `<div class="then">${x.then !== undefined ? `<div><span>${n > 1 ? `First ${n} sessions` : 'First session'}</span><b class="${u}">${s.f(x.then)}</b></div>` : ''}<div class="now"><span>${x.then === undefined ? 'Your first session' : n > 1 ? `Last ${n} sessions` : 'Last session'}</span><b class="${u}">${s.f(x.now)}</b></div></div>`; };
const SPANS = [[10, 'Last 10'], [30, 'Last 30'], [0, 'All']]; let span = 10;
const spans = (n, does) => (n > 10 ? `<div class="row goals" role="group" aria-label="Sessions shown">${SPANS.filter(([m]) => m < n).map(([m, t]) => `<button ${does}="span" data-n="${m}" aria-pressed="${m === span}">${t}</button>`).join('')}</div>` : '');
const openSkill = (s) => {
  const x = thenNow(s), D = x ? x.D.slice(-span) : [];
  showSheet(`<h2 id="sh" tabindex="-1">${s.t}</h2><p class="read">${s.d}</p>${x ? `${thenNowHtml(s, x)}${spans(x.D.length, 'data-do')}<p id="read" class="reads" role="status"></p><div id="chart"></div><details class="table"><summary>Every session as a list</summary><ul>${[...D].reverse().map((d) => `<li><span>Session ${d.i}, ${shortDay(d.t)}</span><b>${s.f(d.v)}</b></li>`).join('')}</ul></details>` : '<p class="soft">Nothing heard yet. It comes from your lessons and riyaaz, with the microphone on.</p>'}
    <button class="go" data-do="go">${s.act}</button><button class="wide" data-do="close" style="margin-top:10px">Close</button>`, { go: () => s.go(), span: (b) => { span = +b.dataset.n; openSkill(s); } });
  if (D.length) draw10(s, D);
};
// at the end of a lesson or riyaaz: this session beside the one before and the first one
const sessionNote = () => {
  const s = SKILLS.tune, D = turnsOf(s), z = D.at(-1); if (!z || z.t !== sitting.t) return S.mic ? '' : '<p class="soft small">The microphone was off, so this session is not in your progress.</p>';
  const near = turnsOf(SKILLS.near), nz = near.at(-1), was = D.at(-2), up = was ? Math.round(z.v * 100) - Math.round(was.v * 100) : 0;
  return `<section class="after"><small>Session ${z.i}</small><b>${pct(z.v)}</b><span>of your notes in tune${nz?.t === z.t ? `, ${cents(nz.v)} from the note` : ''}</span>${D.length > 1 ? `${spark(D)}<p>${up > 2 ? `Better than last time, by ${up} points.` : up < -2 ? `Last time it was ${pct(was.v)}. Voices have such days, and new notes are harder.` : 'About the same as last time.'} ${D.length > 2 ? `Your first session was ${pct(D[0].v)}.` : ''}</p>` : '<p>This is your starting point. Every session from now on is compared with it.</p>'}</section>`;
};

// ---- the page: sessions, skills, notes, course
let part = 'sessions', look = 'tune'; const PARTS = { sessions: 'Sessions', skills: 'Skills', notes: 'Notes', course: 'Course' };
const lastDays = (n) => { const o = {}; for (const [k, d] of Object.entries(from().hist || {})) if (dateOf(k) > Date.now() - n * 864e5) for (const [m, x] of Object.entries(d.n || {})) { const y = (o[m] ??= [0, 0, 0, 0, 0]); x.forEach((v, i) => { y[i] += v; }); } return o; };
const summary = () => { const x = thenNow(SKILLS.tune), n = from().sess?.length || 0, dn = Object.keys(from().done).length; return x ? { b: pct(x.now), s: x.then === undefined ? 'of your notes were in tune' : `of your notes in tune. ${pct(x.then)} in your first session${x.D.length > 3 ? 's' : ''}`, n } : { b: dn ? `${dn} day${dn > 1 ? 's' : ''} done` : 'Your progress', s: S.mic || !dn ? 'Fills up as you sing' : 'The microphone is off, so your notes are not measured', n }; };
const VIEW = {
  // how the voice changed from session to session, only from ordinary practice
  sessions: () => {
    const A = from().sess || [], s = SKILLS[look], x = thenNow(s), all = [...A.keys()].filter((i) => A[i].p?.[1] >= 1).reverse(), one = (d, k) => { const v = SKILLS[k].get(d); return v && v[1] >= SKILLS[k].least ? SKILLS[k].f(v[0] / v[1]) : ''; };
    return `<div class="scroll tabs" role="group" aria-label="What to compare">${['tune', 'near', 'hold'].map((k) => `<button data-look="${k}" aria-pressed="${k === look}">${SKILLS[k].t}</button>`).join('')}</div>${x ? `${thenNowHtml(s, x)}<p class="soft small">${s.d}${x.D.length > 2 ? ' Harder lessons can move it back for a while.' : ''}</p>${spans(x.D.length, 'data-go')}<p id="read" class="reads" role="status"></p><div id="chart"></div>` : `<p class="soft lead">${look === 'tune' ? 'Sing a lesson or a riyaaz with the microphone on. Each one becomes a session here, and you see how your voice changes from one to the next.' : 'Not enough heard yet. It comes from your lessons and riyaaz.'}</p>`}
      ${all.length ? `<div class="head"><h3>Your sessions</h3></div>${tuck(all.slice(0, 30).map((i) => `<li><span><b>Session ${i + 1}</b><small>${shortDay(A[i].t)}, ${html(A[i].k)}</small></span><strong>${one(A[i], 'tune') || `${A[i].p[0]} of ${A[i].p[1]}`}<small>${[one(A[i], 'near') && one(A[i], 'near') + ' away', !one(A[i], 'near') && 'in tune'].filter(Boolean).join('')}</small></strong></li>`), 4, 'Earlier sessions', 'lp sess', 'ol')}` : ''}`;
  },
  skills: () => Object.entries(SKILLS).map(([k, s]) => { const x = thenNow(s); return `<button class="skill" data-k="${k}"><span><b>${s.t}</b><small>${x ? moved(s, x) : 'Comes with your practice'}</small></span>${x ? spark(x.D) : '<i></i>'}<strong>${x ? s.f(x.now) : ''}</strong></button>`; }).join('') + `<button class="skill" data-go="voice"><span><b>Your range</b><small>Lowest to highest easy note</small></span><i></i><strong>${from().voice?.lo !== undefined ? `${pitchName(from().voice.lo)}–${pitchName(from().voice.hi)}` : 'Try'}</strong></button>`,
  notes: () => {
    const N = lastDays(30), ks = ['S', 'r', 'R', 'g', 'G', 'M', 'M#', 'P', 'd', 'D', 'n', 'N'].filter((k) => N[k]?.[4] >= 2);
    return `${ks.length ? `<p class="soft small lead">The last 30 days. The middle of the line is exactly on the note.</p>${ks.map((k) => { const x = N[k], c = x[0] > 1 ? Math.round(x[1] / x[0]) : null; return `<button class="skill note2" data-n="${k}"><b>${cap(k)}</b><span class="track" aria-hidden="true">${c === null ? '' : `<u style="left:${50 + clamp(c, -50, 50) * .9}%" class="${Math.abs(c) <= 12 ? 'ok' : ''}"></u>`}</span><span><strong>${pct(x[3] / x[4])}</strong><small>${c === null ? 'in tune' : Math.abs(c) <= 12 ? 'On the note' : c < 0 ? `${-c} cents low` : `${c} cents high`}</small></span></button>`; }).join('')}` : '<p class="soft lead">Sing a lesson with the microphone on. Each note you sing will show here, with how close you were.</p>'}`;
  },
  course: () => {
    const G = from(), now = G.next || (G.done[189] ? 0 : 1), at = now ? lessonOf(now) : -1, dn = Object.keys(G.done).length;
    return `<div class="skill plain"><span><b>${dn} of 189 days</b><small>${now ? `You are in lesson ${at + 1}, day ${dayIn(now)} of 7` : 'You finished the course'}</small><span class="bar"><i style="width:${dn / 1.89}%"></i></span></span></div>${SECTIONS.map((x) => `<h3 class="wkh">${x.t}</h3><ol class="lp">${LESSONS.map((l, i) => [l, i]).filter(([, i]) => i * 7 + 1 >= x.a && i * 7 + 1 <= x.b).map(([l, i]) => { const y = G.byl?.[i], c = Array.from({ length: 7 }, (_, d) => G.done[i * 7 + d + 1]); return `<li class="${i === at ? 'here' : ''}"><span><b>${i + 1}. ${l.n}</b><span class="dots7" role="img" aria-label="${c.filter(Boolean).length} of 7 days">${c.map((d) => `<i class="${d ? 'on' : ''}"></i>`).join('')}</span></span><strong>${y && y[1] >= 5 ? `${pct(y[0] / y[1])}<small>in tune</small>` : ''}</strong></li>`; }).join('')}</ol>`).join('')}`;
  },
};
const progressPage = () => {
  const s = summary(); $('home').innerHTML = `${head('Progress')}${sample ? '<div class="notice line"><span><b>Sample numbers, not yours</b></span><button data-go="mine">Show mine</button></div>' : ''}${part === 'sessions' ? '' : `<section class="hero aura a2 sum"><p>${S.last || sample ? `Section ${sectionOf(Math.min(189, reachedIn(from()))) + 1}: ${SECTIONS[sectionOf(Math.min(189, reachedIn(from())))].t}` : 'Your first lesson starts it'}</p><b${/%/.test(s.b) ? '' : ' class="words"'}>${s.b}</b><span>${s.s}</span></section>`}
    ${sample ? '' : winsRow()}<div class="len segs" role="group" aria-label="What to see">${Object.entries(PARTS).map(([k, t]) => `<button data-part="${k}" aria-pressed="${k === part}">${t}</button>`).join('')}</div><div id="pv2">${VIEW[part]()}</div>${S.mic ? '' : '<p class="soft small lead" style="margin-top:16px">The microphone is off, so the app cannot measure your singing. You can turn it on in Settings.</p>'}`;
  if (part === 'sessions' && $('chart')) draw10(SKILLS[look], turnsOf(SKILLS[look]).slice(-span));
  $('home').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const { k, n, part: p, go, look: q } = b.dataset; if (q) { look = q; home(); document.querySelector(`[data-look=${q}]`).focus({ preventScroll: true }); } else if (go === 'span') { span = +n; home(); } else if (p) { part = p; home(); document.querySelector(`[data-part=${p}]`).focus({ preventScroll: true }); } else if (k) { span = 10; openSkill(SKILLS[k]); } else if (n) { span = 10; openSkill(noteSkill(n)); }
    else if (go === 'voice') openVoice(); else if (go === 'mine') { sample = null; home(); }
  };
};
const reachedIn = (s) => Math.max(s.next || 1, ...Object.keys(s.done).map(Number));
// made-up numbers for the test tools: ten weeks of someone who gets better, with good and bad days
const makeSample = () => {
  let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, o = { done: {}, hist: {}, byl: {}, sess: [], voice: { lo: -4, hi: 15 }, next: 53 }; let day = 0;
  for (let i = 69; i >= 0; i--) {
    if (rnd() < .26 || day >= 52) continue; const t = Date.now() - i * 864e5, q = 1 - i / 69, a = .42 + .4 * q + (rnd() - .5) * .16, d = (o.hist[dayKey(t)] = { p: [Math.round(40 * a), 40], w: [20 * (31 - 15 * q + rnd() * 7), 20], n: {} }); o.done[++day] = t;
    const l = lessonOf(day); add(o.byl, l, d.p[0], 40); ['S', 'R', 'G', 'M', 'P', 'D', 'N'].slice(0, day < 15 ? 1 : day < 22 ? 3 : day < 29 ? 5 : 7).forEach((k, j) => { const lean = [2, -9, -24, 15, 4, -18, -30][j] * (1.5 - q); d.n[k] = [9, lean * 9, (Math.abs(lean) * .6 + 36 - 22 * q) * 9, Math.round(10 * clamp(a + .12 - j * .05, .1, 1)), 10]; });
    if (day % 4 === 0) d.h = Math.round(6 + 8 * q + rnd() * 2); if (day > 15 && day % 3 === 0) d.e = [Math.round(12 * (.55 + .35 * q)), 12]; if (day > 35 && day % 2) d.b = [Math.round(20 * (.5 + .4 * q)), 20];
  }
  o.sess = Object.entries(o.hist).map(([k, d], i) => ({ t: dateOf(k), k: i % 4 === 3 ? 'Warm up, 10 minutes' : `Lesson ${lessonOf(i + 1) + 1}, day ${dayIn(i + 1)}: ${DAYS[i].t}`, ...d })); return o;
};

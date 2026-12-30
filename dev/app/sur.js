// Sur of the day, achievements, and a picture to share (KJ, 2026-12-30: "some kind of activity which engages them, and make them come back", "publish their progress on their insta or facebook").
// S.sur[day] = [best score, tries used]. S.won[achievement] = when. S.surs = scores of 90 or more, for the achievement.
// Everybody gets the same little line on the same day, in their own Sa. Nothing here reminds anybody of anything: KJ does not want reminders.
const SURS = [ // name, line
  ['Long, calm Sa', 'S:6'], ['Three steps up', 'S R G:3'], ['Up and home again', 'S R G R S:3'], ['Rest on Ga', 'S:2 G:4'], ['The jump to Pa', 'S:2 P:4'], ['Down the stairs', 'P M G R S:3'], ['A little wave', 'S R S R G:3'],
  ['Stand on Ma', 'S:2 M:4'], ['Round the hill', 'G M P M G:3'], ['Big steps', 'S G P G S:3'], ['Reach for high Sa', "P:2 S':4"], ['Just below home', 'S N.:2 S:3'], ['Five steps', 'S R G M P:3'], ['The way home', 'G R S N. S:3'],
  ['A look over Pa', 'P D P M G:3'], ['Touch Dha', 'S:2 D:4'], ['Soft landing', 'R G R S:3'], ['The last steps up', "P D N S':3"], ['Down from the top', "S' N D P:3"], ['The swing', 'S P S P S:3'], ['Slow and low', 'G:2 R:2 S:3'],
];
const SURBT = .9, TRIES = 3, dayNo = (t = Date.now()) => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }; // the day on the learner's own clock
const surOf = (plus = 0) => { const [t, x] = SURS[(dayNo() + plus) % SURS.length]; return { t, x }; };
const surAt = (back = 0) => S.sur?.[dayKey(+noon(back))], surRow = () => { let n = 0, i = surAt() ? 0 : 1; while (surAt(i++)) n++; return n; };
const surLine = () => { const x = surAt(); return !x ? surOf().t : x[1] < TRIES ? `Today ${x[0]}. ${TRIES - x[1] === 1 ? '1 try left' : `${TRIES - x[1]} tries left`}` : `Today ${x[0]}. A new one comes tomorrow`; };
const surCard = () => (knowsSa() ? `<button class="surc aura a5" data-sur><span class="sun" aria-hidden="true">${surAt()?.[0] ?? '1 min'}</span><span><b>Sur of the day</b><small>${surLine()}</small></span></button>` : '');
const openSur = () => { $('hi').open && $('hi').close(); if (surAt()?.[1] >= TRIES) { P = { s: [{ k: 'sur' }], keep: S.turn }; show(); $('deck').hidden = true; return surEnd(null); } practise({ k: 'sur', m: 1, h: 'Sur of the day', say: surOf().t }); };

// ---- how near the voice was. Frames of [time, pitch]: 100 within 20 cents all the way, nothing beyond 120. Whoever begins a little late is not punished: the best fit within half a second counts
const surScore = (F, L, bt) => {
  let best = 0, heard = 0; const all = L.n.reduce((c, n) => c + n.b * bt * .8, 0);
  for (let late = -.1; late <= .61; late += .05) {
    let sum = 0, v_ = 0; for (let i = 1; i < F.length; i++) { const [t, v] = F[i], dt = Math.min(.1, t - F[i - 1][0]), b = (t - late) / bt, n = L.n.find((q) => b >= q.at + q.b * .2 && b < q.at + q.b); if (!n || v === null) continue; v_ += dt; sum += dt * clamp((120 - Math.abs(fold(v, n.s) * 100)) / 100, 0, 1); }
    best = Math.max(best, sum / all); heard = Math.max(heard, v_ / all);
  }
  return { score: Math.min(100, Math.round(best * 104)), heard };
};
let sung = null; // the line of the best try, for the picture. Only in memory: never saved, never sent
FREE.push('sur'); NOKEYS.push('sur');
STEP.sur = async (q) => {
  const { t, x } = surOf(), L = line_(x), len = L.beats * SURBT; $('deck').hidden = true; me.show = false; const used = surAt()?.[1] || 0;
  $('dots').innerHTML = Array.from({ length: TRIES }, (_, i) => `<i class="${i < used ? 'd' : i === used ? 'n' : ''}"></i>`).join(''); $('say').innerHTML = `<p>Sur of the day</p><h2 id="h" tabindex="-1">${t}</h2>`; $('h').focus({ preventScroll: true });
  $('mid').innerHTML = `<canvas id="lane" role="img" aria-label="The notes of this line"></canvas>${status}`; $('foot').innerHTML = '';
  if (!mic) { cue('This needs the microphone', 'q'); tip('The app listens and gives you a score. Your voice stays on this phone.'); $('foot').innerHTML = lastRow('<button class="go" id="next">Use the microphone</button>'); $('bk0').onclick = close; $('next').onclick = async () => { S.mic = 1; save(); if (await micOn()) paint(); else { S.mic = 0; save(); tip(NOMIC); } }; return; }
  tip('Listen once. Then sing it back.'); await warm(); await bake(L, SURBT); drone(true);
  let T = clk() + .8; view = { L, T, bt: SURBT, how: 'names', p: [], play: 1 }; harm(L, T, SURBT, .8); await till(T - .1); cue('Listen', 'q'); await till(T + len);
  T += len + 2; view = { L, T, bt: SURBT, how: 'names', p: [] }; cue('Breathe in', 'q'); tip(L.n.length > 1 ? 'On aa, or with the names. Hold the last note.' : 'On aa. Hold it to the end.'); await till(T - 1.5); gapLeak = 0; inGap = true; await till(T - .05); mic.leak = clamp(gapLeak, .001, .018); inGap = false;
  const F = [], got = score(view), judge_ = hearing, w = view; tgt = () => { const b = (clk() - T) / SURBT; return L.n.find((n) => b >= n.at && b < n.at + n.b)?.s ?? null; };
  hearing = (v, dt, now) => { judge_(v, dt, now); F.push([ear() - .07 - T, v]); }; cue('Sing it back'); await till(T + len + .5); hearing = tgt = null;
  (S.log ??= {})[dayKey()] = (S.log[dayKey()] || 0) + (len * 2 + 3) / SPEED; const { score: n, heard } = surScore(F, L, SURBT);
  if (heard < .25) { cue('I did not hear you', 'q'); tip('That did not cost a try. Come closer, or sing a little louder.'); $('foot').innerHTML = lastRow('<button class="go" id="next">Sing again</button>'); $('bk0').onclick = close; $('next').onclick = paint; return; }
  keepNotes(L, w.hit); keepGrowth(L, got, w.hit); const day = ((S.sur ??= {})[dayKey()] ??= [0, 0]), before_ = day[0]; if (n >= before_) sung = { day: dayKey(), L, F: F.map(([t, v]) => { const b = t / SURBT, q = L.n.find((x) => b >= x.at && b < x.at + x.b), d = q && v !== null ? fold(v, q.s) : 9; return [b, Math.abs(d) < 3 ? q.s + d : null]; }) }; day[1]++; day[0] = Math.max(day[0], n); if (n >= 90) S.surs = 1; const K = Object.keys(S.sur); if (K.length > 120) delete S.sur[K[0]]; save(); surEnd(n, before_);
};

// ---- the result: the number grows, what is really better is said, and tomorrow's line is named
const surWord = (n) => (n >= 90 ? 'Pure sur' : n >= 75 ? 'Beautiful' : n >= 55 ? 'Getting close' : n >= 30 ? 'A good start' : 'Listen, and try once more');
const surNews = (n, before_) => {
  const past = Object.entries(S.sur || {}).filter(([k]) => k !== dayKey()), last = surAt(1)?.[0], top = Math.max(0, ...past.map(([, x]) => x[0])), best = surAt()[0];
  if (n !== null && past.length && n > top && n > before_) return 'Your best score so far.'; if (n !== null && before_ && n > before_) return `${n - before_} more than your last best today.`;
  if (last !== undefined && best > last) return `${best - last} more than yesterday.`; if (!past.length) return 'Your first score. Tomorrow you can beat it.'; return last !== undefined ? `Yesterday it was ${last}.` : `Your best is ${Math.max(top, best)}.`;
};
const surEnd = (n, before_ = 0) => {
  run++; hearing = view = tgt = null; hush(); const [best, used] = surAt(), left = TRIES - used, shown_ = n ?? best, row = surRow(), good = n !== null && (n >= 75 || n > before_ && before_), won = newWon();
  $('dots').innerHTML = Array.from({ length: TRIES }, (_, i) => `<i class="${i < used ? 'd' : ''}"></i>`).join(''); $('say').innerHTML = `<p>Sur of the day: <span>${surOf().t}</span></p><h2 id="h" tabindex="-1">${surWord(shown_)}</h2>`;
  $('mid').innerHTML = `<div class="surn${good ? ' good' : ''}"><svg class="sring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle id="srg" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="${n === null ? shown_ : 0} 200"/></svg><b id="sn" aria-label="${shown_} of 100">${n === null ? shown_ : 0}</b><small>of 100</small></div><p id="tip">${surNews(n, before_)}</p>${wonNote(won)}
    <ol class="surw" aria-label="Your last seven days">${[6, 5, 4, 3, 2, 1, 0].map((i) => { const x = surAt(i); return `<li class="${x ? 'on' : ''}${i ? '' : ' now'}"><b>${x ? x[0] : ''}</b><small>${noon(i).toLocaleDateString('en', { weekday: 'narrow' })}</small></li>`; }).join('')}</ol><p class="soft small surt">${row > 1 ? `${row} days in a row. ` : ''}Tomorrow: <span>${surOf(1).t}</span></p>`;
  $('foot').innerHTML = `${left > 0 ? `<button class="go" id="next">${left === 1 ? 'One more try' : `Try again, ${left} left`}</button>` : ''}<div class="nb"><button id="bk0">Done</button><button id="shr" class="${left > 0 ? '' : 'go'}">${icon('share')}<span>Share</span></button></div>`;
  $('bk0').onclick = () => { close(); if (n !== null) offerSur(best); }; $('shr').onclick = () => shareCard('sur'); if (left > 0) $('next').onclick = async () => { if (S.mic && !mic) await micOn(); paint(); }; $('h').focus({ preventScroll: true });
  if (n === null) return; const me_ = run, t0 = performance.now(), still = matchMedia('(prefers-reduced-motion:reduce)').matches; (function up() { const e = $('sn'); if (me_ !== run || !e) return; const k = still ? 1 : Math.min(1, (performance.now() - t0) / 900); const at = shown_ * (1 - (1 - k) ** 3); e.textContent = Math.round(at); $('srg').setAttribute('stroke-dasharray', `${at} 200`); if (k < 1) requestAnimationFrame(up); })();
  if (good || won.length) [0, 4, 7, 12].forEach((s, i) => sustain(s, .1 + i * .13, 1.5 - i * .1, .5, .03, .8)); // a small flourish on the harmonium, only when there is a reason
};

// ---- achievements. Each is something that really happened, taken from what the app keeps
ICON.share = '<path d="M12 15V4M8 7.500 12 3.500l4 4M6 11.500H5.500a1.500 1.500 0 0 0-1.500 1.500v6a1.500 1.500 0 0 0 1.500 1.500h13a1.500 1.500 0 0 0 1.500-1.500v-6a1.500 1.500 0 0 0-1.500-1.500H18"/>';
const upTo = (a, b) => { for (let i = a; i <= b; i++) if (!S.done[i]) return false; return true; }, sungMin = () => Object.values(S.log || {}).reduce((a, b) => a + b, 0) / 60, rowMax = () => Math.max(longestRow(), surRow());
const WINS = { // big words of the picture, what for, when it is reached
  first: ['Day 1', 'You sang your first lesson', () => Object.keys(S.done).length > 0], row3: ['3 days', 'You sang three days in a row', () => rowMax() >= 3], sa: ['Sa', 'You finished lesson 1, your home note', () => upTo(1, 7)],
  row7: ['7 days', 'You sang a whole week in a row', () => rowMax() >= 7], sur: ['90+', 'You scored 90 or more in Sur of the day', () => !!S.surs], hold: ['10 seconds', 'You held one steady note for 10 seconds', () => (S.voice?.hold || 0) >= 10],
  hour: ['1 hour', 'You practised for one hour in all', () => sungMin() >= 60], seven: ['7 notes', 'You sang all seven notes', () => upTo(29, 35)], row21: ['21 days', 'You sang 21 days in a row', () => rowMax() >= 21], raag: ['Raag', 'You finished your first week in a raag', () => upTo(71, 77)],
};
const newWon = (quietly) => { const W = (S.won ??= {}), L = Object.keys(WINS).filter((k) => !W[k] && WINS[k][2]()); for (const k of L) W[k] = Date.now(); if (L.length && !quietly) save(); return L; };
if (!S.won) newWon(1); // what was reached before this page existed is simply there
const wonNote = (L) => (L.length ? `<button class="wonn" data-win="${L.at(-1)}">${icon('tick')}<span><b>New achievement</b><small>${WINS[L.at(-1)][1]}</small></span>${icon('share')}</button>` : '');
const openWins = () => { newWon(); const L = Object.keys(WINS), n = L.filter((k) => S.won[k]).length; showSheet(`<h2 id="sh" tabindex="-1">Your achievements</h2><p class="soft">${n} of ${L.length}. Touch one to share it.</p><div class="wins">${L.map((k, i) => `<button class="aura a${i % 6}" data-win="${k}" ${S.won[k] ? '' : 'disabled'}><b>${WINS[k][0]}</b><small>${WINS[k][1].replace(/^You (.)/, (m, c) => c.toUpperCase())}</small></button>`).join('')}</div><button class="wide" data-do="close">Close</button>`); };
const winsRow = () => { const n = Object.keys(S.won || {}).length; return `<button class="skill" data-wins><span><b>Your achievements</b><small>${n ? `${n} of ${Object.keys(WINS).length}` : 'Your first lesson brings the first one'}</small></span><i></i>${icon('play')}</button>`; };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-sur],[data-wins],[data-win]'); if (!b) return; if (b.dataset.win) shareCard('win', b.dataset.win); else if ('wins' in b.dataset) openWins(); else openSur(); });

// ---- the picture: 1080 x 1920, the size of a story. Everything that matters stands in the middle 1080 x 1350, so a square or tall post cuts nothing off
// kind: sur, win (with its name) or day (the lesson or session that was just finished)
const cardFacts = (kind, id) => {
  if (kind === 'sur') { const [n] = surAt(), row = surRow(); return { top: 'Sur of the day', big: String(n), under: 'of 100', line: surOf().t, more: row > 1 ? `${row} days in a row` : 'One minute of singing', ask: 'Can you beat me?' }; }
  if (kind === 'win') return { top: 'My achievement', big: WINS[id][0], under: '', line: WINS[id][1].replace(/^You/, 'I').replace(' your ', ' my '), more: '', ask: 'Learning to sing, one day at a time' };
  const s = S.sess?.at(-1), pc = s?.t === sitting.t && s.p?.[1] ? Math.round(s.p[0] / s.p[1] * 100) : null, row = inARow(); return { top: 'I sang today', big: pc === null ? `${Math.max(1, Math.round((S.log?.[dayKey()] || 0) / 60))} min` : `${pc}%`, under: pc === null ? '' : 'of my notes in tune', line: sitting.k.split(':')[0], more: row > 1 ? `${row} days in a row` : '', ask: 'Learning to sing, one day at a time' };
};
// quiet on purpose (KJ found badges and bright shapes kiddish): night, one large number, and the line that was really sung over the notes it was meant to meet
const drawCard = (f, own) => {
  const c = document.createElement('canvas'), W = (c.width = 1080), H = (c.height = 1920), g = c.getContext('2d'), X = 96, R = W - X, GOLD = '#f0c48a', sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0a0f26'); sky.addColorStop(.6, '#141c42'); sky.addColorStop(1, '#2a2550'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const q = g.createRadialGradient(W, 1080, 0, W, 1080, 900); q.addColorStop(0, '#f0a06a3a'); q.addColorStop(1, '#f0a06a00'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const put = (s, x, y, size, w, col, max = R - X, al = 'left') => { if (!s) return 0; g.textAlign = al; g.textBaseline = 'alphabetic'; g.font = `${w} ${size}px ${FONT}`; const k = Math.min(1, max / g.measureText(T(s)).width); g.font = `${w} ${size * k}px ${FONT}`; g.fillStyle = col; g.fillText(s, x, y); return g.measureText(T(s)).width; };
  const rule = (y) => { g.fillStyle = '#ffffff2e'; g.fillRect(X, y, R - X, 2); }, curve = (P, w, col) => { g.beginPath(); let on = 0; for (const [x, y] of P) { if (y === null) { on = 0; continue; } on ? g.lineTo(x, y) : g.moveTo(x, y); on = 1; } g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  put('Sadhana', X, 380, 52, 700, '#fff'); put(new Date().toLocaleDateString(LANG + '-IN', { day: 'numeric', month: 'long' }), R, 380, 40, 500, '#ffffffb3', 460, 'right'); rule(420);
  put(f.top, X, 512, 48, 600, GOLD); const w = put(f.big, X - 8, 790, 290, 600, '#fff', f.under ? 560 : R - X); if (f.under) put(f.under, X + w + 24, 790, 46, 500, '#ffffffb3', R - X - w - 24);
  if (own) { const L = own.L, lo = Math.min(...L.n.map((n) => n.s)), hi = Math.max(...L.n.map((n) => n.s)), x = (b) => X + b / L.beats * (R - X), y = (s) => 1170 - (hi === lo ? .5 : (s - lo) / (hi - lo)) * 230; for (const n of L.n) { g.fillStyle = '#ffffff66'; g.fillRect(x(n.at) + 4, y(n.s) - 2, x(n.at + n.b) - x(n.at) - 8, 4); } const P = own.F.filter(([b]) => b >= 0 && b <= L.beats).map(([b, s]) => [x(b), s === null ? null : y(s)]); curve(P, 26, '#f0c48a2e'); curve(P, 9, GOLD); }
  else { const P = Array.from({ length: 400 }, (_, i) => { const t = i / 399; return [X + t * (R - X), 1050 + Math.sin(t * 44) * 110 * Math.sin(Math.PI * t) * (1 - t * .75)]; }); curve(P, 26, '#f0c48a26'); curve(P, 7, GOLD); }
  put(f.line, X, 1330, 60, 650, '#fff'); put(f.more, X, 1402, 44, 500, '#ffffffb3'); rule(1460); put(f.ask, X, 1538, 44, 600, '#fff'); put('Free on iPhone and Android', X, 1604, 36, 500, '#ffffffb3', 520); put('sadhanaapp.in', R, 1604, 40, 700, GOLD, 360, 'right'); return c;
};
const shareCard = async (kind, id) => {
  if (ec && playing.length) quiet(playing); const f = cardFacts(kind, id), c = drawCard(f, kind === 'sur' && sung?.day === dayKey() ? sung : null), url = c.toDataURL('image/jpeg', .92), app = window.SadhanaPhone?.share, words = `${T(f.top)}: ${T(f.big)}. ${T('I am learning to sing with Sadhana.')} https://sadhanaapp.in/?from=share`;
  const bin = atob(url.split(',')[1]), file = new File([Uint8Array.from(bin, (x) => x.charCodeAt(0))], 'sadhana.jpg', { type: 'image/jpeg' }), can = app || !!navigator.canShare?.({ files: [file] }); // made before the tap, because a phone only opens its share list right after one
  showSheet(`<h2 id="sh" tabindex="-1">Share your progress</h2><img class="card" src="${url}" alt="The picture you share"><p class="soft small" id="shs" role="status">${can ? 'Next, choose Instagram, Facebook or WhatsApp.' : 'Save the picture, then post it on Instagram, Facebook or WhatsApp.'} Only this picture is shared, never your voice.</p>${can ? '<button class="go" data-do="send">Share</button>' : ''}${app ? '' : `<a class="btn${can ? '' : ' go'}" href="${url}" download="sadhana.jpg">Save the picture</a>`}<button class="wide" data-do="close">Close</button>`, {
    send: async () => { if (app) return window.SadhanaPhone.share(url.split(',')[1], words); try { await navigator.share({ files: [file], ...(/iPhone|iPad/.test(navigator.userAgent) ? {} : { text: words }) }); } catch (e) { if (e.name !== 'AbortError') $('shs').textContent = 'That did not work. Save the picture and post it yourself.'; } }, // an iPhone leaves Instagram out of the list when words come with the picture
  });
};

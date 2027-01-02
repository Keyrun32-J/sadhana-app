// More practice: everything beyond the guided course, behind one button on the Riyaaz page (KJ, 2026-12-28: the app at parity with the other singing apps).
// Instruments to play on their own, more raags, more alankars, ear training, the notes of a tune, and the month calendar.
// The raags below: aaroh, avroh, resting note and time as given on Wikipedia, read 2026-12-28 (Bhairav, Durga, Alhaiya Bilaval, Khamaj, Desh, Bhimpalasi, Malkauns, Bageshri, Brindavani Sarang).
// The slow phrases (ph) were written for this app and a Hindustani teacher still has to check them.
// set: all notes. hold: the notes for "Hold each note", where both Ni or a note that is skipped going up would not make a good ladder
const MORE = {
  bhairav: { n: 'Bhairav', set: 'S r G M P d N', home: 'komal Dha', time: 'At daybreak', say: 'Grave and calm, with a low swaying Re and Dha.', aroh: "S r G M / P d N S'", avaroh: "S' N d P / M G r S", pakad: ['G M d:2 / P:4', 'G M r:2 / S:4'],
    ph: ['S:3 N.:2 S r:2 S:3', 'S r G M:2 G r:2 S:3', 'G M P:3 G M r:2 S:2', 'G M d:3 P:3 M P:2', 'M P d:2 P:2 G M r:2 S:2', "P d N S':4 d:2 P:2", "S' r' S':2 N d:2 P:3", 'P M G M r:3 S:4'] },
  bilawal: { n: 'Alhaiya Bilawal', set: 'S R G M P D n N', hold: 'S R G M P D N', home: 'Dha', time: 'In the morning', say: 'Bright. Komal Ni is touched only on the way down.', aroh: "S R G P / D N S':2", avaroh: "S' N D n / D P M G / R S:3", pakad: ['G R G P / M G M R', 'G P D n / D P:3'],
    ph: ['S:3 N. S:2 R S:3', 'S R G:3 M R:2 S:3', 'G R G P:3 M G:3', 'G P D:3 P M G:2', 'D n D P:3 M G:2 R:2', "G P N D N S':4 D P:2", "S' N D n D P:3 M G:2", 'M G M R G P M G R S:3'] },
  durga: { n: 'Durga', set: 'S R M P D', home: 'Ma', time: 'At night, 9 to 12', say: 'Five notes, no Ga and no Ni. Open and gentle.', aroh: "S R M P / D S':3", avaroh: "S' D P M / R S:3", pakad: ['M P D:2 / M R:3', 'S R D.:2 / S:4'],
    ph: ['S:3 D. S R:2 S:3', 'S R M:3 R:2 S:3', 'R M P:3 M R:2 S:2', 'M P D:3 M:2 R:2 S:2', 'R M P D:2 P M:2 R:2 S:2', "M P D S':4 D P M:2", "S' R' S':2 D:2 P M:3", 'D P M:2 R:2 D. S:4'] },
  sarang: { n: 'Vrindavani Sarang', set: 'S R M P n N', hold: 'S R M P N', home: 'Re', time: 'At midday', say: 'No Ga and no Dha. Ni is full going up, komal coming down.', aroh: "N. S R M / P N S':2", avaroh: "S' n P M / R S N. S", pakad: ['N. S R M / R P M R', 'N.:2 S:2'],
    ph: ['S:3 N. S R:3 S:2', 'N. S R:2 M R:3 S:2', 'R M P:3 M R:3', 'M P n P:3 M R:2 S:2', "R M P N S':4 n P:2", "N S' R' S':3 n P:2", "S' n P:3 M R:2 S:2", 'P M R:2 N. S:4'] },
  bhimpalasi: { n: 'Bhimpalasi', set: 'S R g M P D n', hold: 'S g M P n', home: 'Ma', time: 'In the afternoon', say: 'Tender. Re and Dha come only on the way down.', aroh: "n. S g M / P n S':2", avaroh: "S' n D P / M g R S", pakad: ['n. S M:2 / M g:3', 'P M g:2 / R S:3'],
    ph: ['S:3 n. S:2 R n. S:3', 'n. S g:2 R S:3', 'n. S M:3 g M:3', 'g M P:3 M g:2 R S:2', 'M P n:2 D P:3 M P:2', "P n S':4 n D P:2", "S' g' R' S':3 n D P:2", 'P M g M g:2 R:2 S:4'] },
  khamaj: { n: 'Khamaj', set: 'S R G M P D n N', hold: 'S G M P D N', home: 'Ga', time: 'At night, 9 to 12', say: 'Sweet and playful. Many light songs live here.', aroh: "S G M P / D N S':2", avaroh: "S' n D P / M G R S", pakad: ['n D M P / D M G:2'],
    ph: ['S:3 G M:2 G:3 R S:2', 'G M P:3 M G:3', 'G M P D:2 M G:3', 'G M D n D:2 P:2 M G:2', 'P D n D P:2 D M G:3', "G M D N S':4 n D P:2", "N S' R' S':2 n D:2 P:2", 'n D P:2 D M G:2 R:2 S:3'] },
  desh: { n: 'Desh', set: 'S R G M P D n N', hold: 'S R M P N', home: 'Re', time: 'Late in the evening', say: 'The raag of the rains. It always comes back to Re.', aroh: "N. S R:2 / M P N S'", avaroh: "S' n D P / D M G R / P M G R / G N. S:2", pakad: ["R M P N / S':4", "R' n D P / M G R:2"],
    ph: ['S:3 N. S R:3 S:2', 'N. S R:3 M G R:3', 'R M P:3 M G R:3', 'R M P N:2 D P:3', 'P n D P:2 M G R:3', "M P N S':4 N S':2", "R' n D P:3 M G R:2", 'P M G R:2 G N. S:4'] },
  bageshri: { n: 'Bageshri', set: 'S R g M P D n', hold: 'S g M D n', home: 'Ma', time: 'At night, 9 to 12', say: 'Someone waiting for a loved one. It leans on Ma.', aroh: "S g M D / n S':3", avaroh: "S' n D M / g R S:2", pakad: ['D. n. S:2 / M:4', 'M P D:2 / M g R S'],
    ph: ['S:3 n. D. n.:2 S:3', 'D. n. S M:3 g R S:2', 'S g M:3 g R:2 S:2', 'g M D:3 M:3', 'M P D:2 M g:2 R S:2', "M D n S':4 n D:2", "S' g' R' S':2 n D:2 M:2", 'D n D M g:2 R:2 S:4'] },
  malkauns: { n: 'Malkauns', set: 'S g M d n', home: 'Ma', time: 'After midnight', say: 'Five notes, no Re and no Pa. Deep and still.', aroh: "n. S g M / d n S':2", avaroh: "S' n d M / g M g S", pakad: ['g M d M / g M g S'],
    ph: ['S:3 n. d. n. S:3', 'S g M:3 g S:2', 'g M d:3 M:3', 'M d n:2 d M:3', 'g M d n d:2 M:2 g M:2', "M d n S':4 n d:2", "S' g' S':2 n d:2 M:3", 'd M g M g:2 S:4'] },
};
const raagOf = (k) => RAAG[k] || MORE[k];
const TIMES = { bhupali: 'Early night', yaman: 'In the evening', kafi: 'Any time, loved in spring' }, MOOD = { bhupali: 'Five notes. Open and serene.', yaman: 'Seven notes. Evening light.', kafi: 'Soft notes. Like a folk song.' };
const ALLR = [...Object.keys(RAAG), ...Object.keys(MORE)];

// ---- more alankars. shape: steps counted from the note it begins on. It moves up the scale one note at a time and comes down as its mirror. Each line fills whole cycles of its taal
const ALANK = [
  { t: 'Back and forth', shape: [0, 1, 0], taal: 'Dadra' }, { t: 'Three of each', shape: [0, 0, 0], taal: 'Dadra' }, { t: 'Jump, then fill', shape: [0, 2, 1], taal: 'Dadra' }, { t: 'Six in a wave', shape: [0, 1, 2, 2, 1, 0], taal: 'Dadra' },
  { t: 'Over the hill', shape: [0, 1, 2, 1], taal: 'Keherwa' }, { t: 'Zigzag', shape: [0, 2, 1, 3], taal: 'Keherwa' }, { t: 'Out and home', shape: [0, 1, 2, 0], taal: 'Keherwa' }, { t: 'Leap of four', shape: [0, 3], taal: 'Keherwa' }, { t: 'Leap of five', shape: [0, 4], taal: 'Keherwa' },
  { t: 'Five by five', shape: [0, 1, 2, 3, 4], taal: 'Jhaptaal' }, { t: 'Rock and climb', shape: [0, 1, 0, 1, 2], taal: 'Jhaptaal' }, { t: 'Three, then four', shape: [0, 1, 2, 0, 1, 2, 3], taal: 'Rupak' },
];
const alankLines = ({ shape, taal: name }) => {
  const up = "S R G M P D N S'".split(' '), n = TAAL[name].n, per = n / shape.length > 1 ? Math.floor(n / shape.length) : 1, turns = 8 - Math.max(...shape), make = (scale) => {
    const G = Array.from({ length: turns }, (_, i) => shape.map((x) => scale[i + x]).join(' ')), out = []; for (let i = 0; i < G.length; i += per) { const g = G.slice(i, i + per), left = per - g.length; if (left) g.push(`${scale[7]}:${left * shape.length}`); out.push(g.join(' / ')); } return out;
  };
  return [...make(up), ...make([...up].reverse())];
};
const alankStep = (a) => ph(a.t, `Listen, then sing. ${a.taal}, ${TAAL[a.taal].n} beats.`, alankLines(a), { m: 10, taal: a.taal, bt: TAAL[a.taal].bt });

// ---- ear training: from three notes to all twelve, then taals and raags
const EAR = [
  ['Higher or lower?', 'Two notes. Did it go up or down?', () => ({ k: 'ear', m: 4, h: 'Higher or lower?', say: 'Was the second note higher or lower?' })],
  ['Three notes', 'Sa, Re or Ga', () => quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G'], { m: 4 })],
  ['Five notes', 'Sa to Pa', () => quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G', 'M', 'P'], { m: 4 })],
  ['Seven notes', 'The whole scale', () => quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G', 'M', 'P', 'D', 'N'], { m: 5 })],
  ['All twelve notes', 'With komal notes and tivra Ma', () => quiz('note', 'All twelve notes', 'You hear Sa, then one note. Which is it?', ['S', 'r', 'R', 'g', 'G', 'M', 'M#', 'P', 'd', 'D', 'n', 'N'], { m: 5 })],
  ['Name the taal', 'Six beat cycles on the tabla', () => quiz('taal', 'Name the taal', 'Find beat 1, then count.', Object.keys(TAAL), { m: 5 })],
  ['Name the raag', 'Four raags, new ones each time', () => { const K = [...ALLR], o = []; while (o.length < 4) o.push(K.splice(Math.floor(Math.random() * K.length), 1)[0]); return quiz('raag', 'Name the raag', 'Listen for the notes that give it away.', o, { m: 5 }); }],
];

// ---- one raag: when it is sung, its notes, and ways to practise it
const openRaag = (k) => {
  const r = raagOf(k), W = [['Up and down', 'Aaroh and avroh', ph(r.n, 'Its road, up and down.', [r.aroh, r.avaroh], { m: 8, bt: .8 })], ['The phrase that names it', 'Pakad', ph('Pakad', `The phrase that says ${r.n}.`, r.pakad, { m: 6, bt: .75 })],
    ['Slow phrases', 'Eight lines, one by one', ph('Slow phrases', 'Slowly. Rest where the line rests.', r.ph, { m: 10, bt: .7 })], ['Alaap, your own way', 'Free singing with the tanpura', ladder(r.set, 'Alaap', `Wander, and come home. ${r.n} rests on ${r.home}.`, { m: 8, raag: k })]];
  $('sheet').innerHTML = `<p class="soft small">${r.time || TIMES[k]}. It rests on ${r.home}</p><h2 id="sh" tabindex="-1">Raag ${r.n}</h2><p class="read">${r.say || MOOD[k]}</p>${keyArt(r.set)}<dl class="arav"><dt>Aaroh</dt><dd>${lineHtml(r.aroh)}</dd><dt>Avroh</dt><dd>${lineHtml(r.avaroh)}</dd></dl>
    <button class="wide" id="rh">${icon('play')} Hear it</button><h3 class="wkh">A whole session</h3><div class="row"><button class="go half" data-f="10">10 minutes</button><button class="half" data-f="20">20 minutes</button></div><ul class="ways">${W.map(([t, d], i) => `<li><button data-w="${i}"><span><b>${t}</b><small>${d}</small></span>${icon('play')}</button></li>`).join('')}</ul><button class="wide" id="lc" style="margin-top:14px">Close</button>`;
  const shut = () => { quiet(playing); $('sheet').close(); };
  $('sheet').onclick = async (e) => {
    const w = e.target.closest('[data-w]'), f = e.target.closest('[data-f]'); if (e.target === $('sheet') || e.target.id === 'lc') return shut(); if (w) { quiet(playing); return practise({ ...W[w.dataset.w][2] }); } if (f) { quiet(playing); return doFlow(+f.dataset.f, k); }
    if (e.target.closest('#rh')) { const me = run; await warm().catch(() => {}); if (me !== run || !$('sheet').open) return; quiet(playing); let T = clk() + .1; for (const x of [r.aroh, r.avaroh]) { const L = line_(x); await bake(L, .5); if (!$('sheet').open) return; T = Math.max(T, clk() + .1); harm(L, T, .5, .8); T += (L.beats + .8) * .5; } }
  };
  $('sheet').addEventListener('close', () => { if (!les) quiet(playing); }, { once: true }); if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; $('sh').focus({ preventScroll: true });
};
// notes in writing: a line under a komal note, a stroke over tivra Ma, a dot below or above for the octave
const noteHtml = (n) => `<span class="nt${'rgdn'.includes(n.k) ? ' ko' : n.k === 'M#' ? ' ti' : ''}${n.oct < 0 ? ' lw' : n.oct > 0 ? ' hg' : ''}" aria-label="${n.oct < 0 ? 'low ' : n.oct > 0 ? 'high ' : ''}${SPOKEN[n.k] || NAME[n.k]}">${NAME[n.k][0].toUpperCase() + NAME[n.k].slice(1)}</span>`;
const lineHtml = (x) => line_(x).n.map(noteHtml).join(' ');

// ---- the page
const morePage = () => {
  const row = (at, t, d) => `<li><button ${at}><span><b>${t}</b><small>${d}</small></span>${icon('play')}</button></li>`;
  $('home').innerHTML = `${head('More practice', 'practice')}<ul class="ways">${row('data-t="play"', 'Instruments', 'Harmonium, tanpura, tabla and a metronome')}${row('id="wr"', 'Notes of a tune', 'Sing any tune and see its notes')}${row('id="cl"', 'Your calendar', 'The days you practised')}</ul>
    <div class="head"><h3>Raags</h3><span class="soft small">${ALLR.length}</span></div><div class="rlist">${ALLR.map((k, i) => `<button class="aura a${i % 6}" data-rk="${k}"><b>${raagOf(k).n}</b><small>${raagOf(k).time || TIMES[k]}</small></button>`).join('')}</div>
    <div class="head"><h3>Ear training</h3></div><ul class="ways">${EAR.map(([t, d], i) => row(`data-ear="${i}"`, t, d)).join('')}</ul>
    <div class="head"><h3>Alankars</h3><span class="soft small">${ALANK.length}</span></div><ul class="ways">${ALANK.map((a, i) => row(`data-al="${i}"`, a.t, `${line_(alankLines(a)[0]).n.slice(0, Math.min(8, a.shape.length * 2)).map((n) => cap(n.k)).join(' ')}. ${a.taal}`)).join('')}</ul>`;
  $('home').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const { rk, ear, al } = b.dataset;
    if (b.id === 'wr') practise({ ...writeStep }); else if (b.id === 'cl') openCalendar(); else if (rk) openRaag(rk); else if (ear) practise(EAR[ear][2]()); else if (al) practise(alankStep(ALANK[al]));
  };
};

// ---- the instruments: a harmonium under the fingers, the tanpura, and the tabla or a click at any speed
const jam = { oct: 0, tan: false, on: false, k: 'Teentaal', bpm: 88, i: 0, T: 0, z: null, beats: [], held: new Map() };
const tick_ = (T, strong) => { const t = Math.max(ec.currentTime, T / SPEED), o = ec.createOscillator(), g = ec.createGain(); o.frequency.value = strong ? 1600 : 1100; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((strong ? .5 : .3) * vol('d'), t + .002); g.gain.exponentialRampToValueAtTime(.001, t + .06); o.connect(g).connect(main()); o.start(t); o.stop(t + .08); playing.push([o, g]); };
const jamN = () => (jam.k === 'click' ? 4 : TAAL[jam.k].n);
const jamStop = () => { clearInterval(jam.z); jam.z = null; jam.on = false; jam.beats = []; if (ec) quiet(playing); };
const letGo = (id) => { const l = jam.held.get(id); if (l) { quiet(l.s, .07); l.g?.classList.remove('t'); jam.held.delete(id); } };
// leaving the page, or another app in front: everything falls silent
const jamOff = () => { for (const id of [...jam.held.keys()]) letGo(id); jamStop(); if (jam.tan) { jam.tan = false; quiet(droning, .25); } };
const jamStart = async () => {
  await warm(); await drums(); if (tab !== 'play') return; jamStop(); jam.on = true; jam.i = 0; jam.T = clk() + .15;
  const more = () => {
    if (jam.T < clk() - 1) jam.T = clk() + .1; // the phone was asleep
    while (jam.T < clk() + .45 * SPEED) { const bt = 60 / jam.bpm, n = jamN(), b = jam.i % n; if (jam.k === 'click') tick_(jam.T, b === 0); else tabla(jam.k, jam.T, 1, bt, b, .95); jam.beats.push([jam.T, b]); jam.T += bt; jam.i++; }
    if (playing.length > 60) playing.splice(0, playing.length - 60);
  };
  more(); jam.z = setInterval(more, 90); requestAnimationFrame(jamDraw); jamFace();
};
const jamDraw = () => {
  if (!jam.on || tab !== 'play') return; const now = clk() - lag() * SPEED; while (jam.beats.length > 1 && jam.beats[1][0] <= now) jam.beats.shift(); const b = jam.beats[0];
  if (b && b[0] <= now && b !== jam.shown) { jam.shown = b; document.querySelectorAll('#jb i').forEach((e, i) => e.classList.toggle('on', i === b[1])); const s = $('jw'); if (s) s.textContent = jam.k === 'click' ? b[1] + 1 : TAAL[jam.k].b[b[1]]; }
  requestAnimationFrame(jamDraw);
};
// two octave keys apart: the keyboard begins on the learner's Sa, or on the white key below it
const jamKeys = () => {
  const K = Array.from({ length: 13 + black(12) + black(0) }, (_, i) => i - black(0)), W = 340 / K.filter((s) => !black(s)).length, NM = ['Sa', 'Re', 'Re', 'Ga', 'Ga', 'Ma', 'Ma', 'Pa', 'Dha', 'Dha', 'Ni', 'Ni']; let x = 0, a = '', b = '';
  for (const s of K) { const m = (s % 12 + 12) % 12, d = UNDER.includes(m) ? 'text-decoration="underline"' : m === 6 ? 'text-decoration="overline"' : ''; if (!black(s)) { a += `<g data-s="${s}" class="w"><rect x="${(x + 1).toFixed(1)}" width="${(W - 2).toFixed(1)}" height="190" rx="8"/><text x="${(x + W / 2).toFixed(1)}" y="174" ${d}>${NM[m]}</text></g>`; x += W; } else b += `<g data-s="${s}" class="b"><rect x="${(x - W * .34).toFixed(1)}" y="-6" width="${(W * .68).toFixed(1)}" height="118" rx="6"/><text x="${x.toFixed(1)}" y="98" ${d}>${NM[m]}</text></g>`; }
  return `<svg id="jk" viewBox="0 0 340 190" role="group" aria-label="Harmonium, from Sa to high Sa">${a}${b}</svg>`;
};
const jamFace = () => {
  const n = jamN(), t = TAAL[jam.k]; if (!$('jb')) return; $('jb').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${t ? (t.clap.includes(i) ? 'bc' : waves(t).includes(i) ? 'bw' : '') : i ? '' : 'bc'}">${i + 1}</i>`).join(''); $('jb').style.setProperty('--n', n > 8 ? Math.ceil(n / 2) : n); jam.shown = null;
  $('jp').innerHTML = `${icon(jam.on ? 'pause' : 'play')}<span>${jam.on ? 'Stop' : 'Start'}</span>`; if (!jam.on) $('jw').textContent = t ? `${n} beats` : 'Click'; $('jt').setAttribute('aria-pressed', jam.tan); $('jt').textContent = jam.tan ? 'Stop the tanpura' : 'Play the tanpura'; $('jbpm').textContent = jam.bpm;
  document.querySelectorAll('[data-jk]').forEach((e) => e.setAttribute('aria-pressed', e.dataset.jk === jam.k)); document.querySelectorAll('[data-jo]').forEach((e) => { e.setAttribute('aria-pressed', +e.dataset.jo === jam.oct); e.disabled = +e.dataset.jo < 0 ? S.sa < -2 : +e.dataset.jo > 0 ? S.sa > 2 : false; });
};
const playPage = () => {
  if (jam.oct < 0 && S.sa < -2 || jam.oct > 0 && S.sa > 2) jam.oct = 0; // beyond the recorded keys it would not sound real
  $('home').innerHTML = `${head('Instruments', 'more')}<section class="jam"><h2>Harmonium</h2>${jamKeys()}<div class="len segs" role="group" aria-label="Octave">${[[-1, 'Low'], [0, 'Middle'], [1, 'High']].map(([o, t]) => `<button data-jo="${o}">${t}</button>`).join('')}</div></section>
    <section class="jam"><h2>Tanpura</h2><button class="wide" id="jt"></button></section>
    <section class="jam"><h2>Tabla and metronome</h2><div class="scroll tabs" role="group" aria-label="Beat cycle">${[...Object.keys(TAAL), 'click'].map((k) => `<button data-jk="${k}">${k === 'click' ? 'Metronome' : k}</button>`).join('')}</div><p id="jw"></p><div id="jb" aria-hidden="true"></div>
    <div class="spd"><button data-js="-4" aria-label="Slower">−</button><label><b id="jbpm"></b> beats a minute<input type="range" id="jr" min="30" max="300" step="1" value="${jam.bpm}" aria-label="Speed, beats a minute"></label><button data-js="4" aria-label="Faster">+</button></div><button class="go" id="jp"></button></section>`;
  jamFace(); warm().catch(() => {}); const speed = (v) => { jam.bpm = clamp(Math.round(v), 30, 300); $('jr').value = jam.bpm; $('jbpm').textContent = jam.bpm; };
  $('jr').oninput = () => speed(+$('jr').value);
  const jk = $('jk'); jk.onpointerdown = async (e) => { const g = e.target.closest('[data-s]'); if (!g) return; e.preventDefault(); const id = e.pointerId; letGo(id); const l = { s: [], g }; jam.held.set(id, l); g.classList.add('t'); if (!eb || ec.state !== 'running') await warm().catch(() => {}); if (jam.held.get(id) === l && eb) sustain(+g.dataset.s + 12 * jam.oct, 0, 30, .8, .03, .3, l.s); };
  jk.onpointermove = (e) => { const l = jam.held.get(e.pointerId); if (!l) return; const g = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#jk [data-s]'); if (g && g !== l.g) { quiet(l.s, .05); l.g.classList.remove('t'); l.g = g; g.classList.add('t'); l.s = []; if (eb) sustain(+g.dataset.s + 12 * jam.oct, 0, 30, .8, .05, .3, l.s); } };
  $('home').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return; const { jk: k, jo, js } = b.dataset;
    if (k) { jam.k = k; if (jam.on) await jamStart(); else if (k !== 'click') speed(60 / TAAL[k].bt); jamFace(); } else if (jo) { jam.oct = +jo; jamFace(); } else if (js) speed(jam.bpm + +js);
    else if (b.id === 'jp') { if (jam.on) { jamStop(); jamFace(); } else await jamStart(); } else if (b.id === 'jt') { jam.tan = !jam.tan; jamFace(); await warm(); if (tab === 'play') drone(jam.tan); }
  };
};
for (const x of ['pointerup', 'pointercancel']) addEventListener(x, (e) => letGo(e.pointerId));
document.addEventListener('visibilitychange', () => { if (document.hidden && tab === 'play') { jamOff(); jamFace(); } });

// ---- the notes of a tune: sing it, and it is written down
const writeStep = { k: 'write', m: 2, h: 'Notes of a tune', say: 'Sing any tune on aa. I write down its notes.' }, KEYOF = ['S', 'r', 'R', 'g', 'G', 'M', 'M#', 'P', 'd', 'D', 'n', 'N'];
// from the voice, note by note: a note counts when it is held steady for a tenth of a second. The way from one note to the next is not written
const writer = () => {
  const N = []; let k = null, d = 0, off = 0, z = null, was = null, len = 0; const put = () => { if (k !== null && d >= .1) { const p = N.at(-1), all = len; if (p && p.s === k && !p.cut) p.d += all; else N.push({ s: k, d: all }); } };
  return { N, end() { put(); k = null; d = len = 0; if (N.length) N.at(-1).cut = true; }, hear(v, dt) {
    if (v === null) { off += dt; if (off > .1) { was = null; if (k !== null) this.end(); } return; } off = 0; const calm = was !== null && Math.abs(v - was) < 5 * dt; was = v; const c = calm ? dt : 0; /* a gliding voice is on its way, not on a note */ const n = k !== null && Math.abs(v - k) < .62 ? k : Math.round(v);
    if (n === k) { d += c; len += dt; z = null; return; } if (k === null) { k = n; d = c; len = dt; return; } if (z?.n !== n) z = { n, d: 0, c: 0 }; z.d += dt; z.c += c; if (z.d >= .07) { put(); k = n; d = z.c; len = z.d; z = null; } } };
};
Object.assign(STEP, {
  async write() {
    $('deck').hidden = true; let N = S.wrote || [], w = null; const top = 90;
    $('mid').innerHTML = `<div id="wn" role="status"></div>${status}<button class="go" id="wg">Start singing</button><div class="row" id="wo"><button id="wh">Hear it</button><button id="ws">Begin on Sa</button><button id="wc">Clear</button></div>`;
    $('foot').innerHTML = `<button class="wide" id="wd">Done</button>`; $('wd').onclick = close;
    const show_ = () => { const L = (w?.N || N).map((x) => ({ k: KEYOF[(x.s % 12 + 12) % 12], oct: Math.floor(x.s / 12) })); $('wn').innerHTML = L.length ? L.map(noteHtml).join(' ') : '<span class="soft">The notes come here</span>'; $('wn').scrollTop = 1e6; $('wo').hidden = !!w || !N.length; };
    const stop = () => { hearing = null; w.end(); N = w.N.map(({ s, d }) => ({ s, d: Math.round(d * 100) / 100 })); w = null; if (N.length) { S.wrote = N; save(); } $('wg').textContent = 'Sing another tune'; cue(N.length ? `${N.length} note${N.length > 1 ? 's' : ''}` : 'I did not hear a tune', N.length ? 'ok' : 'q'); tip(N.length ? 'Sung in another key? Begin on Sa moves the first note to Sa.' : 'Come closer, or sing a little louder.'); show_(); };
    show_(); if (N.length) tip('This is your last tune.');
    $('wg').onclick = async () => {
      if (w) return stop(); quiet(playing); await warm(); if (!mic) { S.mic = 1; if (!(await micOn())) { S.mic = 0; save(); return tip(NOMIC); } } if (!les) return; quiet(droning); mic.leak = .006; let last = 0; w = writer(); $('wg').textContent = 'Stop'; cue('Sing'); tip('One clear note after another works best.'); show_();
      hearing = (v, dt) => { w.hear(v, dt); if (w.N.length !== last) { last = w.N.length; show_(); if (last >= top) stop(); } };
    };
    $('wc').onclick = () => { quiet(playing); N = []; delete S.wrote; save(); cue(''); tip(''); $('wg').textContent = 'Start singing'; show_(); };
    $('ws').onclick = () => { const by = N[0].s; N = N.map((x) => ({ ...x, s: x.s - by })); S.wrote = N; save(); show_(); cue('It begins on Sa now', 'ok'); tip('Hear it, or read it out loud.'); };
    $('wh').onclick = async () => { quiet(playing); await warm(); let at = 0; const n = N.map((x) => { const b = clamp(x.d, .22, 3), y = { s: x.s, k: KEYOF[(x.s % 12 + 12) % 12], oct: 0, b, at, bar: 0, w: null }; at += b; return y; }), L = { n, beats: at }; await bake(L, 1); if (les && !w) harm(L, clk() + .1, 1, .8); };
  },
});

// ---- the calendar: every day with a minute of singing or more. Days without are simply empty
const sangOn = (t) => (S.log?.[dayKey(+t)] || 0) >= 60, noon = (x = 0) => { const t = new Date(); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - x); return t; };
const inARow = () => { let n = 0, i = sangOn(noon()) ? 0 : 1; while (sangOn(noon(i++))) n++; return n; }; // today counts once it has been sung. Until then yesterday's row still stands
const longestRow = () => { const D = Object.keys(S.log || {}).filter((k) => S.log[k] >= 60).map(dateOf).sort((a, b) => a - b); let best_ = 0, n = 0; D.forEach((t, i) => { n = i && Math.round((t - D[i - 1]) / 864e5) === 1 ? n + 1 : 1; best_ = Math.max(best_, n); }); return best_; };
const openCalendar = (back = 0) => {
  const now = new Date(), a = new Date(now.getFullYear(), now.getMonth() - back, 1, 12), y = a.getFullYear(), m = a.getMonth(), len = new Date(y, m + 1, 0).getDate(), lead = (a.getDay() + 6) % 7, D = Array.from({ length: len }, (_, i) => new Date(y, m, i + 1, 12)), min = Math.round(D.reduce((c, t) => c + (S.log?.[dayKey(+t)] || 0), 0) / 60), n = D.filter(sangOn).length, row = inARow(), top = longestRow(), first_ = Math.min(+now, ...Object.keys(S.log || {}).map(dateOf)), more = +a > first_;
  $('sheet').innerHTML = `<h2 id="sh" tabindex="-1">Your calendar</h2><div class="facts vf"><li><b>${row} day${row === 1 ? '' : 's'}</b><span>in a row now</span></li><li><b>${top} day${top === 1 ? '' : 's'}</b><span>your longest row</span></li></div>
    <div class="calh"><button id="cb" aria-label="Month before" ${more ? '' : 'disabled'}>${icon('left')}</button><b>${a.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</b><button id="cn" class="flip" aria-label="Month after" ${back ? '' : 'disabled'}>${icon('left')}</button></div>
    <div class="cal" role="img" aria-label="Practised on ${n} of ${len} days">${T('M T W T F S S').split(' ').map((d) => `<small>${d}</small>`).join('')}${'<span></span>'.repeat(lead)}${D.map((t) => `<span class="${sangOn(t) ? 'on' : ''}${dayKey(+t) === dayKey() ? ' now' : ''}">${t.getDate()}</span>`).join('')}</div><p class="soft">${n ? `${n} day${n === 1 ? '' : 's'} and ${min} minutes this month.` : 'No singing this month yet.'} A day off is fine.</p><button class="wide" id="lc" style="margin-top:14px">Close</button>`;
  $('sheet').onclick = (e) => { const b = e.target.closest('button'); if (e.target === $('sheet') || b?.id === 'lc') $('sheet').close(); else if (b?.id === 'cb') openCalendar(back + 1); else if (b?.id === 'cn') openCalendar(back - 1); };
  if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; $('sh').focus({ preventScroll: true });
};

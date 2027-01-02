// The new journey (KJ, 2027-01-02: "put this in real app"): what its screens need from the rest of the app. J is what is remembered, Voice is the sound and the microphone.
// The screens themselves: hook.js (first hum and the home note), day1.js, result.js, notes.js (each note measured alone), riyaaz.js, save.js (the account), timer.js, why.js, way.js (home, course, every day). Their look: way.css, all inside #jn.

// ---- what is remembered, all in S (app.js), so that it goes to the account and to a new phone too (joinStates in account.js)
// S.days { day: { tries, best, total, before, rows, skip, quiet, free } }, S.r1 tries of day 1, S.nw { Monday: { note: [matched, heard, distance] } }, S.rz { day on the calendar: seconds of riyaaz }, S.nomic.
// The last result of day 1 with the line of the voice is only on this phone ('sadhana-last1')
const J = (() => {
  const AT = { days: 'days', r1: 'r1', notes: 'nw', nomic: 'nomic' };
  const get = (k, d = null) => (k === 'last1' ? store('sadhana-last1') : S[AT[k]]) ?? d, put = (k, v) => { if (k === 'last1') return store('sadhana-last1', v); S[AT[k]] = v; save(); };
  return { get, put,
    get day() { return S.next || (S.done[LAST] ? LAST + 1 : Math.min(LAST, Math.max(0, ...Object.keys(S.done).map(Number)) + 1)); }, // the day that comes next. After the last one: 74
    // whoever has used Sadhana before keeps every day they have reached
    open: (n) => n <= J.day || !!S.done[n] || n <= Math.max(0, ...Object.keys(S.done).map(Number)),
    pass: (n) => { S.done[n] = Date.now(); if (n === J.day) { let k = n + 1; while (k <= LAST && S.done[k]) k++; S.next = k <= LAST ? k : null; S.day = S.next || LAST; } S.open = S.step = S.turn = 0; S.last = Date.now(); save(); },
    get riyaaz() { return S.rz?.[dayKey()] || 0; }, set riyaaz(v) { const R = (S.rz ??= {}); R[dayKey()] = Math.round(v); const K = Object.keys(R); if (K.length > 400) delete R[K[0]]; },
    sung: (sec) => { const k = dayKey(); (S.log ??= {})[k] = (S.log[k] || 0) + sec; S.last = Date.now(); }, // the minutes of the calendar
    // the numbers of a turn alone also go into the progress that was there before (growth.js). W: { note: [matched, heard, sum of the distance], 30 times a second }
    book: (W, name) => { const L = Object.entries(W).filter(([, v]) => v[1] >= 15); if (!L.length) return; if (sitting.k !== name) sitDown(name); for (const d of books()) for (const [k, [m, h, x]] of L) { const hit = m / h >= .6 ? 1 : 0; add(d, 'p', hit, 1); add((d.n ??= {}), k, h / 30, x / .3, Math.abs(x) / .3, hit, 1); } },
  };
})();

// ---- the same sound engine and the same microphone as the lessons before (app.js): the phone's own microphone in the Android app, the ways out of an iPhone (hear.js), the learner's loudness
const Voice = (() => {
  let ringing = [], last = 0, seen = 0, kept = null; const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const wake = async () => { ec ??= newSound(); if (ec.state !== 'running') await Promise.race([ec.resume(), nap(1500)]); };
  const ready = async () => { await wake(); if (!eb) await load(); };
  // a note never stops short (KJ, 2027-01-01): it fades over its last `tail` seconds. semi is counted from D3
  const play = async (semi, sec, tail = Math.min(.6, sec / 2)) => { await ready(); if (ringing.length > 60) ringing.splice(0, 30); sustain(semi - S.sa, .05, sec, .85 * vol('h'), .06, tail, ringing); await nap(sec * 1000 + 50 + (ec.outputLatency || 0) * 1000); };
  const hush = (sec = .7) => { if (!ec) return; quiet(ringing, sec / 4); quiet(playing, sec / 4); };
  // the tanpura, tuned to the Sa. false: it fades away
  let an = null, from = null; const tb_ = new Float32Array(2048);
  const tanpura = async (on) => { if (on === null || on === false) { if (ec) quiet(droning, .5); return; } const me = (tanpura.me = {}); await ready(); if (tanpura.me === me) drone(true); };
  const off = (x) => { tanpura.me = null; return tanpura(x); };
  // how loud the tanpura is right now, before it leaves the phone. Its strings swell and fade by more than double
  const tan = () => { const g = droning[0]?.[1]; if (!g) return 0; if (from !== g) { an = g.context.createAnalyser(); an.fftSize = 2048; g.connect(an); from = g; } an.getFloatTimeDomainData(tb_); return Math.sqrt(tb_.reduce((a, x) => a + x * x, 0) / tb_.length) * .5 / TAN; };
  const open = async () => { if (!(await micOn())) { S.mic = 0; save(); throw new Error('no microphone'); } if (S.mic !== 1) { S.mic = 1; save(); } };
  const shut = () => { kept = null; if (!tuning) micOff(); };
  // the voice now, in semitones from D3, or null. The phone's own microphone answers nothing when it has nothing new: then the last answer still holds for a moment
  const hear = () => { if (!mic) return null; const w = micFrame(), now = performance.now(); if (!w) return now - seen < 130 ? kept : null; const f = pitch(w[0], w[1], last); last = f || 0; seen = now; return (kept = f && loud > (mic?.clean ? .003 : .002) ? 12 * Math.log2(f / D3) : null); };
  // b: the strokes of the beats, bt: seconds for a beat
  const beat = async (b, bt, v = 1) => { await wake(); if (!sb) sb = await ec.decodeAudioData(await (await fetch('strokes.mp3')).arrayBuffer()); if (!eb) await load(); const T = ec.currentTime + .06; b.forEach((x, i) => { const s = SPLIT[x] || [x]; s.forEach((y, j) => hit(y, (T + (i + j / s.length) * bt) * SPEED, v)); }); };
  // the learner's own voice, kept on the phone only
  const record = () => { const r = newRecorder(), parts = []; r.ondataavailable = (e) => parts.push(e.data); r.start(); return () => new Promise((ok) => { r.onstop = () => ok(new Blob(parts, { type: r.mimeType || 'audio/webm' })); r.stop(); }); };
  // an iPhone may send the sound a way that nobody hears. It is asked once, at the first exercise (hear.js)
  const sure = async () => { if (typeof IPHONE !== 'undefined' && IPHONE && !S.hear && !navigator.webdriver) await hearAsk(); if (typeof hearFirst !== 'undefined' && (!navigator.webdriver || window.__ear)) await hearFirst(1); }; // hearFirst: the Android app (android/tools/sound-check.js)
  return { wake, load: ready, play, hush, drone: (sa) => (sa === null ? off(null) : tanpura(true)), open, shut, hear, tan, tabla: beat, record, sure, get on() { return !!mic; } };
})();

// The singing course: a test version, separate from the riyaz app. This file holds the state, the sound, the microphone,
// the lesson screen and the steps of stage 1. Lessons are in days.js and course.js, later steps in practice.js, the four pages in pages.js.
const $ = (id) => document.getElementById(id);
const SPEED = window.__speed || 1; // tests run the clock faster
const D3 = 146.832, SA_MIN = -5, SA_MAX = 10; // Sa in semitones from D3: A2 to C4
const NAMES = ['D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B', 'C', 'C#'];
const saName = (s) => NAMES[(s + 12) % 12], clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---- what is remembered: on this device only
const KEY = 'fys-state';
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }; // the day on the learner's own clock
// Version 2 of what is remembered: a week was put in after day 56, so later days and lessons moved on by one week. Every state is brought up to date before it is used,
// from this device, from the learner's store or from an account. Whoever stood right before the old day 57 now meets the new week
const NEW_AT = 57, later = (d) => (+d >= NEW_AT ? +d + 7 : +d);
const renew = (x) => {
  if (!x || x.v >= 2) return x; const keys = (o, f) => (o ? Object.fromEntries(Object.entries(o).map(([k, y]) => [f(k), y])) : o), name = (t) => (typeof t === 'string' ? t.replace(/^Lesson (\d+),/, (m, n) => `Lesson ${+n > 8 ? +n + 1 : n},`) : t);
  const wait_ = x.next === NEW_AT && !x.done?.[NEW_AT] && !(x.open && x.day === NEW_AT); // the new week comes next
  const y = { ...x, v: 2 }; if (x.done) y.done = keys(x.done, later); if (x.gates) y.gates = keys(x.gates, later); if (x.byl) y.byl = keys(x.byl, (k) => (+k >= 8 ? +k + 1 : +k));
  for (const k of ['day', 'next', 'short']) if (x[k]) y[k] = later(x[k]); if (wait_) y.next = NEW_AT; if (x.extra) y.extra = x.extra.map(later);
  if (x.sess) y.sess = x.sess.map((q) => ({ ...q, k: name(q.k) })); if (x.diary) y.diary = Object.fromEntries(Object.entries(x.diary).map(([k, l]) => [k, l.map(name)])); return y;
};
let S = { v: 2, sa: 0, day: 1, done: {}, extra: [], checks: 0, passed: false, mic: null, step: 0, turn: 0, open: 0, at: 0 };
try { S = { ...S, ...renew(JSON.parse(localStorage.getItem(KEY) || '{}')) }; } catch (e) {}
let P = null; // a practice on its own, outside the course: { s: [step], keep: the turn of the day's lesson }
let save = () => {
  S.at = Date.now(); const all = P ? { ...S, turn: P.keep, ...(P.was && { now: P.was }) } : S;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
  if (!P) cloud();
};
// recordings never leave the device
const box = (mode, f) => new Promise((ok, no) => {
  const o = indexedDB.open('find-your-sa', 2);
  o.onupgradeneeded = (e) => { // recordings of a day are kept under its number, so they move with it. From the last day back, so that none is written over
    if (!e.oldVersion) return o.result.createObjectStore('rec'); const T = o.transaction.objectStore('rec');
    T.openCursor(IDBKeyRange.bound(NEW_AT, 1e4), 'prev').onsuccess = (c) => { const r = c.target.result; if (!r) return; T.put(r.value, r.key + 7); r.delete(); r.continue(); };
  }; o.onerror = () => no(o.error);
  o.onsuccess = () => { const q = f(o.result.transaction('rec', mode).objectStore('rec')); q.onsuccess = () => { ok(q.result); o.result.close(); }; q.onerror = () => no(q.error); };
});

// ---- sound: a real harmonium, every second key from E2 to A#4, each a long recording of its own, in tune and even (tools/make_notes.py). From 1 s on a note goes round without a seam
let ec, eb, tb;
const SLOT = 6, GO = 1, END = 5, LOW = -10, KEYS = 16, FULL = 1; // seconds between the notes in the file, the part that goes round, and the level
// the harmonium goes through a little room, so that one note melts into the next. The room costs a phone a lot of work, so it is
// only used while a line is being prepared (see bake in practice.js), never while the learner is listening
let hall = null;
const room = (ec) => {
  const R = ec.sampleRate, bus = ec.createGain(), v = ec.createConvolver(), g = ec.createGain();
  if (hall?.sampleRate !== R) { // two different sides, so that it is wide on earphones. The high sounds die first, as in a real room
    hall = ec.createBuffer(2, R * .85, R); for (const c of [0, 1]) { const x = hall.getChannelData(c); let y = 0; for (let i = Math.round(.012 * R); i < x.length; i++) { const t = i / R; y += ((Math.random() * 2 - 1) - y) * (.34 * Math.exp(-t * 2) + .05); x[i] = y * Math.exp(-t * 6) * Math.min(1, (.85 - t) * 5); } }
  }
  v.buffer = hall; g.gain.value = .3; bus.connect(ec.destination); bus.connect(v).connect(g).connect(ec.destination); return bus;
};
const newSound = () => new AudioContext({ latencyHint: S.buf || .2 }); // a phone gets time to breathe, so the sound does not crackle when it is busy
// where the browser counts gaps in its sound, a phone that had some gets more time from the next opening on
let gaps = 0; const soundCheck = () => { const n = ec?.playbackStats?.underrunEvents; if (n === undefined) return null; if (n - gaps > 2 && !S.buf) { S.buf = .35; } gaps = n; return n; };
// how long the sound takes to reach the ear. Bluetooth takes longer, and not every phone says so
let late_ = 0, wireless = false, askedAt = 0; const lag = () => { const now = performance.now(); if (window.SadhanaPhone?.wireless && now - askedAt > 4000) { askedAt = now; wireless = SadhanaPhone.wireless(); } const o = ec.outputLatency || 0; late_ += (Math.min(.4, wireless && o < .1 ? .18 : o) - late_) * .1; return late_; };
// everything meets here. A limiter catches the loudest moments, when the harmonium, a Dha and the tanpura fall together, so nothing ever crackles
let way = null; const main = () => { if (!way) { const l = ec.createDynamicsCompressor(); way = ec.createGain(); way.gain.value = IPHONE && alone ? 1.6 : .8; l.threshold.value = -7; l.knee.value = 6; l.ratio.value = 10; l.attack.value = .002; l.release.value = .2; outOf(way, l); } return way; };
const cut = {}, playing = [], droning = [];
let loading = null; const load = () => { ec ??= newSound(); return (loading ??= Promise.all(['notes.mp3', 'tanpura-low.mp3', 'tanpura-high.mp3'].map(async (f) => ec.decodeAudioData(await (await fetch(f)).arrayBuffer()))).then(([a, ...t]) => { eb = a; tb = t; }).catch((e) => { loading = null; throw e; })); };
const warm = async () => { const me = run; ec ??= newSound(); await Promise.race([ec.resume(), new Promise((ok) => setTimeout(ok, 1500))]); if (!eb) await load(); if (me !== run) throw 'left'; };
// where the first note begins in the file: every decoder adds its own few milliseconds
let first = null; const firstNote = () => { if (first === null) { const x = eb.getChannelData(0); let i = 0; while (Math.abs(x[i]) < .004) i++; first = Math.max(0, i - Math.round(.002 * eb.sampleRate)); } return first; };
const UP = Float32Array.from({ length: 33 }, (_, i) => Math.sin(i / 32 * Math.PI / 2)), DOWN = UP.slice().reverse(); // two notes that cross over this way stay equally loud together
// s semitones from Sa, a seconds from now, d length, v level, fi and fo fades. The nearest recorded key is used
const sustain = (s, a, d, v, fi, fo, list = playing, joined = false, ctx = ec, out = main()) => {
  if (!eb) return; const abs = s + S.sa, k = clamp(Math.floor((abs - LOW) / 2), 0, KEYS - 1), R = eb.sampleRate, A = Math.round(GO * R), E = Math.round(END * R);
  if (!cut[k]) {
    const o = firstNote() + Math.round(k * SLOT * R), W = Math.round(.03 * R), C = eb.numberOfChannels; cut[k] = ec.createBuffer(C, E, R);
    for (let c = 0; c < C; c++) { const x = eb.getChannelData(c).subarray(o, o + E), y = cut[k].getChannelData(c); y.set(x); for (let i = 0; i < W; i++) { const f = i / W; y[E - W + i] = x[E - W + i] * (1 - f) + x[A - W + i] * f; } }
  }
  const t = ctx.currentTime + a, n = ctx.createBufferSource(), g = ctx.createGain(); v *= FULL; fi = Math.max(.004, fi); d = Math.max(d, fi + .03); fo = Math.min(fo, d - fi - .002);
  n.buffer = cut[k]; n.loop = true; n.loopStart = GO; n.loopEnd = END; n.playbackRate.value = 2 ** ((abs - LOW - 2 * k) / 12); n.connect(g).connect(out);
  const by = (c) => c.map((q) => q * v); g.gain.setValueAtTime(0, 0); g.gain.setValueCurveAtTime(by(UP), t, fi); g.gain.setValueCurveAtTime(by(DOWN), t + d - fo, fo); n.start(t, joined ? GO + Math.random() * 3 : 0); n.stop(t + d + .02); // a joined note has no new attack
  list?.push([n, g]);
};
const quiet = (l, k = .06) => l.splice(0).forEach(([n, g]) => { try { const t = ec.currentTime, q = g.gain; if (q.cancelAndHoldAtTime) q.cancelAndHoldAtTime(t); else { const v = q.value; q.cancelScheduledValues(0); q.setValueAtTime(v, t); } q.setTargetAtTime(0, t, k); n.stop(t + k * 7); } catch (e) {} });
// the tanpura under everything: two real ones (tools/make_tanpura.py), a big one for low Sas and a smaller one for high Sas. Each goes round without a seam and is
// tuned to the learner's Sa. It does not stop between the parts of a lesson
const TANPURA = [{ sa: -1, lap: 27.41657596371882 }, { sa: 8, lap: 27.695510204081632 }], TAN = .32; // under the harmonium, never beside it
const drone = (on) => {
  if (!on) return quiet(droning, .25); if (!tb) return; const w = S.sa > 3 ? 1 : 0, { sa, lap } = TANPURA[w], rate = 2 ** ((S.sa - sa) / 12); if (droning[0]?.[0].buffer === tb[w]) { droning[0][0].playbackRate.setTargetAtTime(rate, ec.currentTime, .05); return; } quiet(droning, .25);
  const n = ec.createBufferSource(), g = ec.createGain(), t = ec.currentTime; n.buffer = tb[w]; n.loop = true; n.loopStart = .6; n.loopEnd = .6 + lap; n.playbackRate.value = rate;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(TAN * vol('t'), t + 1.2); n.connect(g).connect(main()); n.start(t, .6 + Math.random() * 20); droning.push([n, g]);
};
const vol = (k) => S.vol?.[k] ?? 1; // the learner's own levels: h harmonium, t tanpura, d tabla
const hush = () => { quiet(playing); quiet(droning); amp = 0; };

// ---- microphone. In the Android app the phone's own microphone is read by the app itself (Mic.java). A browser would take the microphone of
// Bluetooth earphones, and the phone then turns all their sound down to the quality of a telephone call
let alone = true; // the microphone is closed. An iPhone is then quieter: it has one loudness for calls and one for everything else
const anew = (open) => {
  alone = !open; sinkOff();
  const old = ec, d = droning.length > 0; if (old) { hush(); droning.length = playing.length = 0; old.suspend().catch(() => {}); Promise.resolve(loading).catch(() => {}).then(() => old.close()).catch(() => {}); }
  way = null; late_ = 0; gaps = 0; const c = ec = newSound(); c.resume().catch(() => {}); if (d) drone(true);
  // WebKit can say that the engine runs while its clock stands still (bug 276016)
  setTimeout(() => { if (ec === c && c.state === 'running' && c.currentTime < .05) c.suspend().then(() => c.resume()).catch(() => {}); }, 1200); return c;
};
let mic = null, amp = 0, ampK = 0; const PHONE = window.SadhanaPhone?.micStart ? window.SadhanaPhone : null;
const micOff = () => { if (!mic) return; if (mic.phone) PHONE.micStop(); else { mic.st.getTracks().forEach((t) => t.stop()); mic.src.disconnect(); } mic = null; soundFor('playback'); if (IPHONE) anew(); };
let micSaid = null; const phoneMic = (yes) => micSaid?.(yes); // the answer to the phone's question about the microphone
const freshMic = (o) => ({ raw: [], f: 0, no: 0, v: null, leak: .012, ...o });
const micOn = async () => {
  if (mic) return true;
  if (PHONE) { let r = PHONE.micStart(); if (r === 'ask') r = (await new Promise((ok) => { micSaid = ok; })) ? PHONE.micStart() : 'no'; if (r === 'on') { ec ??= newSound(); mic = freshMic({ phone: 1, at: performance.now(), b: new Float32Array(2048) }); } return r === 'on'; }
  try {
    if (IPHONE && loading && !eb) await Promise.race([loading.catch(() => {}), new Promise((ok) => setTimeout(ok, 6000))]); // the engine that loads the sounds is closed before the microphone opens
    soundFor('play-and-record');
    // echo cancelling is off on purpose: with it an Android phone treats the sound as a phone call, and the harmonium breaks up
    let plain = micAsk(), st = await navigator.mediaDevices.getUserMedia({ audio: plain });
    // the names of the microphones are only known now, and with them whether earphones are in
    if (await earphones()) { st.getTracks().forEach((t) => t.stop()); plain = micAsk(); st = await navigator.mediaDevices.getUserMedia({ audio: plain }); }
    // never the microphone of Bluetooth earphones, if there is another one
    const far_ = /bluetooth|airpods|buds|headset|hands-?free/i; if (far_.test(st.getAudioTracks()[0]?.label || '')) { const o = (await navigator.mediaDevices.enumerateDevices()).find((d) => d.kind === 'audioinput' && d.label && !['default', 'communications'].includes(d.deviceId) && !far_.test(d.label)); if (o) { st.getTracks().forEach((t) => t.stop()); st = await navigator.mediaDevices.getUserMedia({ audio: { ...plain, deviceId: { exact: o.deviceId } } }); } }
    const c = IPHONE ? anew(1) : (ec ??= newSound()), an = c.createAnalyser(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), src = c.createMediaStreamSource(st); c.resume(); // one sound engine for the harmonium and the microphone
    an.fftSize = 4096; h.type = 'highpass'; h.frequency.value = 70; l.type = 'lowpass'; l.frequency.value = 2500;
    const clean = IPHONE && st.getAudioTracks()[0].getSettings().echoCancellation === true, up = c.createGain(); up.gain.value = clean ? 16 : 1; src.connect(up).connect(h).connect(l).connect(an);
    mic = freshMic({ clean, st, src, an, sr: c.sampleRate, b: new Float32Array(4096) });
    st.getAudioTracks()[0].onended = () => { mic = null; };
    if (IPHONE && !S.hear && !asking_ && les) await hearAsk(); return true;
  } catch (e) { soundFor('playback'); return false; }
};
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
// the last 85 thousandths of a second of the voice, at about 24000 samples a second. null: nothing new
const micFrame = () => {
  if (!mic.phone) { mic.an.getFloatTimeDomainData(mic.b); return mic.sr > 30000 ? [half(mic.b), mic.sr / 2] : [mic.b.subarray(2048), mic.sr]; }
  const s = PHONE.micRead(), now = performance.now(); if (!s) { if (now - mic.at > 1500) micOff(); return null; } mic.at = now; const x = new Int16Array(bytes(s).buffer); for (let i = 0; i < 2048; i++) mic.b[i] = x[i] / 32768; return [mic.b, PHONE.micRate()];
};
// records the voice: the browser's recorder, or the same few functions on top of the app's own microphone
class PhoneRecorder {
  constructor() { this.state = 'inactive'; this.mimeType = 'audio/wav'; }
  start() { PHONE.recStart(); this.state = 'recording'; }
  stop() {
    if (this.state !== 'recording') return; this.state = 'inactive'; const n = PHONE.recStop(), R = PHONE.micRate(), h = new DataView(new ArrayBuffer(44)), txt = (o, s) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0))), parts = [h.buffer];
    txt(0, 'RIFF'); h.setUint32(4, 36 + n, true); txt(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, R, true); h.setUint32(28, R * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); txt(36, 'data'); h.setUint32(40, n, true);
    for (let i = 0; i < n; i += 192000) parts.push(bytes(PHONE.recRead(i, 192000))); setTimeout(() => { this.ondataavailable?.({ data: new Blob(parts, { type: this.mimeType }) }); this.onstop?.(); });
  }
}
const newRecorder = () => (mic.phone ? new PhoneRecorder() : new MediaRecorder(mic.st)), canRecord = () => !!PHONE || !!window.MediaRecorder;
// the voice now, in semitones from Sa, or null. What the speaker sends back is measured while the learner is silent
let V = null, hearing = null; // hearing(v, dt) is set by the step that listens
let heardAt = 0, gapLeak = 0, inGap = false, lastT = 0;
const listen = (now, dt) => {
  if (!mic) { V = null; return; } if (now - heardAt < .03) return; dt = Math.min(.1, now - heardAt); heardAt = now; V = null; // about 30 times a second is enough, and leaves room for the sound
  const w = micFrame(); if (!w) return; const f = pitch(w[0], w[1], now - mic.no < .3 ? mic.f : 0); echo?.push(loud);
  if (inGap) { gapLeak = Math.max(gapLeak, Math.min(.03, loud)); return; }
  if (f && loud > (mic.clean ? .003 : 1.5 * mic.leak + .001)) {
    mic.f = f; mic.no = now; const x = 12 * Math.log2(f / (D3 * 2 ** (S.sa / 12)));
    mic.raw.push(x); if (mic.raw.length > 3) mic.raw.shift();
    const m = [...mic.raw].sort((a, b) => a - b)[mic.raw.length >> 1];
    mic.v = mic.v === null || Math.abs(m - mic.v) > 1.2 ? m : mic.v + (m - mic.v) * (1 - Math.exp(-dt / .06)); V = mic.v;
  } else if (now - mic.no > .3) { mic.v = null; mic.raw = []; } else V = mic.v;
};
// singing together with the harmonium: without earphones the microphone hears the harmonium too. How loud that is, is measured while the harmonium plays alone,
// and only what is clearly louder counts as the learner's voice. The lowest of the last four measures is used, because the learner may hum along in one of them
let echo = null; const echoOn = () => { echo = mic ? [] : null; };
const echoOff = (k) => { const x = echo; echo = null; if (mic?.clean) { mic.back = .002; return; } if (!mic || !x || x.length < 5) return; x.sort((a, b) => a - b); (mic.echo ??= []).push(x[Math.floor(x.length * .9)] * k); if (mic.echo.length > 4) mic.echo.shift(); mic.back = Math.min(...mic.echo); mic.leak = clamp(mic.back * 1.2, .002, .06); };
const sure = () => !!mic && mic.back !== undefined && mic.back <= .015; // quiet enough to be certain that it was the learner. Only then it goes into the progress
const unheard = () => (mic?.back > .015 ? 'I mostly hear the harmonium. With earphones I can hear you.' : 'I cannot hear you yet. Come closer, or sing a little louder.');
const fold = (v, to) => { const c = v - to; return c - 12 * Math.round(c / 12); }; // any octave counts

// ---- the clock of a lesson. Leaving a step cancels everything it was waiting for
let les = null, run = 0;
const wait = (sec, me = run) => new Promise((ok, no) => setTimeout(() => (me === run ? ok() : no('left')), sec * 1000 / SPEED));
const step = (f) => { const me = ++run; hearing = null; inGap = false; Promise.resolve(f(me)).catch((e) => { if (e !== 'left') { console.error(e); if (me === run) { hush(); cue('Something went wrong. Tap Next to carry on.', 'q'); ready(); } } }); };
const cue = (x, c = '') => { const e = $('cue'); if (e) { if (said(e) !== x) e.textContent = x; e.className = c; } };
const tip = (x) => { const e = $('tip'); if (e && said(e) !== x) e.textContent = x; };
const ready = () => { $('next')?.classList.add('go'); if (!$('deck').hidden) onward(); };

// every frame: the strings, the voice line and the ring
let line = null, ring = null, picture = null;
const frame = (n) => {
  requestAnimationFrame(frame); if (!les && !tuning) return;
  const now = n / 1000, dt = Math.min(.1, now - lastT); if (dt < .011) return; lastT = now;
  listen(now, dt); if (!les) return tuneFrame(now, dt); if (!$('deck').hidden && !$('pause').dataset.on) { const k = dayKey(); (S.log ??= {})[k] = (S.log[k] || 0) + dt; } hearing?.(V, dt * SPEED, now); if (view) drawLane(); picture?.();
  Str.at(ampK, amp); deckFrame(dt); meFrame(now, dt); if (!hearing) Str.sing(null, false);
  if (line) drawLine(now); if (ring) { const e = $('arc'); if (e) e.style.strokeDashoffset = 289 * (1 - clamp(ring(), 0, 1)); }
};
// the voice as a line that moves with time. l.p holds [when, cents from the wanted note, in tune, the wanted note], l.band is what counts as in tune, l.z how far the edges are
const trace = () => ({ p: [], hide: false, band: 50, z: 200, to: 0, said: 0, say: '' });
const keepAt = (l, now, c, ok, to) => { l.to = to; l.p.push([now, c, ok, to]); if (l.p.length > 700) l.p.splice(0, 200); if (now - l.said > .25) { l.said = now; const q = Math.round(c); l.say = Math.abs(q) <= 10 ? 'In tune' : `${Math.abs(q)} cents ${q < 0 ? 'low' : 'high'}`; l.ok = ok; } };
const drawLine = (now, l = line, id = 'vl') => {
  const o = pen(id); if (!o) return; const [x, w, h] = o, SPAN = 6, Y = (q) => h / 2 - Math.tanh(q / l.z) * h * .46, X = (t) => w - 16 - (now - t) / SPAN * (w - 16), hue = (p) => (p[2] ? OK : Math.abs(p[1]) <= l.band * 2 ? SUN : FAR);
  x.fillStyle = OK + '2b'; x.fillRect(0, Y(l.band), w, Y(-l.band) - Y(l.band)); x.strokeStyle = OK + '99'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
  const n = l.abs ? NAMES[((l.to + S.sa) % 12 + 12) % 12] : TWELVE[(l.to % 12 + 12) % 12]; x.textAlign = 'left'; x.fillStyle = OK; x.font = `600 15px ${FONT}`; x.fillText(n[0].toUpperCase() + n.slice(1), 12, h / 2 + (h < 96 ? 16 : -5));
  if (h >= 110) { x.fillStyle = SOFT; x.font = `500 13px ${FONT}`; x.textAlign = 'right'; x.fillText('High', w - 12, 20); x.fillText('Low', w - 12, h - 10); }
  if (l.idle) { x.fillStyle = INK; x.font = `500 14px ${FONT}`; x.fillText(l.idle, 12, 17); }
  if (l.hide) return; l.p = l.p.filter((p) => now - p[0] < SPAN + .2); x.lineWidth = 5;
  for (let i = 1; i < l.p.length; i++) { const a = l.p[i - 1], b = l.p[i]; if (b[0] - a[0] > .2 || a[3] !== b[3]) continue; x.globalAlpha = clamp(1.15 - (now - b[0]) / SPAN, .15, 1); x.strokeStyle = hue(b); x.beginPath(); x.moveTo(X(a[0]), Y(a[1])); x.lineTo(X(b[0]), Y(b[1])); x.stroke(); }
  x.globalAlpha = 1; const e = l.p.at(-1); if (!e || now - e[0] > .25) return;
  x.fillStyle = hue(e); x.beginPath(); x.arc(X(e[0]), Y(e[1]), 8, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.stroke();
  if (id !== 'vt') { x.fillStyle = INK; x.font = `600 15px ${FONT}`; x.textAlign = 'left'; x.fillText(l.say, 12, h < 96 ? 17 : 20); }
};
// how far the voice is from the note: in a circle or on a line. The learner's choice is kept in S.pv
ICON.mic = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'; ICON.circle = '<circle cx="12" cy="12" r="8"/>'; ICON.line = '<path d="M3 15.500c2.500-8 5.500-8.500 8.500-3.500s6 4 9.500-4"/>';
const vlHtml = '<canvas id="vl" aria-hidden="true"></canvas>', lined = () => S.pv === 'line';
const pvHtml = (on) => `<div class="pv" role="group" aria-label="How to see your voice">${[['circle', 'Circle'], ['line', 'Line']].map(([k, t]) => `<button data-pv="${k}" aria-pressed="${on === (k === 'line')}" aria-label="Show my voice as a ${k}">${icon(k)}<span>${t}</span></button>`).join('')}</div>`;
// the picture of the voice with its switch, and the ring when the part has one. A part about the line itself (must) begins with the line
const voice = (name, must) => { const on = !!mic && (must || lined()); line = mic ? trace() : null; const sw = mic ? pvHtml(on) : ''; return (on ? vlHtml : strings('play')) + (name ? ringHtml(name).replace(/<\/div>$/, sw + '</div>') : sw); };
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-pv]'); if (!b) return; S.pv = b.dataset.pv; save(); const on = lined(); b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const t = $('tn'); if (t?.contains(b)) return t.classList.toggle('ln', on);
  if ($('lv').contains(b)) { const c = $(on ? 'mc' : 'ml'); if (c) c.outerHTML = `<canvas id="${on ? 'ml' : 'mc'}" aria-hidden="true"></canvas>`; return; }
  const old = $('mid').querySelector(on ? '.str[data-m=play]' : '#vl'); if (old) old.outerHTML = on ? vlHtml : strings('play');
});

// ---- the learner's own voice, on every class screen: a small strip above the keys, at the same place each time.
// Screens where the voice is the big picture (voice() above) have it there instead. With a note to match it shows the distance from that note, otherwise from the nearest one
const me = { l: null, c: 0, k: null, at: -9, said: 0, show: false };
const meDress = (k) => {
  const e = $('lv'), no = ['pick', 'raag', 'play'].includes(k) || cur?.opts?.length > 7; me.show = !no; e.hidden = no; if (no) return; me.l = { ...trace(), band: 50, z: 110, abs: k === 'speak' }; me.k = null; me.at = -9; me.want = null; me.till = 0; e.classList.toggle('off', !mic);
  if (!mic) { e.innerHTML = `<button id="mm">${icon('mic')}<span>Turn on the microphone to see your voice</span></button>`; $('mm').onclick = async () => { S.mic = 1; S.asked = Date.now(); save(); if (await micOn()) paint(); else { S.mic = 0; save(); tip(NOMIC); } }; return; }
  e.innerHTML = `<canvas id="${lined() ? 'ml' : 'mc'}" aria-hidden="true"></canvas><p id="lvt"><b></b><small></small></p>${pvHtml(lined())}`; me.said = 0;
};
const meFrame = (now, dt) => {
  if (!me.show || !mic || !$('lvt') || $('mid').querySelector('.pv')) return; const k = cur?.k, l = me.l;
  // while the harmonium plays alone, what the microphone hears is the harmonium and not the learner
  const own = !!hearing || amp < .3, want = hearing && tgt ? tgt() : null, v = own ? V : null; l.band = want === null ? 20 : 50; if (want !== me.want) { me.want = want; me.till = now + .35; }
  // just after the note changes the voice is still on its way, so that moment is not shown as a mistake
  if (v !== null && !(want !== null && now < me.till && Math.abs(fold(v, want)) > .6)) { const to = want ?? (me.k === null || Math.abs(v - me.k) > .6 ? Math.round(v) : me.k), c = (want === null ? v - to : fold(v, to)) * 100; if (to !== me.k) { me.k = to; me.c = c; } me.c += (c - me.c) * (1 - Math.exp(-dt / .08)); me.at = now; keepAt(l, now, me.c, Math.abs(me.c) <= 50 && (want !== null || Math.abs(me.c) <= 20), to); }
  const live = now - me.at < .5; if (now - me.said > .2) { me.said = now; const [b, s] = $('lvt').children, n = me.k === null ? '' : k === 'speak' ? NAMES[((me.k + S.sa) % 12 + 12) % 12] : TWELVE[(me.k % 12 + 12) % 12]; b.textContent = live ? n[0].toUpperCase() + n.slice(1) : 'Your voice'; s.textContent = live ? l.say : own ? { breathe: 'Just breathe', quiz: cur?.kind === 'taal' ? 'Count along' : 0, taal: cur?.speak ? 'Say the names' : 'Clap along' }[k] || 'Sing to see it' : 'Listen first'; $('lvt').className = live ? (l.ok ? 'ok' : 'away') : ''; l.idle = live ? '' : `Your voice. ${s.textContent}`; }
  if ($('ml')) return drawLine(now, l, 'ml');
  const o = pen('mc'); if (!o) return; const [g, w, h] = o, R = h * .33, x = w / 2, y = h / 2, G = g.createRadialGradient(x - R * .3, y - R * .4, 2, x, y, R * 1.1); G.addColorStop(0, '#ffe3bd'); G.addColorStop(1, '#f2a071'); g.globalAlpha = live ? 1 : .55; g.fillStyle = G; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.globalAlpha = 1;
  if (live) { g.strokeStyle = l.ok ? OK : Math.abs(me.c) <= 100 ? VOICE : FAR; g.lineWidth = 4; g.beginPath(); g.arc(x, y - (l.ok ? 0 : Math.tanh(me.c / 60) * h * .13), R + 4, 0, 7); g.stroke(); }
};

// ---- listening to one sung turn. want(t) is the note to match at t seconds, null where nothing is judged
const judge = (want, band) => {
  const j = { t: 0, all: 0, good: 0, run: 0, best: 0, off: 0, sum: 0, abs: 0, wt: 0, ws: 0, wq: 0, oct: 0, ok: false, cents: 0 };
  hearing = (v, dt, now) => {
    j.t += dt; const to = want(j.t);
    if (v === null || to === null) { if (v === null) { j.off += dt; if (j.off > .25) j.run = 0; } Str.sing(null, false); if (to !== null) j.ok = false; return j.each?.(j, false); }
    const c = fold(v, to) * 100; j.cents = c; j.ok = Math.abs(c) <= band * (j.ok ? 1 : .8);
    j.all += dt; j.sum += c * dt; j.abs += Math.abs(c) * dt; if (j.t > 1.2) wobble(j, c, dt); j.oct += Math.round((v - to) / 12) * dt;
    if (j.ok) { j.good += dt; j.off = 0; j.run += dt; j.best = Math.max(j.best, j.run); } else { j.off += dt; if (j.off > .25) j.run = 0; else j.run += dt; }
    Str.sing(c, j.ok); if (line) { line.band = band; keepAt(line, now, c, j.ok, to); } $('ring')?.classList.toggle('ok', j.ok); j.each?.(j, true);
  };
  return j;
};
const verdict = (j) => {
  if (j.all < .8) return ['I cannot hear you yet. Come closer, or sing a little louder.', false];
  if (j.good / j.all >= .5) return [j.best >= 1.5 ? `Steady for ${Math.floor(j.best)} second${Math.floor(j.best) === 1 ? '' : 's'}.` : 'You found it.', true];
  return [j.sum < 0 ? 'A little higher. Listen once more.' : 'A little lower. Let it relax.', false];
};

// ---- the steps
const ringHtml = (t) => `<div class="note" id="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle id="arc" cx="50" cy="50" r="46"/></svg><b id="nn">${t}</b></div>`;
const strings = (m) => `<canvas class="str" data-m="${m}" aria-hidden="true"></canvas>`;
const status = '<p id="cue" role="status"></p><p id="tip"></p>';
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const HOW = { // what the learner is asked to do, as it changes during the note
  hum: ['Hum'], aa: ['Sing aa'], open: ['Hum', 'Open to aa', 'Aa'], vowels: ['Aa', 'Ee', 'Oo'], saa: ['Sing Saa'], swell: ['Softly', 'Let it grow', 'Let it fade'],
  mind: ['Sing aa'], eyes: ['Eyes closed. Sing aa'], alone: ['Sing alone'], wait: ['Now sing'], slide: ['Sa', 'Up to Re', 'Home to Sa'], srs: ['Sa', 'Re', 'Sa'], air: ['Sss, slowly out'],
};
const STEP = {
  async breathe(q) {
    $('mid').innerHTML = strings('drone') + ringHtml('') + status; $('ring').classList.add('breath');
    await warm(); await wait(.05); drone(true);
    for (let t = 0; t < q.m * 60; t += 10) { for (const [w, d, z] of [['Breathe in', 4, 1.12], ['Breathe out', 6, .86]]) { cue(w, 'q'); $('ring').style.transitionDuration = d + 's'; $('ring').style.transform = `scale(${z})`; await wait(d); } }
    cue('Good.', 'ok'); ready();
  },
  async speak() {
    drone(false); if (!mic) $('h').textContent = 'Now you find your natural Sa by ear.';
    // first what this is for, at the learner's own pace
    $('mid').innerHTML = ringHtml('Sa') + status + '<button class="go" id="sg">I am ready</button>'; cue('No right or wrong here'); tip(mic ? 'You will count to five, then hum. The app listens for the note where your voice rests.' : 'You will count to five, then hum. Notice the note where your voice rests.');
    const me0 = run; await new Promise((ok) => { $('sg').onclick = ok; }); if (me0 !== run) throw 'left';
    const said = []; let spoke = 0; $('mid').innerHTML = ringHtml('1 to 5') + status; await warm(); await wait(.05); cue('Say one, two, three, four, five'); tip('Use your everyday voice.');
    if (mic) { mic.leak = .003; hearing = (v, dt) => { if (v !== null) { said.push(v); spoke += dt; } }; } await wait(9); hearing = null; // the speaking voice counts too, if the hum is not heard
    $('nn').textContent = 'Mm'; cue('Now hum where your voice was');
    if (!mic) { tip('Hum a few times. When it feels easy, tap Next.'); await wait(8); return ready(); }
    let got = [], heard = 0; ring = () => heard / 4; mic.leak = .003; tip('Keep humming until the circle closes.');
    await new Promise((ok, no) => { const me = run, z = setTimeout(() => (me === run ? ok() : no('left')), 25000 / SPEED); hearing = (v, dt) => { if (v === null) return; got.push(v); heard += dt; if (heard >= 4) { clearTimeout(z); hearing = null; ok(); } }; });
    hearing = null; if (heard < 1 && spoke >= 1) { got = said; heard = spoke; }
    if (heard < 1) { cue('I could not hear you', 'q'); tip('That is fine. You can find your Sa by ear next.'); }
    else {
      got.sort((a, b) => a - b); const at = Math.round(S.sa + got[got.length >> 1]); S.sa = clamp(at, SA_MIN, SA_MAX); S.hum = 1; save(); $('nn').textContent = saName(S.sa);
      cue(at === S.sa ? `Your natural Sa is near ${saName(S.sa)}` : `We start your Sa on ${saName(S.sa)}`, 'ok'); tip(`${saName(S.sa)} is a key on the harmonium. Next you hear it, and check that it feels easy.`);
    }
    ready();
  },
  async choose(q, opt) {
    const draw = () => { $('nn').textContent = saName(S.sa); $('lo').disabled = S.sa <= SA_MIN; $('hgr').disabled = S.sa >= SA_MAX; for (const [id, k] of [['vl0', 0], ['vh0', 8]]) $(id)?.setAttribute('aria-pressed', S.sa === k); };
    const go = (s) => { S.sa = clamp(s, SA_MIN, SA_MAX); save(); draw(); quiet(playing); drone(true); if (mic) mic.v = null; amp = .8; sustain(0, .1, 20, .8, .15, 1.5); };
    $('mid').innerHTML = voice(saName(S.sa)) + status + `<div class="row"><button id="lo">Lower</button><button id="hgr">Higher</button></div><div class="row"><button id="vl0">Deep voice</button><button id="vh0">High voice</button></div>`;
    $('lo').onclick = () => go(S.sa - 1); $('hgr').onclick = () => go(S.sa + 1); $('vl0').onclick = () => go(0); $('vh0').onclick = () => go(8); draw();
    await warm(); await wait(.05); cue('Hum along'); tip('The letter is the harmonium key. Too high? Tap Lower. Too low? Tap Higher.'); ready();
    if (mic) { mic.leak = .012; const j = judge(() => 0, 50); j.each = (z, on) => { if (on && z.all > 1) { const o = Math.round(z.oct / z.all); z.all = z.oct = 0; tip(o ? `You are singing an octave ${o < 0 ? 'below' : 'above'} this Sa. Try ${o < 0 ? 'Deep voice' : 'High voice'}.` : z.ok ? 'You are on it. Does it feel easy?' : 'Too high? Tap Lower. Too low? Tap Higher.'); } }; }
    go(S.sa); await wait(q.m * 60); tip('When it feels easy, tap Next.');
  },
  async sing(q) {
    const air = q.how === 'air', H = HOW[q.how], ds = [].concat(q.d).map((d) => (air ? d : Math.max(HOLD, d))), n = Math.max(q.n > 3 ? 3 : q.n, Math.round(q.m * 60 / (Math.max(...ds) + (air ? 7 : 10.3) + ({ mind: 4, wait: 5 }[q.how] || 0)))); let miss = 0;
    startAt(n);
    $('mid').innerHTML = (air ? ringHtml('Sss') : voice('Sa', q.line)) + status;
    await warm(); await wait(.05);
    for (; S.turn < n; S.turn++) {
      const d = ds[Math.floor(S.turn / n * ds.length)], how = miss >= 3 && !['slide', 'srs'].includes(q.how) ? HOW.hum : H, name = $('nn'), pause = wait;
      place(S.turn, n); ring = () => 0; hearing = null; $('ring').classList.remove('ok');
      if (!air) drone(true);
      if (!air) { // listen
        cue('Listen', 'q'); ampK = 0; amp = .8; if (line) line.hide = false; quiet(playing);
        if (q.how === 'slide' || q.how === 'srs') { [0, 2, 0].forEach((k, i) => sustain(k, i * 1.4, 1.4 + (i < 2 ? .2 : 0), .8, .12, .25)); }
        else if (q.how === 'swell') sustain(0, 0, 4.5, .85, 1.8, 1.8); else if (!q.with) sustain(0, 0, HOLD - .1, .8, .1, .8);
        if (q.with) { sustain(0, 0, 5 + d + .3, .62, .1, .6); await pause(1); echoOn(); await pause(1); tip('Sing along in 3'); await pause(1); tip('Sing along in 2'); await pause(1); echoOff(1); tip('Sing along in 1'); await pause(1); tip('Match your voice to it.'); } else await pause(HOLD); amp = .15; // together it is one long note: five seconds to hear it, then the learner joins
      }
      if (q.how === 'mind') { cue('Sing it silently', 'q'); await pause(4); }
      if (q.how === 'wait') { cue('Hold it in your mind', 'q'); drone(false); amp = 0; await pause(5); }
      if (!q.with) { cue('Breathe in', 'q'); gapLeak = 0; inGap = !!mic; await pause(air ? 3 : 1.8); } if (inGap) { mic.leak = Math.min(mic.leak, Math.max(.001, gapLeak)); inGap = false; }
      if (q.with) amp = .6;
      if (q.how === 'alone') { drone(false); amp = 0; }
      if (q.how === 'eyes' && line) line.hide = true;
      const t0 = performance.now(), t = () => (performance.now() - t0) / 1000 * SPEED; ring = () => t() / d;
      const third = (x) => Math.min(2, Math.floor(x / d * 3)), notes = q.how === 'srs' ? [0, 2, 0] : null;
      const j = mic && !air ? judge((x) => x < .5 || x > d + .3 ? null : notes ? ((x / d * 3) % 1 < .3 ? null : notes[third(x)]) : q.how === 'slide' ? (x < d * .2 ? 0 : x > d * .72 ? 0 : null) : 0, 50) : null;
      for (let i = 0; i < how.length; i++) { cue(how[i]); if (notes) { name.textContent = ['Sa', 'Re', 'Sa'][i]; ampK = notes[i]; } await pause(d / how.length); }
      hearing = null; ring = () => 1; ampK = 0; name.textContent = air ? 'Sss' : 'Sa'; if (line) line.hide = false;
      // rest, and what was heard
      if (q.how === 'alone' || q.how === 'wait') { drone(true); sustain(0, 0, 3.5, .6, .1, .8); amp = .7; }
      cue('Rest', 'q');
      if (j) { if (!q.with || sure()) keepHold(j, q.how); let [say, hit] = verdict(j); if (q.with && j.all < .8) say = unheard(); miss = hit ? 0 : miss + 1; tip(miss === 3 && j.all >= .8 ? 'Let us hum it instead. Small and easy.' : say); $('move').hidden = miss < 3; if (hit && miss === 0) cue('Rest', 'ok'); }
      else tip(air ? 'Let the next breath come by itself.' : 'Did it blend with the sound?');
      if (S.turn === n - 1) { S.turn++; await wait(3); break; }
      await wait(3.6); save();
    }
    $('turns').textContent = ''; cue('Well done.', 'ok'); ready();
  },
  async ear(q) {
    $('mid').innerHTML = strings('play') + status + '<div class="row"><button id="up" disabled>Higher</button><button id="dn" disabled>Lower</button></div><button class="text" id="rep">Hear it again</button>';
    await warm(); await wait(.05); let answer = null, pair = null;
    const play = async () => { quiet(playing); $('up').disabled = $('dn').disabled = true; cue('Listen', 'q'); ampK = pair[0]; amp = .8; sustain(pair[0], 0, 1.5, .8, .05, .3); await wait(1.7); ampK = pair[1]; sustain(pair[1], 0, 1.7, .8, .05, .4); await wait(1.8); amp = .1; cue('Higher or lower?'); $('up').disabled = $('dn').disabled = false; };
    $('up').onclick = () => answer?.(1); $('dn').onclick = () => answer?.(-1); $('rep').onclick = () => answer?.(0);
    for (; S.turn < 10; S.turn++) {
      const size = [7, 7, 5, 5, 4, 4, 3, 3, 2, 2][S.turn], up = Math.random() < .5; pair = up ? [0, size] : [size, 0]; $('turns').textContent = `${S.turn + 1} of 10`; tip('');
      let a = 0; while (!a) { const p = new Promise((ok) => { answer = ok; }); await play(); const me = run; a = await p; if (me !== run) throw 'left'; }
      answer = null; $('up').disabled = $('dn').disabled = true; const yes = (a > 0) === up; keepEar(yes);
      cue(yes ? 'Yes.' : `It went ${up ? 'up' : 'down'}. Listen.`, yes ? 'ok' : 'q'); if (!yes) { sustain(pair[0], .5, 1.3, .8, .05, .3); sustain(pair[1], 1.9, 1.5, .8, .05, .4); await wait(3.6); } else await wait(1.2);
      save();
    }
    $('turns').textContent = ''; cue('Good listening.', 'ok'); tip('The score does not matter. The listening does.'); $('rep').hidden = true; ready();
  },
  async tune(q) {
    const A = [0, 2, 4, 2, 0], seat = { 0: 0, 2: 1, 4: 2 };
    $('mid').innerHTML = voice() + `<div class="stairs">${['Sa', 'Re', 'Ga'].map((n) => `<i>${q.names ? n : ''}</i>`).join('')}</div>` + status + '<button class="wide" id="again" hidden>Sing it again</button>';
    const lamp = (k) => document.querySelectorAll('.stairs i').forEach((e, i) => e.classList.toggle('on', seat[k] === i));
    const go = async () => {
      $('again').hidden = true; await warm(); await wait(.05); drone(true); await wait(.6);
      for (const [word, d] of [['Listen', .95], ['Sing together', 1.3], ['Once more, together', 1.3]]) {
        cue(word, word === 'Listen' ? 'q' : ''); A.forEach((k, i) => sustain(k, i * d / SPEED, (d + (i < 4 ? .14 : .9)) / SPEED, .8, .09, i < 4 ? .16 : .5));
        const j = mic && word !== 'Listen' ? judge((x) => (x % d < .4 ? null : A[Math.floor(x / d)] ?? null), 70) : null; if (mic) mic.leak = .012;
        for (const k of A) { lamp(k); ampK = k; amp = .8; await wait(d); } hearing = null; lamp(-1); amp = .15; await wait(1.6); if (j && j.all > 1) tip(j.good / j.all > .5 ? 'Your voice and the harmonium moved together.' : 'Lovely. Let the harmonium lead you.');
      }
      cue('That was music.', 'ok'); $('again').hidden = false; ready();
    };
    $('again').onclick = () => { quiet(playing); step(go); }; return go();
  },
  async pick(q) {
    if (q.list) { $('mid').innerHTML = `<div class="stack">${q.list.map((x, i) => `<button class="wide" data-i="${i}">${x.h === 'Warm up' ? x.say.replace(/\.$/, '') : x.h}</button>`).join('')}</div>`; $('mid').querySelectorAll('button').forEach((b) => { b.onclick = () => { S.turn = 0; const x = { ...q.list[b.dataset.i], m: q.m }; cur = x; dress(); step(() => STEP[x.k](x)); }; }); return; }
    const L = [2, 3, 4, 5, 6].map((d) => [DAYS[d - 1].t, DAYS[d - 1].s.filter((s) => s.k === 'sing').sort((a, b) => b.m - a.m)[0]]);
    $('mid').innerHTML = `<div class="stack">${L.map(([t], i) => `<button class="wide" data-i="${i}">${t}</button>`).join('')}</div>`;
    $('mid').querySelectorAll('button').forEach((b) => { b.onclick = () => { const s = L[b.dataset.i][1]; S.turn = 0; cur = { ...s, m: q.m }; dress(); step(() => STEP.sing(cur)); }; });
  },
  async free(q) {
    $('mid').innerHTML = (mic ? voice('Sa', !S.pv) : strings('drone') + ringHtml('Sa')) + status; await warm(); await wait(.05); drone(true); if (mic) { mic.leak = .006; judge(() => 0, 50); }
    const t0 = performance.now(); ring = () => (performance.now() - t0) / 1000 * SPEED / (q.m * 60); cue('Sing Sa whenever you like', 'q'); tip('Rest as often as you want.'); await wait(q.m * 60); cue('That was yours.', 'ok'); ready();
  },
  async rec(q) {
    hush(); const draw = (h) => { $('mid').innerHTML = `${q.what ? `<p id="what">${q.what}</p>` : '<ol class="stack"><li>Sing Sa three times, resting in between.</li><li>Then sing your tune once.</li></ol>'}<button class="wide" id="hs">Hear Sa first</button>${h}${status}`; $('hs').onclick = async () => { await warm(); quiet(playing); sustain(0, 0, 3, .8, .1, .6); }; };
    if (!mic) { draw('<button class="go" id="am">Turn on the microphone</button>'); tip('A recording needs the microphone. You can also go on without one.'); $('am').onclick = async () => { S.mic = 1; save(); if (await micOn()) step(() => STEP.rec(q)); else { S.mic = 0; save(); tip(NOMIC); ready(); } }; return ready(); }
    if (!canRecord()) { draw(''); tip('This browser cannot record. Please go on without a recording.'); return ready(); }
    draw('<button class="go" id="rb">Record</button>'); let r = null, ch = []; tip('It stays on this device. You can delete it at any time.');
    $('rb').onclick = () => {
      if (r?.state === 'recording') return r.stop();
      quiet(playing); ch = []; r = newRecorder(); const me = run, t0 = performance.now(), T = setInterval(() => { if (me !== run) { clearInterval(T); if (r.state === 'recording') { r.onstop = null; r.stop(); } return; } const s = (performance.now() - t0) / 1000; cue('Recording ' + mmss(s)); if (s > 120 && r.state === 'recording') r.stop(); }, 250);
      r.ondataavailable = (e) => ch.push(e.data);
      r.onstop = async () => { clearInterval(T); if (me !== run) return; $('hs').disabled = false; try { await box('readwrite', (o) => o.put(new Blob(ch, { type: r.mimeType }), q.id)); cue('Saved on this device.', 'ok'); $('rb').textContent = 'Record again'; } catch (e) { cue('It could not be saved here.', 'q'); } ready(); };
      r.start(); $('hs').disabled = true; $('rb').textContent = 'Stop'; cue('Recording 0:00');
    };
  },
  async play(q) {
    hush(); $('mid').innerHTML = `<div class="stack" id="pl"></div>` + status; let n = 0;
    for (const id of q.ids) {
      let b = null; try { b = await box('readonly', (o) => o.get(id)); } catch (e) {} await wait(0); if (!b) continue; n++;
      const d = document.createElement('div'); d.className = 'stack'; d.innerHTML = `<h3>${id === S.day ? `Today, day ${id}` : `Day ${id}`}</h3><audio controls></audio><button class="text">Delete this recording</button>`; const u = URL.createObjectURL(b); d.querySelector('audio').src = u;
      d.querySelector('button').onclick = async () => { try { await box('readwrite', (o) => o.delete(id)); d.remove(); URL.revokeObjectURL(u); tip('Deleted.'); } catch (e) { tip('It could not be deleted.'); } }; $('pl').append(d);
    }
    if (!n) tip('There is no recording on this device. You can go on.'); ready();
  },
  async sa3() {
    const base = S.sa, L = [-1, 1, 0].map((x) => base + x).filter((x) => x >= SA_MIN && x <= SA_MAX), word = (s) => (s < base ? 'One step lower' : s > base ? 'One step higher' : 'As it was'); let i = 0;
    $('mid').innerHTML = voice() + `<div class="stack">${L.map((s) => `<button class="wide" data-s="${s}">${word(s)}</button>`).join('')}</div>` + status; await warm(); await wait(.05); cue('Hum with each one'); tip('Then leave the easiest one chosen.');
    const go = (s) => { S.sa = s; save(); quiet(playing); drone(true); amp = .8; sustain(0, .1, 18, .8, .15, 1.5); $('mid').querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === s)); if (++i > 1) ready(); };
    $('mid').querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => go(+b.dataset.s); }); if (mic) { mic.leak = .012; judge(() => 0, 50); }
  },
  async check(q) {
    let good = 0; $('mid').innerHTML = voice('Sa') + status + '<div class="row" id="yn" hidden><button id="yes">Yes, steady</button><button id="no">Not yet</button></div>'; await warm(); await wait(.05);
    for (let i = 1; i <= 6 && good < 3; i++) {
      $('turns').textContent = `Try ${i} of 6, ${good} steady`; $('ring').classList.remove('ok'); ring = () => 0; drone(true); quiet(playing); cue('Listen', 'q'); amp = .8; sustain(0, 0, 4.4, .8, .1, .8); await wait(4.5); amp = .15;
      cue('Breathe in', 'q'); gapLeak = 0; inGap = !!mic; await wait(2); if (inGap) { mic.leak = Math.min(mic.leak, Math.max(.001, gapLeak)); inGap = false; } cue('Sing and stay'); let hit;
      if (mic) {
        // the ring follows the steady seconds, so a wobble does not end the try
        const j = judge((x) => (x < .4 ? null : 0), 35); ring = () => j.run / 8; const t0 = performance.now(), t = () => (performance.now() - t0) / 1000 * SPEED;
        while (j.best < 8 && t() < 14 && !(j.all > 1 && j.off > 1.5 && !j.ok && V === null)) await wait(.1); hearing = null; hit = j.best >= 8; ring = () => (hit ? 1 : j.best / 8);
        tip(hit ? 'Eight steady seconds.' : j.all < .8 ? 'I cannot hear you yet. Come closer, or sing a little louder.' : j.oct && j.best >= 1 ? `Steady for ${Math.floor(j.best)} seconds. Spend the breath slowly.` : verdict(j)[1] ? `Steady for ${Math.floor(j.best)} second${Math.floor(j.best) === 1 ? '' : 's'}. Spend the breath slowly.` : verdict(j)[0]);
      } else {
        const t0 = performance.now(); ring = () => (performance.now() - t0) / 1000 * SPEED / 8; await wait(8); cue('Did it feel steady?'); $('yn').hidden = false; const me = run;
        hit = await new Promise((ok) => { $('yes').onclick = () => ok(true); $('no').onclick = () => ok(false); }); if (me !== run) throw 'left'; $('yn').hidden = true;
      }
      if (hit) good++; cue(hit ? 'Steady.' : 'Rest', hit ? 'ok' : 'q'); $('turns').textContent = `Try ${i} of 6, ${good} steady`; if (good < 3 && i < 6) await wait(8);
    }
    S.checks++; if (good >= 3) { S.passed = true; S.extra = []; cue('Your Sa is steady.', 'ok'); tip('Three times eight seconds. Lesson 2 is done.'); }
    else if (S.checks < 2) { S.extra = [9, 11, 13, 14]; cue('Your Sa is growing.', 'ok'); tip('Let us give it three more days. Then we try again.'); }
    else { S.passed = true; S.extra = []; cue('You are ready to go on.', 'ok'); tip('Sa stays in your warm-up every day, so it keeps growing.'); }
    save(); ready();
  },
};
const NOMIC = `The microphone is off or not allowed here. ${MICHELP} Every lesson also works without it.`;

// ---- a lesson
let lock = null;
// the steps of a day. In stage 6 they depend on the raag the learner chose
const fullLesson = (n) => { const d = DAYS[n - 1]; return typeof d.s === 'function' ? { ...d, s: d.s(n) } : d; };
const WHOLE = ['speak', 'choose', 'check', 'gate', 'rec', 'play', 'perform', 'raag', 'sa3', 'tune', 'ear']; // steps that a 5-minute day does not cut
const canShort = (n) => !fullLesson(n).s.some((q) => ['speak', 'check', 'gate', 'rec', 'perform', 'raag', 'ear', 'sa3'].includes(q.k));
const lesson = (n) => { const d = fullLesson(n); return S.short === n ? { ...d, s: d.s.map((q) => (WHOLE.includes(q.k) ? q : { ...q, m: q.m / 2, ...(q.n && { n: Math.ceil(q.n / 2) }) })) } : d; };
let cur = null; // the step on the screen
// the same way everywhere: hear it, then sing it along with the harmonium (KJ). Not where singing alone is the point: the checks, the silence, the performance
const along = (q) => (q.k === 'phrase' && !q.both && !q.mem || q.k === 'sing' && !q.line && ['aa', 'hum', 'open', 'saa', 'vowels'].includes(q.how) ? { ...q, with: 1 } : q);
const paint = () => {
  const d = P || lesson(S.day), at = P ? P.at || 0 : S.step; let q = d.s[at]; if (q.make) q = { ...q.make(), m: q.m }; q = along(q); if (mic && !S.read && !window.__read && q.k === 'sing' && q.how !== 'air') return readMe(); cur = q; rep = false; run++; hearing = null; line = ring = picture = view = tgt = null; quiet(playing); amp = 0; playIcon(true); $('deck').hidden = false; dress();
  $('dots').innerHTML = d.s.map((_, i) => `<i class="${i < at ? 'd' : i === at ? 'n' : ''}"></i>`).join('');
  $('say').innerHTML = `<p>${q.h}<span id="turns"></span></p><h2 id="h" tabindex="-1">${q.say}</h2>`;
  $('foot').innerHTML = `<button id="move" class="wide" hidden>Move my Sa</button>`;
  $('move').onclick = () => { S.turn = 0; $('deck').hidden = true; line = ring = picture = view = tgt = null; quiet(playing); $('h').textContent = 'Find the Sa that feels easy.'; const was = S.sa; $('foot').innerHTML = lastRow('<button id="next" class="go">This is easy</button>'); $('next').onclick = paint; $('bk0').onclick = () => { S.sa = was; save(); paint(); }; step(() => STEP.choose({ m: 3 })); };
  $('h').focus({ preventScroll: true }); $('les').scrollTop = 0; step(() => STEP[q.k](q));
};
// what today's singing showed: only what was heard, with one thing to grow
const dayNotes = () => {
  const r = rank(S.now), all = Object.values(S.now || {}), a = all.reduce((c, x) => c + x[0], 0), b = all.reduce((c, x) => c + x[1], 0), w = r.at(-1), min = Math.round((S.log?.[dayKey()] || 0) / 60), L = [];
  if (min) L.push([`${min} min`, 'of practice today']); if (r.length > 1 && r[0][1] > .5) L.push([cap(r[0][0]), 'was your surest note']); if (r.length > 1 && w[1] < .75) L.push([cap(w[0]), 'is the one to grow']);
  return L.length ? `<ul class="facts">${L.map(([x, y]) => `<li><b>${x}</b><span>${y}</span></li>`).join('')}</ul>` : '';
};
const finish = () => {
  run++; hearing = null; line = ring = picture = view = tgt = null; hush(); micOff(); $('deck').hidden = true; const n = S.day, d = lesson(n); if (S.step === 0 && !les) return;
  diary(`Lesson ${lessonOf(n) + 1}, day ${dayIn(n)}: ${DAYS[n - 1].t}`); S.done[n] = Date.now(); S.last = Date.now(); if (S.extra[0] === n) S.extra.shift(); S.open = 0; S.step = S.turn = 0; S.next = S.extra[0] || (n === DAYS.length ? null : Math.max(n + 1, S.next || 1)); save();
  const pass = n === 14, grow = S.extra.at(-1) === n && GATES.includes(n), end = grow && !pass ? 'It is growing. Let us give it three more days.' : pass ? (S.passed ? 'Two weeks done. You have a home note.' : S.extra.length ? 'Your Sa is growing. Let us give it three more days.' : d.end || 'You finished today.') : d.end;
  $('dots').innerHTML = d.s.map(() => '<i class="d"></i>').join(''); const sec = grow ? -1 : SECTIONS.findIndex((x) => x.b === n), to = SECTIONS[sec + 1]; $('say').innerHTML = `<p>${sec >= 0 ? `Section ${sec + 1} is done: ${SECTIONS[sec].t}` : `Lesson ${lessonOf(n) + 1}, day ${dayIn(n)} is done`}</p><h2 id="h" tabindex="-1">${end}</h2>`; $('mid').innerHTML = strings('join') + `${sessionNote()}${dayNotes()}<p id="tip">${S.next ? `Next time: ${sec >= 0 && to ? `section ${sec + 2}, ${to.t}` : DAYS[S.next - 1].t}. Rest your voice until then.` : 'Rest your voice now.'}</p>`;
  const ag = S.again?.length || 0; const pst = Posts.offers(n); $('foot').innerHTML = `${pst ? '<button class="go" id="mkp">Make today’s picture</button>' : ''}<button class="${pst ? 'wide' : 'go'}" id="next">Done</button>${ag ? `<button class="wide" id="ag">Sing ${ag === 1 ? 'the hard line' : 'the hard lines'} again</button>` : ''}`; const bye = () => { close(); phonePlan(); offerAccount(); }; $('next').onclick = bye; if (pst) $('mkp').onclick = () => Posts.start(n, bye); if (ag) $('ag').onclick = () => { close(); practise(againStep()); }; $('h').focus({ preventScroll: true });
};
const hurt = () => {
  run++; hearing = null; line = ring = picture = view = tgt = null; hush(); micOff(); $('deck').hidden = true;
  $('say').innerHTML = '<h2 id="h" tabindex="-1">Stop for today. Singing should never hurt.</h2>'; $('mid').innerHTML = '<div class="stack"><p>Drink some water and rest your voice. Today still counts.</p><p>If it hurt because the note was too high or too low, you can move your Sa: tap the Sa button at the top of any page.</p><p>If you are hoarse for more than three weeks, please see a doctor.</p></div>';
  $('foot').innerHTML = '<button class="go" id="next">Finish for today</button><button class="wide" id="bk">I am fine, go back</button>'; $('next').onclick = () => { if (P) return close(); S.done[S.day] ||= Date.now(); S.last = Date.now(); S.open = 0; S.step = S.turn = 0; S.next = S.extra[0] || S.next || S.day; save(); close(); };
  $('bk').onclick = async () => { if (S.mic) await micOn(); paint(); }; $('h').focus({ preventScroll: true });
};
const show = () => { les = 1; $('les').hidden = false; $('sheet').close(); $('home').inert = $('nav').inert = true; document.body.style.overflow = 'hidden'; navigator.wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => {}); };
const close = () => { run++; whyEnd(); $('deck').hidden = true; hearing = null; if (P) { S.turn = P.keep; if (P.was) S.now = P.was; P = null; } save(); les = line = ring = picture = view = tgt = null; hush(); micOff(); lock?.release().catch(() => {}); lock = null; $('les').hidden = true; $('home').inert = $('nav').inert = false; document.body.style.overflow = ''; home(); $('hh').focus({ preventScroll: true }); };
// day n from its start, or from the place where it was left
const begin = async (n, keep, short) => {
  if (!mayDay(n)) return locked(() => { $('sheet').close(); begin(n, keep, short); }); const sec = SECTIONS.findIndex((x) => x.a === n); if (sec >= 0 && !keep && !S[SEEN[sec]] && !(sec && window.__read)) return why(0, () => begin(n, keep, short), sec); sitDown(`Lesson ${lessonOf(n) + 1}, day ${dayIn(n)}: ${DAYS[n - 1].t}`);
  if (!keep) { S.day = n; S.step = S.turn = 0; S.now = {}; S.short = short ? n : 0; } S.open = 1; save(); show(); warm().catch(() => {});
  if (S.mic === null) return askMic(); if (S.mic && !(await micOn())) { S.mic = 0; save(); return askMic(NOMIC); } paint();
};
const lastRow = (go) => `<div class="nb"><button id="bk0">Back</button>${go}</div>`; // Back on the left, on the right what goes on
const before = () => { const sec = P ? -1 : SECTIONS.findIndex((x) => x.a === S.day); if (sec < 0) return close(); const n = S.day; hush(); micOff(); why(INTRO[sec].length - 1, () => begin(n), sec); };
const askMic = (err) => {
  $('deck').hidden = true;
  $('dots').innerHTML = ''; $('say').innerHTML = `<h2 id="h" tabindex="-1">${err ? 'We can go on without it.' : 'May the app hear you sing?'}</h2>`; $('mid').innerHTML = strings('join') + `<p id="tip">${err || (S.hum ? 'With the microphone, the app can tell you when your voice meets the note. ' : 'This is how the app can recognise your natural Sa, and tell you later when your voice meets it. ') + 'Nothing is recorded unless you press Record. Headphones help.'}</p>`;
  $('foot').innerHTML = err ? lastRow('<button class="go" id="next">Go on</button>') : '<button class="go" id="next">Use the microphone</button>' + lastRow('<button id="nm">Not now</button>'); $('bk0').onclick = before; $('h').focus({ preventScroll: true });
  $('next').onclick = err ? paint : async () => { S.mic = 1; S.asked = Date.now(); save(); if (await micOn()) paint(); else { S.mic = 0; save(); askMic(NOMIC); } };
  if (!err) $('nm').onclick = () => { S.mic = 0; save(); paint(); };
};
$('x').onclick = () => results() || close(); $('hurt').onclick = hurt;
addEventListener('keydown', (e) => {
  if (!les || $('sheet').open || pointing) return; if (e.key === 'Escape') return close(); if (e.key !== 'Tab') return;
  const f = [...$('les').querySelectorAll('button,audio,input,[tabindex="0"]')].filter((b) => !b.disabled && b.offsetParent); const a = f[0], z = f.at(-1);
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
});
// a call or another app: stop, and wait for the learner
document.addEventListener('visibilitychange', () => {
  if (!document.hidden || !les || $('deck').hidden || said($('rb')) === 'Stop') return;
  run++; hearing = null; line = ring = picture = view = tgt = null; hush(); micOff(); $('deck').hidden = true; $('mid').innerHTML = '<p id="tip">You left for a moment. Carry on when you are ready.</p>'; $('foot').innerHTML = lastRow('<button class="go" id="next">Carry on</button>'); $('bk0').onclick = close;
  $('next').onclick = async () => { if (S.mic) await micOn(); paint(); };
});

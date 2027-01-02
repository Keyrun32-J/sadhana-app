// The harmonium and the microphone for the prototype. Nothing is recorded or sent. Pitch detection is the app's own (../app/pitch.js).
// Semitones are counted from D3, as in the app. notes.mp3: every second key from E2 (-10), 6 seconds apart
const Voice = (() => {
  let ac, notes, mic = null, an, buf, first = 0; const LOW = -10, KEYS = 16, D3 = 146.832;
  const wake = async () => { ac ??= new AudioContext(); if (ac.state !== 'running') await ac.resume(); };
  const load = async () => {
    await wake(); if (notes) return; notes = await ac.decodeAudioData(await (await fetch('../app/notes.mp3')).arrayBuffer());
    const x = notes.getChannelData(0); while (first < x.length && Math.abs(x[first]) < .004) first++; first /= notes.sampleRate;
  };
  // A note never stops short (KJ, 2027-01-01): it fades over its last `tail` seconds. The recording holds 5.4 seconds; a longer note goes over softly into a second copy of it
  const FADE = Float32Array.from({ length: 64 }, (_, i) => (1 - i / 63) ** 2), IN = Float32Array.from({ length: 32 }, (_, i) => Math.sin(i / 31 * Math.PI / 2)), OUT = IN.slice().reverse(); let ringing = [];
  const play = async (semi, sec, tail = Math.min(.6, sec / 2)) => {
    await load(); const k = Math.max(0, Math.min(KEYS - 1, Math.floor((semi - LOW) / 2))), r = 2 ** ((semi - LOW - 2 * k) / 12), g = ac.createGain(), t = ac.currentTime + .05, held = 5.2 / r, lap = .8;
    const part = (at, skip, join, on) => { const s = ac.createBufferSource(), p = ac.createGain(); s.buffer = notes; s.playbackRate.value = r; if (join) p.gain.setValueCurveAtTime(IN, at, lap); if (on) p.gain.setValueCurveAtTime(OUT, at + held - skip - lap, lap); s.connect(p).connect(g); s.start(at, first + k * 6 + skip * r, (held - skip) * r); return s; };
    const src = []; for (let at = t, skip = 0; ;) { const on = at + held - skip < t + sec; src.push(part(at, skip, skip, on)); if (!on) break; at += held - skip - lap; skip = 1; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .06); g.gain.setValueCurveAtTime(FADE.map((x) => x * .9), t + sec - tail, tail); const out = ac.createGain(); g.connect(out).connect(ac.destination); src.at(-1).stop(t + sec + .05); const me = { out }; ringing.push(me);
    await new Promise((ok) => setTimeout(ok, sec * 1000 + 50 + (ac.outputLatency || 0) * 1000)); ringing = ringing.filter((x) => x !== me);
  };
  // when somebody moves on in the middle of a note
  const hush = (sec = .7) => { for (const { out } of ringing) { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setTargetAtTime(0, t, sec / 4); } ringing = []; };
  // the app's own tanpura, tuned to the Sa; null lets it fade away
  let low = null; const TAN = [['low', -1, 27.41657596371882], ['high', 8, 27.695510204081632]], buf_ = {};
  const drone = async (sa) => {
    if (low?.g) { const { g, n } = low, t = ac.currentTime; low = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .5); n.stop(t + 3); } if (sa === null) { low = null; return; }
    const [f, at, lap] = TAN[sa > 3 ? 1 : 0], me = low = {}; await wake(); buf_[f] ??= await ac.decodeAudioData(await (await fetch(`../app/tanpura-${f}.mp3`)).arrayBuffer()); if (low !== me) return;
    const n = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; n.buffer = buf_[f]; n.loop = true; n.loopStart = .6; n.loopEnd = .6 + lap; n.playbackRate.value = 2 ** ((sa - at) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + 2); n.connect(g).connect(ac.destination); n.start(t, .6); const a = ac.createAnalyser(); a.fftSize = 2048; g.connect(a); Object.assign(me, { n, g, a });
  };
  // how loud the tanpura is right now, before it leaves the phone. Its strings swell and fade by more than double
  const tb = new Float32Array(2048), tan = () => { if (!low?.a) return 0; low.a.getFloatTimeDomainData(tb); return Math.sqrt(tb.reduce((a, x) => a + x * x, 0) / tb.length); };
  // the same settings as in the app: with echo cancelling an Android phone treats the sound as a phone call
  const open = async () => {
    await wake(); if (mic) return; const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    mic = st; an = ac.createAnalyser(); an.fftSize = 4096; buf = new Float32Array(4096); ac.createMediaStreamSource(st).connect(an);
  };
  const shut = () => { mic?.getTracks().forEach((t) => t.stop()); mic = null; };
  // tabla, the app's own strokes, three seconds apart (see app/practice.js). b: the strokes of the beats, bt: seconds for a beat
  let drum; const AT = { na: 0, tin: 1, tun: 3, ghe: 5, ge: 7, ke: 8 }, BOLS = { Dha: ['na', 'ghe'], Dhin: ['tin', 'ghe'], Tin: ['tin'], Na: ['na'], Ta: ['na'], Tu: ['tun'], Ge: ['ge'], Ka: ['ke'], DhaGe: ['na', 'ge'], TiRaKiTa: ['ke'] };
  const tabla = async (b, bt, v = .5) => { await wake(); drum ??= await ac.decodeAudioData(await (await fetch('../app/strokes.mp3')).arrayBuffer()); const t = ac.currentTime + .06, out = ac.createGain(), me = { out }; out.connect(ac.destination); ringing.push(me); b.forEach((x, i) => BOLS[x].forEach((k) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = drum; g.gain.value = v * (k === 'tun' ? .4 : 1); s.connect(g).connect(out); s.start(t + i * bt, AT[k] * 3 + .1, 2.6); })); setTimeout(() => { ringing = ringing.filter((x) => x !== me); }, (b.length * bt + 3) * 1000); };
  // the learner's own voice, kept on the phone only
  const record = () => { const r = new MediaRecorder(mic), parts = []; r.ondataavailable = (e) => parts.push(e.data); r.start(); return () => new Promise((ok) => { r.onstop = () => ok(new Blob(parts, { type: r.mimeType })); r.stop(); }); };
  let last = 0;
  const hear = () => { if (!mic) return null; an.getFloatTimeDomainData(buf); const f = pitch(half(buf), ac.sampleRate / 2, last); last = f || 0; return f && loud > .002 ? 12 * Math.log2(f / D3) : null; };
  return { wake, load, tabla, record, play, hush, drone, open, shut, hear, tan, get on() { return !!mic; } };
})();

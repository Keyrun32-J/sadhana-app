// The harmonium and the microphone for the prototype. Nothing is recorded or sent. Pitch detection is the app's own (../app/pitch.js).
// Semitones are counted from D3, as in the app. notes.mp3: every second key from E2 (-10), 6 seconds apart
const Voice = (() => {
  let ac, notes, mic = null, an, buf, first = 0; const LOW = -10, KEYS = 16, D3 = 146.832;
  const wake = async () => { ac ??= new AudioContext(); if (ac.state !== 'running') await ac.resume(); };
  const load = async () => {
    await wake(); if (notes) return; notes = await ac.decodeAudioData(await (await fetch('../app/notes.mp3')).arrayBuffer());
    const x = notes.getChannelData(0); while (first < x.length && Math.abs(x[first]) < .004) first++; first /= notes.sampleRate;
  };
  const play = async (semi, sec) => {
    await load(); const k = Math.max(0, Math.min(KEYS - 1, Math.floor((semi - LOW) / 2))), r = 2 ** ((semi - LOW - 2 * k) / 12), s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + .05;
    s.buffer = notes; s.playbackRate.value = r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .06); g.gain.setValueAtTime(.9, t + sec - .4); g.gain.linearRampToValueAtTime(0, t + sec); s.connect(g).connect(ac.destination); s.start(t, first + k * 6, (sec + .1) * r);
    await new Promise((ok) => setTimeout(ok, sec * 1000 + 50 + (ac.outputLatency || 0) * 1000));
  };
  // the same settings as in the app: with echo cancelling an Android phone treats the sound as a phone call
  const open = async () => {
    await wake(); if (mic) return; const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    mic = st; an = ac.createAnalyser(); an.fftSize = 4096; buf = new Float32Array(4096); ac.createMediaStreamSource(st).connect(an);
  };
  const shut = () => { mic?.getTracks().forEach((t) => t.stop()); mic = null; };
  let last = 0;
  const hear = () => { if (!mic) return null; an.getFloatTimeDomainData(buf); const f = pitch(half(buf), ac.sampleRate / 2, last); last = f || 0; return f && loud > .002 ? 12 * Math.log2(f / D3) : null; };
  return { wake, load, play, open, shut, hear, get on() { return !!mic; } };
})();

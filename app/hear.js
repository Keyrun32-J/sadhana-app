// The sound of an iPhone (build_home.py puts this before app.js). KJ's iPhone, 2026-12-29: a page that only plays a file through the web's sound engine was loud, the app was silent,
// though its engine said that it ran. Others saw the same with Safari 27.2 and brought the sound back by sending it through an <audio> element (SyngUp/amcore-hiro-go, pull 61).
// No computer can show this. So there are several ways out, and the first lesson asks which one is heard: S.snd is the way, S.hear says that somebody answered yes
const WAYS = [{ tag: 1, echo: 1 }, { tag: 0, echo: 1 }, { tag: 1, echo: 0 }, { tag: 1, nomic: 1 }];
const wayNow = () => WAYS[S.snd] || WAYS[0];
const sink = IPHONE ? document.body.appendChild(Object.assign(document.createElement('audio'), { hidden: true, playsInline: true })) : null;
const sinkOn = () => { if (sink && (sink.srcObject ? ec?.state === 'running' && !document.hidden : !sink.dataset.ok) && sink.paused) sink.play().then(() => { sink.dataset.ok = 1; }).catch(() => {}); };
// an <audio> element whose engine has stopped plays its last moment again and again (KJ, 2026-12-29, after It hurts). So it is silenced before the engine stops
const sinkOff = () => { if (sink) { sink.pause(); sink.srcObject = null; } };
// everything the app plays comes out of w. l is the limiter
const outOf = (w, l) => {
  if (!IPHONE) return void w.connect(l).connect(ec.destination);
  if (wayNow().tag && ec.createMediaStreamDestination) { const d = ec.createMediaStreamDestination(); w.connect(l).connect(d); sink.srcObject = d.stream; sinkOn(); const c = ec; c.addEventListener('statechange', () => { if (c !== ec || sink.srcObject !== d.stream) return; if (c.state === 'running') sinkOn(); else sink.pause(); }); }
  else { sinkOff(); w.connect(ec.destination); } // without the limiter too: exactly the way that was loud in sound.html
};
// a touch allows the element to play, also later on
if (IPHONE) for (const t of ['touchend', 'click']) addEventListener(t, sinkOn, true);
document.addEventListener('visibilitychange', () => { if (sink) document.hidden ? sink.pause() : sinkOn(); });
let asking_ = false;
const hearAsk = async () => {
  if (asking_) return; asking_ = true; const wanted = S.mic, d = document.body.appendChild(document.createElement('dialog')); d.id = 'hear'; d.setAttribute('aria-labelledby', 'ht_'); d.oncancel = (e) => e.preventDefault(); let k = 0, at = WAYS.includes(WAYS[S.snd]) ? S.snd : 0, play, low = [];
  const tick = () => { if (!eb || !ec) return; sustain(0, .02, 2.1, .8, .05, .4); };
  const start = async () => {
    clearInterval(play); hush(); micOff(); S.snd = at; way = null; low = []; if (wanted && !wayNow().nomic) await micOn(); else if (IPHONE) anew();
    await warm().catch(() => {}); drone(true); tick(); play = setInterval(() => { tick(); if (mic?.an) { mic.an.getFloatTimeDomainData(mic.b); low.push(Math.hypot(...mic.b.subarray(0, 2048)) / 45); } }, 2300);
  };
  const back = () => { if (!document.hidden && d.open) start(); }; document.addEventListener('visibilitychange', back);
  const code = () => { const L = low.sort((a, b) => a - b), m = L.length ? Math.round(20 * Math.log10(L[L.length >> 1] + 1e-7)) : 'x'; return `${at + 1} ${(/Version\/([\d.]+)/.exec(navigator.userAgent) || [])[1] || '?'} ${HOMEAPP ? 'icon' : 'tab'} ${ec?.state} ${Math.round((ec?.currentTime || 0) * 10) / 10} ${ec?.sampleRate} ${m}`; };
  await new Promise((done) => {
    const face = (t, p, L) => { d.innerHTML = `<h2 id="ht_" tabindex="-1">${t}</h2><p class="read">${p}</p>${L.map(([n, c], i) => `<button class="${c}" data-i="${i}">${n}</button>`).join('')}<p class="soft small" translate="no" data-code></p>`; d.querySelectorAll('button').forEach((b) => { b.onclick = L[b.dataset.i][2]; }); };
    const show_ = () => face(k ? 'And now?' : 'Can you hear the harmonium?', k ? 'The sound now takes another way. Please listen for a moment.' : 'It is playing now. Turn the volume up.', [['Yes, I hear it', 'go', () => { S.hear = 1; save(); done(); }], ['No, I hear nothing', 'wide', () => { if (++k >= WAYS.length) { const c = code(); at = 0; face('Still nothing?', 'Press the volume button while it plays, turn off Bluetooth, and close other apps that use sound.', [['Try once more', 'go', () => { k = 0; at = 0; show_(); start(); }], ['Go on without', 'wide', done]]); d.querySelector('[data-code]').textContent = c; return start(); } at = (at + 1) % WAYS.length; show_(); start(); }]]);
    show_(); d.showModal(); d.querySelector('h2').focus({ preventScroll: true }); start();
  });
  clearInterval(play); document.removeEventListener('visibilitychange', back); hush(); d.close(); d.remove(); if (wayNow().nomic && S.hear) S.mic = 0; save(); asking_ = false;
};
// from Settings
const hearTest = async () => { $('sheet').close(); tuneOff(); S.hear = 0; await hearAsk(); if (!les) micOff(); };

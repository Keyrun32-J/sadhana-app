// What a phone needs when Sadhana is a web page or a Home Screen app. Loaded before everything else
const IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const HOMEAPP = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// 'playback' lets the harmonium sound with the silent switch on. The microphone needs 'play-and-record', set before it is asked for
const soundFor = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} };
soundFor('playback');
// An iPhone plays through the small speaker at the ear, very quietly, while the microphone is on without echo cancelling (WebKit bug 326286). With it the
// sound comes from the loudspeaker, and the microphone hears less of the harmonium. With earphones in there is no echo to cancel, and the sound is better without.
// Earphones are found by the name of their microphone; earphones without one are told by the learner in Settings (S.ear)
let worn = false; const micAsk = () => ({ echoCancellation: IPHONE && !worn && !S.ear && !!wayNow().echo, noiseSuppression: false, autoGainControl: false });
// true when they were put in or taken out, so that the microphone has to be asked for again
const earphones = async () => { if (!IPHONE) return false; const was = worn; worn = (await navigator.mediaDevices.enumerateDevices()).some((d) => d.kind === 'audioinput' && /bluetooth|airpods|buds|head(set|phone)|hands-?free/i.test(d.label)); return worn !== was && !S.ear; };
const earSet = () => (IPHONE ? `<div class="set"><span><b>I use earphones</b><span class="soft small">${S.ear ? 'Best sound in earphones' : 'Off: sound comes from the loudspeaker'}</span></span><button class="sw" id="eb" aria-pressed="${!!S.ear}">${S.ear ? 'On' : 'Off'}</button></div><div class="set"><span><b>No sound?</b><span class="soft small">The app can try other ways</span></span><button id="hb">Check</button></div>` : '');
// keeps the whole app on the phone, so that it opens without internet, like the Android app
// An iPhone rarely closes a Home Screen app, it only puts it to sleep, so a new version would never have its turn (KJ, 2026-12-29: "i cant even see the feedback in iphone").
// So it is looked for each time the app comes back, and taken by opening the page again: never while somebody sings, reads a sheet or points at something
if ('serviceWorker' in navigator && isSecureContext) {
  const W = navigator.serviceWorker, had = !!W.controller; let reg = null, fresh = false, last = 0;
  const free = () => typeof les !== 'undefined' && !les && !tuning && !pointing && !App.busy && tab !== 'play' && !document.querySelector('dialog[open]:not(#hi)');
  const take = () => { if (!had) return; if (fresh) { if (free()) location.reload(); } else if (reg?.waiting && free()) reg.waiting.postMessage('now'); };
  const seek = () => { if (reg && Date.now() - last > 60000) { last = Date.now(); reg.update().catch(() => {}); } take(); };
  W.addEventListener('controllerchange', () => { if (had && !fresh) { fresh = true; take(); } });
  addEventListener('load', () => W.register('sw.js', { updateViaCache: 'none' }).then((r) => { reg = r; last = Date.now(); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', take); }); take(); setInterval(take, 4000); }).catch(() => {}));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) seek(); }); addEventListener('pageshow', (e) => { if (e.persisted) seek(); });
}
if (HOMEAPP) navigator.storage?.persist?.().catch(() => {});
const MICHELP = !IPHONE ? 'If your browser blocked it, tap the icon beside the web address, open Permissions and allow the microphone.'
  : HOMEAPP ? 'If you tapped Don\u2019t Allow, close Sadhana, open it again and choose Allow.'
  : 'If you tapped Don\u2019t Allow, reload this page and choose Allow.';
// after a call or a locked screen an iPhone leaves the sound stopped until the next touch
for (const t of ['touchend', 'click']) addEventListener(t, () => { if (typeof ec !== 'undefined' && ec && ec.state !== 'running') ec.resume().catch(() => {}); }, true);

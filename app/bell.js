// "Tell me when you answer" (KJ, 2026-12-30): a notification on the phone when KJ has answered in the chat, also while the app is closed. It is offered only after somebody has written
// to us, and the phone's own question comes only after a tap on the button. The notification says only that there is an answer, never what was written.
// iPhone (from the Home Screen) and browsers: a push from the Supabase function "answer" (server/answer-alert.sql). Android app: the phone looks for the answer itself, about every half hour (Answers.java).
const Bell = (() => {
  const WORDS_ = () => ({ t: T('We have answered you'), b: T('Open Sadhana to read the answer.') }), P = () => window.SadhanaPhone, web = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, TEST = !CONFIG.server?.url;
  let reg = null, asked = null, sub = null;
  // none: this phone or version cannot; off; on; no: the phone does not allow it
  let is = 'none';
  const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const ready = () => Promise.race([navigator.serviceWorker.getRegistration().then((r) => r && navigator.serviceWorker.ready), new Promise((ok) => setTimeout(ok, 4000))]);
  const look = async () => {
    if (P()) return (is = !P().answers ? 'none' : S.bell ? 'on' : 'off');
    if (!web()) return (is = 'none'); if (Notification.permission === 'denied') return (is = 'no'); if (TEST) return (is = S.bell && Notification.permission === 'granted' ? 'on' : 'off');
    try { reg = await ready(); if (!reg) return (is = 'none'); sub = await reg.pushManager.getSubscription(); is = S.bell && sub && Notification.permission === 'granted' ? 'on' : 'off'; } catch (e) { is = 'none'; } return is;
  };
  // the Android app keeps the key of the chat for as long as an answer is awaited
  const arm = () => { try { if (P()?.answers) { if (S.bell && Chat.waiting()) { const w = WORDS_(); P().answers(CONFIG.server.url, CONFIG.server.key, Chat.key(), Chat.newest(), w.t, w.b); } else P().answersOff(); } } catch (e) {} };
  const on = async () => {
    if (P()) { asked = null; const yes = P().mayNotify() || await new Promise((ok) => { asked = ok; P().ask(); }); if (!yes) return (is = 'no'); S.bell = 1; save(); arm(); return (is = 'on'); }
    const p = await Notification.requestPermission(); if (p !== 'granted') return (is = p === 'denied' ? 'no' : 'off');
    if (!TEST) {
      reg ??= await ready(); const r = await Chat.bell(null), old = await reg.pushManager.getSubscription(); sub = old || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(r.pub) });
      await (await caches.open('answer-words')).put('words', new Response(JSON.stringify(WORDS_()))); await Chat.bell(sub.endpoint);
    }
    S.bell = 1; save(); return (is = 'on');
  };
  // what stands under a sent message
  const draw = (box) => {
    const [t, b] = { off: ['', 'Tell me when you answer'], on: ['Your phone will tell you when we have answered.'], no: ['Your phone does not allow notifications from Sadhana. The answer still comes here.'] }[is] || [''];
    box.replaceChildren(); if (t) { const p = document.createElement('p'); p.className = 'soft small'; p.textContent = t; box.append(p); }
    if (b) { const k = document.createElement('button'); k.type = 'button'; k.className = 'wide'; k.textContent = b; k.onclick = async () => { k.disabled = true; try { await on(); } catch (e) { console.error(e); k.disabled = false; k.textContent = 'That did not work. Please try again.'; return; } draw(box); }; box.append(k); }
  };
  const row = (box) => { look().then(() => draw(box)); };
  // the test version plays the notification too, while the page is still awake
  const played = () => { if (TEST && !P() && is === 'on' && document.hidden && Chat.unread()) try { const w = WORDS_(), n = new Notification(w.t, { body: w.b, tag: 'answer', icon: 'icon-192.png' }); n.onclick = () => { focus(); n.close(); go(); }; } catch (e) {} };
  const go = () => { if (les || !Chat.used()) return; if ($('hi').open) $('hi').close(); contact(); };
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'answer') go(); });
  addEventListener('load', () => { look().then(arm); if (location.hash === '#answer') { history.replaceState(null, '', './'); setTimeout(go, 300); } });
  if (TEST) setInterval(async () => { if (document.hidden && is === 'on' && Chat.waiting()) try { await Chat.load(); played(); } catch (e) {} }, 3000);
  return { row, arm, told: (yes) => { const f = asked; asked = null; f?.(yes); return !!f; }, look };
})();

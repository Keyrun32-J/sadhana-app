// The download button. Instagram and Facebook open links in a small browser of their own, which often cannot save an app,
// so from there the page is first opened in Chrome. An iPhone is told that there is no version for it yet.
{
  const $ = (i) => document.getElementById(i), ua = navigator.userAgent, android = /Android/i.test(ua);
  const inside = /Instagram|FBAN|FBAV|FB_IAB|Messenger|Threads|Barcelona/i.test(ua);
  const iphone = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let from;
  const show = (t, p, link) => {
    from = document.activeElement; $('ht').textContent = t; $('hp').textContent = p; $('hg').hidden = !link; if (link) $('hg').href = link;
    $('help').hidden = false; $('ht').focus();
  };
  const hide = () => { $('help').hidden = true; from?.focus(); };
  $('hx').onclick = hide;
  $('help').onclick = (e) => { if (e.target === $('help')) hide(); };
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('help').hidden) hide(); });
  const page = location.host + location.pathname;
  const chrome = `intent://${page}#Intent;scheme=https;package=com.android.chrome;end`;
  for (const b of document.querySelectorAll('[data-get]')) b.addEventListener('click', (e) => {
    if (iphone) { e.preventDefault(); show('Only for Android, for now', 'Sadhana does not have an iPhone version yet. If you have an Android phone too, open this page there.'); return; }
    if (inside && android) { e.preventDefault(); show('Open this page in Chrome first', 'Apps cannot always be downloaded from inside Instagram or Facebook. Tap the button, then tap Download again. If nothing opens, tap the three dots at the top right and choose to open the page in your browser.', chrome); }
  });

  // the chat. #chat in the address opens it at once
  const talk = $('talk'), dot = document.querySelector('#bub i');
  const chat = () => { if (!talk.open) talk.showModal(); Chat.open($('tb'), 'website'); dot.hidden = true; $('bub').removeAttribute('aria-label'); $('tt').focus(); };
  for (const b of document.querySelectorAll('[data-chat]')) b.onclick = chat;
  $('tx').onclick = () => talk.close(); talk.onclick = (e) => { if (e.target === talk) talk.close(); };
  if (location.hash === '#chat') chat(); else if (Chat.used()) Chat.load().then((n) => { dot.hidden = !n; if (n) $('bub').setAttribute('aria-label', 'Chat, we have answered you'); }).catch(() => {});
}

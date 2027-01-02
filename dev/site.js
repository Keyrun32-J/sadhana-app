// The visitor counter: sadhanaapp.in only, no cookies and nothing kept on the phone. The server side is app/server/visits.sql; KJ sees the numbers on customers/index.html.
// Where people came from: ?from=... in a posted link (instagram, whatsapp, ...), else the app or site they came from. No button to turn it off (KJ, 2026-12-30: "i don't want to ask"); a no-count set earlier in a browser, and the browser's own privacy signal, are still respected.
const Count = (() => {
  const q = new URLSearchParams(location.search), ref = document.referrer, ua = navigator.userAgent;
  const host = (() => { try { return new URL(ref).hostname.replace(/^(www|m|l|lm|out)\./, ''); } catch (e) { return ''; } })(), inside = host === location.hostname.replace(/^www\./, '');
  const known = [[/instagram|threads/, 'instagram'], [/facebook|messenger|fb\.|katana/, 'facebook'], [/whatsapp|wa\.me/, 'whatsapp'], [/youtu/, 'youtube'], [/google/, 'google'], [/telegram|t\.me/, 'telegram']];
  const app = /Instagram|Threads|Barcelona/i.test(ua) ? 'instagram' : /FBAN|FBAV|FB_IAB|Messenger/i.test(ua) ? 'facebook' : '';
  const source = (q.get('from') || q.get('utm_source') || app || known.find(([r]) => r.test(host))?.[1] || (inside ? '' : host) || 'direct').toLowerCase().slice(0, 40), again = q.has('again');
  const ON = true; // KJ, 2026-12-30: yes to counting, for the admin page. privacy.html says what is counted: change both together
  let off = !ON || navigator.globalPrivacyControl === true || !/(^|\.)sadhanaapp\.in$/.test(location.hostname); try { off ||= !!localStorage.getItem('no-count'); } catch (e) {}
  const count = (kind) => { if (!off) fetch(`${CONFIG.server.url}/rest/v1/rpc/site_count`, { method: 'POST', keepalive: true, headers: { apikey: CONFIG.server.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_kind: kind, p_source: source, p_test: location.pathname.startsWith('/dev/') }) }).catch(() => {}); };
  // again = sent on to Chrome from inside Instagram or Facebook, so already counted there
  if (!again && !inside) count('view');
  if (['from', 'utm_source', 'again'].some((k) => q.has(k))) { for (const k of ['from', 'utm_source', 'again']) q.delete(k); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash); } // so that a shared address does not carry them on
  return { count, source };
})();

// The download button. Instagram and Facebook open links in a small browser of their own, which often cannot save an app,
// so from there the page is first opened in Chrome. An iPhone gets the web app instead (app/), which goes to the Home Screen from Safari.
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
  const chrome = `intent://${page}?from=${encodeURIComponent(Count.source)}&again=1#Intent;scheme=https;package=com.android.chrome;end`;
  for (const b of document.querySelectorAll('[data-get]')) b.addEventListener('click', (e) => {
    if (iphone) { e.preventDefault(); Count.count('iphone'); location.href = 'app/'; return; }
    if (inside && android) { e.preventDefault(); Count.count('inside'); show('Open this page in Chrome first', 'Apps cannot always be downloaded from inside Instagram or Facebook. Tap the button, then tap Download again. If nothing opens, tap the three dots at the top right and choose to open the page in your browser.', chrome); return; }
    Count.count('get');
  });

  // Android or iPhone: the steps to install. An iPhone sees its own at once, and its own button at the top
  const os = (k) => { for (const x of ['an', 'ip']) for (const e of document.querySelectorAll('.install .' + x)) e.hidden = x !== k; for (const b of document.querySelectorAll('[data-os]')) b.setAttribute('aria-pressed', b.dataset.os === k); };
  for (const b of document.querySelectorAll('[data-os]')) b.onclick = () => os(b.dataset.os);
  for (const a of document.querySelectorAll('[data-ip]')) a.addEventListener('click', () => { if (iphone) Count.count('iphone'); });
  if (iphone) os('ip');
  // Start free: the app itself, in the browser. It begins with the first hum, and asks for its place on the phone afterwards (#get in app/way.js). The small browser inside Instagram gives no microphone, so from there Chrome or Safari is opened
  for (const b of document.querySelectorAll('[data-start]')) b.addEventListener('click', (e) => {
    Count.count(iphone ? 'iphone' : 'get'); if (!inside) return; e.preventDefault(); const to = new URL('app/?start', location.href), safari = `x-safari-${to.href}`;
    location.href = android ? `intent://${to.host}${to.pathname}?start#Intent;scheme=https;package=com.android.chrome;end` : safari;
    setTimeout(() => { if (!document.hidden) show(android ? 'Open this page in Chrome' : 'Open this page in Safari', `The small browser inside Instagram or Facebook cannot hear you sing. Tap the three dots, and choose to open the page in ${android ? 'Chrome or your browser' : 'Safari or your browser'}. Or type sadhanaapp.in there.`); }, 1500);
  });

  // the chat. #chat in the address opens it at once
  const talk = $('talk'), dot = document.querySelector('#bub i');
  const chat = () => { if (!talk.open) talk.showModal(); Chat.open($('tb'), 'website'); dot.hidden = true; $('bub').removeAttribute('aria-label'); $('tt').focus(); };
  for (const b of document.querySelectorAll('[data-chat]')) b.onclick = () => { Count.count('chat'); chat(); };
  for (const a of document.querySelectorAll('a[href="#install"]')) a.addEventListener('click', () => Count.count('how'));
  $('tx').onclick = () => talk.close(); talk.onclick = (e) => { if (e.target === talk) talk.close(); };
  if (location.hash === '#chat') chat(); else if (Chat.used()) Chat.load().then((n) => { dot.hidden = !n; if (n) $('bub').setAttribute('aria-label', 'Chat, we have answered you'); }).catch(() => {});
}

// the chat button waits until the first screen is scrolled away, because it would lie on "Start free"
{ const top = document.querySelector('.top'), bub = document.getElementById('bub'); if (top && window.IntersectionObserver) new IntersectionObserver((L) => { bub.style.visibility = L[L.length - 1].intersectionRatio > .5 ? 'hidden' : ''; }, { threshold: [0, .5, 1] }).observe(top); }

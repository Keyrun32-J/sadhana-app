// Inside Instagram and the like an iPhone gives no microphone, so there the way to Safari is shown first. How Sadhana gets onto the Home Screen comes after the first hum (#get in way.js)
if (IPHONE && !HOMEAPP && !window.__quiet && /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|LinkedInApp|Snapchat|Twitter|Line\//i.test(navigator.userAgent)) {
  const ua = navigator.userAgent, inside = true, dots = +(ua.match(/Version\/(\d+)/)?.[1] || 0) >= 26;
  const sign = (p) => `<i><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg></i>`;
  const DOTS = sign('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>'), SHARE = sign('<path d="M12 15V3M8 6.500 12 3l4 3.500M8 10H6v11h12V10h-2"/>'), PLUS = sign('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>'), TICK = sign('<path d="M5 12.500l4.600 4.600L19 7.500"/>');
  const li = (s, t, d = '') => `<li>${s}<span>${t}${d ? `<small>${d}</small>` : ''}</span></li>`, d = document.createElement('dialog'); d.id = 'add'; d.setAttribute('aria-labelledby', 'ah');
  d.innerHTML = `<div class="hi">${langRow()}<img src="icon-180.png" alt=""><h1 id="ah" tabindex="-1">${inside ? 'Open Sadhana in Safari' : 'Put Sadhana on your iPhone'}</h1>
    <p class="soft">${inside ? 'This app cannot use the microphone or add Sadhana to your phone. Safari can.' : 'It then opens from its own icon, like any other app. It takes less than a minute.'}</p>
    <ol>${inside ? li(DOTS, 'Tap the <b>three dots</b> or the <b>share</b> sign of this app') + li(TICK, 'Choose <b>Open in browser</b> or <b>Open in Safari</b>', 'Or copy the address and paste it in Safari')
      : (dots ? li(DOTS, 'Tap the <b>three dots</b> beside the web address', 'If you see the share sign there, tap that') : '') + li(SHARE, `Tap <b>Share</b>${dots ? '' : ', the square with an arrow'}`) + li(PLUS, 'Scroll down and tap <b>Add to Home Screen</b>') + li(TICK, 'Tap <b>Add</b>, and open Sadhana from its icon', dots ? 'Leave Open as Web App switched on' : '')}</ol>
    ${inside ? '<button class="go" id="ac">Copy the address</button>' : ''}<button class="text" id="an">Explore the app first</button></div>`;
  document.body.append(d); d.showModal(); $('ah').focus({ preventScroll: true });
  $('an').onclick = () => d.close();
  if ($('ac')) $('ac').onclick = async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); $('ac').textContent = 'Copied. Now open Safari'; } catch (e) { $('ac').textContent = location.host + location.pathname; } };
}

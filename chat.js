// Chat with KJ, the same file in the app and on the website. A visitor needs no account: a long random key, kept on this device, opens only their own chat.
// Needs CONFIG.server (url, key). Without it, as in the test version, nothing is sent. The rules and limits are in server/chat.sql
const Chat = (() => {
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const LIVE_ = !!CONFIG.server?.url, SLOW = 'You have sent many messages. Please wait ten minutes.', FULL = 'Our chat is very busy now. Please try again later, or write us an email.', OFF = 'No connection. Please check the internet and try again.';
  let me = ls('sadhana-chat'), lines = [], timer = 0;
  const newKey = () => [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, '0')).join('');
  const call = async (f, body) => {
    if (!LIVE_) { return played(f, body); }
    let r; try { r = await fetch(`${CONFIG.server.url}/rest/v1/rpc/${f}`, { method: 'POST', headers: { apikey: CONFIG.server.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { throw Error(OFF); }
    const j = await r.json().catch(() => null); if (!r.ok) throw Error({ chat_slow: SLOW, chat_full: FULL }[j?.message] || 'That did not work. Please try again.'); return j;
  };
  // the test version plays our side too: a report moves on after 8 and 20 seconds, a question is answered after 12
  const played = (f, body) => {
    let L = ls('sadhana-chat-test') || []; const add = (x) => L.push({ id: L.length + 1, ours: false, at: new Date(), ...x });
    if (f === 'chat_send' || f === 'chat_report') add({ body: body.p_body, ...(body.p_report && { report: body.p_report, st: 0 }) });
    for (const l of [...L]) { if (l.ours || l.told) continue; const s = (Date.now() - new Date(l.at)) / 1000; if (l.report) l.st = s > 20 ? 2 : s > 8 ? 1 : 0; if (s > (l.report ? 20 : 12)) { l.told = 1; add({ ours: true, body: l.report ? 'This is fixed now. Thank you for telling us, you made Sadhana better for everyone. (Sample answer of the test version)' : 'Thank you for your question. This is a sample answer of the test version.' }); } }
    if (f === 'chat_delete') L = []; ls('sadhana-chat-test', L.length ? L : null); return L;
  };
  const last = () => lines.filter((l) => l.ours).at(-1)?.id || 0, unread = () => !!me && last() > (me.seen || 0), waiting = () => !!me && !!lines.length && !lines.at(-1).ours;
  const load = async () => { if (me) lines = await call('chat_read', { p_key: me.key }) || []; return unread(); };
  const send = async (text, name, email, from) => {
    me ??= { key: newKey(), seen: 0 }; ls('sadhana-chat', me); // kept first, so that an answer is never lost
    lines = await call('chat_send', { p_key: me.key, p_body: text, p_name: name || null, p_email: email || null, p_source: from }); me.known = 1; ls('sadhana-chat', me);
  };
  // something odd (report.js). what: the drawing of the screen, the page and the phone. The same chat, so the answer comes to the same place
  const report = async (text, what, from) => { me ??= { key: newKey(), seen: 0 }; ls('sadhana-chat', me); lines = await call('chat_report', { p_key: me.key, p_body: text, p_report: what, p_source: from }); me.known = 1; ls('sadhana-chat', me); };
  // a notification for the answer (bell.js): without an address it only brings the public key
  const bell = (endpoint) => call('chat_bell', { p_key: me?.key, p_endpoint: endpoint });
  const steps = (n) => { const d = el('div', 'st3'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', ['We got it', 'Looking at it', 'Fixed'][n] || 'We got it'); [['Sa', 'We got it'], ['Re', 'Looking at it'], ['Ga', 'Fixed']].forEach(([s, t], i) => { const k = el('span', i <= n ? 'on' : ''); k.append(el('b', '', s), el('small', '', t)); d.append(k); }); return d; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const when = (t) => { const d = new Date(t), day = d.toDateString() === new Date().toDateString(); return d.toLocaleString('en-IN', { ...(!day && { day: 'numeric', month: 'short' }), hour: 'numeric', minute: '2-digit' }); };
  // puts the chat into box, and looks for answers as long as it is on the screen
  const open = (box, from) => {
    clearInterval(timer);
    box.className = 'chat'; box.innerHTML = `<p class="chint">Ask us anything about Sadhana. We read every message ourselves, and the answer comes here.</p><div class="clines" role="log" aria-label="Messages" tabindex="0"></div><div class="cwait" role="status" hidden><p>Thank you for writing to us. Please allow us some time. We will help you and answer you here.</p><div class="cbell"></div></div>
      <form novalidate><div class="cwho"><label>Your name <small>if you like</small><input name="who" autocomplete="name" maxlength="60"></label><label>Email <small>if you want the answer there too</small><input name="mail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" maxlength="120"></label></div>
      <label class="cmsg">Message<textarea name="text" rows="3" maxlength="2000"></textarea></label><p class="cerr" role="alert"></p><button class="go" type="submit">Send</button></form><button type="button" class="text cdel">Delete this chat</button>`;
    const q = (s) => box.querySelector(s), f = q('form'), list = q('.clines'), err = q('.cerr'); let shown = '-';
    const draw = () => {
      q('.cwho').hidden = !!me?.known; q('.cdel').hidden = !lines.length; list.hidden = !lines.length; q('.chint').hidden = !!lines.length;
      const sum = lines.map((l) => l.id + ':' + (l.st ?? '')).join(); if (sum !== shown) { shown = sum; list.replaceChildren(...lines.map((l) => { const d = el('div', l.ours ? 'cl us' : 'cl'); d.append(el('small', '', `${l.ours ? 'Sadhana' : 'You'}, ${when(l.at)}`), ...(l.report ? [el('p', '', l.report.what || 'Something is odd'), ...(l.report.why ? [el('p', '', l.report.why)] : [])] : []), ...(l.report && l.body === l.report.why ? [] : [Object.assign(el('p', '', l.body), { translate: false })])); if (l.report) { d.classList.add('rep'); d.append(steps(l.st || 0)); } return d; })); list.scrollTop = list.scrollHeight; }
      if (me && unread()) { me.seen = last(); ls('sadhana-chat', me); }
      // a kind word at once, until we have answered (KJ, 2026-12-30), and in the app the offer of a notification (bell.js)
      const w = waiting(), was = q('.cwait').hidden; q('.cwait').hidden = !w; if (typeof Bell !== 'undefined') { if (w && was) Bell.row(q('.cbell')); Bell.arm(); }
    };
    const look = async () => { if (!box.isConnected || !box.getClientRects().length) return clearInterval(timer); if (!document.hidden && me?.known) try { await load(); draw(); } catch (e) { /* the next look tries again */ } };
    f.onsubmit = async (e) => {
      e.preventDefault(); const b = q('form .go'), text = f.elements.text.value.trim(), mail = f.elements.mail.value.trim(); err.textContent = '';
      if (!text) { err.textContent = 'Please type your message first.'; return f.elements.text.focus(); }
      if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) { err.textContent = 'Please check the email address, or leave it empty.'; return f.elements.mail.focus(); }
      b.disabled = true; b.textContent = 'Sending'; try { await send(text, f.elements.who.value.trim(), mail, from); f.elements.text.value = ''; draw(); } catch (x) { err.textContent = x.message; } b.disabled = false; b.textContent = 'Send';
    };
    q('.cdel').onclick = async (e) => {
      const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete it, also on our side'; return; }
      try { await call('chat_delete', { p_key: me.key }); me = null; lines = []; ls('sadhana-chat', null); open(box, from); } catch (x) { err.textContent = x.message; }
    };
    draw(); look(); timer = setInterval(look, 7000);
  };
  return { open, load, unread, waiting, report, steps, bell, key: () => me?.key, newest: () => lines.at(-1)?.id || 0, used: () => !!me };
})();

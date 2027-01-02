// "Tell us": the learner touches whatever seems odd on the screen, or asks a question (KJ, 2026-12-29). Reports and answers go through the chat (chat.js, server/chat.sql).
// No picture is taken, because a web page cannot do that on an iPhone. Instead the parts of the screen go along as boxes with their words, and KJ's page draws them again.
// sketch() stands in customers/index.html too: change both together.
let pointing = null; // the glass over the screen while the learner points
const unpoint = () => { pointing?.remove(); pointing = null; };
{
ICON.tell = '<path fill="currentColor" fill-opacity=".28" d="M4 5h16v11.500h-8.500L7 20v-3.500H4z"/><path d="M12 8.300v3M12 13.600v.1"/>'; ICON.point = '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9" stroke-dasharray="3 3.500"/>'; ICON.ask = '<path fill="currentColor" fill-opacity=".28" d="M4 5h16v11.500h-8.500L7 20v-3.500H4z"/><path d="M10.200 9.400a1.900 1.900 0 1 1 2.500 1.800l-.7.700M12 14v.1"/>';
const WHYS = ['Does not work', 'Looks wrong', 'Sounds wrong', 'Does not hear me', 'I do not understand it', 'Just feels odd'];
let odd = null; // what is being reported
const faults = []; // the last faults of the code, so that KJ's page can say more than "it does not work"
const fault = (m) => { m = String(m || '').slice(0, 160); if (m && !faults.includes(m)) { faults.push(m); if (faults.length > 3) faults.shift(); } };
addEventListener('error', (e) => { if (e.message) fault(`${e.message} ${String(e.filename || '').split('/').pop()}:${e.lineno || ''}`); }); addEventListener('unhandledrejection', (e) => fault(e.reason?.message || e.reason));

const PARTS = 'button,a,h1,h2,h3,p,li,b,small,summary,label,input,canvas,svg[role=img],[role=img],audio';
const seenBox = (e) => { const r = e.getBoundingClientRect(); return r.width > 7 && r.height > 7 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && e.checkVisibility({ visibilityProperty: true }) ? r : null; };
// what a part is called. Never what a person typed, and not the greeting, which holds their name
const words = (e, english) => { const L = []; const w = document.createTreeWalker(e, 4); for (let n; n = w.nextNode();) if (!n.parentElement.closest('svg')) L.push(n.data.trim() && (english ? T.en(n) : n.data).trim()); return L.filter(Boolean).join(' ').replace(/\s+/g, ' '); };
const callIt = (e) => { if (e.closest('.brand')) return 'Sadhana'; if (e.id === 'me') return 'Your account'; if (e.matches('input,textarea,[translate="no"] *')) return e.getAttribute('aria-label') || ''; const t = e.matches('svg,canvas') ? '' : words(e, 1); return (/[\p{L}\d]/u.test(t) ? t : e.getAttribute('aria-label') || '').slice(0, 60); };
const boxes = () => {
  const out = [], under = $('nav').getBoundingClientRect().top, put = (e) => { const r = seenBox(e); if (r && (les || r.top < under || $('nav').contains(e))) out.push([Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(les || $('nav').contains(e) ? r.height : Math.min(r.height, under - r.top)), e.querySelector(PARTS) && !e.matches('button') ? '' : callIt(e).slice(0, 36), e.matches('button,summary,input') ? 1 : 0]); };
  for (const top of les ? [$('les')] : [$('home'), $('nav')]) for (const e of top.querySelectorAll(PARTS)) if (!e.parentElement.closest('button,svg,summary,a') && out.length < 60) put(e); return out;
};
const phoneIs = () => { const u = navigator.userAgent, a = /Android ([\d.]+)(?:; ([^;)]+))?/.exec(u), i = /(iPhone|iPad).*? OS ([\d_]+)/.exec(u); return i ? `${i[1]}, iOS ${i[2].replace(/_/g, '.')}` : a ? `Android ${a[1]}${a[2] && a[2] !== 'K' ? ', ' + a[2].replace(/ Build.*/, '') : ''}` : /Windows/.test(u) ? 'Windows computer' : /Mac OS/.test(u) ? 'Mac' : 'Computer'; };
const whereIs = () => ({ page: les ? (P ? 'Practice' : `Lesson ${lessonOf(S.day) + 1}, day ${dayIn(S.day)}`) : App.on ? `New journey, ${App.page()}` : TABS[tab] || tab, ...(les && { part: cur?.k || '', cue: said($('cue')).slice(0, 80) }) });

// the screen drawn from its boxes, with a ring around the part. Words are text, never markup
const sketch = (r) => {
  const N = 'http://www.w3.org/2000/svg', mk = (t, a, s) => { const e = document.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); if (s) e.textContent = s; return e; }, n = (x) => (Number.isFinite(+x) ? +x : 0);
  const svg = mk('svg', { viewBox: `0 0 ${n(r.w) || 360} ${n(r.h) || 700}`, class: 'sketch', role: 'img', 'aria-label': 'Drawing of the screen' }); svg.setAttribute('translate', 'no');
  for (const [x, y, w, h, t, b] of Array.isArray(r.boxes) ? r.boxes : []) { const q = mk('svg', { x: n(x), y: n(y), width: Math.max(1, n(w)), height: Math.max(1, n(h)) }), f = Math.min(15, Math.max(10, n(h) * .5)); q.append(mk('rect', { x: 1, y: 1, width: Math.max(0, n(w) - 2), height: Math.max(0, n(h) - 2), rx: Math.min(18, n(h) / 2), class: b ? 'b' : 'o' })); if (t && (!b || n(w) >= 52)) q.append(mk('text', { x: b ? '50%' : 4, y: '50%', 'text-anchor': b ? 'middle' : 'start', 'dominant-baseline': 'central', 'font-size': f }, String(t))); svg.append(q); }
  if (Array.isArray(r.mark)) { const [x, y, w, h] = r.mark.map(n); svg.append(mk('rect', { x: x - 4, y: y - 4, width: Math.max(8, w + 8), height: Math.max(8, h + 8), rx: 14, class: 'm' })); } return svg;
};

// ---- the two choices
const tell = () => {
  if (les && !$('deck').hidden && !$('pause').disabled && !$('pause').dataset.on) { odd = whereIs(); pause(); } else odd = whereIs(); // the lesson waits, and the report still knows what was going on
  const big = (k, i, t, d) => `<button class="wide big2" data-do="${k}">${icon(i)}<span><b>${t}</b><small>${d}</small></span></button>`;
  showSheet(`<h2 id="sh" tabindex="-1">Tell us</h2><div class="stack">${big('odd', 'point', 'Something is odd', 'Touch it on the screen, and we will look at it')}${big('ask', 'ask', 'I have a question', 'We answer you here, in the app')}${Chat.used() ? '<button class="wide" data-do="ask">Your messages and our answers</button>' : ''}${closeB()}</div>`, { odd: () => { $('sheet').close(); point(); }, ask: () => contact() });
};
// ---- touch it
const point = () => {
  unpoint(); const g = pointing = document.createElement('div'); g.id = 'od_point'; let mark = null, what = '';
  g.innerHTML = '<div id="od_ring" hidden></div><div id="od_pbar" role="group" aria-labelledby="od_pq"><b id="od_pq" tabindex="-1" aria-live="polite">Touch whatever seems odd</b><small id="od_pw" translate="no" hidden></small><div><button class="go" id="od_py" hidden>Yes, this</button><button id="od_pn">Not here</button><button id="od_px">Cancel</button></div></div>';
  document.body.append(g); $('od_pq').focus({ preventScroll: true });
  const go = (o) => { odd = { ...(odd || whereIs()), ...o }; const b = o.mark ? { w: innerWidth, h: innerHeight, boxes: boxes() } : {}; unpoint(); describe({ ...odd, ...b }); };
  $('od_px').onclick = () => { unpoint(); }; $('od_pn').onclick = () => go({ what: '', mark: null }); $('od_py').onclick = () => go({ what, mark });
  g.onclick = (e) => {
    if (e.target.closest('#od_pbar')) return; g.style.pointerEvents = 'none'; const at = document.elementFromPoint(e.clientX, e.clientY); g.style.pointerEvents = '';
    const x = at?.closest('button,a,summary,input,audio,canvas,svg[role=img],[role=img]') || at?.closest(PARTS + ',.card,.notice,section,details') || null, r = x && x !== document.body && seenBox(x) || { left: e.clientX - 28, top: e.clientY - 28, width: 56, height: 56 };
    mark = [r.left, r.top, r.width, r.height].map(Math.round); what = x ? callIt(x) : ''; const ring = $('od_ring'); ring.hidden = false; Object.assign(ring.style, { left: mark[0] - 5 + 'px', top: mark[1] - 5 + 'px', width: mark[2] + 10 + 'px', height: mark[3] + 10 + 'px' }); ring.style.animation = 'none'; ring.offsetWidth; ring.style.animation = '';
    g.classList.toggle('low', mark[1] < 150 && mark[0] < innerWidth * .64 && mark[1] + mark[3] < innerHeight * .75); $('od_pq').textContent = 'Is this the one?'; const seen = x && what ? (x.matches('svg,canvas') ? '' : words(x)) || x.getAttribute('aria-label') || '' : ''; $('od_pw').textContent = seen; $('od_pw').hidden = !seen; $('od_py').hidden = false; $('od_pn').hidden = true;
  };
};
// ---- what is odd about it: one tap is enough
const describe = (r) => {
  let why = '';
  showSheet(`<h2 id="sh" tabindex="-1">${r.mark ? 'What is odd about it?' : 'What is odd?'}</h2><div id="skb"></div><div class="whys" role="group" aria-label="What is odd?">${WHYS.map((w) => `<button type="button" aria-pressed="false" data-do="why" data-w="${w}">${w}</button>`).join('')}</div>
    <form novalidate class="chat"><label>Say more, if you like<textarea id="more1" rows="2" maxlength="1500"></textarea></label>${r.mark ? '<label class="tick1"><input type="checkbox" id="skc" checked><span>Send this drawing of the screen</span></label>' : ''}<p class="soft small">We also get the page, the app version and your kind of phone. Never your voice.</p>${testNote('Test version: your message is not sent.')}${err}<button class="go" type="submit">Send</button></form><button class="text cdel" data-do="close">Cancel</button>`, {
    why: (b) => { why = why === b.dataset.w ? '' : b.dataset.w; for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x.dataset.w === why); $('err').textContent = ''; },
    submit: (f) => {
      const note = $('more1').value.trim(); if (!why && !note) { $('err').textContent = 'Please tap what is odd, or write a few words.'; return; }
      const { boxes: bx, w, h, mark, ...rest } = r, out = { ...rest, what: r.what || '', why, app: window.SADHANA_APK ? `Android app ${SADHANA_APK}` : 'web app', phone: phoneIs(), lang: LANG, size: `${innerWidth} x ${innerHeight}`, ...(faults.length && { faults: [...faults] }), ...($('skc')?.checked && { boxes: bx, w, h, mark }) };
      busy(f.querySelector('.go'), async () => { try { await Chat.report(note || why, out, window.SADHANA_APK ? 'Android app' : 'web app'); } catch (e) { throw Object.assign(e, { say: e.message }); } thanks(); });
    },
  });
  if (r.mark) $('skb').append(sketch(r));
};
const thanks = () => { showSheet(`<h2 id="sh" tabindex="-1">Thank you, we got it</h2><p class="read">Each step lights up one more note. At Ga it is fixed.</p><div id="st3"></div><p class="read">Please allow us some time. We will help you and answer you here, in the app.</p><div id="rbell" class="rbell"></div>${closeB(les ? 'Back to the lesson' : 'Done')}<button class="text cdel" data-do="see">Your messages and our answers</button>`, { see: () => contact() }); $('st3').append(Chat.steps(0)); Bell.row($('rbell')); Bell.arm(); };
// an answer that comes while the app is open
let watch = 0;
const watchChat = () => { if (!watch) watch = setInterval(async () => { if (!Chat.used() || document.hidden || les || $('sheet').open || $('hi').open || pointing || tab !== 'today' || Chat.unread()) return; try { if (await Chat.load() && !les && !$('sheet').open && tab === 'today') home(); } catch (e) { /* the next look tries again */ } }, LIVE ? 60000 : 5000); };
document.addEventListener('click', (e) => { if (e.target.closest('#odd,#oddl,#jn [data-act=chat]')) tell(); });
$('oddl').innerHTML = icon('tell'); watchChat();
}

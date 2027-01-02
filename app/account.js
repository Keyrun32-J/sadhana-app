// The learner as a customer: the account, the free period, membership, cancelling, notices, and reminders on the phone.
// Me = who is signed in. Plan = the free period and the membership, kept on the phone and, once there is an account, on the server
const Me = { now: store('sadhana-account') }, Plan = { ...{ joined: 0, sub: null, seen: {}, remind: { on: 0, at: '19:00', trial: 1 }, test: null, settings: null }, ...store('sadhana-plan') };
const DAY = 864e5, savePlan = () => store('sadhana-plan', Plan), html = (x) => String(x).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), longDay = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', ...(new Date(t).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }), inDays = (n) => (n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);
if (!Plan.joined) { Plan.joined = Date.now(); savePlan(); }
// can people sign up? Always in the test version; in the live one only once the server says that the codes really arrive
// an installed app opened for the first time has not heard from the server yet: then the page to sign up may be shown, and without a connection it says so
const canJoin = () => mayJoin() || !Plan.settings;
const mayJoin = () => !LIVE || !!(Plan.settings?.accounts ?? CONFIG.accounts);
// an app from the website is not updated by a shop, so it tells by itself when there is a newer one. SADHANA_APK is set in the Android build
const newer = () => (Plan.settings?.version || 0) > (window.SADHANA_APK || Infinity);
// from Android 1.4 on the app installs it by itself (android/README.md, "Updates"): auto, or tap (the person confirms), or ask (must be allowed once). Empty: it cannot
const selfUp = () => { try { return window.SadhanaPhone?.updates?.(Plan.settings?.version || 0) || ''; } catch (e) { return ''; } };
const loadUp = () => { if (newer() && selfUp() === 'auto') SadhanaPhone.updateLoad(Plan.settings.version); };
// out of sight, with nothing open that could be lost: the moment to install
document.addEventListener('visibilitychange', () => { if (document.hidden && newer() && !les && !tuning && !$('sheet').open && selfUp() === 'auto') SadhanaPhone.updateAway(Plan.settings.version); });
const upRun = () => {
  showSheet(`<h2 id="sh" tabindex="-1">Updating Sadhana</h2><p class="read" id="upt" role="status">Getting the new version</p><div class="bar" id="upb" style="margin-bottom:18px"><i style="width:0"></i></div>${closeB()}`);
  SadhanaPhone.updateNow(Plan.settings.version, T('Sadhana is up to date. Tap to open it.'));
};
const upAllow = (then) => showSheet(`<h2 id="sh" tabindex="-1">Updates by themselves</h2><p class="read">Android asks you once. Turn on the switch for Sadhana on the next screen, then come back. If the app closes, open it again.</p><button class="go" data-do="on">Continue</button><button class="wide" data-do="no" style="margin-top:10px">Not now</button>`, { on: () => SadhanaPhone.updateAllow(then), no: () => $('sheet').close() });
const upNow = () => (selfUp() === 'ask' ? upAllow(Plan.settings.version) : upRun());
// must update: KJ's switch (settings.min_version, on KJ's page, normally empty). Asked only when the server said so at this opening, never in a lesson,
// and it lets go when the update fails or the phone does not allow it, so nobody is locked out
let lowest_ = 0, skipUp = false;
const mustUp = () => !skipUp && newer() && lowest_ > window.SADHANA_APK && !les && !tuning;
const upMust = () => showSheet(`<h2 id="sh" tabindex="-1">Please update Sadhana</h2><p class="read">This version no longer works as it should. The update takes about a minute, and your progress stays.</p><button class="go" data-do="up">Update</button>`, { up: () => { if (selfUp()) upNow(); else { skipUp = true; location.href = CONFIG.site; } } });
const askMust = () => { if (mustUp() && !$('sheet').open) { if ($('hi').open) $('hi').close(); upMust(); } };
$('sheet').addEventListener('close', () => setTimeout(askMust));
// called by the Android app
const phoneUpdate = (is, n) => {
  if (is === 'allowed') { if (n) upRun(); else { $('sheet').close(); loadUp(); home(); } return; }
  if (is === 'refused') { skipUp = true; $('sheet').close(); return; }
  const t = $('upt'); if (!t) return;
  if (is === 'get') $('upb').firstElementChild.style.width = n + '%';
  if (is === 'ready') { $('upb').firstElementChild.style.width = '100%'; t.textContent = 'Sadhana closes for a moment to install it. Then open it again.'; }
  if (is === 'stop') $('sheet').close();
  if (is === 'no') { skipUp = true; $('upb').remove(); t.textContent = 'That did not work. You can also get it from our website.'; t.insertAdjacentHTML('afterend', '<button class="go" id="upw">Open the website</button>'); $('upw').onclick = () => { location.href = CONFIG.site; }; }
};
// calendar days between now and t, so that "tomorrow" is really tomorrow
const until = (t) => Math.round((new Date(t).setHours(12, 0, 0, 0) - new Date().setHours(12, 0, 0, 0)) / DAY);
const endOf = (d) => +new Date(d + 'T23:59:59'), launch = () => { const l = Plan.test?.launch || Plan.settings?.launch || CONFIG.launch; return { on: l.on && !(l.until && endOf(l.until) < Date.now()), until: l.until ? endOf(l.until) : null }; };
// what this person may use now. k: launch, trial, ended, member, leaving (cancelled, still paid for), problem (payment failed)
const access = () => {
  const now = Date.now(), s = Plan.sub, l = launch();
  if (s && !LIVE && s.status === 'active') while (s.until < now) s.until += CONFIG.plans[s.plan].days * DAY; // the stand-in shop renews by itself
  if (s && s.until + (LIVE && s.status === 'active' ? 3 * DAY : 0) > now) return { k: { active: 'member', cancelled: 'leaving', grace: 'problem' }[s.status], end: s.until, all: true };
  if (l.on && !l.until) return { k: 'launch', end: null, all: true };
  const end = Math.max(Plan.joined + (Plan.settings?.trial ?? CONFIG.trialDays) * DAY, l.until || (CONFIG.launch.until && !Plan.test ? endOf(CONFIG.launch.until) : 0));
  return end > now ? { k: l.on ? 'launch' : 'trial', end, all: true } : { k: 'ended', end: s ? s.until : end, was: !!s, all: false };
};
const FREE = ['match', 'hold', 'range', 'one']; // measuring the voice stays free, so progress never disappears
// KJ, 2026-12-31 (as on 2026-12-29): after lesson 1 a free account is needed. settings.must_join off opens everything. What needs no account is what stays free for ever: lesson 1, tuner, voice checks, progress
const needJoin = () => (Plan.settings?.mustJoin ?? CONFIG.mustJoin) && mayJoin() && !Me.now && !window.__nojoin && !['member', 'leaving', 'problem'].includes(access().k); // __nojoin: tests only
const mayAll = () => access().all && !needJoin(), locked = (after) => (needJoin() ? askJoin(after) : plans('locked'));
const mayDay = (n) => mayAll() || n <= CONFIG.freeDays, mayDo = (q) => mayAll() || [].concat(q).every((x) => FREE.includes(x.k));

// ---- the sheet: every button with data-do runs the function of that name
const showSheet = (inside, on = {}) => {
  const d = $('sheet'); d.innerHTML = inside; d.onclick = async (e) => {
    if (e.target === d) return closeSheet(); const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.form) return; // a form's own button goes through submit
    const k = b.dataset.do; if (k === 'close') return closeSheet(); if (k === 'back') return account(); on[k]?.(b);
  };
  const f = d.querySelector('form'); if (f) f.onsubmit = (e) => { e.preventDefault(); on.submit?.(f); }; if (!d.open) d.showModal(); d.scrollTop = 0; $('sh').focus({ preventScroll: true });
};
const closeSheet = () => { $('sheet').close(); if (!les) home(); };
const busy = async (b, f) => { const t = b?.textContent; if (b) { b.disabled = true; b.textContent = 'One moment'; } try { return await f(); } catch (e) { const x = $('err'); if (x) x.textContent = e.say || 'That did not work. Please try again.'; if (!e.say) console.error(e); } finally { if (b?.isConnected) { b.disabled = false; b.textContent = t; } } };
const err = '<p id="err" class="err" role="alert"></p>', closeB = (t = 'Close') => `<button class="wide" data-do="close">${t}</button>`, backB = '<button class="wide" data-do="back">Back</button>', testNote = (t) => (LIVE ? '' : `<p class="testn">${t}</p>`);

// ---- progress that follows the learner to a new phone. Whoever has sung more days is the base; no finished day is ever lost
// what the new journey keeps (voice.js): the better result of a day, the week with more singing in it, the longer riyaaz. Numbers of one phone are never added to those of another: they may be the same singing
const newer_ = (out, x, y) => {
  if (x.days || y.days) { out.days = { ...y.days }; for (const [d, v] of Object.entries(x.days || {})) { const w = out.days[d]; out.days[d] = !w ? v : { ...(v.rows || !w.rows ? v : w), best: Math.max(v.best || 0, w.best || 0), tries: Math.max(v.tries || 0, w.tries || 0), ...((v.free || w.free) && { free: true }) }; } }
  if (x.nw || y.nw) { out.nw = { ...y.nw }; for (const [m, N] of Object.entries(x.nw || {})) { const W = (out.nw[m] = { ...out.nw[m] }); for (const [k, v] of Object.entries(N)) if (!(W[k]?.[1] > v[1])) W[k] = v; } }
  if (x.rz || y.rz) { out.rz = { ...y.rz }; for (const [d, v] of Object.entries(x.rz || {})) out.rz[d] = Math.max(out.rz[d] || 0, v); }
  if (x.r1 || y.r1) out.r1 = (x.r1?.length || 0) >= (y.r1?.length || 0) ? x.r1 : y.r1;
};
const joinStates = (a, b) => {
  if (!b) return a; const n = (s) => Object.keys(s.done || {}).length, [x, y] = n(a) !== n(b) ? (n(a) > n(b) ? [a, b] : [b, a]) : a.at >= b.at ? [a, b] : [b, a], out = { ...y, ...x, done: { ...y.done, ...x.done }, hist: { ...y.hist }, log: { ...y.log }, diary: { ...y.diary, ...x.diary }, sess: [...new Map([...(y.sess || []), ...(x.sess || [])].map((q) => [q.t, q])).values()].sort((p, q) => p.t - q.t).slice(-150), mic: S.mic };
  for (const [k, d] of Object.entries(x.hist || {})) if (!((out.hist[k]?.p?.[1] || 0) > (d.p?.[1] || 0))) out.hist[k] = d; for (const [k, m] of Object.entries(x.log || {})) out.log[k] = Math.max(out.log[k] || 0, m);
  for (const k of ['sur', 'won']) if (x[k] || y[k]) { out[k] = { ...y[k] }; for (const [d, v] of Object.entries(x[k] || {})) { const w = out[k][d]; out[k][d] = !w ? v : k === 'won' ? Math.min(v, w) : [Math.max(v[0], w[0]), Math.max(v[1], w[1])]; } } newer_(out, x, y); if (a.news === 0 || b.news === 0) out.news = 0; /* what is new was read on one of the phones */ out.marks = [...(x.marks || []), ...(y.marks || [])].filter((m, i, l) => l.findIndex((z) => z.t === m.t) === i).sort((p, q) => p.t - q.t); return JSON.parse(JSON.stringify(out));
};
const take = (u) => { // what the server knows, joined with what the phone knows
  if (u.joined) Plan.joined = Math.min(Plan.joined || u.joined, u.joined); if (LIVE || u.sub) Plan.sub = u.sub || null; savePlan(); if (u.state && !les) S = joinStates(S, renew(u.state));
};
let pushT = 0; const cloud = () => { countUse(); if (!Me.now || pushT) return; pushT = setTimeout(() => pushNow().catch(() => {}), LIVE ? 8000 : 300); }; // called by every save
// ---- how much Sadhana is used, for people without an account: four plain facts, no name and nothing about the voice (site/privacy.html). Only after a yes (consent.js)
let useT = 0; const Use = { ...{ id: '', was: '' }, ...store('sadhana-use') }, saveUse = () => store('sadhana-use', Use);
const countUse = () => { if (LIVE && !Me.now && mayCount() && !useT) useT = setTimeout(sendUse, 300000); }; // called by every save
const sendUse = async () => {
  clearTimeout(useT); useT = 0; if (!LIVE || Me.now || !mayCount() || navigator.webdriver && !window.__use) return; /* our own tests are not people; __use: tests of the counting */ if (!Use.id) Use.id = crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  const x = { p_phone: Use.id, p_minutes: Math.floor((S.log?.[dayKey()] || 0) / 60), p_done: Object.keys(S.done).length, p_app: window.SADHANA_APK ? 'android' : 'web' }, is = dayKey() + JSON.stringify(x); if (Use.was === is) return;
  try { await Server.use(x); Use.was = is; saveUse(); } catch (e) {}
};
const forgetUse = async () => { clearTimeout(useT); useT = 0; const id = Use.id; if (!id) return; await Server.forget(id); Use.id = Use.was = ''; saveUse(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && useT) sendUse(); });
const pushNow = async () => { clearTimeout(pushT); pushT = 0; if (Me.now) await Server.push(Me.now, JSON.parse(localStorage.getItem(KEY) || 'null') || S); };
const setSub = async (sub) => { Plan.sub = sub; savePlan(); if (Me.now && !LIVE) await Server.setSub(Me.now, sub); };
let asked_ = 0; // when the server was last asked
// an Android phone keeps the app asleep instead of closing it, so it asks again when it comes back after ten minutes
document.addEventListener('visibilitychange', () => { if (!document.hidden && asked_ && Date.now() - asked_ > 6e5 && !les && !tuning && !pointing && !$('sheet').open) start(); });
const start = async () => { asked_ = Date.now(); // on opening: the newest settings, membership and progress. Without a connection the phone goes on with what it knows
  try { const s = await Server.settings(); if (s) { Plan.settings = { launch: { on: s.launch_on, until: s.launch_until }, trial: s.trial_days, accounts: s.accounts_on, version: s.app_version, notice: s.notice, mustJoin: s.must_join }; lowest_ = s.min_version || 0; savePlan(); if (!les) { if (!$('sheet').open) home(); /* also behind the question about data */ if ($('hi').open && notices(1).find((x) => x.push)?.id !== $('hi').querySelector('.notice')?.dataset.id) hello(); } } } catch (e) {}
  loadUp(); askMust();
  if (Chat.used()) try { if (await Chat.load() && !les && !$('sheet').open) { home(); if ($('hi').open) hello(); } } catch (e) {}
  if (Me.now) try { const u = await Server.pull(Me.now); take(u); save(); if (!les && !$('sheet').open) { home(); if ($('hi').open) hello(); } } catch (e) { if (e.say === 'signed out' || [400, 401, 403].includes(e.status)) { Me.now = null; store('sadhana-account', null); if (!les) home(); } }
  phonePlan(); sendConsent(); if (Me.now || !mayCount()) forgetUse().catch(() => {}); else sendUse();
};

// ---- sign up and sign in: an email and a six-digit code, no password to remember
const signUp = (isNew = true, after) => {
  if (isNew && !Agree.at) return askConsent(() => { if (Agree.at) signUp(true, after); }); // first what is kept and how old the person is
  showSheet(`<h2 id="sh" tabindex="-1">${isNew ? 'Create your account' : 'Welcome back'}</h2><p class="read">${isNew ? 'Your progress stays safe, also on a new phone. It is free, and there is no password.' : 'Sign in with the email you used before.'}</p>
    <form novalidate>${isNew ? '<label class="fld"><span>Your name</span><input name="name" autocomplete="name" maxlength="40"></label>' : ''}<label class="fld"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="120"></label>${isNew ? agreeTick() : ''}${err}<button class="go" type="submit" id="fs">Send me a code</button></form>
    ${isNew ? '<p class="soft small fine">By going on you accept the <button class="lnk" type="button" data-do="terms">terms</button>. Here is the <button class="lnk" type="button" data-do="privacy">privacy policy</button>.</p>' : ''}<button class="text full" data-do="other">${isNew ? 'I already have an account' : 'I am new here'}</button>${closeB('Not now')}`, {
    other: () => signUp(!isNew, after), terms: () => legal('terms', () => signUp(isNew, after)), privacy: () => legal('privacy', () => signUp(isNew, after)),
    submit: (f) => { const email = f.email.value.trim().toLowerCase(), name = f.name && isNew ? f.elements.name.value.trim() : ''; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $('err').textContent = 'Please type your full email address.'; return f.email.focus(); } if (isNew && !$('tick').checked) { $('err').textContent = 'Please tick the box to agree. We cannot make an account without it.'; return $('tick').focus(); } busy($('fs'), async () => { const code = await Server.send(email, name, isNew); if ($('sheet').open) askCode(email, name, isNew, code, after); }); },
  });
};
// the code is right: who it is, and the progress of the account joined with what is on this phone. had: there was progress in the account already
const signedIn = async (email, code) => { const u = await Server.verify(email, code.replace(/\D/g, '')), { state, sub, joined, ...me } = u; Me.now = me; store('sadhana-account', me); const mine_ = Plan.sub; take(u); if (!u.sub && mine_) await setSub(mine_); save(); await pushNow().catch(() => {}); return { me, had: !!state }; };
const askCode = (email, name, isNew, code, after) => {
  let again = Date.now(); showSheet(`<h2 id="sh" tabindex="-1">Type the code</h2><p class="read">${LIVE ? `We sent a code to ${html(email)}. It can take a minute. Look in spam too.` : `For ${html(email)}.`}</p>${testNote(`Test version: no email is sent. Your code is <b>${code}</b>`)}
    <form novalidate><label class="fld"><span>Code</span><input name="code" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="20"></label>${err}<button class="go" type="submit" id="fs">Go on</button></form><button class="text full" data-do="more">Send a new code</button><button class="text full" data-do="mail">Change the email</button>${closeB('Not now')}`, {
    mail: () => signUp(isNew, after), more: (b) => { if (LIVE && Date.now() - again < 60000) { $('err').textContent = 'Please wait a minute before asking again.'; return; } busy(b, async () => askCode(email, name, isNew, await Server.send(email, name, isNew), after)); },
    submit: (f) => busy($('fs'), async () => {
      const { me, had } = await signedIn(email, f.code.value); if (Agree.at) keepConsent(isNew ? { account: true } : {}); forgetUse().catch(() => {}); const next = () => (after ? after() : closeSheet()); home();
      showSheet(`<h2 id="sh" tabindex="-1">${had ? 'Welcome back' : 'Your account is ready'}${me.name ? ', ' + html(me.name) : ''}</h2><p class="read">${had ? `Your progress is here: ${Object.keys(S.done).length} days of the course.` : 'From now on your progress is saved to your account.'}</p><button class="go" id="fs" data-do="on">${after ? 'Go on' : 'Done'}</button>`, { on: next });
    }),
  });
};
const askJoin = (after) => showSheet(`<h2 id="sh" tabindex="-1">Sign up to go on</h2><p class="read">A free account opens the whole app. There is nothing to pay and no password: we send a code to your email.</p><ul class="have">${HAVE.map(([t, d]) => `<li>${icon('tick')}<span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul><button class="go" data-do="up">Create free account</button><button class="wide" data-do="in" style="margin-top:10px">I already have an account</button>${closeB('Not now')}`, { up: () => signUp(true, after), in: () => signUp(false, after) });
// people without an account are asked at a good moment, with what they gain (KJ, 2026-12-30): after the first lesson (once), after Sur of the day (once a day), and on the opening screen (notices)
const winJoin = (t, d, b) => { if (!mayJoin() || Me.now || $('sheet').open) return false; showSheet(`<h2 id="sh" tabindex="-1">${t}</h2><p class="read">${d}</p><button class="go" data-do="up">${b}</button><button class="text full" data-do="close">Later</button>`, { up: () => signUp() }); return true; };
const offerAccount = () => { if (Plan.seen.offer) return; if (winJoin(Object.keys(S.done).length > 1 ? 'You just sang another lesson.' : 'You just sang your first lesson.', needJoin() ? 'Keep your progress and open the whole course. It is free for now.' : 'Your progress is only on this phone. Save it with a free account. You only need your email.', 'Save my progress')) { Plan.seen.offer = Plan.seen.surask = Plan.seen.join = dayKey(); savePlan(); } };
const offerSur = (n) => { if (Plan.seen.surask === dayKey()) return; if (winJoin(n >= 100 ? '100 today. Can you do it again tomorrow?' : `${n} today. Can you beat it tomorrow?`, 'Create a free account so that your scores stay safe, even on a new phone.', 'Keep my scores')) { Plan.seen.surask = Plan.seen.join = dayKey(); savePlan(); } };
const signOut = () => showSheet(`<h2 id="sh" tabindex="-1">Sign out?</h2><p class="read">Your progress stays in your account and comes back when you sign in. Recordings of your voice stay on this phone.</p>${err}<button class="go" data-do="yes">Sign out</button>${backB}`, { yes: (b) => busy(b, async () => { save(); await pushNow(); await Server.out(Me.now); wipe(); }) });
const wipe = () => { clearTimeout(pushT); Me.now = null; for (const k of ['sadhana-account', 'sadhana-plan', KEY]) store(k, null); save = () => {}; location.reload(); };
const removeAccount = () => { const a = access(), paid = ['member', 'problem'].includes(a.k); showSheet(`<h2 id="sh" tabindex="-1">Delete your account?</h2><p class="read">This deletes your name, email, progress and voice measurements, and the recordings on this phone. It cannot be undone.</p>${paid ? '<p class="warnn"><b>You have a membership.</b> Deleting the account does not stop the payments. Cancel the membership first.</p><button class="go" data-do="cancel">Cancel membership</button>' : ''}${err}<button class="wide danger" data-do="yes">Delete everything</button>${backB}`, { cancel: cancelPlan, yes: (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; } busy(b, async () => { await Server.remove(Me.now); try { indexedDB.deleteDatabase('find-your-sa'); } catch (e) {} wipe(); }); } }); };

// ---- membership. In the test version the shop is played by the app and no money moves. The real shop comes in as window.SadhanaShop
const HAVE = [['The whole course', '11 lessons in three sections'], ['Songs and riyaaz', 'Three raags with tabla, every day something new'], ['Your progress', 'Every note measured and compared with your first days']];
const KEEP = `Lesson 1, the tuner, the voice checks and your progress stay free`;
let chosen = 'year';
const plans = (why) => {
  const a = access(), p = CONFIG.plans[chosen], buy = LIVE ? !!window.SadhanaShop : true, open = a.k === 'launch' && (!a.end || !buy);
  const top = { launch: ['Everything is free now', a.end ? `Until ${longDay(a.end)}. After that you can choose a membership. ${KEEP}.` : 'We are at the start, so there is nothing to pay. We tell you here at lowest_ two weeks before that changes.'], trial: ['Keep singing with Sadhana', `Everything is free for you until ${longDay(a.end)}. Nothing is charged by itself when it ends.`], ended: [why === 'locked' ? 'This part needs a membership' : a.was ? 'Come back to Sadhana' : 'Your free time is over', `${KEEP}.`], leaving: ['Keep your membership', `It ends on ${longDay(a.end || 0)}.`] }[a.k] || ['Change your membership', ''];
  showSheet(`<h2 id="sh" tabindex="-1">${top[0]}</h2><p class="read">${top[1]}</p><ul class="have">${HAVE.map(([t, d]) => `<li>${icon('tick')}<span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>${open ? closeB('Good') : `<div class="price" role="group" aria-label="Choose a membership">${Object.entries(CONFIG.plans).map(([k, x]) => `<button data-do="pick" data-k="${k}" aria-pressed="${k === chosen}"><span>${x.t}</span><b>${x.price}</b><small>${x.per}</small><small>${x.note}</small></button>`).join('')}</div>
    <p class="terms">${p.price} today, then ${p.price} ${p.every} until you cancel. You can cancel at any time under Account, Membership.</p>${err}<button class="go" data-do="buy" ${buy ? '' : 'disabled'}>${buy ? `Pay ${p.price} ${p.per}` : 'Not open yet'}</button>${closeB('Not now')}<button class="text full" data-do="restore">I have already paid</button>${testNote('Test version: these are sample prices, and no money is taken.')}`}`, {
    pick: (b) => { chosen = b.dataset.k; const y = $('sheet').scrollTop; plans(why); $('sheet').scrollTop = y; $('sheet').querySelector(`[data-k=${chosen}]`).focus({ preventScroll: true }); }, buy: (b) => busy(b, () => pay(chosen)), restore: (b) => busy(b, restore),
  });
};
const pay = async (k) => {
  if (LIVE) { await window.SadhanaShop.buy(k); if (Me.now) take(await Server.pull(Me.now)); } else await setSub({ plan: k, status: 'active', until: Date.now() + CONFIG.plans[k].days * DAY }); home(); phonePlan();
  showSheet(`<h2 id="sh" tabindex="-1">You are a member</h2><p class="read">The whole course is open. It renews on ${longDay(access().end)}. We remind you before that.</p>${testNote('Test version: no money was taken.')}<button class="go" data-do="${Me.now ? 'close' : 'acc'}">${Me.now ? 'Start singing' : 'Create an account to keep it safe'}</button>${Me.now ? '' : closeB('Later')}`, { acc: () => signUp() });
};
const restore = async () => { if (LIVE && window.SadhanaShop) await window.SadhanaShop.restore(); if (Me.now) take(await Server.pull(Me.now)); if (Plan.sub && access().all) { home(); return account(); } if (!Me.now) return signUp(false, account); throw oops('No membership was found for this account.'); };
const cancelPlan = () => {
  const a = access(), p = CONFIG.plans[Plan.sub.plan]; showSheet(`<h2 id="sh" tabindex="-1">Cancel your membership?</h2><p class="read">No more payments after this. You have already paid until ${longDay(a.end)}, so everything stays open until then. After that:</p><ul class="have"><li>${icon('tick')}<span><b>You keep</b><small>Lesson 1, the tuner, the voice checks and all your progress</small></span></li><li>${icon('shut')}<span><b>You lose</b><small>Lessons 2 to 27, songs and riyaaz</small></span></li></ul>${err}
    <button class="go" data-do="yes">${LIVE ? 'Cancel in the store' : 'Cancel membership'}</button>${closeB('Keep my membership')}${testNote(`Test version. In the shop version this button opens your subscriptions in Google Play, because Google takes the payment of ${p.price}.`)}`, {
    yes: (b) => busy(b, async () => { if (LIVE) { toStore(); return closeSheet(); } await setSub({ ...Plan.sub, status: 'cancelled' }); home(); phonePlan(); showSheet(`<h2 id="sh" tabindex="-1">It is cancelled</h2><p class="read">You will not be charged again. Everything stays open until ${longDay(access().end)}.</p><button class="go" data-do="close">Done</button><button class="wide" data-do="undo">I changed my mind</button>`, { undo: () => busy(null, resume) }); }) });
};
// inside the Android app a plain link is handed to Google Play by the app
const toStore = () => { if (window.SadhanaPhone) location.href = CONFIG.manage; else window.open(CONFIG.manage, '_blank'); };
const resume = async () => { if (LIVE) { toStore(); return; } await setSub({ ...Plan.sub, status: 'active' }); home(); phonePlan(); account(); };

// ---- what the learner has to know now: on Today, on the opening screen, and as a dot on the account button
// a message that KJ sends to all phones when they choose, from customers/index.html: settings.notice in server/usage.sql. It also stands on the opening screen (push)
// old: only for Android versions before this versionCode (1.2 and 1.3 do not know it and show the message to everybody)
const sent = () => { const x = Plan.test?.notice || Plan.settings?.notice; return x?.id && !(x.last && endOf(x.last) < Date.now()) && (x.kind === 'end' || x.t) && !(x.old && !(window.SADHANA_APK < x.old)) && !(x.to === 'new' && Me.now) && !(x.to === 'acc' && !Me.now) ? x : null; };
let joinLater = 0; // Later hides the sign-up request until the app is opened again
const shopOpen = () => !LIVE || !!window.SadhanaShop;
const notices = (all) => { // all: also the ask to sign up that was put off. The opening screen always shows it (KJ, 2026-12-30: "small and somewhere down")
  const a = access(), n = a.end ? until(a.end) : 99, L = [], msg = sent(), say = msg && msg.kind !== 'end' && { id: 'say' + msg.id, t: html(msg.t), d: html(msg.d || ''), push: 1 };
  if (a.k === 'problem') L.push({ id: 'problem', t: 'Your payment did not go through', d: `Please check it before ${longDay(a.end)}, so that your lessons stay open.`, b: 'Check payment', go: () => (LIVE ? toStore() : account()) });
  if (a.k === 'ended') L.push({ id: 'ended', t: a.was ? 'Your membership has ended' : 'Your free time is over', d: `${KEEP}.`, b: 'See memberships', go: () => plans() });
  if (say && msg.kind === 'signup' && mayJoin() && !Me.now) L.push({ ...say, b: 'Create account', go: () => signUp() });
  if (say && msg.kind === 'words') L.push({ ...say, b: 'Got it' });
  const sung = S.last || Object.keys(S.done).length; // without a lock it is an invitation: on the opening screen, and on Today after something was sung. Later puts it away for the day (KJ: "give them later option aswell")
  if (!needJoin() && mayJoin() && !Me.now && !window.__nojoin && (all || sung)) L.push({ id: 'join', push: 1, ...(sung ? { t: 'Save your progress', d: 'Your progress is only on this phone. Save it with a free account. You only need your email.' } : { t: 'Save your progress', d: 'With a free account it stays safe. You only need your email.' }), b: 'Create account', go: () => signUp() });
  if (needJoin()) L.push({ id: 'join', push: 1, ...(a.k === 'launch' && sung ? { t: 'Good to hear you again.', d: 'Only lesson 1 is open. The other lessons, songs and the warm up open with a free account.' } : { t: 'Only lesson 1 is open', d: 'The other lessons, songs and the warm up open with a free account. You only need your email.' }), b: 'Create account', go: () => signUp() });
  const near = n <= (a.k === 'launch' ? 14 : 3), told = msg?.kind === 'end' && !!a.end;
  if (['trial', 'launch'].includes(a.k) && (near || told)) L.push({ push: told, id: near ? 'trial' + n : 'say' + msg.id, t: `Your free time ends ${inDays(n)}`, d: `${n > 1 ? `On ${longDay(a.end)}. ` : ''}Nothing is charged by itself.`, b: shopOpen() ? 'See memberships' : 'What stays free', go: () => plans() });
  if (a.k === 'leaving' && n <= 7) L.push({ id: 'leaving' + n, t: `Your membership ends ${inDays(n)}`, d: 'You cancelled it. You can still keep it.', b: 'Keep it', go: resume });
  if (a.k === 'member' && Plan.sub.plan === 'year' && n <= 7) L.push({ id: 'renew' + n, t: `Your membership renews ${inDays(n)}`, d: `${CONFIG.plans.year.price} for one more year.`, b: 'Manage', go: () => account() });
  if (newer() && selfUp() !== 'auto') L.unshift({ /* on the opening screen too, and before the ask to sign up, which hid it (KJ, 2026-12-29) */ push: 1, id: 'new' + Plan.settings.version, t: 'Your new Sadhana is here', ...(selfUp() ? { d: 'It takes about a minute, and your progress stays safe.', b: 'Update now', go: () => upNow() } : { d: 'Download it and open the file. Your progress stays safe.', b: 'Get the update', go: () => { location.href = CONFIG.site; } }) });
  if (Chat.unread()) L.unshift({ /* before the ask to sign up, which would hide it */ push: 1, id: 'chat', t: 'We have answered you', d: 'Your message to Sadhana has an answer.', b: 'Read it', go: () => contact() });
  if (!newer() && selfUp() === 'ask' && Object.keys(S.done).length) L.push({ id: 'selfup', t: 'Let Sadhana update by itself', d: 'You allow it once. Your progress always stays.', b: 'Allow', go: () => upAllow(0) });
  return L.filter((x) => ['problem', 'chat'].includes(x.id) || (x.id === 'join' ? (needJoin() ? all || !joinLater : Plan.seen.join !== dayKey()) : x.id.startsWith('say') ? !Plan.seen[x.id] : Plan.seen[x.id] !== dayKey())); // a sent message that was put away stays away
};
const msgSignup = (x) => x.id === 'say' + sent()?.id && sent().kind === 'signup';
const noticeHtml = (only) => { const L = notices(only).filter((q) => !only || (only === 'rest' ? q.push && q.id !== 'join' : only === 'ask' ? q.id === 'join' && !needJoin() : q.push && (q.id !== 'join' || needJoin()))), J = L.find((q) => q.id === 'join'); return (only && J && J !== L[0] ? [L[0], J] : L.slice(0, 1)).map((x) => `<section class="notice${x.id.startsWith('new') ? ' fresh' : only && x.id === 'join' && needJoin() ? ' joins' : ''}" data-id="${x.id}"><span><b>${x.t}</b><small>${x.d}</small></span><div><button data-note="${x.go ? 'go' : 'no'}">${x.b}</button>${['problem', 'chat'].includes(x.id) || !x.go ? '' : only && x.id === 'join' && needJoin() ? '<button class="text" id="hl">Explore the app</button><button class="text" id="hs">Already have an account? Sign in</button>' : '<button class="text" data-note="no">Later</button>'}</div></section>`).join(''); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-note]'); if (!b) return; e.stopPropagation(); const c = b.closest('.notice'), x = notices(1).find((q) => q.id === c.dataset.id); if (b.dataset.note === 'no') { Plan.seen[x.id] = dayKey(); if (x.push) { Plan.seen.account = dayKey(); if (x.id === 'join' || msgSignup(x)) joinLater = 1; } savePlan(); if ($('hi').open) c.remove(); home(); if (x.id === 'join' && $('hi').open) hello(); // with the small links instead of the card
  } else if (x) { if ($('hi').open) $('hi').close(); x.go(); } }, true);
const face = () => `<button id="me" class="face" aria-label="Your account${notices().length ? ', something to read' : ''}">${Me.now?.name ? html(Me.now.name[0].toUpperCase()) : icon('face')}${notices().length ? '<i></i>' : ''}</button>`;

// ---- the account sheet
const planLine = () => { const a = access(), n = a.end ? until(a.end) : 0; return {
  launch: ['Free for everyone', a.end ? `Until ${longDay(a.end)}` : 'Nothing to pay now', 'What comes later'], trial: [`Free for ${n} more day${n === 1 ? '' : 's'}`, `Until ${longDay(a.end)}. Nothing is charged by itself`, 'See memberships'], ended: ['Free part', a.was ? `Your membership ended on ${longDay(a.end)}` : `Your free time ended on ${longDay(a.end)}`, 'See memberships'],
  member: [`${CONFIG.plans[Plan.sub?.plan]?.t} member`, `Renews on ${longDay(a.end)} for ${CONFIG.plans[Plan.sub?.plan]?.price}`, 'Cancel membership'], leaving: ['Cancelled', `Open until ${longDay(a.end)}. No more payments`, 'Keep my membership'], problem: ['Payment did not go through', `Open until ${longDay(a.end)}`, 'Check payment'] }[a.k]; };
const account = () => {
  const a = access(), [t, d, b] = planLine(), r = Plan.remind, can = !!window.SadhanaPhone;
  showSheet(`<h2 id="sh" tabindex="-1">${Me.now?.name ? html(Me.now.name) : mayJoin() ? 'Your account' : IPHONE ? 'Membership' : 'Membership and reminders'}</h2>${Me.now ? `<p class="soft">${html(Me.now.email)}</p>` : `<p class="read">You sing without an account. Your progress is only on this phone${needJoin() ? ', and only lesson 1 is open' : ''}.</p>${mayJoin() ? '<button class="go" data-do="up">Create account</button><button class="wide" data-do="in" style="margin-top:10px">Sign in</button>' : ''}`}
    <h3 class="wkh">Membership</h3><div class="card"><b>${t}</b><small>${d}</small><button class="wide" data-do="plan">${b}</button></div>
    <h3 class="wkh">Reminders</h3>${can ? '' : `<p class="soft small">${IPHONE ? 'Reminders do not work on an iPhone yet. An alarm in the Clock app does the same.' : 'Reminders on the phone work in the Android app.'}</p>`}<div class="set" ${IPHONE ? 'hidden' : ''}><label for="rt"><b>Daily riyaaz</b><span class="soft small">${r.on ? `Every day at ${r.at}, unless you have sung` : 'Off'}</span></label><input type="time" id="rt" value="${r.at}" ${r.on ? '' : 'hidden'} aria-label="Time of the reminder"><button class="sw" data-do="daily" aria-pressed="${!!r.on}">${r.on ? 'On' : 'Off'}</button></div>
    <div class="set" ${IPHONE ? 'hidden' : ''}><span><b>Before free time ends</b><span class="soft small">3 days and 1 day before</span></span><button class="sw" data-do="tell" aria-pressed="${!!r.trial}" aria-label="Tell me before my free time ends">${r.trial ? 'On' : 'Off'}</button></div>${consentRow()}<p id="err" class="err" role="status"></p>
    <div class="stack"><button class="wide" data-do="prog">My progress</button><button class="wide" data-do="sett">Sound and microphone</button><button class="wide" data-do="talk">Contact us</button><button class="wide" data-do="privacy">Privacy policy</button><button class="wide" data-do="terms">Terms</button>${Me.now ? '<button class="wide" data-do="out">Sign out</button><button class="wide del" data-do="del">Delete account</button>' : ''}${LIVE ? '' : '<button class="wide test" data-do="test">Test tools: try each situation</button>'}<button class="go" data-do="close">Done</button></div>`, {
    up: () => signUp(true), in: () => signUp(false), out: signOut, del: removeAccount, prog: () => { $('sheet').close(); go2('progress'); }, sett: () => settings(), talk: () => contact(), privacy: () => legal('privacy', account), terms: () => legal('terms', account), test: tools,
    plan: () => (a.k === 'member' ? cancelPlan() : a.k === 'leaving' ? busy(null, resume) : a.k === 'problem' ? fixPayment() : plans()),
    count: () => { if (!Agree.at) return askConsent(account); keepConsent({ count: !Agree.count }); setRemind(); }, mine: () => askConsent(account),
    daily: () => { r.on = r.on ? 0 : 1; if (r.on) askPhone(); setRemind(); }, tell: () => { r.trial = r.trial ? 0 : 1; if (r.trial) askPhone(); setRemind(); },
  }); $('rt').onchange = () => { if ($('rt').value) { r.at = $('rt').value; setRemind(); } };
};
// ---- contact: the chat, and the email address
const contact = () => {
  showSheet(`<h2 id="sh" tabindex="-1">Contact us</h2>${testNote('Test version: your message is not sent.')}<div id="cb"></div>${CONFIG.contact ? `<p class="soft small cmail">You can also write to <a href="mailto:${html(CONFIG.contact)}">${html(CONFIG.contact)}</a></p>` : ''}${closeB()}`);
  Chat.open($('cb'), window.SADHANA_APK ? 'Android app' : 'web app');
};
const setRemind = () => { savePlan(); phonePlan(); const y = $('sheet').scrollTop; account(); $('sheet').scrollTop = y; };
const fixPayment = () => { if (LIVE) return toStore(); showSheet(`<h2 id="sh" tabindex="-1">Check your payment</h2><p class="read">Your card or UPI payment failed. In the shop version, this opens Google Play, where you can choose another way to pay.</p><button class="go" data-do="ok">Test: the payment works again</button>${backB}`, { ok: () => busy(null, async () => { await setSub({ plan: Plan.sub.plan, status: 'active', until: Date.now() + CONFIG.plans[Plan.sub.plan].days * DAY }); home(); account(); }) }); };

// ---- reminders on the phone. The Android app gets the whole list each time and shows them, also when Sadhana is closed
const askPhone = () => { try { window.SadhanaPhone?.ask(); } catch (e) {} };
const phoneAsked = (yes) => { if (Bell.told(yes)) return; if (!yes && $('err')) $('err').textContent = 'Your phone does not allow notifications from Sadhana. You can allow them in the phone settings, under Apps, Sadhana, Notifications.'; };
const reminders = (now = Date.now()) => {
  const L = [], r = Plan.remind, a = access(), [h, m] = r.at.split(':').map(Number), at = (t, H, M = 0) => new Date(t).setHours(H, M, 0, 0), n = Math.min(LAST, S.next || 1);
  if (r.on) for (let i = 0; i < 14; i++) { const t = at(now + i * DAY, h, m); if (t <= now || !i && (S.log?.[dayKey()] || 0) >= 60) continue; L.push({ id: 100 + i, at: t, title: 'Time for riyaaz', text: mayDay(n) ? `Ten minutes: ${DAYS[n - 1].t}` : 'Sing one long Sa, and see how steady it is today.' }); }
  if (a.end && ['trial', 'launch', 'leaving'].includes(a.k) && r.trial) for (const d of [3, 1]) { const t = at(a.end - d * DAY, 10); if (t > now) L.push({ id: d, at: t, title: `Your ${a.k === 'leaving' ? 'membership' : 'free time'} ends ${inDays(d)}`, text: a.k === 'leaving' ? 'You can still keep it.' : 'Nothing is charged by itself. See what stays free.' }); }
  return L;
};
const phonePlan = () => { try { window.SadhanaPhone?.plan(JSON.stringify(reminders().map((r) => ({ ...r, title: T(r.title), text: T(r.text) })))); } catch (e) {} };

// ---- drafts, true to what the app does today. A lawyer or KJ has to complete them before launch
const LEGAL = {
  privacy: ['Privacy policy', [['Your voice', 'The microphone is used only while you practise or use the tuner. The sound is measured on your phone and then forgotten. It is never sent anywhere. A recording is made only when you tap Record, stays on your phone, and you can delete it.'], ['What we keep', 'Without an account, your lessons and measurements stay on your phone. Only if you say yes to counting, the app sends us the minutes you sang that day, how many days of the course you have finished, whether it is the Android or web app, and a random number for this phone, not your name. You can turn this off under Account, Count my practice. We also keep what you agreed to, with the date and language, as proof. With an account we keep your email, your name if you give it, your lessons, and the measurements of your singing, such as how many notes were in tune, so that they come back on a new phone. We look at how you use Sadhana only if you said yes to counting.'], ['Writing to us', 'When you use Contact us, we keep your messages, and your name and email if you give them, to answer you. Delete this chat, under the messages, removes them from our server. If you ask your phone to tell you about our answer, we also keep the address your browser gives us for that notification, until the chat is deleted.'], ['When you report something odd', 'We get what you wrote, the page and lesson, a drawing of the screen made from its buttons and words if you leave it ticked, the last faults of the app, its version, its language, and your kind of phone. No photo, and never your voice. It belongs to the same chat, so deleting the chat removes it too.'], ['What we do not do', 'We show no ads and do not sell your data.'], ['Payments', 'Google or Apple takes the payment. We learn only whether you have a membership and until when.'], ['Deleting', 'Account, Delete account removes all of it.']]],
  terms: ['Terms', [['The course', 'Sadhana teaches the beginnings of Hindustani singing. How fast you progress depends on you. Stop if singing hurts.'], ['Free and paid', 'Lesson 1, the tuner, the voice checks and your progress are free. The rest needs a membership once your free time is over. Free time never turns into a payment by itself.'], ['Membership', 'A membership renews until you cancel. After you cancel, it stays open to the end of the time you paid for. Refunds follow the rules of the store where you paid.']]],
};
const legal = (k, back) => showSheet(`<h2 id="sh" tabindex="-1">${LEGAL[k][0]}</h2>${testNote('A draft for the test version.')}${LEGAL[k][1].map(([t, d]) => `<h3 class="wkh">${t}</h3><p class="read">${d}</p>`).join('')}${CONFIG.contact ? `<h3 class="wkh">Questions</h3><p class="read">${html(CONFIG.contact)}</p>` : ''}<button class="wide" data-do="b" style="margin-top:18px">Back</button>`, { b: back });

// ---- only in the test version: jump to any moment in the life of a customer
const TESTS = {
  launch: ['Free launch, no end date', () => ({ launch: { on: true, until: null } })], ending: ['Free launch, ends in 10 days', () => ({ left: -20, launch: { on: true, until: isoDay(10) } })], trial: ['Free time, first day', () => ({ left: 14 })], three: ['Free time, 3 days left', () => ({ left: 3 })], last: ['Free time, last day', () => ({ left: 1 })], ended: ['Free time is over', () => ({ left: -1 })],
  member: ['Member, yearly', () => ({ left: -30, sub: ['active', 200] })], renew: ['Member, renews in 5 days', () => ({ left: -30, sub: ['active', 5] })], leaving: ['Cancelled, 6 days left', () => ({ left: -30, sub: ['cancelled', 6] })], asked: ['Your message: please sign up', () => ({ launch: { on: true, until: null }, notice: { id: 't1', kind: 'signup', t: 'Keep your singing safe', d: 'Create a free account, and your progress also comes to a new phone.' } })], told: ['Your message: free time ends in 20 days', () => ({ left: -20, launch: { on: true, until: isoDay(20) }, notice: { id: 't2', kind: 'end' } })],
  problem: ['Payment failed', () => ({ left: -30, sub: ['grace', 5] })],
};
const isoDay = (n) => { const d = new Date(Date.now() + n * DAY); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const situation = async (k) => { const x = TESTS[k][1](); Plan.test = { k, launch: x.launch || { on: false, until: null }, notice: x.notice }; Plan.joined = x.left === undefined ? Date.now() : Date.now() + (x.left - CONFIG.trialDays) * DAY + 60000; Plan.seen = { offer: Plan.seen.offer }; const sub = x.sub ? { plan: 'year', status: x.sub[0], until: Date.now() + x.sub[1] * DAY } : null; Plan.sub = sub; savePlan(); if (Me.now) await Server.setSub(Me.now, sub, Plan.joined); phonePlan(); };
const tools = () => showSheet(`<h2 id="sh" tabindex="-1">Test tools</h2><p class="read">Choose a moment, and the app behaves as it would for that customer. Your own progress is not touched. These tools are only in the test version.</p><div class="stack">${Object.entries(TESTS).map(([k, [t]]) => `<button class="wide" data-do="set" data-k="${k}" aria-pressed="${(Plan.test?.k || 'launch') === k}">${t}</button>`).join('')}<button class="wide" data-do="sample">See Progress with sample numbers</button>${window.SadhanaPhone ? '<button class="wide" data-do="ping">Send a test reminder in 1 minute</button>' : ''}<p id="err" class="err" role="status"></p><button class="go" data-do="back">Back</button></div>`, {
  set: async (b) => { await situation(b.dataset.k); $('sheet').close(); go2('today'); }, sample: () => { sample = makeSample(); $('sheet').close(); go2('progress'); },
  ping: () => { askPhone(); window.SadhanaPhone.plan(JSON.stringify([...reminders(), { id: 99, at: Date.now() + 60000, title: T('Your free time ends in 3 days'), text: T('A test reminder from Sadhana.') }])); $('err').textContent = 'Close the app now. The reminder comes in a minute or two.'; },
});

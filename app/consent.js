// What the learner agrees to (KJ, 2026-12-30; India's data protection law, DPDP). Asked only just before an account is made (KJ, 2026-12-30, on a card: not at the first opening), and before the questions of about.js for accounts older than this: how old they are, and whether practice may be counted.
// Nothing is counted before a yes, and saying no closes nothing. Under 18 a parent decides, and practice is never counted. The account has its own tick at sign-up.
// Each answer goes to the server with its date, language and wording, as proof (server/consent.sql). After any change of meaning raise WORDING: then everybody is asked again.
// Not done: the law will also ask to check that the parent is a real adult (from about 13 May 2027).
const WORDING = 1, Agree = { ...{ id: '', at: 0, v: 0, child: false, count: false, account: false, sent: 1 }, ...store('sadhana-consent') };
if (Agree.v !== WORDING) Agree.at = 0;
const mayCount = () => !!Agree.at && Agree.count && !Agree.child;
let agreeing_ = null; // one at a time, so that the answers arrive in their order
const sendConsent = () => (agreeing_ ??= (async () => { while (Agree.at && !Agree.sent) { const at = Agree.at; await Server.consent(Me.now, { p_id: Agree.id, p_v: Agree.v, p_lang: Agree.lang, p_child: Agree.child, p_count: mayCount(), p_account: Agree.account, p_app: window.SADHANA_APK ? 'android' : 'web' }); if (Agree.at === at) { Agree.sent = 1; store('sadhana-consent', Agree); } } })().catch(() => {}).finally(() => { agreeing_ = null; })); // without a connection: at the next opening
const newId = () => crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const keepConsent = (x) => {
  Object.assign(Agree, { id: Agree.id || newId(), v: WORDING, lang: LANG }, x, { at: Math.max(Date.now(), Agree.at + 1), sent: 0 }); if (Agree.child) Agree.count = false;
  store('sadhana-consent', Agree); sendConsent(); if (mayCount()) sendUse(); else forgetUse().catch(() => {});
};
const KEPT = [['Your name and email', 'So that you can sign in, also on a new phone'], ['Your lessons and singing measurements', 'So that your progress is saved'], ['Your country, and your city if you type it', 'To see where our learners are. Not for anyone under 18'], ['Your age group, gender and what you love to sing, if you tell us', 'To choose songs and lessons, and to write emails that fit you. Not for anyone under 18']];
const askConsent = (then) => {
  let child = Agree.at ? Agree.child : null, done = false; const d = $('sheet');
  const draw = (focus) => {
    const y = d.scrollTop; showSheet(`${langRow()}<h2 id="sh" tabindex="-1" style="margin-top:14px">Your data, your choice</h2><p class="read">Before you sing, see what Sadhana keeps and why. Your voice is measured on your phone and never sent to us.</p>
      <h3 class="wkh">How old are you?</h3><div class="lang" role="group" aria-label="How old are you?"><button type="button" data-do="adult" aria-pressed="${child === false}">18 or older</button><button type="button" data-do="child" aria-pressed="${child === true}">Under 18</button></div>
      <h3 class="wkh">If you create an account, we keep</h3><ul class="have">${KEPT.map(([t, x]) => `<li>${icon('tick')}<span><b>${t}</b><small>${x}</small></span></li>`).join('')}</ul>
      ${child ? `<p class="read">A parent or guardian has to decide this. Please give them the phone. For a child we do not count practice.</p><label class="tick"><input type="checkbox" id="tick"><span>I am the parent or guardian, I am 18 or older, and I agree that my child uses Sadhana as described here.</span></label>` : '<h3 class="wkh">May we count your practice?</h3><p class="read">Minutes and lessons, to make Sadhana better. You can change this at any time under your account.</p>'}
      <details class="table"><summary>Your rights</summary><p class="read">You can see, correct or delete your data, and take back what you agreed to, under your account. If our answer does not help you, you can complain to the Data Protection Board of India.</p><p class="read"><a href="mailto:${html(CONFIG.contact)}">${html(CONFIG.contact)}</a></p></details>${err}
      ${child ? '<button type="button" class="go" data-do="parent">Agree and go on</button>' : '<div class="yn"><button type="button" class="go" data-do="yes">Yes, count it</button><button type="button" class="go" data-do="no">No, do not count it</button></div>'}<button type="button" class="text full" data-do="close">${Agree.at ? 'Close' : 'Decide later'}</button>`, {
      adult: () => { child = false; draw('adult'); }, child: () => { child = true; draw('child'); }, yes: () => adult(true), no: () => adult(false),
      parent: () => { if (!$('tick').checked) return fail('A parent or guardian has to tick this.'); keep({ child: true, count: false }); },
    }); if (focus) { d.scrollTop = y; d.querySelector(`[data-do=${focus}]`).focus({ preventScroll: true }); }
  };
  const fail = (t) => { $('err').textContent = t; $('err').scrollIntoView({ block: 'center' }); }, adult = (count) => (child === null ? fail('Please choose your age first.') : keep({ child: false, count }));
  const keep = (x) => { keepConsent(x); done = true; d.close(); };
  draw(); d.addEventListener('close', () => { if (!les) home(); if (then && (done || Agree.at)) then(); }, { once: true });
};
// the tick for the account itself, at sign-up
const agreeTick = () => `<label class="tick"><input type="checkbox" id="tick"><span>${Agree.child ? 'I am the parent or guardian. I agree that Sadhana keeps the name, email, and my child’s lessons and singing measurements, to run the account and save progress.' : 'I agree that Sadhana keeps my name, email, country, lessons and singing measurements, to run my account and save my progress.'}</span></label>`;
const consentRow = () => `<h3 class="wkh">My data and consent</h3>${Agree.child && Agree.at ? '<p class="soft small">For a child we do not count practice.</p>' : `<div class="set"><span><b>Count my practice</b><span class="soft small">Minutes and lessons, to make Sadhana better</span></span><button class="sw" data-do="count" aria-pressed="${mayCount()}" aria-label="Count my practice">${mayCount() ? 'On' : 'Off'}</button></div>`}<button class="text" data-do="mine">See what I agreed to</button>`;

// The learner's way through the app: three sections, the welcome on opening, and guided riyaaz
const SECTIONS = [
  { t: 'Notes and sound', d: 'Hear a note, know it, and match it with your voice.', a: 1, b: 35 },
  { t: 'Patterns and rhythm', d: 'Sing patterns, and keep the beat with tabla.', a: 36, b: 70 },
  { t: 'Raags', d: 'Bhupali, Yaman and Kafi, each with its song. Then you perform.', a: 71, b: 189 },
];
const sectionOf = (n) => SECTIONS.findIndex((s) => n <= s.b), reached = () => Math.max(S.next || 1, ...Object.keys(S.done).map(Number));
const doneIn = (x) => Object.keys(S.done).filter((d) => +d >= x.a && +d <= x.b).length / (x.b - x.a + 1);

// ---- riyaaz itself is in flow.js
// somebody who begins with riyaaz has no Sa yet. Then finding it comes first, inside the same minutes
const knowsSa = () => !!(window.__read || S.hum || S.saok || S.sa || S.last || Object.keys(S.done).length);
const riyaazDone = (min) => {
  run++; hearing = null; line = ring = picture = view = tgt = null; hush(); micOff(); $('deck').hidden = true; S.last = Date.now(); save();
  $('dots').innerHTML = P.s.map(() => '<i class="d"></i>').join(''); $('say').innerHTML = `<p>${P.s.at(-1).h}, ${min} minutes</p><h2 id="h" tabindex="-1">${P.s.at(-1).raag ? 'Well sung.' : 'Your voice is warm.'}</h2>`; $('mid').innerHTML = strings('join') + wonNote(newWon()) + sessionNote() + dayNotes() + '<p id="tip">Drink some water and rest your voice.</p>';
  $('foot').innerHTML = `<button class="go" id="next">Done</button><button class="wide" id="shr">${icon('share')}<span>Share</span></button>`; $('shr').onclick = () => shareCard('day'); $('next').onclick = close; $('h').focus({ preventScroll: true });
};

const keepTune = (h, n) => { const T = (S.tune ??= {}), x = (T[dayKey()] ??= [0, 0]); x[0] += h; x[1] += n; const K = Object.keys(T); if (K.length > 60) delete T[K[5]]; };
const road = (at) => `<ol class="road">${SECTIONS.map((s, i) => { const x = Math.round(doneIn(s) * 100); return `<li class="${i === at ? 'here' : ''}"><b class="${x === 100 ? 'full' : ''}">${x === 100 ? icon('tick') : i + 1}</b><span><strong>${s.t}</strong><small>${i === at && (x || S.last) ? `You are here, ${x}% done` : x ? `${x}% done` : s.d}</small></span></li>`; }).join('')}</ol>`;

// ---- on every opening: a welcome, and one choice. The course, or riyaaz
const orLock = (open) => `<span class="play${open ? '' : ' lockd'}">${icon(open ? 'play' : 'lock')}</span>`;
const hello = () => {
  const old = S.last || S.open || Object.keys(S.done).length, at = S.open ? S.day : clamp(S.next || 1, 1, 189), all = S.done[189] && !S.next, h = $('hi'), hour = new Date().getHours(), name = Me.now?.name ? ', ' + html(Me.now.name.split(' ')[0]) : '', note = noticeHtml(1), save_ = noticeHtml('ask'), open_ = mayJoin() && !Me.now && !needJoin(), pair = !note.includes('id="hl"'), ask = Me.now || !mayJoin() || note.includes('id="hs"'); // pair: Create account and Explore the app stand below, unless the ask to sign up already has them
  h.innerHTML = `<div class="hi">${langAsk ? langRow() : ''}<p class="mark">Sadhana</p><div class="wel">${strings('play')}<h1 id="hq" tabindex="-1">${old ? `Namaste${name}.<br>Welcome back.` : 'Namaste.<br>Welcome to Sadhana.'}</h1><p>${old ? (hour < 12 ? 'A good morning to sing.' : hour < 17 ? 'A good afternoon to sing.' : 'A good evening to sing.') : 'Learn to sing Hindustani music, one small step at a time.'} What would you like to do?</p></div>${note}${old ? surCard() : ''}
    ${open_ ? `<section class="pick all aura a${stageOf(at)}"><b>All 27 lessons are open</b><span>${old ? `Lesson ${lessonOf(at) + 1}, day ${dayIn(at)}: ${DAYS[at - 1].t}` : 'Free, and you can start without an account.'}</span><button class="go" id="hc">${icon('play')}<span>${all ? 'Perform again' : old ? 'Continue your course' : 'Start the course'}</span></button></section>` : `<button class="pick aura a${stageOf(at)}" id="hc"><b>${all ? 'Perform again' : old ? 'Continue your course' : 'Start the course'}</b><span>${old ? `Lesson ${lessonOf(at) + 1}, day ${dayIn(at)}: ${DAYS[at - 1].t}` : 'Your first lesson, ten easy minutes'}</span>${orLock(mayDay(at))}</button>`}
    <section class="pick aura a3 rz" id="hz"><button id="hr" aria-expanded="false" aria-controls="hm"><b>Warm up</b><span>${needJoin() ? 'Opens with a free account' : 'Get your voice ready, morning or any time'}</span>${orLock(!needJoin())}</button><div class="mins" id="hm" role="group" aria-label="How long" hidden>${FLOW.map((m) => `<button data-f="${m}">${m} min</button>`).join('')}</div></section>${save_}
    ${pair ? `<div class="two">${ask || save_ ? '' : '<button class="text" id="hu">Create account</button>'}<button class="text" id="hl">Explore the app</button>${ask ? '' : '<button class="text" id="hs">Sign in</button>'}</div>` : ''}</div>`;
  h.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'hr' && needJoin()) { h.close(); return locked(); } if (b.id === 'hr') { const o = $('hm').hidden; $('hm').hidden = !o; b.setAttribute('aria-expanded', o); b.querySelector('span').textContent = o ? 'How long today?' : 'Get your voice ready, morning or any time'; if (o) { h.scrollTop = h.scrollHeight; $('hm').querySelector('button').focus({ preventScroll: true }); } return; } h.close(); if (b.id === 'hc') old ? $('go').click() : begin(1); else if (b.dataset.f) doFlow(+b.dataset.f); else if (b.id === 'hu') signUp(); else if (b.id === 'hs') signUp(false); };
  if (tab !== 'today') { tab = S.tab = 'today'; home(); } if (!h.open) h.showModal(); $('hq').focus({ preventScroll: true });
};
// after half an hour away the welcome comes again
let leftAt = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) leftAt = Date.now(); else if (leftAt && Date.now() - leftAt > HALF && !les && !tuning && !$('sheet').open) hello(); });

// the phone's own Back button closes what is open, instead of leaving the app. One extra step in the browser's history stands for "something is open".
// The Android app has its own way (phoneBack in native.js)
{
  let step_ = false, mine_ = false; const deep = () => !!les || !!pointing || $('sheet').open || tab !== 'today';
  const keep = () => { if (typeof phoneBack !== 'undefined') return; try { if (deep() && !step_) { history.pushState({ open: 1 }, ''); step_ = true; } else if (!deep() && step_) { step_ = false; mine_ = true; history.back(); } } catch (e) {} };
  addEventListener('popstate', () => { if (mine_) { mine_ = false; return keep(); } if (!step_) return; step_ = false; if (pointing) unpoint(); else if ($('sheet').open) $('sheet').close(); else if (les) close(); else if (tab !== 'today') go2('today'); keep(); });
  const o = new MutationObserver(keep); o.observe($('les'), { attributeFilter: ['hidden'] }); o.observe($('sheet'), { attributeFilter: ['open'] }); o.observe(document.documentElement, { attributeFilter: ['data-tab'] });
}

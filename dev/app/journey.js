// The learner's way through the app: three sections, the welcome on opening, and guided riyaaz
const SECTIONS = [
  { t: 'Get ready', d: 'Know your notes, Sa, aaroh and avroh in ten days.', a: 1, b: 10 },
  { t: 'Raags', d: 'Bhupali, Yaman and Kafi, two weeks each, with a song.', a: 11, b: 52 },
  { t: 'Perform', d: 'Choose one raag and sing it for five minutes.', a: 53, b: 73 },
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
// Somebody who has never sung here sees only this (KJ, 2026-12-31: "a person who doesn't know anything about the app will be lost"): what it is, how it works in three pictures, one button to begin.
// The account, signing in and looking around stand below it. The pictures light up one after the other: a key, the singer, the green ring as in the lessons
const FIRST = [
  ['Listen', 'You hear a note', '<rect x="13" y="20" width="70" height="56" rx="8" class="k"/><path d="M36.5 20v56M59.5 20v56" class="l"/><rect x="36.5" y="20" width="23" height="56" class="lit"/><rect x="28" y="20" width="15" height="32" rx="3" class="b"/><rect x="53" y="20" width="15" height="32" rx="3" class="b"/>'],
  ['Sing', 'You sing the same note', '<circle cx="35" cy="35" r="15" class="man"/><path d="M9 80c1-17 11-25 26-25s25 8 26 25z" class="man"/><ellipse cx="42" cy="40" rx="4" ry="5" class="gap"/><path d="M59 30q6 9 0 18M69 24q10 15 0 30M79 18q14 21 0 42" class="wv"/>'],
  ['See', 'Green means you got it', '<circle cx="48" cy="48" r="32" class="rg"/><circle cx="48" cy="48" r="22" class="ball"/><path d="M38 49l7 7 14-15" class="tk"/>'],
];
const firstHello = () => {
  const rest = noticeHtml('rest'), join = mayJoin() && !Me.now;
  return `<div class="hi first"><div class="top"><p class="mark">Sadhana</p>${langAsk ? langRow() : ''}</div>${rest}
    <div class="wel"><h1 id="hq" tabindex="-1">Learn to sing, step by step.</h1><p>Indian classical singing for complete beginners. Ten minutes a day.</p></div>
    <ol class="how" aria-label="How it works">${FIRST.map(([t, d, p], i) => `<li style="--i:${i}"><svg viewBox="0 0 96 96" aria-hidden="true">${p}</svg><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
    <div class="acts"><button class="go" id="hc">${icon('play')}<span>Start my first lesson</span></button><p class="soft">${needJoin() ? 'Lesson 1 is free, no account needed.' : 'Free, and you can start without an account.'}</p>
    ${join ? `<button class="wide" id="hu"><b>Create free account</b><small>${needJoin() ? 'Opens all lessons, songs and the warm up' : 'Keeps your progress safe'}</small></button>` : ''}<div class="two">${join ? '<button class="text" id="hs">Sign in</button>' : ''}<button class="text" id="hl">Explore the app</button></div></div></div>`;
};
const hello = () => {
  if (!window.__lesson) return App.home(); // the first screen and Home are in way.js now
  const old = S.last || S.open || Object.keys(S.done).length, at = S.open ? S.day : clamp(S.next || 1, 1, LAST), all = S.done[LAST] && !S.next, h = $('hi'), hour = new Date().getHours(), name = Me.now?.name ? ', ' + html(Me.now.name.split(' ')[0]) : '', note = noticeHtml(1), save_ = noticeHtml('ask'), open_ = mayJoin() && !Me.now && !needJoin(), pair = !note.includes('id="hl"'), ask = Me.now || !mayJoin() || note.includes('id="hs"'); // pair: Create account and Explore the app stand below, unless the ask to sign up already has them
  if (!old) { const t = firstHello(); if (h.shows !== t || !h.querySelector('.first')) h.innerHTML = h.shows = t; } // the same again: the pictures are not started over when the server answers
  else h.innerHTML = `<div class="hi">${langAsk ? langRow() : ''}<p class="mark">Sadhana</p><div class="wel">${strings('play')}<h1 id="hq" tabindex="-1">Namaste${name}.<br>Welcome back.</h1><p>${hour < 12 ? 'A good morning to sing.' : hour < 17 ? 'A good afternoon to sing.' : 'A good evening to sing.'} What would you like to do?</p></div>${note}${surCard()}
    ${open_ ? `<section class="pick all aura a${stageOf(at)}"><b>All ${LESSONS.length} lessons are open</b><span>Lesson ${lessonOf(at) + 1}, day ${dayIn(at)}: ${DAYS[at - 1].t}</span><button class="go" id="hc">${icon('play')}<span>${all ? 'Perform again' : 'Continue your course'}</span></button></section>` : `<button class="pick aura a${stageOf(at)}" id="hc"><b>${all ? 'Perform again' : 'Continue your course'}</b><span>Lesson ${lessonOf(at) + 1}, day ${dayIn(at)}: ${DAYS[at - 1].t}</span>${orLock(mayDay(at))}</button>`}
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
  let step_ = false, mine_ = false, at_ = ''; /* at_: where it was opened. Every page has its own address, and going back from a new one would undo the way there */ const deep = () => !!les || !!pointing || $('sheet').open;
  const keep = () => { if (typeof phoneBack !== 'undefined') return; try { if (deep() && !step_) { history.pushState({ open: 1 }, ''); step_ = true; at_ = location.href; } else if (!deep() && step_) { step_ = false; if (location.href === at_) { mine_ = true; history.back(); } } } catch (e) {} };
  addEventListener('popstate', () => { if (mine_) { mine_ = false; return keep(); } if (!step_) return; step_ = false; if (pointing) unpoint(); else if ($('sheet').open) $('sheet').close(); else if (les) close(); keep(); });
  const o = new MutationObserver(keep); o.observe($('les'), { attributeFilter: ['hidden'] }); o.observe($('sheet'), { attributeFilter: ['open'] }); o.observe(document.documentElement, { attributeFilter: ['data-tab'] });
}

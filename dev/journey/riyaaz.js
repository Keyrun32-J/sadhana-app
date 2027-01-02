// The riyaaz section and the player every exercise shares (KJ, 2027-01-01: "their should be a section of riyaaz - where their are riyaaz for avaroh aarho. and all riyaaz which people do"; before day 2 at least 10 to 20 minutes).
// Real: harmonium, tanpura, time kept on the phone. Every screen says what is happening and what to do. Patterns and raags are the app's own (app/course.js). The phone measures the notes only in the turn “Now alone” (notes.js).
const Riyaaz = (() => {
  const pause = (s) => new Promise((r) => setTimeout(r, s * 1000)), el = (b, q) => b.querySelector(q), GOAL = 600, QUICK = /quick/.test(location.search);
  const time = { get s() { return +localStorage.getItem('journey-riyaaz') || 0; }, set s(v) { localStorage.setItem('journey-riyaaz', Math.round(v)); } }, mins = () => Math.floor(time.s / 60), left = () => Math.max(0, Math.ceil((GOAL - time.s) / 60));
  const UP = "S R G M P D N S':2", DN = "S' N D P M G R S:2";
  // id, name, day it is learned, what it is for, what happens, what to do, lines, seconds for a beat.
  // Without seconds: every note is held for NOTE seconds, and a longer note for LONG (KJ, 2027-01-02: "aaroh and avroh should be for 2-3 seconds, alankars rags and taans again 2-3 seconds"; ours were .4 to 1). Long Sa and the low notes keep their own length
  const NOTE = 2.5, LONG = 3;
  const LIST = [
    ['Begin with these', [
      ['sa', 'Long Sa', 1, 'Makes your voice steady', 'The harmonium holds your Sa, one long note at a time.', 'Sing aa on the same note. Stay until it fades.', ['S:6'], 1],
      ['up', 'Aaroh', 1, 'The seven notes, going up', 'The harmonium climbs from your Sa to the high Sa.', 'Sing the names as they light up: Sa Re Ga Ma Pa Dha Ni Sa.', [UP]],
      ['dn', 'Avaroh', 1, 'The seven notes, coming down', 'The harmonium comes down from the high Sa to your Sa.', 'Sing the names as they light up: Sa Ni Dha Pa Ma Ga Re Sa.', [DN]],
      ['both', 'Aaroh and avaroh', 1, 'Up and down, one after the other', 'First the way up, then the way down.', 'Sing the names as they light up. Up, and home again.', [UP, DN]]]],
    ['Your ear', [
      ['updown', 'Up or down?', 7, 'Hear which way the notes move', 'You hear two notes, one after the other.', 'Tap Up if the second note is higher. Tap Down if it is lower.'],
      ['name', 'Which note is it?', 8, 'Know a note by its sound', 'You hear your Sa, and then one more note.', 'Tap the name of the second note.']]],
    ['Your voice', [
      ['low', 'Low notes, kharaj', 7, 'Gives your voice depth', 'The harmonium goes two steps below your Sa and comes back.', 'Sing softly. Stop going down where it feels tight.', ['S:3 N.:3 S:3', 'S:3 N.:3 D.:4', 'D.:3 N.:3 S:4'], 1],
      ['aa', 'Aakaar', 7, 'The notes on an open aa', 'The harmonium plays aaroh and avaroh.', 'Sing every note on aa. Only think the names.', [UP, DN]]]],
    ['Alankars, patterns of notes', [
      ['twos', 'Sa Sa, Re Re', 8, 'Each note twice', 'A small pattern climbs, and comes down again.', 'Sing each name twice, the second one as clear as the first.', ['S S R R G G M M', "P P D D N N S' S'", "S' S' N N D D P P", 'M M G G R R S S']],
      ['threes', 'Sa Re Ga, Re Ga Ma', 9, 'Three notes, one step higher each time', 'Three notes climb. Then again, from one note higher.', 'Sing the names. Begin each group clearly.', ['S R G R G M', 'G M P M P D', "P D N D N S'", "S' N D N D P", 'D P M P M G', 'M G R G R S']],
      ['fours', 'Sa Re Ga Ma, Re Ga Ma Pa', 15, 'Four notes at a time', 'Four notes climb. Then again, from one note higher.', 'Sing the names, as evenly as you can.', ['S R G M R G M P', 'G M P D M P D N', "P D N S' S':4", "S' N D P N D P M", 'D P M G P M G R', 'M G R S S:4']],
      ['skips', 'Sa Ga, Re Ma', 22, 'Skip one note', 'The harmonium jumps over a note each time.', 'Aim for the note before you sing it.', ['S G R M G P M D', "P N D S' S':4", "S' D N P D M P G", 'M R G S S:4']],
      ['climb', 'Sa Re Sa Re Ga', 29, 'Two steps and a climb', 'Two notes swing, then the third one opens.', 'Swing lightly, and rest on the long note.', ['S R S R G:4', 'R G R G M:4', 'G M G M P:4', 'M P M P D:4', 'P D P D N:4', "D N D N S':4"]],
      ['grow', 'Grow and come home', 36, 'One note more each time', 'The line grows by one note, and always comes home to Sa.', 'Sing the names, and land softly on Sa.', ['S R S:2', 'S R G R S:4', 'S R G M G R S:2', 'S R G M P M G R', 'S:4']]]],
    ['Raags', [
      ['bhupali', 'Bhupali', 11, 'Its own aaroh and avaroh', 'The harmonium walks through the five notes of Bhupali.', 'Sing the names as they light up.', ["S R G P D S':2", "S' D P G R S:2", 'P G D P G R S:2']],
      ['yaman', 'Yaman', 25, 'Its own aaroh and avaroh', 'The harmonium walks through the notes of Yaman.', 'Sing the names as they light up.', ["N. R G M# D N S':2", "S' N D P M# G R S:2"]],
      ['kafi', 'Kafi', 39, 'Its own aaroh and avaroh', 'The harmonium walks through the notes of Kafi.', 'Sing the names as they light up.', ["S R g M P D n S':2", "S' n D P M g R S:2"]],
      ['taan', 'Taans', 53, 'The notes of a run, slowly first', 'The harmonium plays the notes of a run in Bhupali, slowly.', 'Sing on aa, light, never loud.', ['S R G P D P G R', 'S R G R S R G P', "S' D P G D P G R", 'P G R S G R S:2']]]]];
  const ALL = LIST.flatMap((g) => g[1]), of = (id) => ALL.find((x) => x[0] === id), SIT = { 10: [['sa', 2], ['up', 2], ['dn', 2], ['both', 3], ['sa', 1]], 20: [['sa', 3], ['up', 4], ['dn', 4], ['both', 7], ['sa', 2]] };

  // ---- what every exercise is made of
  const SEMI = { S: 0, R: 2, g: 3, G: 4, M: 5, P: 7, D: 9, n: 10, N: 11 }, NAME = { S: 'Sa', R: 'Re', g: 'Ga', G: 'Ga', M: 'Ma', P: 'Pa', D: 'Dha', n: 'Ni', N: 'Ni' };
  const read = (x) => x.split(' ').map((w) => { const [, k, sharp, oct, b] = w.match(/^(\w)(#?)(['.]?)(?::(\d+))?$/); return { s: SEMI[k] + (sharp ? 1 : 0) + (oct === "'" ? 12 : oct ? -12 : 0), n: NAME[k], b: +b || 1 }; });
  const row = (L) => { const lo = Math.min(...L.map((n) => n.s)), hi = Math.max(...L.map((n) => n.s)), y = (s) => (hi === lo ? 80 : 142 - (s - lo) / Math.max(7, hi - lo) * 112), x = (i) => (L.length === 1 ? 170 : 24 + i / (L.length - 1) * 292), big = L.length === 1;
    return `<svg class="row1" viewBox="0 0 340 192" role="img" aria-label="${L.map((n) => n.n).join(' ')}"><path d="${L.map((n, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(n.s).toFixed(1)}`).join('')}"/>${L.map((n, i) => `<g><circle cx="${x(i).toFixed(1)}" cy="${y(n.s).toFixed(1)}" r="${big ? 46 : 13}"/><text x="${x(i).toFixed(1)}" y="${(y(n.s) + (big ? 78 : 35)).toFixed(1)}" text-anchor="middle">${n.n}</text></g>`).join('')}</svg>`; };
  // one line of an exercise as it is sung: its notes and the seconds for a beat. Slower: a fifth longer, so that a note lasts 3 seconds
  const sung = (x, line, slow) => (x[7] ? [read(line), x[7] * (slow ? 1.4 : 1)] : [read(line).map((n) => ({ ...n, b: n.b > 1 ? LONG / NOTE : 1 })), NOTE * (slow ? 1.2 : 1)]);
  // seconds for listening, singing with it, and singing alone
  const round = (x, line, slow, mic = Voice.on) => { const [L, bt] = sung(x, line, slow), D = L.reduce((a, n) => a + n.b, 0) * bt; return long(L, bt) + (mic ? D + 1.9 : 0); };
  // which lines are sung in about so many minutes. Every line comes at least once, and a set is always finished: nobody stops on the high Sa
  const sets = (x, sec, mic) => { const all = x[6].reduce((a, l) => a + round(x, l, false, mic), 0), n = Math.max(1, Math.round(sec / all)); return Array.from({ length: n }, () => x[6]).flat(); }, minutes = (x) => (x[6] ? Math.max(1, Math.round(sets(x, 180, true).reduce((a, l) => a + round(x, l, false, true), 0) / 60)) : 2);
  // the two words that never leave the screen: whose turn it is
  const turn = (b, k, yours = 'Your turn') => { let t = el(b, '.turn1'); if (!t) { el(b, '.mid1').insertAdjacentHTML('afterbegin', '<div class="turn1" role="status"><span>Listen</span><span></span></div>'); t = el(b, '.turn1'); } const [p, q] = t.children; q.textContent = yours; p.className = k === 'listen' ? 'y' : ''; q.className = k === 'sing' ? 'y' : ''; t.style.visibility = k ? '' : 'hidden'; };
  // what happens and what to do, before every part. Goes on with a tap
  // after: how the exercise before went (Result.strip). why: how this one helps the singing (KJ, 2027-01-01: "after every exercise show them how they performed and then tell them do the next ... what we will do and why and how it will help them in their singing")
  const brief = (b, on, { step, h, what, todo, why, after = '', go = 'I am ready' }) => new Promise((ok) => {
    // with a why there are two short pages, so that nothing hides below the button: first how it went and what comes next, then what to do
    const top = (x) => `<p class="stp">${x}</p><h1>${h}</h1>`, list = `<h2>What you do</h2><ol>${todo.map((t) => `<li>${t}</li>`).join('')}</ol>`, page = (html, label, then) => { el(b, '.brf')?.remove(); b.classList.add('brfon'); b.insertAdjacentHTML('beforeend', `<div class="brf">${html}<button class="go">${label}</button></div>`); scrollTo(0, 0); el(b, '.brf .go').onclick = then; };
    const ready = () => { el(b, '.brf').remove(); b.classList.remove('brfon'); Voice.wake().catch(() => {}); ok(on()); };
    if (!why) return page(`${top(step)}<section><h2>What happens</h2><p>${what}</p>${list}</section>`, go, ready);
    page(`${after}${top(after ? 'Next: ' + step[0].toLowerCase() + step.slice(1) : step)}<section><h2>What we do</h2><p>${what}</p><h2>How it helps your singing</h2><p>${why}</p></section>`, 'Show me how', () => page(`${top(step)}<section>${list}</section>`, go, ready)); });
  const playLine = async (box, on, L, bt) => { const G = box.querySelectorAll('g'); for (const [i, n] of L.entries()) { if (!on()) return false; G.forEach((g, j) => g.classList.toggle('now', i === j)); G[i].classList.add('was'); const end = i === L.length - 1, sec = n.b * bt; Voice.play(Hook.sa + n.s, sec + (end ? 1 : .45), end ? Math.max(1.2, sec * .5) : .5); await pause(sec); } await pause(.8); G.forEach((g) => g.classList.remove('now', 'was')); return on(); };
  // one line: first the harmonium alone, then the same line with the voice
  const both = async (b, on, x, bt, sing, box = el(b, '.show1'), twice = 1) => { const L = typeof x === 'string' ? read(x) : x, s = el(b, '.s1'); box.innerHTML = row(L);
    turn(b, 'listen', 'Sing with it'); s.innerHTML = 'Only listen. Do not sing yet.'; await pause(.6); if (!await playLine(box, on, L, bt)) return false;
    for (let i = 0; i < twice; i++) { turn(b, 'sing', 'Sing with it'); s.innerHTML = sing; await pause(.9); if (!await playLine(box, on, L, bt)) return false; } return true; };

  // how many seconds both() takes: listen once, sing along `twice` times
  const long = (x, bt, twice = 1) => { const D = (typeof x === 'string' ? read(x) : x).reduce((a, n) => a + n.b, 0) * bt; return .6 + D + .8 + twice * (.9 + D + .8); };
  const ring = () => `<svg class="rg1" viewBox="0 0 120 120" role="img" aria-label="${mins()} of 10 minutes"><circle cx="60" cy="60" r="52"/><circle class="f" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${Math.min(100, time.s / GOAL * 100)} 200" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle">${mins()}</text><text class="u" x="60" y="86" text-anchor="middle">${mins() < 10 ? 'of 10 min' : 'minutes'}</text></svg>`;
  const html = () => `<div data-s="15" class="sc ry"></div><div data-s="16" class="sc d1" id="d-play"></div>`;
  // in the whole app (home.html) the section is a page of its own: no way back to #14, and more exercises are open
  let day = 2; const shut = () => typeof Result !== 'undefined' && Result.locked(), page = (b, more = '') => { const need = left(); b.innerHTML = `${more ? '' : '<div class="top1"><button data-go="14">Back</button><b>Riyaaz</b><i></i></div>'}<div class="st15">${ring()}<div><h1>${day > 2 || shut() ? 'Riyaaz today' : need ? 'Before day 2' : 'Ready for day 2'}</h1><p>${need ? `Practise ${need === 10 ? 'at least 10' : `${need} more`} minute${need === 1 ? '' : 's'}. In one go, or in parts.` : 'Your riyaaz is done. More is always welcome.'}</p></div></div>
    <section class="sit"><h2>Guided riyaaz</h2><p>Tap a length. Sadhana leads you through Long Sa, aaroh and avaroh, one after the other.</p><div class="two big2"><button data-go="16.10">10 minutes</button><button data-go="16.20">20 minutes</button></div></section>${Notes.card()}<p class="or">Or choose one exercise</p>
    ${LIST.map(([t, l]) => `<h2>${t}</h2><ul>${l.map((x) => `<li><button data-go="16.${100 + ALL.indexOf(x)}" class="${x[2] > day ? 'off1' : ''}"><span><b>${x[1]}</b><small>${x[3]}</small></span><em>${x[2] > day ? `Opens on day ${x[2]}` : `${minutes(x)} min`}</em></button></li>`).join('')}</ul>`).join('')}${more}`; };
  const shell = (b, h) => { b.innerHTML = `<div class="top1"><button data-go="15">Stop</button><span class="lf1"></span><button class="slow1" aria-pressed="false">Slower</button></div><h1>${h}</h1><div class="mid1"><div class="show1"></div><p class="ok w1" role="status"></p><p class="s1"></p></div><div class="low"></div>`; };
  const end = (b, ear, next) => { const need = left(); el(b, '.top1').style.visibility = 'hidden'; el(b, 'h1').textContent = 'Well done.'; turn(b); el(b, '.show1').innerHTML = ear ? ring() : Notes.result(); el(b, '.w1').textContent = ''; el(b, '.s1').innerHTML = need ? `<b>${need} more minute${need === 1 ? '' : 's'}</b>, ${day > 2 || shut() ? 'and your riyaaz for today is complete.' : 'and you are ready for day 2.'} Do them now, or later today.` : `<b>${day > 2 || shut() ? 'Your riyaaz for today is complete.' : 'You are ready for day 2.'}</b> Rest your voice now, and drink some water.`; el(b, '.low').innerHTML = `${need && next ? `<a class="go" href="#16.${100 + ALL.indexOf(next)}">Next: ${next[1]}</a><button class="later" data-go="15">All riyaaz</button>` : `<a class="go" href="#${need ? 15 : 14}">Go on</a>`}`; };

  const PAIRS = [[0, 7], [7, 0], [0, 5], [4, 0], [7, 4], [0, 4], [2, 0], [0, 2]];
  const ears = async (b, on, kind) => { // a wrong answer shows the truth and plays it once more; then it goes on
    const up = kind === 'updown', Q = (up ? PAIRS : [7, 0, 4, 7, 4, 0, 7, 4].map((s) => [0, s])).slice(0, QUICK ? 2 : 8), opts = up ? [['Up', 1], ['Down', 0]] : [['Sa', 0], ['Ga', 4], ['Pa', 7]]; let answer; el(b, '.slow1')?.style.setProperty('visibility', 'hidden');
    el(b, '.show1').innerHTML = '<div class="pair"><i></i><i></i></div>'; el(b, '.low').innerHTML = `<div class="two big2${up ? '' : ' three'}">${opts.map(([t, v]) => `<button data-v="${v}">${t}</button>`).join('')}</div><button class="later ag1">Hear it again</button>`; const B = b.querySelectorAll('[data-v]'), [p, q] = b.querySelectorAll('.pair i'); B.forEach((x) => { x.onclick = () => answer?.(+x.dataset.v); }); el(b, '.ag1').onclick = () => answer?.('again');
    Timer.start(b, on, QUICK ? 30 : 120, 'Last question'); for (const [n, [x, y]] of Q.entries()) for (let miss = 0; ;) { if (Timer.over() && (n || miss)) { Timer.stop(); return true; }
      B.forEach((e) => { e.disabled = true; }); p.style.cssText = q.style.cssText = ''; el(b, '.lf1').textContent = `${n + 1} of ${Q.length}`; turn(b, 'listen', 'Tap the answer'); el(b, '.w1').textContent = ''; el(b, '.s1').textContent = 'Only listen. Two notes are coming.'; await pause(.6);
      for (const [e, s] of [[p, x], [q, y]]) { if (!on()) return false; e.className = 'now'; Voice.play(Hook.sa + s, 1.9, .9); await pause(1.3); e.className = 'was'; } B.forEach((e) => { e.disabled = false; }); turn(b, 'sing', 'Tap the answer'); el(b, '.s1').textContent = up ? 'Was the second note higher or lower than the first?' : 'The first note was Sa. Which one was the second?';
      const a = await new Promise((ok) => { answer = ok; }); if (!on()) return false; answer = null; if (a === 'again') continue; const t = up ? +(y > x) : y, ok = a === t, tl = miss || Result.tally(ok), say = up ? (t ? 'It went up' : 'It came down') : `It was ${opts.find((o) => o[1] === t)[0]}`, h = (v) => `transform:translateY(${v * -9}px)`; p.style.cssText = h(x - 3.5); q.style.cssText = h(y - 3.5); B.forEach((e) => { e.disabled = true; });
      el(b, '.w1').textContent = `${ok ? 'Yes. ' : ''}${say}`; el(b, '.s1').textContent = ok || miss ? '' : 'Listen once more, and watch the two circles.'; await pause(2); if (!on()) return false; if (ok || ++miss > 1) break; } Timer.stop(); return true; };

  const play = async (b, on, k) => {
    const sit = SIT[k], one = ALL[k - 100] || ALL[0], parts = (sit || [[one[0], 3]]).map(([id, m]) => [of(id), QUICK ? .2 : m]), ear = !one[6] && !sit, far = !sit && one[2] > day; shell(b, sit ? `${k} minutes` : one[1]); let slow = 1; const sl = el(b, '.slow1'); sl.onclick = () => { slow = slow === 1 ? 2 : 1; sl.setAttribute('aria-pressed', slow > 1); };
    if (far) { el(b, '.top1').classList.add('only1'); const go = await brief(b, on, { step: `Opens on day ${one[2]}`, h: one[1], what: one[4], todo: [`You learn this on day ${one[2]}. Until then, practise aaroh and avaroh.`], go: 'Prototype: try it now' }); if (!go) return; el(b, '.top1').classList.remove('only1'); }
    if (!await brief(b, on, sit ? { step: `Guided riyaaz, ${k} minutes`, h: 'Sit easily. Then begin.', what: `Five short parts: Long Sa, aaroh, avaroh, both together, and Sa again. The tanpura plays all the time.`, todo: ['When you see <b>Listen</b>, only listen.', 'When you see <b>Sing with it</b>, sing the same notes with the harmonium.', 'When you see <b>Now alone</b>, sing it once more without the harmonium. The phone listens.'] }
      : { step: `Riyaaz, ${minutes(one)} minutes`, h: one[1], what: one[4], todo: ear ? ['Listen to both notes.', one[5]] : ['When you see <b>Listen</b>, only listen.', `When you see <b>Sing with it</b>: ${one[5]}`, 'When you see <b>Now alone</b>, sing it without the harmonium. The phone listens.'] })) return;
    Notes.begin(); if (!ear && !Voice.on && !Hook.declined) await Hook.listen(b, on); // the phone listens when the learner sings alone (notes.js)
    await Voice.load(); if (!on()) return; let then = performance.now(); const count = () => { const n = performance.now(); time.s += (n - then) / 1000; then = n; }, tick = setInterval(() => { if (!on()) return clearInterval(tick); if (document.hidden) then = performance.now(); else count(); }, 1000);
    try {
      if (ear) { if (!await ears(b, on, one[0])) return; } else {
        await Voice.drone(Hook.sa); if (!await Notes.still(on, 2.4)) return; if (!on()) return;
        // the whole session line by line, so that the countdown is true and the last line ends at zero. In the guided riyaaz the last part, Long Sa, takes the time that is left
        const plan = [], add = (x, L, n) => L.forEach((line, i) => plan.push({ x, line, n, first: sit && !i })), took = (P, s) => P.reduce((a, p) => a + (p.first ? 4 : 0) + round(p.x, p.line, s), 0);
        parts.forEach(([x, m], n) => add(x, QUICK ? x[6].slice(0, 1) : sets(x, sit && n === parts.length - 1 ? Math.max(20, k * 60 - 4 - took(plan)) : m * 60), n)); let was = slow; Timer.start(b, on, took(plan, slow > 1), 'Last line');
        for (const [i, { x, line, n, first }] of plan.entries()) {
          if (slow !== was) { was = slow; Timer.set(took(plan.slice(i), slow > 1)); } // the new speed begins with the next line
          if (first) { el(b, 'h1').textContent = x[1]; el(b, '.show1').innerHTML = row(read(x[6][0])); turn(b); el(b, '.w1').textContent = `Part ${n + 1} of ${parts.length}`; el(b, '.s1').textContent = x[4]; await pause(4); if (!on()) return; el(b, '.w1').textContent = ''; }
          const [L, bt] = sung(x, line, was > 1); if (!await both(b, on, L, bt, x[5]) || !await Notes.alone(b, on, L, bt, { calm: 1, lead: .5 })) return; }
        Timer.stop();
      }
      count(); clearInterval(tick); Voice.drone(null); const i = ALL.indexOf(one); end(b, ear, sit ? null : ALL[i + 1]?.[2] <= day ? ALL[i + 1] : null);
    } finally { clearInterval(tick); }
  };
  const go = (n, b, on, k) => (n === 15 ? page(b) : play(b, on, k).catch(() => {}));
  // the notes of a line at riyaaz speed, 2.5 seconds each and the long one 3; also for day 1 (KJ, 2027-01-02)
  const slow = (line) => sung([], line);
  return { slow, html, go, page, ring, left, turn, brief, both, row, playLine, long, ears, sets, round, read, LIST, UP, DN, set day(v) { day = v; }, get day() { return day; }, add: (s) => { time.s += s; }, get mins() { return mins(); }, clear: () => { time.s = 0; } };
})();

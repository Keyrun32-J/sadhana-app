// Before each section: what it is for, and what its words mean. Three short screens, two of them with something to hear.
// Shown once before the first day of the section (S.why, S.why2, S.why3), and again from the Course page
const WHY = [
  { p: 'Section 1 of 3: Notes and sound', h: 'Learn to hear a note, and to sing it back.', b: 'Singing begins with these two skills. Every pattern, raag and song after this is built on them.',
    mid: () => '<ol class="plan"><li><b>Weeks 1 and 2</b><span>Find your home note, Sa, and hold it steady</span></li><li><b>Weeks 3 to 5</b><span>Meet all seven notes, one or two at a time</span></li><li><b>By the end</b><span>You hear a note, know it, and sing it</span></li></ol>' },
  { p: 'What is Sa?', h: 'Sa is your home note.', b: 'It is the first of the seven notes: Sa, Re, Ga, Ma, Pa, Dha, Ni. It has no fixed height. Every singer has their own Sa, where the voice feels easy.',
    play: [['A low Sa', (me) => one(0, 'Easy for a deep voice')], ['A high Sa', (me) => one(8, 'Easy for a high voice')]], tip: 'Tap both. Each one is Sa.' },
  { p: 'Why does Sa matter?', h: 'Every other note is measured from Sa.', b: 'A tune moves away from Sa and comes home to it. That is why the tanpura keeps Sa sounding behind you, and why we find yours first.',
    play: [['Hear a tune come home', () => tuneHome()]], tip: 'Listen for the moment it feels finished.' },
];
let whyAt = null; // the screen that is open, or null
// one Sa at a fixed height, whatever the learner's own Sa is
const one = async (k, say) => { quiet(playing); await warm(); cue(say, 'q'); ampK = 0; amp = .8; sustain(k - S.sa, .05, 3.6, .8, .1, .9); await wait(3.6); amp = .2; cue(''); };
const tuneHome = async () => {
  quiet(playing); await warm(); drone(true); const D = .95, play = async (l) => { l.forEach(([k, b], i) => sustain(k, .05 + l.slice(0, i).reduce((c, x) => c + x[1], 0) * D, b * D + (i < l.length - 1 ? .15 : 0), .8, .1, i < l.length - 1 ? .22 : .7)); for (const [k, b] of l) { ampK = k; amp = .8; $('nn').textContent = { 0: 'Sa', 2: 'Re', 4: 'Ga', 5: 'Ma' }[k]; await wait(b * D); } amp = .2; };
  cue('It starts at home', 'q'); await wait(.9); cue('It goes away', 'q'); await play([[0, 1], [2, 1], [4, 1], [5, 1], [4, 1], [2, 3]]); cue('Not finished yet', 'q'); await wait(1.6); cue('Home', 'ok'); await play([[0, 4]]); tip('That feeling of rest is Sa.');
};
// a line played while its note names light up in the circle, with tabla if there is one
const playLines = async (lines, bt, taal_) => {
  quiet(playing); await warm(); if (taal_) await drums(); drone(true); const me = run, Ls = lines.map((x) => line_(x)); cue('Listen', 'q');
  for (const L of Ls) { await bake(L, bt); if (me !== run) throw 'left'; }
  let T = clk() + .3;
  for (const L of Ls) { harm(L, T, bt, .8); if (taal_) tabla(taal_, T, L.beats, bt, 0, .9); for (const n of L.n) { await till(T + n.at * bt); ampK = n.s; amp = .8; $('nn').textContent = NAME[n.k][0].toUpperCase() + NAME[n.k].slice(1); } T += L.beats * bt; await till(T); if (!taal_) T += .5; }
  amp = .2; cue('');
};
// two rounds of a beat cycle: the beat in the circle, and what the hand does
const playTaal = async (name) => {
  quiet(playing); quiet(droning, .25); await warm(); await drums(); const t = TAAL[name], n = t.n * 2, T = clk() + .4; tabla(name, T, n, t.bt);
  for (let i = 0; i < n; i++) { await till(T + i * t.bt); const b = i % t.n; $('nn').textContent = b + 1; amp = b ? .4 : .9; if (t.clap.includes(b)) cue('Clap', 'ok'); else if (b === t.wave) cue('Wave', 'q'); else cue(''); }
  await till(T + n * t.bt); amp = .2; cue('');
};
const WHY2 = [
  { p: 'Section 2 of 3: Patterns and rhythm', h: 'Move between the notes with ease, and in time.', b: 'You know the seven notes. Now you sing them in small patterns, and keep time with the tabla.',
    mid: () => '<ol class="plan"><li><b>Weeks 6 to 8</b><span>Four patterns, and cycles of 6, 8 and 16 beats</span></li><li><b>Week 9</b><span>Nothing new: a week to feel the beat</span></li><li><b>Week 10</b><span>Two more patterns, then all of it in time</span></li></ol>' },
  { p: 'What is a pattern?', h: 'One small shape, moved up step by step.', b: 'Singers call it a palta or alankar, and practise some every day. It teaches the voice to move freely and still land on each note.',
    play: [['Hear a pattern', () => playLines(['S R G', 'R G M', 'G M P', 'M P D'], .55)]], tip: 'The shape stays the same. Only the first note changes.' },
  { p: 'What is a beat cycle?', h: 'The tabla counts in circles.', b: 'A cycle is called a taal. Its beats come round again and again, and voice and tabla meet on beat&nbsp;1. You clap on some beats, and wave your hand on a light one.',
    play: [['6 beats', () => playTaal('Dadra')], ['8 beats', () => playTaal('Keherwa')]], ring: '1', tip: 'Tap one, and clap when it says so.' },
];
const WHY3 = [
  { p: 'Section 3 of 3: Raags', h: 'Sing three raags, and a song in each.', b: 'Your notes, patterns and rhythm now become music.',
    mid: () => '<ol class="plan"><li><b>Weeks 11 to 16</b><span>Bhupali: five notes, and your first song</span></li><li><b>Weeks 17 to 24</b><span>Yaman, then Kafi, each with its song</span></li><li><b>Weeks 25 to 27</b><span>Choose one, and perform for five minutes</span></li></ol>' },
  { p: 'What is a raag?', h: 'A family of notes with its own mood.', b: 'A raag tells you which notes to use, how to climb and come down, and where to rest. Inside it, you are free.',
    play: [['Bhupali', () => playLines([RAAG.bhupali.aroh, RAAG.bhupali.avaroh], .5)], ['Kafi', () => playLines([RAAG.kafi.aroh, RAAG.kafi.avaroh], .5)]], tip: 'The same Sa, but other notes and another mood.' },
  { p: 'How is a raag sung?', h: 'Slowly first, then as a song.', b: 'The slow opening is the alaap. It has no words and no beat. Then the song begins, with tabla. Its first part is the sthayi, its second the antara.',
    play: [['Alaap', () => playLines(RAAG.bhupali.ph.slice(0, 1), .62)], ['Song', () => playLines(RAAG.bhupali.song.slice(0, 1), TAAL.Teentaal.bt, 'Teentaal')]], tip: 'Tap both, and hear the beat come in.' },
];
const INTRO = [WHY, WHY2, WHY3], SEEN = ['why', 'why2', 'why3'], GO_ON = ['Find my Sa', 'Start singing', 'Start singing'];
const why = (i, then, sec = 0) => {
  const W_ = INTRO[sec], w = W_[i], last = i === W_.length - 1; run++; quiet(playing); quiet(droning, .25); amp = .2; ampK = 0; whyAt = i; if (!les) show(); $('deck').hidden = true; $('hurt').style.visibility = 'hidden';
  $('dots').innerHTML = W_.map((_, j) => `<i class="${j < i ? 'd' : j === i ? 'n' : ''}"></i>`).join(''); $('say').innerHTML = `<p>${w.p}</p><h2 id="h" tabindex="-1">${w.h}</h2>`;
  $('mid').innerHTML = `<p class="why">${w.b}</p>` + (w.mid ? w.mid() : strings('play') + ringHtml(w.ring || 'Sa') + status + `<div class="row">${w.play.map(([t], j) => `<button data-w="${j}">${icon('play')}<span>${t}</span></button>`).join('')}</div>`); if (w.tip) tip(w.tip);
  $('mid').querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => step(w.play[b.dataset.w][1]); });
  $('foot').innerHTML = lastRow(`<button class="go" id="next">${!last ? 'Next' : then ? GO_ON[sec] : 'Done'}</button>`);
  $('next').onclick = () => { if (!last) return why(i + 1, then, sec); S[SEEN[sec]] = 1; save(); then ? (whyEnd(), hush(), run++, then()) : close(); }; $('bk0').onclick = () => (i ? why(i - 1, then, sec) : close());
  $('h').focus({ preventScroll: true }); $('les').scrollTop = 0; fitWhy(); warm().catch(() => {});
};
// large letters on a small phone: the picture gives way, so that the last row is always seen
const fitWhy = () => { const L = $('les'), c = $('mid').querySelector('.str'); if (!c) return; $('mid').style.removeProperty('--o'); const x = L.scrollHeight - L.clientHeight; if (x > 0) $('mid').style.setProperty('--o', Math.max(70, c.clientHeight - x - 2) + 'px'); };
const whyEnd = () => { whyAt = null; $('mid').style.removeProperty('--o'); $('hurt').style.visibility = ''; };
// another app or a locked phone: these screens have no player, so they fall silent by themselves
document.addEventListener('visibilitychange', () => { if (document.hidden && whyAt !== null) { run++; hush(); cue(''); } });

// once, before the first note that is measured: how to read the picture of the voice
const readMe = () => {
  run++; hearing = null; line = ring = picture = view = tgt = null; quiet(playing); $('deck').hidden = true;
  const pic = (y, c) => `<svg viewBox="0 0 48 56" width="48" height="56" aria-hidden="true"><circle cx="24" cy="28" r="14" fill="#f7c79c"/><circle cx="24" cy="${28 + y}" r="18" fill="none" stroke="${c}" stroke-width="4"/></svg>`;
  $('say').innerHTML = '<p>Your voice on the screen</p><h2 id="h" tabindex="-1">Green means you are on the note.</h2>';
  $('mid').innerHTML = `<ol class="plan read3">${[[0, OK, 'Green', 'On the note. Stay there'], [-7, VOICE, 'Ring above', 'Too high. Come down a little'], [7, VOICE, 'Ring below', 'Too low. Go up a little']].map(([y, c, t, d]) => `<li>${pic(y, c)}<div><b>${t}</b><span>${d}</span></div></li>`).join('')}</ol><p id="tip">The number says how far you are, in cents. 100 cents is one key on the harmonium, and within 50 is fine for now.</p>`;
  $('foot').innerHTML = lastRow('<button class="go" id="next">I understand</button>'); $('next').onclick = () => { S.read = 1; save(); paint(); }; $('bk0').onclick = () => $('back').click(); $('h').focus({ preventScroll: true }); $('les').scrollTop = 0;
};

// Days 1 to 10: what a note is, Sa, aaroh and avroh, and the first two alankars. Then the raags begin (KJ, 2026-12-31: "start with ragas by 1.5 week").
// The order is KJ's: identify notes, two days on Sa, aaroh and avroh, Sa Sa Re Re, Sa Re Ga. Days 4 to 10 are at the start of course.js.
// k: kind of step, m: minutes, h: what it is, say: what the app says.
// Singing steps: n turns, d seconds of singing (one number or one per turn), how: what the voice does (see HOW in app.js).
const settle = (say) => ({ k: 'breathe', m: 1, h: 'Settle', say });
const sing = (m, n, d, how, h, say, more) => ({ k: 'sing', m, n, d, how, h, say, ...more });
const DAYS = [
  { t: 'Meet the notes, and your Sa', end: 'You know what a note is, and you have your own Sa.', s: [
    { k: 'know', m: 1, h: 'The seven notes', say: 'All our music is made of seven notes. Listen to them climb.', auto: 0, play: [['Going up', ["S R G M / P D N S'"]], ['Coming down', ["S' N D P / M G R S"]], ['A tune', ['S R G R / G M P:2 / M G R G / S:4']]], tip: 'Watch the keys. Each note has its own place and its own name.' },
    { k: 'ear', m: 2, h: 'Higher or lower?', say: 'Was the second note higher or lower?' },
    { k: 'speak', m: 2, h: 'Find your Sa', say: 'Whatever you do now helps us recognise your natural Sa.' },
    { k: 'choose', m: 3, h: 'Check your Sa', say: 'This is Sa, your home note. It should feel as easy as talking.' },
    sing(2, 5, 4, 'hum', 'Hum your Sa', 'Listen. Now hum it back.')] },
  { t: 'Only Sa', end: 'You can start Sa on “aa”.', s: [
    settle('Sit easily. Let your shoulders drop.'),
    sing(2, 5, 4, 'hum', 'Warm up', 'Hum softly, lips closed.'),
    sing(3, 10, 6, 'open', 'Open the sound', 'Mmm, then open your mouth: aa. Keep the same note.'),
    sing(2, 5, 6, 'saa', 'Practise it', 'Now sing its name: Saa.'),
    { k: 'quiz', kind: 'note', m: 2, h: 'Which note is it?', say: 'You hear Sa, then one note. Is it Sa again, or Pa?', opts: ['S', 'P'] }] },
  { t: 'A steady Sa', end: 'Your Sa is steady. Tomorrow you begin to climb.', s: [
    sing(2, 5, 6, 'open', 'Warm up', 'Slowly open the sound.'),
    sing(3, 10, [4, 5, 6, 6, 7, 8], 'aa', 'A little longer', 'Stay with the circle until it closes. Stop early if you need to.'),
    sing(2, 5, 6, 'alone', 'Sing without the sound', 'The sound will go away. Keep singing Sa. Then hear how close you were.'),
    { k: 'quiz', kind: 'note', m: 2, h: 'Which note is it?', say: 'You hear Sa, then one note. Which is it?', opts: ['S', 'G', 'P'] },
    { k: 'rec', m: 1, h: 'Your first recording', say: 'Nobody else hears this. On day 10 you will hear how far you have come.', what: 'Sing Sa three times, resting in between.', id: 3 }] },
];

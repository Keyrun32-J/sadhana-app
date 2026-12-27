// The 14 lessons of stage 1. Words follow the document "Stage 1 lessons: Find your Sa".
// k: kind of step, m: minutes, h: what it is, say: what the app says.
// Singing steps: n turns, d seconds of singing (one number or one per turn), how: what the voice does (see HOW in app.js).
const settle = (say) => ({ k: 'breathe', m: 1, h: 'Settle', say });
const sing = (m, n, d, how, h, say, more) => ({ k: 'sing', m, n, d, how, h, say, ...more });
const tune = (say, more) => ({ k: 'tune', m: 1, h: 'Your tune', say, ...more });
const DAYS = [
  { t: 'Your home note', end: 'You have your own Sa, and you have sung a tune.', s: [
    settle('Sit easily. Let your shoulders drop.'),
    { k: 'speak', m: 2, h: 'Find your Sa', say: 'Whatever you do now helps us recognise your natural Sa.' },
    { k: 'choose', m: 3, h: 'Check your Sa', say: 'This is Sa, your home note. It should feel as easy as talking.' },
    sing(2, 5, 4, 'hum', 'Hum your Sa', 'Listen. Now hum it back.'),
    tune('First listen. Then we sing it together.', { m: 2 })] },
  { t: 'An easy breath', end: 'You can hum Sa on one easy breath.', s: [
    settle('Just listen. Sa is waiting for you.'),
    sing(2, 5, 4, 'hum', 'Warm up', 'Hum softly, lips closed.'),
    sing(2, 5, 6, 'air', 'Breathe out slowly', 'Fill up low, near your belt. Let the air out slowly.'),
    sing(2, 5, 4, 'hum', 'The same breath, with a hum', 'Fill up low, near your belt. Now hum it out.'),
    sing(2, 5, 4, 'hum', 'Practise it', 'Breathe, then begin. Stop before you run out.'),
    tune('Now your tune.')] },
  { t: 'From hum to “aa”', end: 'You can start Sa on “aa”.', s: [
    settle('In quietly. Out slowly.'),
    sing(2, 5, 4, 'hum', 'Warm up', 'Feel the buzz in your lips.'),
    sing(4, 10, 6, 'open', 'Open the sound', 'Mmm, then open your mouth: aa. Keep the same note.'),
    sing(2, 5, 4, 'aa', 'Practise it', 'Say aa as you speak. Now stay on it.'),
    tune('The same tune, all on aa.')] },
  { t: 'Listen before you sing', end: 'You listened first, and that is half of singing.', s: [
    settle('Close your eyes. Hear the note all around you.'),
    sing(2, 5, 4, 'aa', 'Warm up', 'Sing into the sound, not over it.'),
    { k: 'ear', m: 4, h: 'Higher or lower?', say: 'Was the second note higher or lower?' },
    sing(2, 5, 4, 'mind', 'Practise it', 'Sing it silently first. Now aloud.'),
    tune('Listen as you sing.')] },
  { t: 'A longer Sa', end: 'Your breath is getting longer.', s: [
    settle('In quietly. Out slowly.'),
    sing(2, 5, 4, 'aa', 'Warm up', 'Short and easy.'),
    sing(4, 10, [4, 4, 4, 5, 5, 5, 6, 6, 6, 6], 'aa', 'A little longer', 'Stay with the circle until it closes. Stop early if you need to.'),
    sing(2, 5, 6, 'aa', 'Practise it', 'The same breath, a little longer.'),
    tune('Now relax and enjoy it.')] },
  { t: 'A gentle start and end', end: 'Your Sa can begin and end softly.', s: [
    settle('Let your jaw hang loose.'),
    sing(2, 5, 6, 'open', 'Warm up', 'Slowly open the sound.'),
    sing(4, 10, 6, 'swell', 'Soft, full, soft', 'Begin quietly. Grow. Let it go. The note does not move.'),
    sing(2, 5, 6, 'aa', 'Practise it', 'Easy start, easy end.'),
    tune('Sing it as if to a sleeping child.')] },
  { t: 'An easy day, and your first recording', end: 'Your first week is complete.', s: [
    settle('Today is light.'),
    { k: 'pick', m: 3, h: 'Your favourite', say: 'Choose the one you liked.' },
    { k: 'free', m: 2, h: 'Sing freely', say: 'No turns today. Sing when you want to.' },
    { k: 'rec', m: 2, h: 'Your first recording', say: 'Nobody else hears this. In week 2 you will hear how far you have come.', id: 7 },
    { k: 'play', m: 2, h: 'Listen back', say: 'Notice one thing you like.', ids: [7] }] },
  { t: 'Is this still your Sa?', end: 'This Sa is yours.', s: [
    settle('Welcome to week 2.'),
    sing(2, 5, 4, 'open', 'Warm up', 'Wake the voice gently.'),
    { k: 'sa3', m: 4, h: 'Try it three ways', say: 'Which one feels most like home?' },
    sing(2, 5, 4, 'aa', 'Practise it', 'Good. This is your Sa.'),
    tune('Your tune, in your Sa.')] },
  { t: 'Keep the line straight', end: 'You have seen your own voice stay near Sa.', s: [
    settle('Hear how steady it is.'),
    sing(2, 5, 6, 'aa', 'Warm up', 'Easy start.'),
    sing(4, 10, 6, 'aa', 'Watch your line', 'Your voice draws this line. Keep it close to Sa.', { line: 1 }),
    sing(2, 5, 6, 'eyes', 'Practise it', 'Close your eyes. Sing. Now look.', { line: 1 }),
    tune('No line now, just music.')] },
  { t: 'Three vowels, one note', end: 'Your mouth can move while Sa stays still.', s: [
    settle('Loose jaw, loose tongue.'),
    sing(2, 5, 6, 'aa', 'Warm up', 'Open and plain.'),
    sing(4, 10, 6, 'vowels', 'Aa, ee, oo', 'Only the mouth moves. The note stays.'),
    sing(2, 5, 6, 'saa', 'Practise it', 'Now sing its name: Saa.'),
    tune('Now sing the notes’ names.', { names: 1 })] },
  { t: 'Find Sa in the silence', end: 'You can carry Sa in your mind.', s: [
    settle('Remember this sound.'),
    sing(2, 5, 6, 'aa', 'Warm up', 'Settle into it.'),
    sing(4, 10, 6, 'alone', 'Sing without the sound', 'The sound will go away. Keep singing Sa. Then hear how close you were.'),
    sing(2, 5, 4, 'wait', 'Practise it', 'Hold it in your mind. Now sing.'),
    tune('Finish back home, on Sa.', { names: 1 })] },
  { t: 'Leave home and come back', end: 'You can leave Sa and land on it again.', s: [
    settle('In quietly. Out slowly.'),
    sing(2, 5, 6, 'aa', 'Warm up', 'This is home.'),
    sing(4, 10, 6, 'slide', 'Up one step and home', 'Go up one step, like a swing, and come home.'),
    sing(2, 5, 6, 'srs', 'Practise it', 'Sa. Re. Sa. Land softly.'),
    tune('Hear Sa each time it returns.', { names: 1 })] },
  { t: 'Eight seconds', end: 'Tomorrow is your Sa check. You are ready to try.', s: [
    settle('Take your time today.'),
    sing(2, 5, 6, 'open', 'Warm up', 'Wake the voice gently.'),
    sing(4, 10, [6, 6, 6, 7, 7, 7, 8, 8, 8, 8], 'aa', 'Longer still', 'Spend your breath slowly. Eight is close.'),
    sing(2, 3, 8, 'aa', 'Try the Sa check', 'This is only a rehearsal.', { turn: 40 }),
    tune('Well sung. Rest your voice now.', { names: 1 })] },
  { t: 'Your Sa check', end: '', s: [
    settle('Nothing new today.'),
    sing(2, 5, 6, 'open', 'Warm up', 'Wake the voice gently.'),
    { k: 'check', m: 3, h: 'Hold Sa for 8 seconds', say: 'Three steady ones and you are through.' },
    { k: 'rec', m: 2, h: 'Record it again', say: 'One more recording, for you.', id: 14 },
    { k: 'play', m: 2, h: 'Then and now', say: 'This was you a week ago. This is you now.', ids: [7, 14] }] },
];

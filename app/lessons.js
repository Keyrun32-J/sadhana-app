// The course as 11 lessons. n: name, r: what to read before singing, s: its notes, d: how many days (seven, unless it says otherwise)
const LESSONS = [
  ['Your seven notes', 'First you hear what a note is. Two days are only for Sa, your home note. Then you go up, which is called aaroh, and come down, which is avroh.', 'S R G M P D N'],
  ['Two alankars', 'An alankar is a small shape that climbs step by step. Sa Sa, Re Re. Then Sa Re Ga, Re Ga Ma. They make your notes firm for the raags.', 'S R G M P D N', 3],
  ['Meet Bhupali', 'A raag is a family of notes with its own mood. Bhupali has five notes and is sung in the early night. You learn its aaroh, avroh and sargam, then its alaap.', 'S R G P D'],
  ['The Bhupali song', 'Your first song, line by line in sargam, then with tabla, then with its words about an evening and its stars.', 'S R G P D'],
  ['Meet Yaman', 'The great evening raag. It adds Ni and a raised Ma, called tivra Ma, to the notes of Bhupali.', 'S R G M# P D N'],
  ['The Yaman song', 'A tune about lamps and a quiet night, first in sargam, then with words.', 'S R G M# P D N'],
  ['Meet Kafi', 'Tender, like a folk song. Ga and Ni are lowered here. They are called komal.', 'S R g M P D n'],
  ['The Kafi song', 'A song of colour and spring, first in sargam, then with words.', 'S R g M P D n'],
  ['Choose your raag', 'You pick the raag you go back to. Then you learn to open it, and sing your first quick run, a taan.', ''],
  ['Shape your performance', 'More runs, a cycle of your own, and the phrase sung three times that ends it all.', ''],
  ['Your first performance', 'You put it together, rest a day, and sing for five minutes.', ''],
].map(([n, r, s, d = 7]) => ({ n, r, s, d }));
LESSONS.forEach((l, i) => { l.a = i ? LESSONS[i - 1].b + 1 : 1; l.b = l.a + l.d - 1; });
const lessonOf = (d) => { const i = LESSONS.findIndex((l) => d <= l.b); return i < 0 ? LESSONS.length - 1 : i; }, dayIn = (d) => d - LESSONS[lessonOf(d)].a + 1, daysIn = (d) => LESSONS[lessonOf(d)].d, daysOf = (i) => Array.from({ length: LESSONS[i].d }, (_, x) => LESSONS[i].a + x);

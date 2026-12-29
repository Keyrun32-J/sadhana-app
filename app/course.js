// Stages 2 to 6: days 15 to 189. Stage 1 is in days.js.
// A line of notes: "S R G:2 / P" is swara:beats, "/" a bar line. Small letters komal, M# tivra Ma, "." low octave, "'" high octave.
// A line that starts with "h:" counts in half beats. Words, where a line has them, are one per note; "-" keeps the vowel going.
const SEMI = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, 'M#': 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
const NAME = { S: 'Sa', r: 're', R: 'Re', g: 'ga', G: 'Ga', M: 'Ma', 'M#': 'Ma', P: 'Pa', d: 'dha', D: 'Dha', n: 'ni', N: 'Ni' };
const SPOKEN = { r: 'komal Re', g: 'komal Ga', 'M#': 'tivra Ma', d: 'komal Dha', n: 'komal Ni' };
// In Hindi and Marathi the same words are shown in Devanagari (dev in RAAG, one syllable for each syllable of words)
const syllables = (words) => { if (LANG !== 'en') for (const r of Object.values(RAAG)) { const i = r.words.indexOf(words); if (i >= 0) return r.dev[i]; } return words; };
const line_ = (str, words) => {
  const half = str.startsWith('h:'), u = half ? .5 : 1, w = syllables(words)?.split(' ').filter((x) => x !== '/'), n = []; let bar = 0, at = 0;
  for (const tok of (half ? str.slice(2) : str).trim().split(/\s+/)) {
    if (tok === '/') { bar++; continue; }
    const [sw, b] = tok.split(':'), base = sw.replace(/['.]/g, ''), oct = sw.endsWith("'") ? 12 : sw.endsWith('.') ? -12 : 0, beats = (+b || 1) * u;
    if (!(base in SEMI)) throw new Error('unknown note ' + tok); n.push({ s: SEMI[base] + oct, k: base, oct, b: beats, at, bar, w: w ? w[n.length] ?? '-' : null }); at += beats;
  }
  return { n, beats: at };
};
// ---- the beat cycles: strokes for every beat, claps (beat numbers from 0) and the wave
const TAAL = {
  Dadra: { n: 6, v: [3, 3], b: ['Dha', 'Dhin', 'Na', 'Dha', 'Tu', 'Na'], clap: [0], wave: 3, bt: .62 },
  Keherwa: { n: 8, v: [4, 4], b: ['Dha', 'Ge', 'Na', 'Tin', 'Na', 'Ka', 'Dhin', 'Na'], clap: [0], wave: 4, bt: .6 },
  Teentaal: { n: 16, v: [4, 4, 4, 4], b: ['Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Dhin', 'Dhin', 'Dha', 'Dha', 'Tin', 'Tin', 'Ta', 'Ta', 'Dhin', 'Dhin', 'Dha'], clap: [0, 4, 12], wave: 8, bt: .68 },
  Rupak: { n: 7, v: [3, 2, 2], b: ['Tin', 'Tin', 'Na', 'Dhin', 'Na', 'Dhin', 'Na'], clap: [3, 5], wave: 0, bt: .62 },
  Jhaptaal: { n: 10, v: [2, 3, 2, 3], b: ['Dhin', 'Na', 'Dhin', 'Dhin', 'Na', 'Tin', 'Na', 'Dhin', 'Dhin', 'Na'], clap: [0, 2, 7], wave: 5, bt: .62 },
  Ektaal: { n: 12, v: [2, 2, 2, 2, 2, 2], b: ['Dhin', 'Dhin', 'DhaGe', 'TiRaKiTa', 'Tu', 'Na', 'Ka', 'Ta', 'DhaGe', 'TiRaKiTa', 'Dhin', 'Na'], clap: [0, 4, 8, 10], wave: [2, 6], bt: .72 }, // two waves
};
const waves = (t) => [].concat(t.wave), and_ = (l) => l.map((x) => x + 1).join(', ').replace(/, (\d+)$/, ' and $1'), clapSay = (name) => `Clap on ${and_(TAAL[name].clap)}. Wave on ${and_(waves(TAAL[name]))}.`;
// ---- the six patterns
const PAT = {
  threes: { t: 'Three by three', taal: 'Dadra', up: ['S R G / R G M', 'G M P / M P D', 'P D N / D N S\''], dn: ['S\' N D / N D P', 'D P M / P M G', 'M G R / G R S'] },
  twos: { t: 'Two of each', taal: 'Keherwa', up: ['S S R R / G G M M', 'P P D D / N N S\' S\''], dn: ['S\' S\' N N / D D P P', 'M M G G / R R S S'] },
  fours: { t: 'Four by four', taal: 'Keherwa', up: ['S R G M / R G M P', 'G M P D / M P D N', 'P D N S\' / S\':4'], dn: ['S\' N D P / N D P M', 'D P M G / P M G R', 'M G R S / S:4'] },
  skips: { t: 'Skip one', taal: 'Teentaal', up: ['S G R M / G P M D / P N D S\' / S\':4'], dn: ['S\' D N P / D M P G / M R G S / S:4'] },
  climb: { t: 'Two steps and a climb', taal: 'Teentaal', up: ['S R S R / G:4 / R G R G / M:4', 'G M G M / P:4 / M P M P / D:4', 'P D P D / N:4 / D N D N / S\':4'], dn: ['S\' N S\' N / D:4 / N D N D / P:4', 'D P D P / M:4 / P M P M / G:4', 'M G M G / R:4 / G R G R / S:4'] },
  grow: { t: 'Grow and come home', taal: 'Keherwa', up: ['S R S:2 / S R G R', 'S:4 / S R G M', 'G R S:2 / S R G M', 'P M G R / S:4'], dn: ['S\' N S\':2 / S\' N D N', 'S\':4 / S\' N D P', 'D N S\':2 / S\' N D P', 'M P D N / S\':4'] },
};
// ---- the three raags. Tunes and phrases are the practice pieces of the riyaz app; the words were written for this course
const RAAG = {
  bhupali: { n: 'Bhupali', set: 'S R G P D', home: 'Ga', aroh: "S R G P D S':2", avaroh: "S' D P G R S:2", pakad: ['G R S D. / S R G:2', 'P G D P / G R S:2'],
    ph: ['S:3 D. S R:2 S:3', 'S R G:3 R S R D. S:3', 'G:2 R G P:2 G:3 R S:2', 'G P D:2 P:2 G:4', 'P G D P:2 G R G:3', "G P D S':4 D P G:2", "S' R' G':2 R' S':2 D:2 S':3", "S' D P:2 G R G P G R S:4"],
    song: ["S' S' D P / G R S R / G:2 P G / D P G:2", "G P D S' / D P G R / G P D P / G R S:2", "G G P:2 / D P D:2 / S':2 S' S' / D R' S':2", "S' R' G' R' / S' S' D P / G P D P / G R S:2"],
    words: ['saan jha bha ii / a ba gaa o / saa re mi / la ka ra', 'su ra ke san / ga ma na ko / jo do dhii re / dhii re -', 'e ka e / ka taa raa / cham ke ga / ga na mein', 'ma na mein jaa / ge gii ta ha / maa re pyaa re / pyaa re -'],
    dev: ['साँ झ भ ई / अ ब गा ओ / सा रे मि / ल क र', 'सु र के सं / ग म न को / जो ड़ो धी रे / धी रे -', 'ए क ए / क ता रा / चम के ग / ग न में', 'म न में जा / गे गी त ह / मा रे प्या रे / प्या रे -'],
    text: ['साँझ भई अब गाओ, सारे मिल कर', 'सुर के संग मन को जोड़ो धीरे धीरे', 'एक एक तारा चमके गगन में', 'मन में जागे गीत हमारे प्यारे प्यारे'], mean: ['Evening has come. Sing now, all together.', 'Join your mind to the note, slowly, slowly.', 'One by one, the stars shine in the sky.', 'Our dear songs wake in the heart.'],
    taan: ["h:S R G P D P G R / S R G R S R G P / G P D S' D P G P / D P G P G R S:2", "h:S' D P G D P G R / P G R S G R S D. / S R G P D S' R' S' / D P G P G R S:2"], tihai: 'h:G P G R S:2 G P G R S:2 G P G R S:12' },
  yaman: { n: 'Yaman', set: 'S R G M# P D N', home: 'Ga', aroh: "N. R G M# D N S':2", avaroh: "S' N D P M# G R S:2", pakad: ['N. R G:2 / R S', 'P M# G R / S:2'],
    ph: ['S:3 N.:2 D. N. R:2 S:3', 'N. R G:3 R:2 N. R S:3', 'G:2 R G M#:2 G:3 R S:2', 'N. R G M# P:3 M# G:3', 'M# D N:2 D P:3 M# G:2', "G M# D N S':4 N R' S':2", "N R' G':3 R' S':2 N D N S':3", "S' N D P:2 M# G:2 R G R:2 S:4"],
    song: ["S' N D P / M# D P M# / G:2 R G / M# G R S", 'N. R G M# / D N D:2 / P:2 M# G / R G R S', "G G M# D / N D N:2 / S':2 S' S' / N R' S':2", "N R' G' R' / S' N D P / M# D P M# / G R S:2"],
    words: ['dii pa ja le / gha ra aan ga / na mein aa / ii rai naa -', 'shaan ta sa ma / ya mein su / ra la ha / raa - e -', 'chaan da cha dhe / ja ba nii / la ga ga / na mein -', 'ma na kaa pan / chhii gii ta su / naa e dhii re / dhii re -'],
    dev: ['दी प ज ले / घ र आँ ग / न में आ / ई रै ना -', 'शां त स म / य में सु / र ल ह / रा - ए -', 'चाँ द च ढ़े / ज ब नी / ल ग ग / न में -', 'म न का पं / छी गी त सु / ना ए धी रे / धी रे -'],
    text: ['दीप जले घर आँगन में, आई रैना', 'शांत समय में सुर लहराए', 'चाँद चढ़े जब नील गगन में', 'मन का पंछी गीत सुनाए धीरे धीरे'], mean: ['Lamps are lit at home. Night has come.', 'In the quiet hour, the note sways.', 'When the moon climbs in the blue sky,', 'the bird of the heart sings, slowly, slowly.'],
    taan: ['h:N. R G M# G R S:2 / N. R G M# P M# G R / G M# D N D P M# G / M# P M# G R G R S', "h:S' N D P M# G M# D / N D P M# G R G M# / N. R G M# D N R' S' / N D P M# G R S:2"], tihai: 'h:G M# G R S:2 G M# G R S:2 G M# G R S:12' },
  kafi: { n: 'Kafi', set: 'S R g M P D n', home: 'Pa', aroh: "S R g M P D n S'", avaroh: "S' n D P M g R S", pakad: ['S S R R / g g M M', 'P:4'],
    ph: ['S:3 R g:2 R S:3', 'n.:2 S R g:2 M g R:2 S:2', 'R g M P:3 M P:2 g R:2', 'M P D n D P:3 M P:3', 'P:2 M g:2 R g M P:3', "M P D n S':4 n D P:2", "S' R' g' R' S':3 n D n S':2", "S' n D P:2 M P g:2 R:2 S:4"],
    song: ['S S R R / g g M M / P:2 M P / D P g R', 'R g M P / D n D P / M P g R / M g R S', "M M P D / n n S':2 / S':2 R' S' / n D P:2", "R' g' R' S' / n D P M / P D M P / g:2 R S"],
    words: ['ran ga bha rii / ri tu aa ii / sa khii rii / khe lo ho rii', 'phuu la khi le / hain daa lii daa / lii chhaa ii ha / ri yaa lii -', 'dho la ba je / au ra paa / ya la chha / ma ke -', 'gaa o mi la / ke phaa gu na / ke sun da ra / gii ta -'],
    dev: ['रं ग भ री / ऋ तु आ ई / स खी री / खे लो हो री', 'फू ल खि ले / हैं डा ली डा / ली छा ई ह / रि या ली -', 'ढो ल ब जे / औ र पा / य ल छ / म के -', 'गा ओ मि ल / के फा गु न / के सुं द र / गी त -'],
    text: ['रंग भरी ऋतु आई सखी री, खेलो होरी', 'फूल खिले हैं डाली डाली, छाई हरियाली', 'ढोल बजे और पायल छमके', 'गाओ मिल के फागुन के सुंदर गीत'], mean: ['The season of colour is here, my friend. Play Holi.', 'Flowers open on every branch. All is green.', 'The drum plays and anklets ring.', 'Sing together the lovely songs of spring.'],
    taan: ['h:S R g M P M g R / S R g M P D P M / P D n D P M g R / M P M g R g R S', "h:S' n D P M P D n / D P M g R g M P / M P D n S' R' S' n / D P M P g R S:2"], tihai: 'h:g M g R S:2 g M g R S:2 g M g R S:12' },
};
const TUNES = { three: ['S R G R / S:4'], five: ['S R G M / P:2 M G', 'R G M G / R:2 S:2'], eight: ["S R G P / S':2 N D", 'P M G M / R:2 S:2'] };

// ---- building blocks. A step has kind k, minutes m, heading h and what the app says
const ph = (h, say, L, o = {}) => ({ k: 'phrase', h, say, L, bt: 1, how: 'names', ...o });
const quiz = (kind, h, say, opts, o = {}) => ({ k: 'quiz', kind, h, say, opts, ...o });
const taal = (name, h, say, o = {}) => ({ k: 'taal', taal: name, h, say, ...o });
const ladder = (set, h, say, o = {}) => ({ k: 'ladder', set, h, say, ...o });
const SAS = [['aa', 'Sing Sa. Easy and plain.'], ['open', 'Hum first, then open to aa.'], ['swell', 'Soft, full, soft. The note stays.'], ['vowels', 'Aa, ee, oo. Only the mouth moves.'], ['saa', 'Sing its name: Saa.'], ['alone', 'The sound will go away. Keep Sa steady.'], ['slide', 'Up to Re, like a swing, and home.']];
const COURSE = []; // {t title, end what was gained, s() the steps}
const day = (t, end, warm, idea, use, last) => COURSE.push({ t, end, s: (n) => [sing(2, 5, 6, SAS[n % 7][0], 'Your Sa', SAS[n % 7][1]), { ...warm, m: 2 }, { ...idea, m: 3 }, { ...use, m: 2 }, { ...last, m: 1 }] });
const easy = (t, list, set, last, end = 'Rest is part of singing. Well done this week.') => COURSE.push({ t, end, s: () => [settle('Today is light.'), { k: 'pick', m: 4, h: 'Your favourite', say: 'Choose something you enjoy.', list }, ladder(set, 'Wander freely', 'Move between these notes as you like.', { m: 3 }), { ...last, m: 2 }] });
const gate = (t, end, warm, g, back) => COURSE.push({ t, end, s: (n) => [sing(2, 5, 6, 'open', 'Your Sa', 'Hum first, then open to aa.'), { ...warm, m: 2 }, { k: 'gate', m: 3, ...g }, { k: 'rec', m: 2, h: 'Record it', say: 'Sing it once more, for yourself.', id: n, what: g.what }, { k: 'play', m: 1, h: 'Then and now', say: 'Hear how far you have come.', ids: [back, n] }] });
const again = 'Sing it together with the harmonium.';

// ---- stage 2: the seven notes, days 15 to 35
{
  const t3 = ph('Your tune', again, TUNES.three, { both: 1 }), t5 = ph('Your tune', again, TUNES.five, { both: 1 }), t8 = ph('Your tune', again, TUNES.eight, { both: 1 });
  const sr = ph('Warm up', 'Sa, Re, Sa. Land softly.', ['S:2 R:2 S:2']), srg = ph('Warm up', 'Three notes, up and home.', ['S R G / G R S']), srgm = ph('Warm up', 'Walk up to Ma and home.', ['S R G M / G R S:2']), five = ph('Warm up', 'Walk up to Pa and home.', ['S R G M P:2', 'P M G R S:2']), low = ph('Warm up', 'Up to Dha and home.', ['S R G M / P D P:2', 'P M G R / S:4']);
  day('Two notes', 'You can step from Sa to Re and back.', sr, ph('Re', 'Re is one small step above Sa.', ['S:3 R:3', 'R:3 S:3', 'S:2 R:2 S:3']), ph('Practise it', 'The same step, on aa.', ['S:2 R:2 S:3'], { how: 'aa' }), t3);
  day('Three notes', 'Sa, Re, Ga: you can climb and come home.', sr, ph('Ga', 'One more step. Ga is bright and open.', ['S R G:3', 'G R S:3', 'S R G R S:2']), ph('Practise it', 'Up and down in one breath.', ['S R G R S:2'], { how: 'aa' }), t3);
  day('Straight to Ga', 'You can find Ga without climbing.', srg, ph('A small jump', 'Think of Re, but do not sing it.', ['S R G:3', 'S:2 G:3', 'G:2 S:3']), ph('Practise it', 'Jump up, walk down.', ['S:2 G:2 / R S:2'], { how: 'aa' }), t3);
  day('Small walks', 'Three notes can already make many tunes.', srg, ph('Turn around', 'Listen to where the line turns.', ['S R G R / G R S:2', 'R G R S / R:2 S:2', 'G R G R / S:4']), ph('Practise it', 'The same lines, on aa.', ['S R G R / G R S:2', 'G R G R / S:4'], { how: 'aa' }), t3);
  day('Sing it back', 'You can copy a line after one hearing.', srg, ph('New lines', 'Listen once. Then sing what you heard.', ['S G R S', 'R G S:2', 'G S R S', 'S R S G R S']), ladder('S R G', 'Your own line', 'Make a tune from Sa, Re and Ga. End on Sa.'), t3);
  day('Which note is it?', 'Your ear knows three notes by name.', srg, quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G']), ph('Practise it', 'Now sing them.', ['S R G R S:2', 'S:2 G:2 / R S:2']), t3);
  easy('An easy day', [srg, ph('Straight to Ga', 'Think of Re, but do not sing it.', ['S:2 G:3', 'G:2 S:3'])], 'S R G', t3);
  day('Ma', 'You have met Ma, close above Ga.', srg, ph('Ma', 'Ma sits very close to Ga. A tiny step.', ['G:2 M:3', 'M:2 G:3', 'S R G M:3', 'M G R S:3']), ph('Practise it', 'Up to Ma and home.', ['S R G M / G R S:2'], { how: 'aa' }), t3);
  day('Pa, the second home', 'Sa and Pa: the two notes that never change.', srgm, ph('Pa', 'Pa feels settled, like a friend of Sa.', ['S:3 P:4', 'P:3 S:4']), ph('Practise it', 'Find Pa, and rest there.', ['S:2 P:4', 'P:2 S:4'], { how: 'aa' }), t3);
  day('Walk to Pa', 'You can walk five notes up and down.', srgm, ph('Five steps', 'One step at a time. No hurry.', ['S R G M P:3', 'P M G R S:3']), ph('Practise it', 'Up and home, on aa.', ['S R G M / P:4', 'P M G R / S:4'], { how: 'aa' }), t5);
  day('Do not rush past Ma', 'Ma has its own clear place now.', five, ph('Around Ma', 'Land on Ma with care, then move on.', ['G M P:2 / M G:2', 'P M G:2 / M P:2', 'M:2 G R / S:4']), ph('Practise it', 'Listen for Ma as you pass.', ['S R G M / P M G:2', 'M G R:2 / S:4'], { how: 'aa' }), t5);
  day('Longer jumps', 'You can jump between Sa, Ga and Pa.', five, ph('Sa, Ga, Pa', 'Hear the next note before you sing it.', ['S G P:3', 'P G S:3', 'S:2 P:2 / G:2 S:2']), ph('Practise it', 'The same jumps, on aa.', ['S G P G / S:4'], { how: 'aa' }), t5);
  day('Name five notes', 'Your ear knows five notes.', five, quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G', 'M', 'P']), ph('Sing it back', 'Listen once, then sing.', ['S P M G / R:2 S:2', 'G M P G / R:2 S:2']), t5);
  easy('An easy day', [five, ph('Longer jumps', 'Hear the next note before you sing it.', ['S G P:3', 'P G S:3']), t5], 'S R G M P', t5);
  day('Dha', 'You have climbed above Pa.', five, ph('Dha', 'One warm step above Pa.', ['P:2 D:3', 'D:2 P:3', 'G M P D:3', 'D P M G:3']), ph('Practise it', 'Up to Dha and home.', ['S R G M / P D P:2', 'P M G R / S:4'], { how: 'aa' }), t5);
  day('Ni', 'Ni leans toward the high Sa. You can feel it.', low, ph('Ni', 'Ni wants to go up. Let it lean, and hold it.', ['P D N:3', 'N D P:3', "D N S':3"]), ph('Practise it', 'Sing gently up here.', ["P D N S'", "S' N D P"], { how: 'aa' }), t5);
  day('Sa again, higher', 'The same note, one floor up.', low, ph('High Sa', "High Sa is Sa again. If it feels tight, sing the line lower.", ["S:2 P:2 S':3", "S':2 P:2 S:3", "P D N S':3"]), ph('Practise it', 'Sing it lightly.', ["S:2 S':3", "S':2 S:3"], { how: 'aa' }), t8);
  day('The whole way up', 'You can climb all seven notes.', low, ph('Up', 'Every step the same care.', ['S R G M', "P D N S'", "S R G M / P D N S'"]), ph('Practise it', 'All the way, slowly.', ["S R G M / P D N S':2"]), t8);
  day('The whole way down', 'Coming down is harder, and you did it.', ph('Warm up', 'Up the scale.', ["S R G M / P D N S':2"]), ph('Down', 'Do not let the notes sink as you come down.', ["S' N D P", 'M G R S', "S' N D P / M G R S"]), ph('Practise it', 'All the way home.', ["S' N D P / M G R S:2"]), t8);
  day('Up and down on aa', 'Seven notes, one open sound.', ph('Warm up', 'Say the names.', ["S R G M / P D N S'", "S' N D P / M G R S"]), ph('On aa', 'Think the names. Sing aa.', ["S R G M / P D N S'", "S' N D P / M G R S"], { how: 'aa' }), quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', ['S', 'R', 'G', 'M', 'P', 'D', 'N']), t8);
  gate('Your seven notes', 'You have all seven notes.', ph('Warm up', 'Up and down, easily.', ["S R G M / P D N S'", "S' N D P / M G R S"]), { h: 'The scale, up and down', say: 'Sing all seven notes, in tune with the tanpura.', L: ["S R G M / P D N S'", "S' N D P / M G R S"], bt: .85, what: 'Sing the scale up and down, twice.' }, 7);
}
// ---- stage 3: patterns and beat, days 36 to 70
{
  const P = (k, d = 'both') => (d === 'up' ? PAT[k].up : d === 'dn' ? PAT[k].dn : [...PAT[k].up, ...PAT[k].dn]), scale = ph('Warm up', 'The scale, up and down.', ["S R G M / P D N S'", "S' N D P / M G R S"]);
  const tn = ph('Your tune', again, TUNES.eight, { both: 1 }), td = ph('With tabla', 'Your tune, with the tabla.', TUNES.eight, { both: 1, taal: 'Keherwa', bt: .6 });
  const pat = (k, h, say, d, o = {}) => ph(h, say, P(k, d), { bt: .62, ...o }), wt = (k, h, say, d, o = {}) => pat(k, h, say, d, { taal: PAT[k].taal, bt: TAAL[PAT[k].taal].bt, ...o }), w = (k, d) => pat(k, 'Warm up', PAT[k].t + '.', d);
  day('Three by three', 'Your first pattern has begun.', scale, pat('threes', 'Climb in threes', 'Three notes, then start one note higher.', 'up', { bt: .75 }), pat('threes', 'Practise it', 'A little faster.', 'up'), tn);
  day('Threes, coming down', 'You know the pattern both ways.', w('threes', 'up'), pat('threes', 'Down in threes', 'Three down, then start one note lower.', 'dn', { bt: .75 }), pat('threes', 'Practise it', 'A little faster.', 'dn'), tn);
  day('Up and down in threes', 'One pattern, all the way there and back.', scale, pat('threes', 'Both ways', 'Let the pattern carry you.'), pat('threes', 'Practise it', 'Now on aa.', 'both', { how: 'aa' }), tn);
  day('Dadra, six beats', 'You can keep Dadra.', w('threes', 'up'), taal('Dadra', 'A cycle of six', 'Clap on 1. Wave your hand on 4.'), taal('Dadra', 'Practise it', 'Each drum sound has a name. Say it with the tabla.', { speak: 1 }), tn);
  day('Threes with the tabla', 'You sang with the tabla for the first time.', taal('Dadra', 'Warm up', 'Clap on 1. Wave on 4.'), wt('threes', 'With Dadra', 'Each group of three fits half the cycle.', 'up'), wt('threes', 'Practise it', 'Now the way down.', 'dn'), tn);
  day('Threes on aa', 'The pattern lives in your voice now, not in the names.', w('threes'), wt('threes', 'With Dadra, on aa', 'Think the names. Sing aa.', 'both', { how: 'aa' }), taal('Dadra', 'Practise it', 'Clap, and hum the pattern softly.'), tn);
  easy('An easy day', [scale, w('threes'), taal('Dadra', 'Dadra', 'Clap on 1. Wave on 4.')], 'S R G M P D N', tn);
  day('Two of each', 'A new pattern, clear and even.', scale, pat('twos', 'Sing each note twice', 'Touch each note again, gently. No push.'), pat('twos', 'Practise it', 'Now on aa. Let each note have its own start.', 'both', { how: 'aa' }), tn);
  day('Keherwa, eight beats', 'You can keep Keherwa. You know it from many songs.', w('twos', 'up'), taal('Keherwa', 'A cycle of eight', 'Clap on 1. Wave on 5.'), taal('Keherwa', 'Practise it', 'Each drum sound has a name. Say it with the tabla.', { speak: 1 }), td);
  day('Twos with the tabla', 'Voice and tabla, together.', taal('Keherwa', 'Warm up', 'Clap on 1. Wave on 5.'), wt('twos', 'With Keherwa', 'Eight notes fill one cycle.'), wt('twos', 'Practise it', 'The same, on aa.', 'both', { how: 'aa' }), td);
  day('Four by four', 'Longer groups, same calm.', w('twos'), pat('fours', 'Climb in fours', 'Four notes, then start one note higher.', 'up', { bt: .75 }), pat('fours', 'Practise it', 'A little faster.', 'up'), td);
  day('Fours, coming down', 'You know three patterns.', w('fours', 'up'), pat('fours', 'Down in fours', 'Keep the last note of each four in tune.', 'dn', { bt: .75 }), pat('fours', 'Practise it', 'There and back.'), td);
  day('Fours with the tabla', 'The beat holds you, so your voice can relax.', taal('Keherwa', 'Warm up', 'Clap on 1. Wave on 5.'), wt('fours', 'With Keherwa', 'Two groups fill one cycle.'), wt('fours', 'Practise it', 'The same, on aa.', 'both', { how: 'aa' }), td);
  easy('An easy day', [w('threes'), w('twos'), w('fours'), taal('Keherwa', 'Keherwa', 'Clap on 1. Wave on 5.')], 'S R G M P D N', td);
  day('Skip one', 'Jumps are getting easier.', w('threes'), pat('skips', 'Over one, and back', 'Jump over a note, then step back.', 'up', { bt: .85 }), pat('skips', 'Practise it', 'Hear the next note before you jump.', 'up'), td);
  day('Skips, coming down', 'You can jump both ways.', w('skips', 'up'), pat('skips', 'Down over one', 'Jump down, then step back up.', 'dn', { bt: .85 }), pat('skips', 'Practise it', 'There and back.'), td);
  day('Teentaal, sixteen beats', 'You have met the most used cycle of all.', w('twos'), taal('Teentaal', 'A cycle of sixteen', 'Clap on 1, 5 and 13. Wave on 9.'), taal('Teentaal', 'Practise it', 'Once more. Feel beat 1 arrive.'), td);
  day('Find the way back to 1', 'You can feel where the cycle comes home.', w('skips'), taal('Teentaal', 'Say the drum sounds', 'On 9 the deep drum rests. Listen for it.', { speak: 1 }), taal('Teentaal', 'Practise it', 'Clap on 1, 5 and 13. Wave on 9.'), td);
  day('Skips with the tabla', 'Sixteen beats, and you landed with them.', taal('Teentaal', 'Warm up', 'Clap on 1, 5 and 13. Wave on 9.'), wt('skips', 'With Teentaal', 'One line fills one cycle.'), wt('skips', 'Practise it', 'Now on aa.', 'both', { how: 'aa' }), td);
  day('A little faster', 'Quick, and still in tune.', w('fours'), pat('threes', 'Threes, quicker', 'Small, light notes. Stay easy.', 'both', { bt: .5 }), pat('twos', 'Twos, quicker', 'If it feels tight, slow down.', 'both', { bt: .5 }), td);
  easy('An easy day', [w('threes'), w('fours'), w('skips'), taal('Teentaal', 'Teentaal', 'Clap on 1, 5 and 13. Wave on 9.')], 'S R G M P D N', td);
  // a week without anything new: each beat cycle again, by hand, by voice and by ear
  day('Dadra, once more', 'Six beats, and your hand knows them.', w('threes'), taal('Dadra', 'Six beats by hand', 'Clap on 1. Wave on 4.'), wt('threes', 'Practise it', 'Threes with Dadra.'), tn);
  day('Keherwa, once more', 'Eight beats, without counting.', w('twos'), taal('Keherwa', 'Eight beats by hand', 'Clap on 1. Wave on 5.'), wt('twos', 'Practise it', 'Twos with Keherwa.'), td);
  day('Teentaal, once more', 'Sixteen beats, and you came home on time.', w('skips'), taal('Teentaal', 'Sixteen beats by hand', 'Clap on 1, 5 and 13. Wave on 9.'), wt('skips', 'Practise it', 'Skips with Teentaal.'), td);
  day('Speak like a tabla', 'You can say all three cycles.', taal('Dadra', 'Dadra, spoken', 'Say each drum sound, right with the tabla.', { speak: 1 }), taal('Teentaal', 'Teentaal, spoken', 'Sixteen sounds. On 9 the deep drum rests.', { speak: 1 }), taal('Keherwa', 'Keherwa, spoken', 'Eight sounds, light and even.', { speak: 1 }), td);
  day('Which cycle is it?', 'You can tell three cycles apart by ear.', taal('Teentaal', 'Warm up', 'Clap on 1, 5 and 13. Wave on 9.'), quiz('taal', 'Name the cycle', 'Dadra has 6 beats, Keherwa 8, Teentaal 16. Which one do you hear?', ['Dadra', 'Keherwa', 'Teentaal']), wt('twos', 'Practise it', 'Now sing with Keherwa.'), td);
  day('Sing, and feel beat 1', 'Your voice and the tabla meet on beat 1.', taal('Keherwa', 'Warm up', 'Clap on 1. Wave on 5.'), wt('fours', 'Fours with Keherwa', 'Clap beat 1 with your hand as you sing.'), wt('threes', 'Practise it', 'Threes with Dadra, on aa.', 'both', { how: 'aa' }), td);
  easy('An easy day', [taal('Dadra', 'Dadra', 'Clap on 1. Wave on 4.'), taal('Keherwa', 'Keherwa', 'Clap on 1. Wave on 5.'), taal('Teentaal', 'Teentaal', 'Clap on 1, 5 and 13. Wave on 9.')], 'S R G M P D N', td, 'Three cycles are at home in you now.');
  day('Two steps and a climb', 'A pattern with a rest inside it.', w('threes'), pat('climb', 'Rock, then climb', 'Sa Re, Sa Re, and up to Ga. Hold it.', 'up', { bt: .6 }), pat('climb', 'Practise it', 'Hold each long note until the next line.', 'up'), td);
  day('Climb, coming down', 'You know five patterns.', w('climb', 'up'), pat('climb', 'Rock, then step down', 'The same shape, going home.', 'dn'), pat('climb', 'Practise it', 'On aa.', 'dn', { how: 'aa' }), td);
  day('Climb with the tabla', 'Long notes and short ones, all in time.', taal('Teentaal', 'Warm up', 'Clap on 1, 5 and 13. Wave on 9.'), wt('climb', 'With Teentaal', 'Each long note lasts four beats.', 'up'), wt('climb', 'Practise it', 'The way down.', 'dn'), td);
  day('Grow and come home', 'All six patterns are yours.', w('fours'), pat('grow', 'One more each time', 'Go one note further, then come home to Sa.', 'up'), pat('grow', 'Practise it', 'Start from the high Sa.', 'dn'), td);
  day('Grow with the tabla', 'Home on Sa, home on the beat.', w('grow', 'up'), wt('grow', 'With Keherwa', 'Sa comes back again and again.', 'up'), wt('grow', 'Practise it', 'From the high Sa.', 'dn'), td);
  day('Two patterns in time', 'Tomorrow you sing these two once more.', w('twos'), wt('twos', 'Twos with Keherwa', 'Easy and even.'), wt('fours', 'Fours with Keherwa', 'Easy and even.'), td);
  gate('Your patterns, in time', 'Your voice can follow a pattern and a beat together.', w('threes'), { h: 'Two patterns with the tabla', say: 'Twos, then fours. Clap the 1 with your hand if you like.', L: [...PAT.twos.up, ...PAT.twos.dn, ...PAT.fours.up, ...PAT.fours.dn], taal: 'Keherwa', bt: .6, what: 'Sing two of your patterns, up and down.' }, 35);
}
// ---- shared by the raag stages
const kin = (k) => {
  const r = RAAG[k], T = { taal: 'Teentaal', bt: .68 }, joined = (a, b) => [r.song[a], r.song[b]];
  return {
    r, scale: ph('Warm up', `${r.n}, up and down.`, [r.aroh, r.avaroh]), pakad: ph('Warm up', `The phrase that says ${r.n}.`, r.pakad, { bt: .66 }),
    phrases: (a, b, h, say, o) => ph(h, say, r.ph.slice(a, b), { bt: .62, ...o }), names: (i, h, say, o) => ph(h, say, i.map((x) => r.song[x]), { bt: .8, ...o }), tabla: (i, h, say, o) => ph(h, say, i.map((x) => r.song[x]), { ...T, ...o }),
    words: (i, h, say, o) => ph(h, say, i.map((x) => [r.song[x], r.words[x], r.text[x], r.mean[x]]), { bt: .8, how: 'words', ...o }), wt: (i, h, say, o) => ph(h, say, i.map((x) => [r.song[x], r.words[x], r.text[x], r.mean[x]]), { ...T, how: 'words', ...o }),
    free: (h, say, o) => ladder(r.set, h, say, { raag: k, ...o }), joined, last: (i, how) => ph('Your song', again, i.map((x) => (how === 'words' ? [r.song[x], r.words[x], r.text[x], r.mean[x]] : r.song[x])), { ...T, both: 1, how: how || 'names' }),
  };
};
const tune8 = ph('Your tune', again, TUNES.eight, { both: 1, taal: 'Keherwa', bt: .6 });
const patW = (k) => ph('Warm up', PAT[k].t + '.', [...PAT[k].up, ...PAT[k].dn], { bt: .62 });
// ---- stage 4: Bhupali, days 71 to 112
{
  const B = kin('bhupali'), { r } = B;
  day('Five notes, one mood', 'You have met your first raag.', patW('twos'), ph('Bhupali, going up', 'A raag is a family of notes with its own mood. Bhupali leaves out Ma and Ni.', ['S R G:3', "G P D S':2", r.aroh]), ph('Practise it', 'Step over Ma. Step over Ni.', [r.aroh]), tune8);
  day('Bhupali, coming down', 'You know its road, both ways.', ph('Warm up', 'Going up.', [r.aroh]), ph('Going down', 'From Dha to Pa, then straight to Ga.', ["S' D P:3", 'P G R S:2', r.avaroh]), ph('Practise it', 'There and back.', [r.aroh, r.avaroh]), tune8);
  day('Up and down on aa', 'Five notes, no names, still clear.', B.scale, ph('On aa', 'Think the names. Sing aa.', [r.aroh, r.avaroh], { how: 'aa' }), quiz('note', 'Name the note', 'Which note of Bhupali is it?', ['S', 'R', 'G', 'P', 'D']), tune8);
  day('Ga is its heart', 'You know where Bhupali likes to rest.', B.scale, ph('Rest on Ga', 'Come to Ga from below and from above. Stay.', ['S R G:4', 'P G:4', 'D P G:4', 'G R S:3']), ladder('S R G P D', 'Your own line', 'Wander, and keep coming back to Ga.', { raag: 'bhupali' }), tune8);
  day('The phrase that says Bhupali', 'Anyone who knows raags would now name yours.', B.scale, ph('The signature', 'Every raag has a phrase that gives it away.', r.pakad, { bt: .75 }), ph('Practise it', 'On aa, a little freer.', r.pakad, { how: 'aa', bt: .66 }), tune8);
  day('Is it Bhupali?', 'Your ear knows Bhupali from the plain scale.', B.pakad, quiz('israag', 'Listen for the missing notes', 'Bhupali has no Ma and no Ni. Is this Bhupali?', ['Bhupali', 'Another line']), ph('Practise it', 'Now sing the real one.', r.pakad, { bt: .66 }), tune8);
  easy('An easy day', [B.scale, B.pakad, patW('grow')], r.set, tune8);
  day('Slow phrases, one and two', 'You have begun to unfold the raag.', B.pakad, B.phrases(0, 2, 'Near Sa', 'Slowly. This is how a singer opens a raag.'), B.phrases(0, 2, 'Practise it', 'On aa.', { how: 'aa' }), tune8);
  day('Slow phrases, three and four', 'The middle of the raag is open.', B.phrases(0, 2, 'Warm up', 'Near Sa.'), B.phrases(2, 4, 'Up to Pa and Dha', 'Rest where the line rests.'), B.phrases(2, 4, 'Practise it', 'On aa.', { how: 'aa' }), tune8);
  day('Slow phrases, five and six', 'You reached the high Sa, slowly.', B.phrases(2, 4, 'Warm up', 'The middle of the raag.'), B.phrases(4, 6, 'Up to the high Sa', 'Stay soft as you rise.'), B.phrases(4, 6, 'Practise it', 'On aa.', { how: 'aa' }), tune8);
  day('Slow phrases, seven and eight', 'Eight phrases: a small alaap of your own.', B.phrases(4, 6, 'Warm up', 'Rising.'), B.phrases(6, 8, 'The top, and home', 'Touch the top lightly. Then come all the way home.'), B.phrases(6, 8, 'Practise it', 'On aa.', { how: 'aa' }), tune8);
  day('One long breath of Bhupali', 'You joined the phrases into one story.', B.pakad, B.phrases(0, 8, 'All eight', 'From low to high, and home again.', { how: 'aa' }), B.free('Your turn', 'Use phrases you remember. End on Sa.'), tune8);
  day('Which note comes back?', 'You listen like a singer now.', B.phrases(0, 4, 'Warm up', 'The first four.'), quiz('note', 'Name the note', 'Which note of Bhupali is it?', ['S', 'R', 'G', 'P', 'D']), B.free('Your turn', 'Start low. Rise slowly. Come home.'), tune8);
  easy('An easy day', [B.pakad, B.phrases(0, 4, 'First phrases', 'Slowly.'), B.phrases(4, 8, 'Higher phrases', 'Slowly.')], r.set, tune8);
  day('The song, line one', 'Your first song has begun.', B.pakad, B.names([0], 'Line one, in note names', 'It starts from the high Sa and comes down to Ga.'), B.names([0], 'Practise it', 'A little faster.', { bt: .7 }), tune8);
  day('The song, line two', 'You know the first half.', B.names([0], 'Warm up', 'Line one.'), B.names([1], 'Line two', 'It climbs, then comes home.'), B.names([1], 'Practise it', 'A little faster.', { bt: .7 }), tune8);
  day('Two lines together', 'The first part of a song is called the sthayi. You have it.', B.scale, B.names([0, 1], 'Line one, then two', 'Sing one, then the other.'), B.names([0, 1], 'Practise it', 'Both together, with the harmonium.', { both: 1, bt: .7 }), tune8);
  day('With Teentaal', 'You sang a song with the tabla.', taal('Teentaal', 'Warm up', 'Clap on 1, 5 and 13. Wave on 9.'), B.tabla([0, 1], 'The sthayi with tabla', 'Each line is one cycle. Begin on beat 1.'), B.tabla([0, 1], 'Practise it', 'All together.', { both: 1 }), tune8);
  day('The sthayi on aa', 'The tune stands without its names.', B.pakad, B.tabla([0, 1], 'On aa', 'Think the names. Sing aa.', { how: 'aa' }), B.tabla([0, 1], 'Practise it', 'All together.', { both: 1 }), B.last([0, 1]));
  day('From memory', 'You carry half a song in your head.', B.phrases(0, 4, 'Warm up', 'Slow phrases.'), B.tabla([0, 1], 'Without the harmonium', 'One hearing. Then the tabla and you.', { solo: 1 }), B.free('Your turn', 'Wander before the song, as singers do.'), B.last([0, 1]));
  easy('An easy day', [B.last([0, 1]), B.pakad, B.phrases(0, 8, 'Slow phrases', 'As slow as you like.')], r.set, B.last([0, 1]));
  day('The song, line three', 'The second part of a song, the antara, goes higher.', B.names([0, 1], 'Warm up', 'The sthayi.'), B.names([2], 'Line three', 'It climbs to the high Sa. Stay light.'), B.names([2], 'Practise it', 'A little faster.', { bt: .7 }), B.last([0, 1]));
  day('The song, line four', 'You know every line.', B.names([2], 'Warm up', 'Line three.'), B.names([3], 'Line four', 'It touches the top, then walks home.'), B.names([3], 'Practise it', 'A little faster.', { bt: .7 }), B.last([0, 1]));
  day('The antara together', 'Sthayi and antara: both are yours.', B.scale, B.names([2, 3], 'Line three, then four', 'Sing one, then the other.'), B.names([2, 3], 'Practise it', 'Both together, with the harmonium.', { both: 1, bt: .7 }), B.last([0, 1]));
  day('The antara with Teentaal', 'High notes, steady beat.', taal('Teentaal', 'Warm up', 'Clap on 1, 5 and 13. Wave on 9.'), B.tabla([2, 3], 'With tabla', 'Begin on beat 1.'), B.tabla([2, 3], 'Practise it', 'All together.', { both: 1 }), B.last([0, 1]));
  day('The whole tune', 'A whole song, in note names.', B.pakad, B.tabla([0, 1, 2, 3], 'Four lines', 'The sthayi, then the antara.'), B.tabla([0, 1, 2, 3, 0], 'Practise it', 'After the antara, singers return to line one.', { both: 1 }), B.last([0, 1]));
  day('The whole tune, from memory', 'You know it by heart.', B.phrases(0, 4, 'Warm up', 'Slow phrases.'), B.tabla([0, 1, 2, 3], 'Without the harmonium', 'One hearing of each line. Then the tabla and you.', { solo: 1 }), B.tabla([0, 1, 2, 3], 'Practise it', 'All together.', { both: 1 }), B.last([2, 3]));
  easy('An easy day', [B.last([0, 1, 2, 3]), B.pakad, patW('skips')], r.set, B.last([0, 1]));
  day('Words for line one', 'Now the song speaks.', B.tabla([0], 'Warm up', 'Line one in note names.'), B.words([0], 'Say it, then sing it', 'The same tune, now with words.'), B.words([0], 'Practise it', 'Keep each vowel open and long.', { bt: .7 }), B.last([0, 1]));
  day('Words for line two', 'You can sing the sthayi in words.', B.words([0], 'Warm up', 'Line one.'), B.words([1], 'Line two', 'Slowly, slowly: that is what it says.'), B.words([0, 1], 'Practise it', 'Both lines.', { bt: .7 }), B.last([0, 1]));
  day('The sthayi with tabla', 'Words, tune and beat together.', B.pakad, B.wt([0, 1], 'With Teentaal', 'Begin on beat 1.'), B.wt([0, 1], 'Practise it', 'All together.', { both: 1 }), B.last([0, 1], 'words'));
  day('Words for line three', 'The stars are out.', B.wt([0, 1], 'Warm up', 'The sthayi.'), B.words([2], 'Line three', 'Light and high.'), B.words([2], 'Practise it', 'Keep each vowel open.', { bt: .7 }), B.last([0, 1], 'words'));
  day('Words for line four', 'You have every word.', B.words([2], 'Warm up', 'Line three.'), B.words([3], 'Line four', 'From the top, home to Sa.'), B.words([2, 3], 'Practise it', 'Both lines.', { bt: .7 }), B.last([0, 1], 'words'));
  day('The antara with tabla', 'All that is left is to enjoy it.', B.pakad, B.wt([2, 3], 'With Teentaal', 'Begin on beat 1.'), B.wt([2, 3], 'Practise it', 'All together.', { both: 1 }), B.last([0, 1], 'words'));
  easy('An easy day', [B.last([0, 1], 'words'), B.last([2, 3], 'words'), B.phrases(0, 8, 'Slow phrases', 'As slow as you like.')], r.set, B.last([0, 1], 'words'));
  day('The whole song', 'You sang a whole song with words.', B.pakad, B.wt([0, 1, 2, 3], 'Four lines', 'The sthayi, then the antara.'), B.wt([0, 1, 2, 3, 0], 'Practise it', 'And back to line one.', { both: 1 }), B.last([0, 1], 'words'));
  day('Begin with an alaap', 'This is how a performance opens.', B.phrases(0, 8, 'Warm up', 'Slow phrases, on aa.', { how: 'aa' }), B.free('Open the raag', 'Start near Sa. Rise slowly. Take your time.'), B.wt([0, 1], 'Then the song', 'Let the tabla bring you in.', { both: 1 }), B.last([0, 1], 'words'));
  day('Less help', 'You do not need the harmonium to find your way.', B.wt([0, 1], 'Warm up', 'The sthayi.'), B.wt([0, 1, 2, 3], 'Without the harmonium', 'One hearing of each line. Then the tabla and you.', { solo: 1 }), B.wt([0, 1, 2, 3], 'Practise it', 'All together.', { both: 1 }), B.last([0, 1], 'words'));
  day('Listen for tuning', 'Small care makes a big difference.', B.scale, ph('The hard places', 'Dha to Ga, and the step to high Sa.', ['D P G:3', 'S\' D P G:2', "G P D S':3", "D R' S':3"], { bt: .7 }), B.wt([2, 3], 'Practise it', 'Now in the song.'), B.last([0, 1], 'words'));
  day('Sing it to someone', 'A song is for sharing.', B.pakad, B.wt([0, 1, 2, 3], 'Get ready', 'Once more, line by line.'), B.wt([0, 1, 2, 3, 0], 'Sing it to someone', 'A friend, a parent, or the window. Smile.', { both: 1 }), B.last([0, 1], 'words'));
  day('A calm rehearsal', 'Tomorrow you sing it whole.', B.phrases(0, 4, 'Warm up', 'Slow phrases.'), B.wt([0, 1, 2, 3], 'The whole song', 'Easy. Nothing to prove.', { both: 1 }), B.free('Your turn', 'End today in your own way, on Sa.'), B.last([0, 1], 'words'));
  gate('Your first song', 'You can sing a song in a raag, with tabla.', B.pakad, { h: 'The whole song, with tabla', say: 'Four lines. Begin on beat 1.', L: r.song.map((x, i) => [x, r.words[i], r.text[i], r.mean[i]]), taal: 'Teentaal', bt: .68, how: 'words', what: 'Sing your Bhupali song.' }, 70);
}
// ---- stage 5: Yaman and Kafi, days 113 to 168
const LEARN = {
  yaman: { open: [['The missing two', 'Yaman takes the five notes of Bhupali and adds two.', 'Tivra Ma', 'Bhupali left out Ma and Ni. Yaman brings them back, with Ma raised high.', ['G M# P:3', 'P M# G:3', 'G M#:3'], 'You have sung tivra Ma.'],
      ['Ma or tivra Ma?', 'You can hear the raised Ma.', 'quiz', 'One is close to Ga. The other leans up to Pa. Which is it?', ['G M P', 'G M# P'], ''], ['Start below Sa', 'Yaman often begins on low Ni.', 'Low Ni', 'Dip below Sa, then rise past it to Re.', ['S N. S:2', 'N. R S:3', 'N. R G:3'], 'You can begin a line below Sa.']], hard: ["M# D N:3", 'N. R G M# P:3', 'P M# G:3', "N R' S':3"], hardSay: 'Tivra Ma must stay high. Ni must reach.' },
  kafi: { open: [['The first soft notes', 'Kafi lowers Ga and Ni.', 'Komal Ga', 'Komal Ga is lower than Ga, close above Re. Tender, not sad.', ['S R g:3', 'g R S:3', 'R g M:3'], 'You have sung komal Ga.'],
      ['Ga or komal Ga?', 'You can hear the lowered Ga.', 'quiz', 'One is bright. The other is soft and lower. Which is it?', ['R G S', 'R g S'], ''], ['Komal Ni', 'The second soft note.', 'Komal Ni', 'Komal Ni sits lower than Ni. It does not pull up so hard.', ['P D n:3', 'n D P:3', "D n S':3"], 'You have both soft notes of Kafi.']], hard: ['R g:3 R:2', 'M g R:3', 'D n D P:3', "n S':3"], hardSay: 'New singers sing soft notes too high. Let them sit low.' },
};
const raagMonth = (k, before) => {
  const K = kin(k), { r } = K, O = LEARN[k], B = kin(before), old = B.last([0, 1], 'words'), S1 = K.last([0, 1]), W1 = K.last([0, 1], 'words'), rev = B.pakad;
  day(O.open[0][0], O.open[0][5], rev, ph(O.open[0][2], O.open[0][3], O.open[0][4]), ph('Practise it', 'The same lines, on aa.', O.open[0][4], { how: 'aa' }), old);
  day(O.open[1][0], O.open[1][1], ph('Warm up', 'Yesterday’s new note.', O.open[0][4]), quiz('pair', 'Which one is it?', O.open[1][3], k === 'yaman' ? ['Ma', 'Tivra Ma'] : ['Ga', 'Komal Ga'], { lines: O.open[1][4] }), ph('Practise it', 'Sing both, one after the other.', O.open[1][4]), old);
  day(O.open[2][0], O.open[2][5], ph('Warm up', 'Your new note.', O.open[0][4]), ph(O.open[2][2], O.open[2][3], O.open[2][4]), ph('Practise it', 'On aa.', O.open[2][4], { how: 'aa' }), old);
  day(`${r.n}, up and down`, `You know the road of ${r.n}.`, ph('Warm up', 'Your new notes.', [O.open[0][4][0], O.open[2][4][2]]), ph('The whole road', `${r.n}, there and back.`, [r.aroh, r.avaroh]), ph('Practise it', 'On aa.', [r.aroh, r.avaroh], { how: 'aa' }), old);
  day(`The phrase that says ${r.n}`, `${r.home} is where ${r.n} rests.`, K.scale, ph('The signature', `Listen for ${r.home}, where it rests.`, r.pakad, { bt: .75 }), K.free('Your own line', `Wander, and keep coming back to ${r.home}.`), old);
  day(`${RAAG[before].n} or ${r.n}?`, 'You can tell two raags apart by ear.', K.pakad, quiz('raag', 'Which raag is it?', 'Listen for the notes that only one of them has.', [before, k]), ph('Practise it', 'Sing one, then the other.', [RAAG[before].pakad[1], r.pakad[0]], { bt: .66 }), old);
  easy('An easy day', [K.scale, K.pakad, old], r.set, old);
  for (const [i, t, end] of [[0, 'Slow phrases, one and two', `${r.n} is opening.`], [2, 'Slow phrases, three and four', 'The middle is open.'], [4, 'Slow phrases, five and six', 'You reached the high Sa.'], [6, 'Slow phrases, seven and eight', 'A small alaap of your own.']]) day(t, end, i ? K.phrases(i - 2, i, 'Warm up', 'Yesterday’s phrases.') : K.pakad, K.phrases(i, i + 2, 'Two new phrases', 'Slowly. Rest where the line rests.'), K.phrases(i, i + 2, 'Practise it', 'On aa.', { how: 'aa' }), old);
  day(`One long breath of ${r.n}`, 'You joined the phrases into one story.', K.pakad, K.phrases(0, 8, 'All eight', 'From low to high, and home again.', { how: 'aa' }), K.free('Your turn', 'Use phrases you remember. End on Sa.'), old);
  day('The hard places', 'Small care makes a big difference.', K.scale, ph('Slow and exact', O.hardSay, O.hard, { bt: .75 }), ph('Practise it', 'On aa.', O.hard, { how: 'aa', bt: .75 }), old);
  easy('An easy day', [K.pakad, K.phrases(0, 4, 'First phrases', 'Slowly.'), K.phrases(4, 8, 'Higher phrases', 'Slowly.')], r.set, old);
  day('The song, line one', `Your ${r.n} song has begun.`, K.pakad, K.names([0], 'Line one, in note names', 'Listen to the whole line first.'), K.names([0], 'Practise it', 'A little faster.', { bt: .7 }), old);
  day('The song, line two', 'You know the first half.', K.names([0], 'Warm up', 'Line one.'), K.names([1], 'Line two', 'Where does it rest?'), K.names([0, 1], 'Practise it', 'Both lines.', { bt: .7 }), old);
  day('The sthayi with Teentaal', 'The first part sits in the beat.', taal('Teentaal', 'Warm up', 'Clap on 1, 5 and 13. Wave on 9.'), K.tabla([0, 1], 'With tabla', 'Begin on beat 1.'), K.tabla([0, 1], 'Practise it', 'All together.', { both: 1 }), S1);
  day('The song, line three', 'The antara climbs.', K.names([0, 1], 'Warm up', 'The sthayi.'), K.names([2], 'Line three', 'Stay light as it rises.'), K.names([2], 'Practise it', 'A little faster.', { bt: .7 }), S1);
  day('The song, line four', 'You know every line.', K.names([2], 'Warm up', 'Line three.'), K.names([3], 'Line four', 'From the top, home to Sa.'), K.names([2, 3], 'Practise it', 'Both lines.', { bt: .7 }), S1);
  day('The whole tune', 'A second song is almost yours.', K.pakad, K.tabla([0, 1, 2, 3], 'Four lines with tabla', 'The sthayi, then the antara.'), K.tabla([0, 1, 2, 3, 0], 'Practise it', 'And back to line one.', { both: 1 }), S1);
  easy('An easy day', [K.last([0, 1, 2, 3]), K.pakad, old], r.set, S1);
  day('Words for the sthayi', 'Now the song speaks.', K.tabla([0, 1], 'Warm up', 'In note names.'), K.words([0, 1], 'Say it, then sing it', 'The same tune, now with words.'), K.wt([0, 1], 'Practise it', 'With tabla.'), W1);
  day('Words for the antara', 'You have every word.', K.wt([0, 1], 'Warm up', 'The sthayi.'), K.words([2, 3], 'Lines three and four', 'Keep each vowel open.'), K.wt([2, 3], 'Practise it', 'With tabla.'), W1);
  day('The whole song', 'You sang it from start to end.', K.pakad, K.wt([0, 1, 2, 3], 'Four lines', 'The sthayi, then the antara.'), K.wt([0, 1, 2, 3, 0], 'Practise it', 'And back to line one.', { both: 1 }), W1);
  day('Less help', 'The tabla and you.', K.phrases(0, 4, 'Warm up', 'Slow phrases.'), K.wt([0, 1, 2, 3], 'Without the harmonium', 'One hearing of each line. Then the tabla and you.', { solo: 1 }), K.wt([0, 1, 2, 3], 'Practise it', 'All together.', { both: 1 }), W1);
};
raagMonth('yaman', 'bhupali');
{
  const Y = kin('yaman'), B = kin('bhupali');
  day('Alaap, then song', 'Yaman, as a singer would begin it.', Y.phrases(0, 8, 'Warm up', 'Slow phrases, on aa.', { how: 'aa' }), Y.free('Open the raag', 'Start near low Ni. Rise slowly.'), Y.wt([0, 1], 'Then the song', 'Let the tabla bring you in.', { both: 1 }), Y.last([0, 1], 'words'));
  day('Two raags in one day', 'You can move from one mood to another.', B.scale, B.wt([0, 1], 'Bhupali', 'Five notes. Open and serene.', { both: 1 }), Y.wt([0, 1], 'Yaman', 'Seven notes. Tivra Ma glows.', { both: 1 }), Y.last([0, 1], 'words'));
  COURSE.push({ t: 'Your Yaman song', end: 'Two raags, two songs.', s: (n) => [sing(2, 5, 6, 'open', 'Your Sa', 'Hum first, then open to aa.'), { ...Y.pakad, m: 2 }, { ...Y.wt([0, 1, 2, 3, 0], 'The whole song', 'Easy. Enjoy it.', { both: 1 }), m: 3 }, { k: 'rec', m: 2, h: 'Record it', say: 'Sing it once more, for yourself.', id: n, what: 'Sing your Yaman song.' }, { k: 'play', m: 1, h: 'Then and now', say: 'Hear how far you have come.', ids: [112, n] }] });
}
raagMonth('kafi', 'yaman');
{
  const K = kin('kafi'), Y = kin('yaman'), B = kin('bhupali');
  day('Three raags in one day', 'Three moods, one voice.', B.wt([0, 1], 'Bhupali', 'Open and serene.', { both: 1 }), Y.wt([0, 1], 'Yaman', 'Tivra Ma glows.', { both: 1 }), K.wt([0, 1], 'Kafi', 'Tender, like a folk song.', { both: 1 }), K.last([0, 1], 'words'));
  day('Which raag is it?', 'You know three raags by ear.', K.pakad, quiz('raag', 'Which raag is it?', 'Bhupali has five notes. Yaman has tivra Ma. Kafi has soft Ga and Ni.', ['bhupali', 'yaman', 'kafi']), K.free('Your turn', 'Wander in Kafi. Rest on Pa.'), K.last([0, 1], 'words'));
  gate('Your Kafi song', 'Three raags, three songs. You are ready to perform.', quiz('raag', 'Which raag is it?', 'Listen for the notes that give it away.', ['bhupali', 'yaman', 'kafi']), { h: 'The whole song, with tabla', say: 'Four lines. Begin on beat 1.', L: RAAG.kafi.song.map((x, i) => [x, RAAG.kafi.words[i], RAAG.kafi.text[i], RAAG.kafi.mean[i]]), taal: 'Teentaal', bt: .68, how: 'words', what: 'Sing your Kafi song.' }, 112);
}
// ---- stage 6: the first performance, days 169 to 189, in the raag the learner chooses. The steps are made when the day opens
const late = (t, end, f) => COURSE.push({ t, end, s: (n) => { const [warm, idea, use, last] = f(kin(S.raag || 'bhupali')); return [sing(2, 5, 6, SAS[n % 7][0], 'Your Sa', SAS[n % 7][1]), { ...warm, m: 2 }, { ...idea, m: 3 }, { ...use, m: 2 }, { ...last, m: 1 }]; } });
const lazy = (t, f, end) => COURSE.push({ t, end: end || 'Rest is part of singing. Well done this week.', s: () => { const K = kin(S.raag || 'bhupali'); return [settle('Today is light.'), { k: 'pick', m: 4, h: 'Your favourite', say: 'Choose something you enjoy.', list: f(K) }, K.free('Wander freely', 'Move as you like.', { m: 3 }), { ...K.last([0, 1], 'words'), m: 2 }]; } });
const halves = (x) => { const b = x.slice(2).trim().split(' / '); return ['h:' + b.slice(0, 2).join(' / '), 'h:' + b.slice(2).join(' / ')]; };
{
  const W1 = (K) => K.last([0, 1], 'words'), show = (parts, h, say, o) => ({ k: 'perform', parts, h, say, ...o });
  COURSE.push({ t: 'Choose your raag', end: 'This raag will be your first performance.', s: () => [sing(2, 5, 6, 'open', 'Your Sa', 'Hum first, then open to aa.'), { k: 'raag', m: 3, h: 'Which one feels like you?', say: 'Hear all three. Choose the one you go back to.' }, { k: 'later', m: 3, make: () => kin(S.raag || 'bhupali').wt([0, 1, 2, 3], 'Your song', 'The whole song, line by line.') }, { k: 'later', m: 2, make: () => W1(kin(S.raag || 'bhupali')) }] });
  late('How to open', 'You know how a performance begins.', (K) => [K.pakad, K.phrases(0, 3, 'The first minute', 'Sing Sa first. Then stay low. Leave silences.', { how: 'aa' }), K.free('Practise it', 'Only the low half. No hurry.'), W1(K)]);
  late('Rise slowly', 'Your alaap has a shape.', (K) => [K.phrases(0, 3, 'Warm up', 'The first minute.', { how: 'aa' }), K.phrases(3, 6, 'The second minute', 'One new note at a time. Then rest on it.', { how: 'aa' }), K.free('Practise it', 'Low, then middle.'), W1(K)]);
  late('Reach the top, come home', 'Your alaap is whole.', (K) => [K.phrases(3, 6, 'Warm up', 'The second minute.', { how: 'aa' }), K.phrases(6, 8, 'The last minute', 'Touch the high Sa. Then come all the way home.', { how: 'aa' }), K.free('Practise it', 'Low, middle, high, home.'), W1(K)]);
  late('Your first quick run', 'You have begun a taan.', (K) => [patW('fours'), ph('A taan, first half', 'A taan is a quick run of notes. Learn it slowly.', [halves(K.r.taan[0])[0]], { bt: 1 }), ph('Practise it', 'A little quicker. Light, never loud.', [halves(K.r.taan[0])[0]], { bt: .85 }), W1(K)]);
  late('The whole run', 'You can sing a full taan.', (K) => [ph('Warm up', 'The first half.', [halves(K.r.taan[0])[0]], { bt: .9 }), ph('Second half', 'It comes home to Sa.', [halves(K.r.taan[0])[1]], { bt: 1 }), ph('Practise it', 'Both halves.', halves(K.r.taan[0]), { bt: .85 }), W1(K)]);
  lazy('An easy day', (K) => [K.pakad, K.phrases(0, 8, 'Slow phrases', 'As slow as you like.'), ph('The run, slowly', 'Only as fast as it is easy.', halves(K.r.taan[0]), { bt: 1 })]);
  late('The run on aa', 'Clear notes, no names.', (K) => [ph('Warm up', 'In note names.', halves(K.r.taan[0]), { bt: .85 }), ph('On aa', 'Let each note be a small bead.', halves(K.r.taan[0]), { bt: .85, how: 'aa' }), ph('With tabla', 'One run fills one cycle.', [K.r.taan[0]], { taal: 'Teentaal', bt: .8 }), W1(K)]);
  late('From song to run and back', 'You placed a taan inside a song.', (K) => [ph('Warm up', 'The run.', halves(K.r.taan[0]), { bt: .8 }), ph('Line one, run, line one', 'Always come back to line one, on beat 1.', [K.r.song[0], K.r.taan[0], K.r.song[0]], { taal: 'Teentaal', bt: .76 }), ph('Practise it', 'All together.', [K.r.song[0], K.r.taan[0], K.r.song[0]], { taal: 'Teentaal', bt: .72, both: 1 }), W1(K)]);
  late('A second run', 'Another run, from the top.', (K) => [patW('threes'), ph('First half', 'This one starts from the high Sa.', [halves(K.r.taan[1])[0]], { bt: 1 }), ph('Second half', 'And home.', [halves(K.r.taan[1])[1]], { bt: 1 }), W1(K)]);
  late('Two runs', 'Two runs are ready.', (K) => [ph('Warm up', 'The first run.', halves(K.r.taan[0]), { bt: .8 }), ph('The second run', 'Whole, on aa.', halves(K.r.taan[1]), { bt: .85, how: 'aa' }), ph('Practise it', 'Song, run, song.', [K.r.song[0], K.r.taan[1], K.r.song[0]], { taal: 'Teentaal', bt: .74, both: 1 }), W1(K)]);
  late('A little of your own', 'You made music nobody has sung before.', (K) => [K.phrases(0, 4, 'Warm up', 'Slow phrases.'), show(['own'], 'Line one, then yours', 'Sing line one. Then one cycle is yours. Then line one again.'), K.free('Practise it', 'Try out ideas slowly.'), W1(K)]);
  late('How to end', 'You can close a performance.', (K) => [ph('Warm up', 'The small phrase that ends it.', [K.r.tihai.split(' ').slice(0, 5).join(' ')], { bt: .9 }), ph('Three times, and Sa', 'Sing it three times. The last Sa lands on beat 1.', ['h:' + K.r.tihai.slice(2).replace(':12', ':4')], { bt: .8 }), show(['end'], 'Practise it', 'Line one, then the ending.'), W1(K)]);
  lazy('An easy day', (K) => [K.last([0, 1, 2, 3], 'words'), K.phrases(0, 8, 'Slow phrases', 'As slow as you like.'), ph('Both runs', 'Only as fast as it is easy.', [...halves(K.r.taan[0]), ...halves(K.r.taan[1])], { bt: .9 })]);
  late('First half, together', 'Alaap and song, one after the other.', (K) => [K.pakad, show(['alaap', 'sthayi', 'antara'], 'Alaap and song', 'Do not stop for mistakes. Nobody does.', { short: 1 }), K.wt([2, 3], 'Look again', 'The antara, once more.'), W1(K)]);
  late('Second half, together', 'Runs, your own cycle, and the ending.', (K) => [ph('Warm up', 'The runs.', [...halves(K.r.taan[0]), ...halves(K.r.taan[1])], { bt: .8 }), show(['taans', 'own', 'end'], 'Runs, yours, ending', 'After each part, line one brings you home.'), K.free('Practise it', 'More ideas for your own cycle.'), W1(K)]);
  COURSE.push({ t: 'All of it, once', end: 'You sang the whole thing. The rest is polish.', s: () => { const K = kin(S.raag || 'bhupali'); return [sing(2, 5, 6, 'aa', 'Your Sa', 'Easy and plain.'), { ...K.pakad, m: 2 }, show(['alaap', 'sthayi', 'antara', 'taans', 'own', 'end'], 'The whole performance', 'Five minutes. Keep going, whatever happens.', { m: 5 }), { ...W1(K), m: 1 }]; } });
  late('Polish one thing', 'One thing is better than yesterday.', (K) => [K.scale, K.wt([0, 1, 2, 3], 'The song, line by line', 'Pick the line you like least. Love it a little.'), K.phrases(4, 8, 'The high phrases', 'Soft at the top.', { how: 'aa' }), W1(K)]);
  COURSE.push({ t: 'Once more, with less help', end: 'You can do this without the harmonium.', s: () => { const K = kin(S.raag || 'bhupali'); return [sing(2, 5, 6, 'alone', 'Your Sa', 'The sound will go away. Keep Sa steady.'), { ...K.pakad, m: 2 }, show(['alaap', 'sthayi', 'antara', 'taans', 'own', 'end'], 'The whole performance', 'The harmonium stays soft today.', { m: 5, soft: 1 }), { ...W1(K), m: 1 }]; } });
  lazy('Rest your voice', (K) => [K.pakad, K.phrases(0, 4, 'Slow phrases', 'Softly.')], 'Tomorrow is your day. Sleep well and drink water.');
  COURSE.push({ t: 'Your first performance', end: 'You have given your first performance. You are a singer.', s: (n) => { const K = kin(S.raag || 'bhupali'); return [sing(1, 2, 6, 'open', 'Your Sa', 'Hum first, then open to aa.', { turn: 30 }), { ...K.pakad, m: 1 }, show(['alaap', 'sthayi', 'antara', 'taans', 'own', 'end'], 'Your performance', 'Breathe. Hear Sa. Begin.', { m: 5, soft: 1, rec: n }), { k: 'play', m: 3, h: 'Then and now', say: 'This was you on day 7. This is you now.', ids: [7, n] }]; } });
}
DAYS.push(...COURSE);
const STAGES = [['Find your Sa', 1, 14], ['The seven notes', 15, 35], ['Patterns with tabla', 36, 70], ['First raag: Bhupali', 71, 112], ['Yaman and Kafi', 113, 168], ['First performance', 169, 189]].map(([t, a, b]) => ({ t, a, b }));
const GATES = [14, 35, 70, 112, 168];

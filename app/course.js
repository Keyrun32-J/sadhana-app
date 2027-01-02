// Days 4 to 73: aaroh, avroh and the first alankars, the three raags (two weeks each), the first performance. Days 1 to 3 are in days.js.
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
// ---- building blocks. A step has kind k, minutes m, heading h and what the app says
const ph = (h, say, L, o = {}) => ({ k: 'phrase', h, say, L, bt: 1, how: 'names', ...o });
const quiz = (kind, h, say, opts, o = {}) => ({ k: 'quiz', kind, h, say, opts, ...o });
const taal = (name, h, say, o = {}) => ({ k: 'taal', taal: name, h, say, ...o });
const ladder = (set, h, say, o = {}) => ({ k: 'ladder', set, h, say, ...o });
const SAS = [['aa', 'Sing Sa. Easy and plain.'], ['open', 'Hum first, then open to aa.'], ['swell', 'Soft, full, soft. The note stays.'], ['vowels', 'Aa, ee, oo. Only the mouth moves.'], ['saa', 'Sing its name: Saa.'], ['alone', 'The sound will go away. Keep Sa steady.'], ['slide', 'Up to Re, like a swing, and home.']];
const COURSE = []; // {t title, end what was gained, s() the steps}
const day = (t, end, warm, idea, use, last) => COURSE.push({ t, end, s: (n) => [sing(2, 5, 6, SAS[n % 7][0], 'Your Sa', SAS[n % 7][1]), { ...warm, m: 2 }, { ...idea, m: 3 }, { ...use, m: 2 }, { ...last, m: 1 }] });
const gate = (t, end, warm, g, back) => COURSE.push({ t, end, s: (n) => [sing(2, 5, 6, 'open', 'Your Sa', 'Hum first, then open to aa.'), { ...warm, m: 2 }, { k: 'gate', m: 3, ...g }, { k: 'rec', m: 2, h: 'Record it', say: 'Sing it once more, for yourself.', id: n, what: g.what }, { k: 'play', m: 1, h: 'Then and now', say: 'Hear how far you have come.', ids: [back, n] }] });
const again = 'Sing it together with the harmonium.', which = (opts) => quiz('note', 'Name the note', 'You hear Sa, then one note. Which is it?', opts.split(' '));
// one small shape, moved through the notes of any raag, up and down: 2 = Sa Sa Re Re, 3 = Sa Re Ga, Re Ga Ma
const shape = (set, z) => {
  const up = [...set.split(' '), "S'"], one = (K) => (z === 2 ? K.map((k) => `${k} ${k}`) : K.slice(0, 1 - z).map((_, i) => K.slice(i, i + z).join(' '))), pairs = (B, last) => { const out = []; for (let i = 0; i < B.length; i += 2) out.push(B.slice(i, i + 2).join(' / ')); if (B.length % 2) out[out.length - 1] += ' / ' + last; return out; };
  return { up: pairs(one(up), "S':2"), dn: pairs(one([...up].reverse()), 'S:2') };
};

// ---- days 4 to 10: up, down, both, then two alankars and a check
{
  const srgm = ph('Warm up', 'Walk up to Ma and home.', ['S R G M / G R S:2']), up = ph('Warm up', 'All the way up.', ["S R G M / P D N S'"]), both = ph('Warm up', 'Up and down, easily.', ["S R G M / P D N S'", "S' N D P / M G R S"]), seven = which('S R G M P D N');
  day('Aaroh: Sa, Re, Ga, Ma', 'You have begun to climb: four notes, up and home.', ph('Re and Ga', 'Aaroh means going up. One step at a time.', ['S:2 R:3', 'S R G:3', 'G R S:3']), ph('Ma', 'Ma sits very close to Ga. A tiny step.', ['G:2 M:3', 'S R G M:3', 'M G R S:3']), ph('Practise it', 'Up to Ma and home.', ['S R G M / G R S:2']), which('S R G M'));
  day('Aaroh: all the way up', 'You can climb all seven notes.', srgm, ph('Pa, Dha, Ni and high Sa', 'High Sa is Sa again, one floor up. If it feels tight, sing it softly.', ['S:2 P:3', 'P D N:3', "D N S':3"]), ph('The whole aaroh', 'Every step the same care.', ["S R G M / P D N S':2"]), which('S R G M P'));
  day('Avroh: coming down', 'Coming down is harder, and you did it.', up, ph('Going down', 'Avroh means coming down. Do not let the notes sink.', ["S' N D P:2", 'P M G R / S:3', "S' N D P / M G R S:2"]), ph('Practise it', 'All the way home.', ["S' N D P / M G R S:2"]), seven);
  day('Aaroh and avroh', 'You can walk all seven notes, up and down.', both, ph('Up and down', 'Say the names as you sing.', ["S R G M / P D N S'", "S' N D P / M G R S"], { bt: .85 }), ph('On aa', 'Think the names. Sing aa.', ["S R G M / P D N S'", "S' N D P / M G R S"], { how: 'aa', bt: .85 }), seven);
  day('Sa Sa, Re Re, Ga Ga', 'Your first alankar. Singers practise these every day.', both, ph('Each note twice', 'An alankar is a small shape that climbs. Touch each note again, gently.', [...PAT.twos.up, ...PAT.twos.dn], { bt: .75 }), ph('Practise it', 'A little faster.', [...PAT.twos.up, ...PAT.twos.dn], { bt: .6 }), seven);
  day('Sa Re Ga, Re Ga Ma', 'Two alankars are yours.', ph('Warm up', 'Two of each.', [...PAT.twos.up, ...PAT.twos.dn], { bt: .62 }), ph('Climb in threes', 'Three notes, then start one note higher.', [...PAT.threes.up, ...PAT.threes.dn], { bt: .75 }), ph('Practise it', 'A little faster.', [...PAT.threes.up, ...PAT.threes.dn], { bt: .62 }), seven);
  gate('Ready for your first raag', 'Your notes are firm. Tomorrow you meet your first raag, Bhupali.', ph('Warm up', 'Three by three.', PAT.threes.up, { bt: .62 }), { h: 'Aaroh and avroh', say: 'Sing all seven notes, in tune with the tanpura.', L: ["S R G M / P D N S'", "S' N D P / M G R S"], bt: .85, what: 'Sing aaroh and avroh, twice.' }, 3);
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
const patW = (k) => ph('Warm up', PAT[k].t + '.', [...PAT[k].up, ...PAT[k].dn], { bt: .62 });
// ---- the three raags, two weeks each. As a teacher does it: first what the raag is, then its aaroh, avroh and sargam, its phrase, its alaap, its song
// tell: what is said about a raag before it is sung (thaat, time and main note as on Wikipedia, read 2026-12-31; mood in our words). open: its new notes. hard: its difficult steps
const LEARN = {
  bhupali: { tell: ['Five notes. No Ma, no Ni', 'Calm and devotional', 'Early night, about 7 to 9'], hard: ['D P G:3', "S' D P G:2", "G P D S':3", "D R' S':3"], hardSay: 'Dha to Ga, and the step to high Sa.' },
  yaman: { tell: ['All seven, with a raised Ma', 'Loving and peaceful', 'The first part of the night'], open: [['The missing two', 'Yaman takes the five notes of Bhupali and adds two.', 'Tivra Ma', 'Bhupali left out Ma and Ni. Yaman brings them back, with Ma raised high.', ['G M# P:3', 'P M# G:3', 'G M#:3'], 'You have sung tivra Ma.'],
      ['Ma or tivra Ma?', 'You can hear the raised Ma.', 'quiz', 'One is close to Ga. The other leans up to Pa. Which is it?', ['G M P', 'G M# P'], ''], ['Start below Sa', 'Yaman often begins on low Ni.', 'Low Ni', 'Dip below Sa, then rise past it to Re.', ['S N. S:2', 'N. R S:3', 'N. R G:3'], 'You can begin a line below Sa.']], hard: ["M# D N:3", 'N. R G M# P:3', 'P M# G:3', "N R' S':3"], hardSay: 'Tivra Ma must stay high. Ni must reach.' },
  kafi: { tell: ['All seven, with a soft Ga and Ni', 'Tender, like a folk song', 'Late evening, about 9 to 12'], open: [['The first soft notes', 'Kafi lowers Ga and Ni.', 'Komal Ga', 'Komal Ga is lower than Ga, close above Re. Tender, not sad.', ['S R g:3', 'g R S:3', 'R g M:3'], 'You have sung komal Ga.'],
      ['Ga or komal Ga?', 'You can hear the lowered Ga.', 'quiz', 'One is bright. The other is soft and lower. Which is it?', ['R G S', 'R g S'], ''], ['Komal Ni', 'The second soft note.', 'Komal Ni', 'Komal Ni sits lower than Ni. It does not pull up so hard.', ['P D n:3', 'n D P:3', "D n S':3"], 'You have both soft notes of Kafi.']], hard: ['R g:3 R:2', 'M g R:3', 'D n D P:3', "n S':3"], hardSay: 'New singers sing soft notes too high. Let them sit low.' },
};
const raagWeeks = (k, before, back) => {
  const K = kin(k), { r } = K, O = LEARN[k], S1 = K.last([0, 1]), W1 = K.last([0, 1], 'words'), beat = taal('Teentaal', 'Teentaal, 16 beats', 'Clap on 1, 5 and 13. Wave on 9.'), names = quiz('note', 'Name the note', `Which note of ${r.n} is it?`, r.set.split(' ')), two = shape(r.set, 2), three = shape(r.set, 3), road = ph(`${r.n}, up and down`, 'First the way up, then the way down.', [r.aroh, r.avaroh]);
  COURSE.push({ t: `Meet ${r.n}`, end: `You know what ${r.n} is, and how it moves.`, s: () => [
    { k: 'know', m: 2, set: r.set, h: `Raag ${r.n}`, say: 'First get to know it. Then sing it.', facts: [['Its notes', O.tell[0]], ['Its mood', O.tell[1]], ['When it is sung', O.tell[2]], ['Its main note', `${r.home}. Rest here`]], play: [['Its notes', [r.aroh, r.avaroh]], ['Its phrase', r.pakad], ['Its song', r.song.slice(0, 2), 'Teentaal']], tip: 'Tap each one and only listen.' },
    sing(2, 5, 6, 'open', 'Your Sa', 'Hum first, then open to aa.'), ...(O.open ? [{ ...ph(O.open[0][2], O.open[0][3], O.open[0][4]), m: 3 }, { ...road, m: 3 }] : [{ ...ph('Aaroh, going up', `${r.n} steps over Ma and Ni.`, ['S R G:3', "G P D S':2", r.aroh]), m: 3 }, { ...ph('Avroh, coming down', 'From Dha to Pa, then straight to Ga.', ["S' D P:3", 'P G R S:2', r.avaroh]), m: 3 }])] });
  O.open ? day(`${r.n}, up and down`, `You know the road of ${r.n}.`, ph('Warm up', 'Your new notes.', O.open[0][4]), ph(O.open[2][2], O.open[2][3], O.open[2][4]), ph('Practise it', 'There and back.', [r.aroh, r.avaroh]), quiz('pair', 'Which one is it?', O.open[1][3], k === 'yaman' ? ['Ma', 'Tivra Ma'] : ['Ga', 'Komal Ga'], { lines: O.open[1][4] }))
    : day(`${r.n}, up and down`, `You know the road of ${r.n}.`, K.scale, ph('Up and down', 'Say the names as you sing.', [r.aroh, r.avaroh], { bt: .85 }), ph('On aa', 'Think the names. Sing aa.', [r.aroh, r.avaroh], { how: 'aa', bt: .85 }), names);
  day(`Sargam in ${r.n}`, `Your alankars now belong to ${r.n}.`, K.scale, ph('Each note twice', `Only the notes of ${r.n}.`, [...two.up, ...two.dn], { bt: .7 }), ph('Three by three', 'Three notes, then start one note higher.', [...three.up, ...three.dn], { bt: .7 }), names);
  day(`The phrase that says ${r.n}`, `${r.home} is where ${r.n} rests.`, K.scale, ph('The signature', `Listen for ${r.home}, where it rests.`, r.pakad, { bt: .75 }), K.free('Your own line', `Wander, and keep coming back to ${r.home}.`), K.pakad);
  day(before ? `${RAAG[before].n} or ${r.n}?` : `Is it ${r.n}?`, `Your ear knows ${r.n}.`, K.pakad, before ? quiz('raag', 'Which raag is it?', 'Listen for the notes that only one of them has.', [before, k]) : quiz('israag', 'Listen for the missing notes', 'Bhupali has no Ma and no Ni. Is this Bhupali?', ['Bhupali', 'Another line']), ph('Slow and exact', O.hardSay, O.hard, { bt: .75 }), K.pakad);
  day('Alaap: the first four phrases', `${r.n} is opening.`, K.pakad, K.phrases(0, 4, 'Four slow phrases', 'Slowly. This is how a singer opens a raag.'), K.phrases(0, 4, 'Practise it', 'On aa.', { how: 'aa' }), K.scale);
  day('Alaap: up to the high Sa, and home', 'A small alaap of your own.', K.phrases(0, 4, 'Warm up', 'Yesterday’s phrases.'), K.phrases(4, 8, 'Four higher phrases', 'Touch the top lightly. Then come all the way home.'), K.free('Your turn', 'Use phrases you remember. End on Sa.'), K.pakad);
  day('The song in sargam: first half', 'This half of a song is called the sthayi.', K.pakad, K.names([0, 1], 'Two lines, in note names', 'Listen to the whole line first.'), K.names([0, 1], 'Practise it', 'A little faster.', { bt: .7 }), K.names([0, 1], 'Once more', 'Both together, with the harmonium.', { both: 1, bt: .7 }));
  day('With the tabla', 'You sang with Teentaal, the most used beat of all.', beat, K.tabla([0, 1], 'The sthayi with tabla', 'Each line is one cycle. Begin on beat 1.'), K.tabla([0, 1], 'Practise it', 'All together.', { both: 1 }), S1);
  day('The song in sargam: second half', 'The antara goes high and comes home. You know every line.', K.names([0, 1], 'Warm up', 'The sthayi.'), K.names([2, 3], 'Two more lines', 'It climbs to the high Sa. Stay light.'), K.tabla([2, 3], 'Practise it', 'With tabla.'), S1);
  day('The whole tune', 'A whole song, in note names.', K.pakad, K.tabla([0, 1, 2, 3], 'Four lines', 'The sthayi, then the antara.'), K.tabla([0, 1, 2, 3, 0], 'Practise it', 'After the antara, singers return to line one.', { both: 1 }), S1);
  day('Words for the sthayi', 'Now the song speaks.', K.tabla([0, 1], 'Warm up', 'In note names.'), K.words([0, 1], 'Say it, then sing it', 'The same tune, now with words.'), K.wt([0, 1], 'Practise it', 'With tabla.'), W1);
  day('Words for the antara', 'You have every word. Tomorrow you sing it whole.', K.wt([0, 1], 'Warm up', 'The sthayi.'), K.words([2, 3], 'Lines three and four', 'Keep each vowel open.'), K.wt([2, 3], 'Practise it', 'With tabla.'), W1);
  gate(`Your ${r.n} song`, { bhupali: 'Your first raag, and your first song. Next comes Yaman.', yaman: 'Two raags, two songs. Next comes Kafi.', kafi: 'Three raags, three songs. You are ready to perform.' }[k], K.pakad, { h: 'The whole song, with tabla', say: 'Four lines. Begin on beat 1.', L: r.song.map((x, i) => [x, r.words[i], r.text[i], r.mean[i]]), taal: 'Teentaal', bt: .68, how: 'words', what: `Sing your ${r.n} song.` }, back);
};
raagWeeks('bhupali', null, 10); raagWeeks('yaman', 'bhupali', 24); raagWeeks('kafi', 'yaman', 38);
// ---- the first performance, days 53 to 73, in the raag the learner chooses. The steps are made when the day opens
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
  COURSE.push({ t: 'Your first performance', end: 'You have given your first performance. You are a singer.', s: (n) => { const K = kin(S.raag || 'bhupali'); return [sing(1, 2, 6, 'open', 'Your Sa', 'Hum first, then open to aa.', { turn: 30 }), { ...K.pakad, m: 1 }, show(['alaap', 'sthayi', 'antara', 'taans', 'own', 'end'], 'Your performance', 'Breathe. Hear Sa. Begin.', { m: 5, soft: 1, rec: n }), { k: 'play', m: 3, h: 'Then and now', say: 'This was you on day 3. This is you now.', ids: [3, n] }]; } });
}
DAYS.push(...COURSE);
const STAGES = [['Get ready for raags', 1, 10], ['Raag Bhupali', 11, 24], ['Raag Yaman', 25, 38], ['Raag Kafi', 39, 52], ['First performance', 53, 73]].map(([t, a, b]) => ({ t, a, b }));
const GATES = [10, 24, 38, 52], LAST = DAYS.length;

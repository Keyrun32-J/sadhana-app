// Songs, lines to sing again, what the voice can do, and the practice journal. Everything here stays in S, on the device and in the learner's own store
const SONGS = [
  { k: 'bhupali', t: 'Saanjh bhai ab gaao', day: 85, a: 3 }, { k: 'yaman', t: 'Deep jale ghar aangan mein', day: 127, a: 4 }, { k: 'kafi', t: 'Rang bhari ritu aai', day: 155, a: 5 },
];
// hit film songs that are heard as based on each raag, old and new. Only facts: name, film, year, singers. Their tunes and words belong to others and are not in the app; a tap opens them on YouTube.
// Raags as given by chandrakantha.com, Wikipedia (Bhoopali, Yaman, Kafi) and Artium Academy, read 2026-12-26
const HITS = {
  bhupali: [['Jyoti Kalash Chhalke', 'Bhabhi Ki Chudiyan', 1961, 'Lata Mangeshkar'], ['Pankh Hote To Ud Aati Re', 'Sehra', 1963, 'Lata Mangeshkar'], ['Sayonara Sayonara', 'Love in Tokyo', 1966, 'Lata Mangeshkar'],
    ['Dekha Ek Khwab', 'Silsila', 1981, 'Kishore Kumar, Lata Mangeshkar'], ['In Aankhon Ki Masti', 'Umrao Jaan', 1981, 'Asha Bhosle'], ['Dil Hoom Hoom Kare', 'Rudaali', 1993, 'Bhupen Hazarika, Lata Mangeshkar'], ['Hum Tumse Na Kuch Keh Paye', 'Ziddi', 1997, 'Hariharan'], ['Main Jahaan Rahoon', 'Namastey London', 2007, 'Rahat Fateh Ali Khan, Krishna Beura'], ['Ishq Sufiyana', 'The Dirty Picture', 2011, 'Kamal Khan'], ['Aayat', 'Bajirao Mastani', 2015, 'Arijit Singh']],
  yaman: [['Abhi Na Jao Chhod Kar', 'Hum Dono', 1961, 'Mohammed Rafi, Asha Bhosle'], ['Ehsaan Tera Hoga Mujh Par', 'Junglee', 1961, 'Mohammed Rafi, Lata Mangeshkar'], ['Chandan Sa Badan', 'Saraswatichandra', 1968, 'Mukesh, Lata Mangeshkar'], ['Woh Shaam Kuch Ajeeb Thi', 'Khamoshi', 1969, 'Kishore Kumar'], ['Jab Deep Jale Aana', 'Chitchor', 1976, 'K. J. Yesudas, Hemlata'],
    ['Aaye Ho Meri Zindagi Mein', 'Raja Hindustani', 1996, 'Alka Yagnik, Udit Narayan'], ['Ghar Se Nikalte Hi', 'Papa Kehte Hai', 1996, 'Udit Narayan'], ['Ey Hairathe', 'Guru', 2007, 'Hariharan, Alka Yagnik'], ['Laal Ishq', 'Goliyon Ki Raasleela Ram-Leela', 2013, 'Arijit Singh'], ['Moh Moh Ke Dhaage', 'Dum Laga Ke Haisha', 2015, 'Papon, Monali Thakur']],
  kafi: [['Yeh Raat Yeh Chandni', 'Jaal', 1952, 'Hemant Kumar, Lata Mangeshkar'], ['Biraj Mein Holi Khelat Nandlal', 'Godaan', 1963, 'Mohammed Rafi'], ['Tere Bin Soone Nayan Hamare', 'Meri Surat Teri Ankhen', 1963, 'Mohammed Rafi, Lata Mangeshkar'], ['Kali Ghodi Dwar Khadi', 'Chashme Buddoor', 1981, 'K. J. Yesudas, Haimanti Shukla'], ['Chupke Chupke Raat Din', 'Nikaah', 1982, 'Ghulam Ali'],
    ['Yeh Pyar Kya Hai', 'Gupt', 1997, 'Kumar Sanu, Alka Yagnik, Kavita Krishnamurthy'], ['Saathiya', 'Saathiya', 2002, 'Sonu Nigam'], ['Sab Kuch Bhula Diya', 'Hum Tumhare Hain Sanam', 2002, 'Sonu Nigam, Sapna Awasthi'], ['Jiya', 'Gunday', 2014, 'Arijit Singh'], ['Lutt Le Gaya', 'Dhurandhar', 2025, 'Simran Choudhary']],
};
const openHit = (k, i) => {
  const [t, film, y, by] = HITS[k][i], r = RAAG[k];
  $('sheet').innerHTML = `<p class="soft small">${film}, ${y}</p><h2 id="sh" tabindex="-1">${t}</h2><p class="read">Sung by ${by}. The tune is based on Raag ${r.n}. Film songs often borrow notes from other raags too.</p>
    <button class="go" id="hw">${icon('play')} Practise ${r.n}</button><a class="wide link" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${t} ${film} ${y} song`)}" target="_blank" rel="noopener">Hear it on YouTube</a><p class="soft small">First sing the notes of the raag here. Then hear the song and sing along with it.</p>${keyArt(r.set)}<button class="wide" id="lc">Close</button>`;
  $('sheet').onclick = (e) => { if (e.target === $('sheet') || e.target.id === 'lc') $('sheet').close(); else if (e.target.closest('#hw')) { $('sheet').close(); doFlow(10, k); } };
  if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; $('sh').focus({ preventScroll: true });
};
const HOUR = { bhupali: 'Early night', yaman: 'Evening', kafi: 'Any time, loved in spring' };
const best = (k) => S.songs?.[k]?.best, setBest = (k, x) => { const s = ((S.songs ??= {})[k] ??= {}); if (!(s.best >= x)) s.best = x; save(); };

// ---- lines that did not go well come back later, until they do
const lineId = (x) => [].concat(x)[0];
const keepLine = (q, x, part) => {
  if (q.mem || q.k === 'gate') return; const L = (S.again ??= []), id = lineId(x), i = L.findIndex((z) => z.x[0] === id); if (part >= .8) { if (i >= 0) L.splice(i, 1); return; } if (part >= .6 || i >= 0) return;
  L.unshift({ x: [].concat(x), h: q.h, bt: q.bt }); if (L.length > 8) L.pop();
};
const againStep = () => { const L = S.again || [], words = L.length && !!L[0].x[1], G = L.filter((z) => !!z.x[1] === words).slice(0, 4); return { k: 'phrase', h: 'Sing again', say: G.length > 1 ? 'The lines that were hard last time.' : 'The line that was hard last time.', L: G.map((z) => (words ? z.x : z.x[0])), bt: Math.max(1, ...G.map((z) => z.bt || 1)), how: words ? 'words' : 'names', m: Math.max(2, G.length * 1.5), back: 1 }; };
const namesOf = (x) => line_(lineId(x)).n.slice(0, 9).map((n) => cap(n.k)).join(' ');

// ---- one song: its words, and five ways to sing it
const songWays = (k) => { const K = kin(k), r = RAAG[k], n = SONGS.find((s) => s.k === k).t; return [
  ['Learn it line by line', 'Listen, then sing. No tabla yet.', { ...K.words([0, 1, 2, 3], n, 'Listen, then sing.', { bt: 1 }), m: 8 }], ['With tabla', 'Listen, then sing, in Teentaal.', { ...K.wt([0, 1, 2, 3], n, 'Listen, then sing.'), m: 8, song: k }],
  ['Sing along', 'The harmonium sings with you.', { ...K.wt([0, 1, 2, 3], n, 'Sing it together.', { both: 1 }), m: 6, song: k }], ['Only the notes', 'The same tune, sung as Sa, Re, Ga.', { ...K.tabla([0, 1, 2, 3], n, 'The tune in note names.'), m: 6 }],
  ['Sing and record', 'The whole song once. Then hear yourself.', { k: 'perform', raag: k, parts: ['sthayi', 'antara'], soft: 1, rec: 'song-' + k, song: k, m: 1.6, h: n, say: 'The whole song, with tabla.' }]]; };
const openSong = (k) => {
  const s = SONGS.find((x) => x.k === k), r = RAAG[k], W = songWays(k), b = best(k);
  $('sheet').innerHTML = `<p class="soft small">Raag ${r.n}. ${HOUR[k]}. Teentaal, 16 beats</p><h2 id="sh" tabindex="-1">${s.t}</h2>${b ? `<p class="best">Your best: ${Math.round(b * 100)}% of the notes in tune</p>` : ''}
    <button class="go" data-w="0">${icon('play')} Learn it line by line</button><ul class="ways">${W.slice(1).map(([t, d], i) => `<li><button data-w="${i + 1}"><span><b>${t}</b><small>${d}</small></span>${icon('play')}</button></li>`).join('')}</ul><div id="mine"></div>
    <h3 class="wkh">The words</h3><ol class="words">${r.text.map((t, i) => `<li><span lang="hi">${t}</span><small>${r.mean[i]}</small></li>`).join('')}</ol>${keyArt(r.set)}<button class="wide" id="lc">Close</button>`;
  $('sheet').onclick = (e) => { const x = e.target.closest('[data-w]'); if (e.target === $('sheet') || e.target.id === 'lc') $('sheet').close(); else if (x) practise({ ...W[x.dataset.w][2] }); };
  if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; $('sh').focus({ preventScroll: true }); mine('song-' + k, $('mine'), 'Your last recording');
};
// a recording kept on this device, with a way to delete it
const mine = async (id, at, title) => {
  let b = null; try { b = await box('readonly', (o) => o.get(id)); } catch (e) {} if (!b || !at?.isConnected) return; const u = URL.createObjectURL(b);
  at.innerHTML = `<div class="stack mine"><h3>${title}</h3><audio controls></audio><button class="text">Delete this recording</button></div>`; at.querySelector('audio').src = u;
  at.querySelector('button').onclick = async () => { try { await box('readwrite', (o) => o.delete(id)); URL.revokeObjectURL(u); at.innerHTML = ''; } catch (e) {} };
};
const songsPage = () => {
  const at = Math.max(S.next || 1, ...Object.keys(S.done).map(Number));
  const card = (s) => { const r = RAAG[s.k], b = best(s.k); return `<button class="aura a${s.a}" data-song="${s.k}"><small>Learn it here, line by line</small><b>${s.t}</b><span lang="hi">${r.text[0]}</span><i>${b ? `Best ${Math.round(b * 100)}%` : at < s.day ? `From lesson ${lessonOf(s.day) + 1}` : 'Ready for you'}<span class="play">${icon('play')}</span></i></button>`; };
  $('home').innerHTML = `${head('Songs', songsFrom)}<p class="soft lead">Hit film songs, old and new, and one song of our own in each raag.</p>${SONGS.map((s) => `<section class="hits"><h2>Raag ${RAAG[s.k].n}</h2><p class="soft small">${HOUR[s.k]}</p><div class="songs">${card(s)}</div>${tuck(HITS[s.k].map(([t, film, y], i) => `<li><button data-hit="${s.k},${i}"><span><b>${t}</b><small>${film}, ${y}</small></span>${icon('play')}</button></li>`), 3, 'More film songs', 'ways', 'ul')}</section>`).join('')}<p class="soft small lead" style="margin-top:18px">Film songs open on YouTube. The words of our own songs are new, written for this course.</p>`;
  $('home').onclick = (e) => { const h = e.target.closest('[data-hit]'); if (h) { const [k, i] = h.dataset.hit.split(','); return openHit(k, +i); } const b = e.target.closest('[data-song]'); if (b) openSong(b.dataset.song); };
};

// ---- what the voice can do: how low and high it goes, how long one breath lasts, and which notes lean flat or sharp
const pitchName = (a) => NAMES[((a % 12) + 12) % 12] + (3 + Math.floor((a + 2) / 12)); // a: semitones from D3
const leanOf = (k) => { const x = S.lean?.[k]; return x && x[1] > 1.5 ? Math.round(x[0] / x[1]) : null; };
const keepLean = (L, got) => L.n.forEach((n, i) => { const g = got[i]; if (g.all < .15 || Math.abs(g.sum / g.all) > 250) return; const x = ((S.lean ??= {})[n.k] ??= [0, 0]); if (x[1] > 25) { x[0] *= .7; x[1] *= .7; } x[0] += g.sum; x[1] += g.all; });
const leanText = (c) => (Math.abs(c) <= 12 ? 'In tune' : c < 0 ? `${-c} cents flat` : `${c} cents sharp`);
const holdStep = { k: 'hold', m: 2, h: 'One breath', say: 'Sing Sa and hold it while it feels easy.' }, rangeStep = { k: 'range', m: 2, h: 'Your range', say: 'Slide down on aa. Then slide up.' };
const GOALS = [20, 50, 70];
const openVoice = () => {
  const v = S.voice || {}, notes = ['S', 'r', 'R', 'g', 'G', 'M', 'M#', 'P', 'd', 'D', 'n', 'N'].filter((k) => leanOf(k) !== null), nm = (k) => cap(k), D = Object.entries(S.diary || {}).reverse().slice(0, 14), wk = weekMin(), goal = S.goal || 50;
  const say = (k) => { const d = new Date(...k.split('-').map((x, i) => (i === 1 ? x - 1 : +x))); return k === dayKey() ? 'Today' : d.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'short' }); };
  $('sheet').innerHTML = `<h2 id="sh" tabindex="-1">Your voice</h2><div class="facts vf"><li><b>${v.lo !== undefined ? `${pitchName(v.lo)} to ${pitchName(v.hi)}` : 'Not yet'}</b><span>your easy range</span><button id="vr">${v.lo !== undefined ? 'Measure again' : 'Find my range'}</button></li><li><b>${v.hold ? `${v.hold} s` : 'Not yet'}</b><span>your longest steady breath</span><button id="vb">${v.hold ? 'Try again' : 'Hold one breath'}</button></li></div>
    <h3 class="wkh">Flat or sharp</h3>${notes.length ? `<ul class="lean">${notes.map((k) => { const c = leanOf(k); return `<li><b>${nm(k)}</b><i aria-hidden="true"><u style="left:${50 + clamp(c, -50, 50) * .9}%" class="${Math.abs(c) <= 12 ? 'ok' : ''}"></u></i><span>${leanText(c)}</span></li>`; }).join('')}</ul><p class="soft small">100 cents is one step to the next key.</p>` : '<p class="soft">Sing a few lines with the microphone on, and each note will show here.</p>'}
    <h3 class="wkh">This week: ${wk} of ${goal} minutes</h3><div class="bar" role="img" aria-label="${Math.min(100, Math.round(wk / goal * 100))}% of your week"><i style="width:${Math.min(100, wk / goal * 100)}%"></i></div><div class="row goals" role="group" aria-label="Weekly goal">${GOALS.map((g) => `<button data-goal="${g}" aria-pressed="${g === goal}">${g} min</button>`).join('')}</div>
    <h3 class="wkh">Your journal</h3>${D.length ? `<ul class="diary">${D.map(([k, a]) => `<li><b>${say(k)}<small>${Math.max(1, Math.round((S.log?.[k] || 0) / 60))} min</small></b><span>${a.join(', ')}</span></li>`).join('')}</ul>` : '<p class="soft">What you sing each day is written here.</p>'}<button class="wide" id="lc" style="margin-top:14px">Close</button>`;
  $('sheet').onclick = (e) => { const g = e.target.closest('[data-goal]'); if (e.target === $('sheet') || e.target.id === 'lc') { $('sheet').close(); if (tab === 'today') home(); } else if (e.target.id === 'vr') practise({ ...rangeStep }); else if (e.target.id === 'vb') practise({ ...holdStep }); else if (g) { S.goal = +g.dataset.goal; save(); const y = $('sheet').scrollTop; openVoice(); $('sheet').scrollTop = y; } };
  if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; $('sh').focus({ preventScroll: true });
};
const weekMin = () => { let m = 0; for (let i = 0; i < 7; i++) { const t = new Date(); t.setHours(12); t.setDate(t.getDate() - i); m += (S.log?.[dayKey(+t)] || 0) / 60; } return Math.round(m); };
const diary = (x) => { const D = (S.diary ??= {}), k = dayKey(); D[k] ??= []; if (!D[k].includes(x)) D[k].push(x); for (const o of Object.keys(D).slice(0, -30)) delete D[o]; };

const needMic = () => { cue('This needs the microphone', 'q'); tip('Turn it on in Settings, then come back.'); };
Object.assign(STEP, {
  // three quiet tries. The time runs while the voice sounds, and small gaps are forgiven
  async hold(q) {
    $('mid').innerHTML = voice('Sa') + status; await warm(); if (!mic) return needMic(); drone(true); mic.leak = .008; let top = 0; const aim = Math.max(10, (S.voice?.hold || 0) + 1);
    for (S.turn = 0; S.turn < 3; S.turn++) {
      place(S.turn, 3); let on = 0, off = 0, z = 0; ring = () => on / aim; $('nn').textContent = 'Sa'; cue('Breathe in', 'q'); tip('Fill the belly, not the shoulders.'); amp = .2; await wait(3); cue('Sing Sa and hold it'); tip('Stop while it still feels easy.');
      await new Promise((ok) => { hearing = (v, dt, now) => { z += dt; const s = v !== null && Math.abs(fold(v, 0)) < 1.5; if (v !== null) { const c = fold(v, 0) * 100, ok = Math.abs(c) <= 50; Str.sing(c, ok); if (line) keepAt(line, now, c, ok, 0); } else Str.sing(null, false); if (s) { on += dt + (on ? off : 0); off = 0; amp = .7; $('nn').textContent = Math.floor(on) + ' s'; } else off += dt; if (on > .8 && off > .6 || z > 60 || !on && z > 15) { hearing = null; ok(); } else if (on && on <= .8 && off > .6) { on = off = 0; } }; });
      top = Math.max(top, Math.floor(on)); cue(on > .8 ? `${Math.floor(on)} seconds` : 'I did not hear you', on > .8 ? 'ok' : 'q'); tip(S.turn < 2 ? 'Rest. Breathe as you like.' : ''); await wait(S.turn < 2 ? 5 : 1.5);
    }
    const was = S.voice?.hold || 0; if (top) { (S.voice ??= {}).hold = Math.max(was, top); keepBreath(top); } save(); $('turns').textContent = ''; cue(top > was && was ? 'Longer than before.' : 'Well done.', 'ok'); tip(top ? `Your longest today was ${top} seconds.` : 'Come closer to the phone and try again.'); ready();
  },
  // the lowest and the highest note that the voice can hold for a moment
  async range(q) {
    $('mid').innerHTML = strings('play') + ringHtml('Sa') + liveLine + status; await warm(); if (!mic) return needMic(); quiet(droning); mic.leak = .008; let lo = null, hi = null, n = null, t = 0;
    const part = async (up, say, help) => { let still = 0; cue(say); tip(help); amp = .5; const T0 = clk(); ring = () => (clk() - T0) / 25; hearing = (v, dt) => { showLive(v); if (v === null) { n = null; t = 0; still += dt; return; } still = 0; const k = Math.round(v); if (k === n) t += dt; else { n = k; t = 0; } if (t > .35) { if (up ? hi === null || k > hi : lo === null || k < lo) { if (up) hi = k; else lo = k; $('nn').textContent = pitchName(k + S.sa); } } }; await till(clk() + 25); hearing = null; };
    await part(0, 'Aa, from Sa slowly down', 'Rest on each note for a moment. Stop where it gets breathy.'); cue('Rest', 'ok'); tip('Now the other way.'); $('nn').textContent = 'Sa'; await wait(4); await part(1, 'Aa, from Sa slowly up', 'Stay light. Stop before it feels tight.');
    ring = null; if (lo === null || hi === null || hi - lo < 3) { cue('I did not hear enough', 'q'); tip('Try again in a quiet room, a little closer to the phone.'); return ready(); }
    Object.assign((S.voice ??= {}), { lo: lo + S.sa, hi: hi + S.sa }); save(); $('nn').textContent = hi - lo; const o = Math.floor((hi - lo) / 12), h = (hi - lo) % 12; cue(`${pitchName(lo + S.sa)} to ${pitchName(hi + S.sa)}`, 'ok'); tip(`${o ? `${o} octave${o > 1 ? 's' : ''}${h ? ` and ${h} half steps` : ''}` : `${h} half steps`}. Songs feel easy when they stay inside it.`); ready();
  },
});

// ---- after a practice: how it went, line by line. A tap on a line sings just that one
const results = () => {
  const q = cur; if (!P || P.min || q?.k !== 'phrase' || $('deck').hidden) return false; const R = Array.from(q.got || [], (x, i) => [x, i]).filter(([x]) => x !== undefined); if (!R.length) return false;
  run++; hearing = null; line = ring = picture = view = tgt = null; hush(); micOff(); $('deck').hidden = true; const all = R.reduce((c, [x]) => c + x, 0) / R.length, p = Math.round(all * 100), many = q.L.length > 1;
  const name = (i) => { const x = [].concat(q.L[i]); return x[2] ? `<span lang="hi">${x[2]}</span>` : namesOf(x); }, word = p >= 90 ? 'Beautiful' : p >= 75 ? 'Good' : p >= 50 ? 'Getting there' : 'Just starting', worst = R.reduce((a, b) => (b[0] < a[0] ? b : a));
  $('dots').innerHTML = '<i class="d"></i>'; $('say').innerHTML = `<p>${q.h}</p><h2 id="h" tabindex="-1">${word}</h2>`;
  $('mid').innerHTML = `<div class="score" role="img" aria-label="${p}% of the notes in tune"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="${grade(all)}" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="${p} 100"/></svg><b>${p}</b><span>% in tune</span></div>${many ? `<h3>${worst[0] < .8 ? 'Tap a line to work on it' : 'Every line went well'}</h3><ul class="lines">${R.map(([x, i]) => `<li><button data-i="${i}" aria-label="Sing line ${i + 1} again, ${Math.round(x * 100)}% in tune"><b class="${grade(x)}">${Math.round(x * 100)}</b><span>${name(i)}</span>${icon('play')}</button></li>`).join('')}</ul>` : ''}`;
  const again = (o) => { P = { s: [o], keep: P.keep }; S.turn = 0; (async () => { if (S.mic) await micOn(); if (P) paint(); })(); }, plain = () => { const o = { ...q }; delete o.got; delete o.sum; return o; };
  $('mid').onclick = (e) => { const b = e.target.closest('.lines [data-i]'); if (b) again({ ...plain(), L: [q.L[+b.dataset.i]], m: 3, song: undefined }); };
  $('foot').innerHTML = `<button class="go" id="next">Done</button><button class="wide" id="ra">Sing it again</button>`; $('next').onclick = close; $('ra').onclick = () => again(plain()); $('les').scrollTop = 0; $('h').focus({ preventScroll: true }); return true;
};

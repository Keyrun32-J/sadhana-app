// The warm-up and the raag sessions: one sitting of 10 or 20 minutes in one piece, the only kind there is (KJ, 2026-12-26). The tanpura goes on from the first minute to the last. The harmonium plays with every note:
// first alone for five seconds or more, then the app asks the learner to sing along with it. No breathing steps in between. Every session goes its whole way on every day of the course.
const FLOW = [10, 20], LEAD = .12; // LEAD: seconds in front of a line in its recording
// a line of more than eight beats is cut at its bars, so that it fits into one breath
const cutLine = (x) => {
  const h = x.startsWith('h:'), out = []; let now = [], n = 0;
  for (const b of (h ? x.slice(2) : x).split('/').map((s) => s.trim())) { const k = line_((h ? 'h:' : '') + b).beats; if (n && n + k > 8) { out.push(now); now = []; n = 0; } now.push(b); n += k; }
  return [...out, now].map((b) => (h ? 'h:' : '') + b.join(' / '));
};
// a long phrase of a raag rests somewhere near its middle: there it is cut in two
const cutPhrase = (x) => {
  const L = line_(x), w = x.split(' '); if (L.beats <= 10) return [x]; let best = -1, far = 1e9; L.n.slice(0, -2).forEach((n, i) => { const off = Math.abs(n.at + n.b - L.beats / 2); if (i && n.b >= 2 && off < far) { far = off; best = i; } });
  return best < 0 ? [x] : [w.slice(0, best + 1).join(' '), w.slice(best + 1).join(' ')];
};
// a line of a song is sung in halves, two bars each, with its words
const halfSong = (r, i) => { const b = r.song[i].split(' / '), w = r.words[i].split(' / '); return [0, 2].map((k) => [b.slice(k, k + 2).join(' / '), w.slice(k, k + 2).join(' / ')]); };
// the parts of the sitting: t name, say what to do, w share of the time, turns [lines, seconds for a beat], sung one after the other and then from the last one again. full: the first round is always sung to its end.
// without a raag it is the warm-up, what a singer does in the morning or before singing (KJ): the voice wakes on a hum, low notes, every note held, aaroh and avroh, aakaar, alankars, and a hum to cool down
const flowParts = (raag) => {
  const d = Math.floor(Date.now() / 864e5), there = (K, b) => [...K, ...K.slice(0, -1).reverse()].map((k) => `${k}:${b}`), sa = { t: 'Long Sa', say: 'Sing aa. Let your voice melt into the harmonium.', w: .4, cue: 'Sing along on aa', turns: [[['S:6'], 1]], full: 1 };
  if (!raag) {
    const up = "S R G M / P D N S'", down = "S' N D P / M G R S", K = Object.values(PAT), L = K.map((_, i) => K[(d + i) % K.length]).map((p) => [...p.up, ...p.dn].flatMap(cutLine)); // the alankars, a different one first each day
    return [{ t: 'Wake the voice', say: 'Hum softly, lips closed.', w: .4, cue: 'Hum along', turns: [[['S:5', 'S:6'], 1]], full: 1 }, sa,
      { t: 'Low notes', say: 'Go down gently. Stop where it gets breathy.', w: .7, turns: [[['N.:5', 'D.:5', 'N.:5', 'S:5'], 1]], full: 1 }, { t: 'Hold each note', say: 'All seven notes, up to high Sa and back.', w: 2.6, turns: [[there("S R G M P D N S'".split(' '), 5), 1]], full: 1 },
      { t: 'Aaroh, going up', say: 'From Sa up to high Sa.', w: 1, turns: [[['S R G M', "P D N S'", up], 1], [[up], 1]] }, { t: 'Avroh, coming down', say: 'From high Sa down to Sa.', w: 1, turns: [[["S' N D P", 'M G R S', down], 1], [[down], 1]] },
      { t: 'Aakaar', say: 'Aaroh and avroh, all on aa.', w: 1, cue: 'Sing along on aa', how: 'aa', turns: [[[up, down], .85]] }, { t: 'Alankar', say: 'Patterns of notes. Slowly first, then quicker.', w: 2.4, turns: L.flatMap((x) => [[x, 1], [x, .8]]), round: 1 },
      { t: 'Cool down', say: 'Hum softly. Let the voice rest on Sa.', w: .4, cue: 'Hum along', home: 1 }];
  }
  const r = raagOf(raag), up = cutLine(r.aroh), down = cutLine(r.avaroh), runs = r.taan ? r.taan.flatMap(cutLine) : [];
  return [sa, { t: 'Hold each note', say: `The notes of ${r.n}, up to high Sa and back.`, w: 2.5, turns: [[there([...(r.hold || r.set).split(' '), "S'"], 5), 1]], full: 1 }, { t: 'Aaroh, going up', say: `The way up in ${r.n}.`, w: .8, turns: [[up, 1]], full: 1 }, { t: 'Avroh, coming down', say: `The way down in ${r.n}.`, w: .8, turns: [[down, 1]], full: 1 },
    { t: 'Aaroh and avroh', say: 'Up and down, a little quicker.', w: .8, turns: [[[...up, ...down], .85]] }, { t: 'Alaap', say: `Slow phrases. ${r.n} rests on ${r.home}.`, w: 2.6, turns: [[[...r.ph.flatMap(cutPhrase), ...r.pakad.flatMap(cutLine)], .75]] },
    ...(r.song ? [{ t: 'The song', say: SONGS.find((x) => x.k === raag).t, w: 2.2, how: 'words', turns: [[[0, 1, 2, 3].flatMap((i) => halfSong(r, i)), .8]] }] : []), ...(r.taan && reached() >= 53 ? [{ t: 'Quick runs', say: 'Light, never loud.', w: 1.4, turns: [[runs, 1], [runs, .85]] }] : []), { t: 'Come home to Sa', say: 'Softer now. Let the voice rest on Sa.', w: .4, home: 1 }];
};
// the whole sitting, line by line, each line twice: hear = to be heard, then to be sung. at: when it begins, len: how long it is, rest: until the next one begins.
// one note alone is one long sound: hold = how long it goes on after the five seconds, while the learner joins it
const HEAR = 5;
const flowPlan = (min, slow = S.slow, raag) => {
  const all = min * 60, parts = flowParts(raag), items = [], secs = []; let at = 0;
  parts.forEach((p, i) => {
    const till_ = at + p.w / parts.slice(i).reduce((c, x) => c + x.w, 0) * (all - at); secs.push({ t: p.t, say: p.say, cue: p.cue, a: at });
    const add = (o) => { items.push({ at, p: i, ...o }); at += o.len + o.rest; };
    const put = (x, b, end) => {
      const L = Array.isArray(x) ? line_(...x) : line_(x), bt = b * (slow && !end ? 1.35 : 1), len = L.beats * bt, one = L.n.length === 1;
      if (one) add({ L: line_(`${x.split(':')[0]}:${HEAR}`), bt: 1, len: HEAR, rest: 0, hear: 1, hold: len }); else add({ L, bt, len, rest: Math.max(0, Math.ceil((HEAR - len) / bt - .01)) * bt, hear: 1, how: p.how });
      add({ L, bt, len, rest: end ? 0 : bt, hear: 0, held: one, how: p.how });
    };
    if (p.home) { while (all - at > 19) put('S:6', 1); put(`S:${clamp(Math.round(all - at - HEAR), 4, 10)}`, 1, 1); return; }
    for (let r = 0, n = 0; at + 8 < till_ || p.full && !r; r++) { const [L, b] = p.turns[p.round ? r % p.turns.length : Math.min(r, p.turns.length - 1)]; for (n = 0; n < L.length && (at + 8 < till_ || p.full && !r); n++) put(L[n], b); }
  });
  return { items, secs, all: at };
};
const flowStep = (min, raag) => ({ k: 'flow', m: min, raag, h: raag ? 'Raag ' + raagOf(raag).n : 'Warm up', say: 'Hear the note, then sing along.' });
const doFlow = (min, raag) => practise(knowsSa() ? [flowStep(min, raag)] : [...['speak', 'choose'].map((k) => ({ ...DAYS[0].s.find((q) => q.k === k), m: 1 })), flowStep(min - 2, raag)], min);

// one line of the harmonium as one recording, with a little room in front
const bakeFlow = async (I, i) => {
  const { bt, hold } = I[i], L = hold ? line_(I[i].L.n[0].k + (I[i].L.n[0].oct > 0 ? "'" : I[i].L.n[0].oct ? '.' : '') + ':' + (HEAR + hold)) : I[i].L, R = ec.sampleRate, c = new OfflineAudioContext(2, Math.ceil((L.beats * bt / SPEED + LEAD + 1.6) * R), R), out = room(c);
  notesOf(L, bt, 1, -LEAD, (s, a, d, v, fi, fo, j) => sustain(s, a, d, v, fi, fo, null, j, c, out)); return c.startRendering();
};
const ALONE = .75, SOFTER = .58; // the harmonium alone, and softer under the learner's voice
const playFlow = (b, T, { hear, hold }) => {
  const v = (hear ? ALONE : SOFTER) * vol('h'), n = ec.createBufferSource(), g = ec.createGain(), t0 = T / SPEED - LEAD, t = Math.max(ec.currentTime, t0), o = t - t0; if (o >= b.duration) return;
  n.buffer = b; g.gain.setValueAtTime(o ? 0 : v, t); if (o) g.gain.linearRampToValueAtTime(v, t + .03); if (hold) g.gain.setTargetAtTime(SOFTER * vol('h'), T / SPEED + HEAR / SPEED, .2);
  n.connect(g).connect(main()); n.start(t, o); if (playing.length > 40) playing.splice(0, 20); playing.push([n, g]);
};
// the last three seconds before the learner sings are counted
const countIn = async (T) => { for (const k of [3, 2, 1]) { await till(T - k); tip(`Sing along in ${k}`); } await till(T - .03); };

STEP.flow = async (q) => {
  const me = run, plan_ = (q.plan = flowPlan(q.m, S.slow, q.raag)), { items: I, secs, all } = plan_; q.pos ??= 0; let i = Math.max(0, I.findLastIndex((x) => x.at <= q.pos + .05)), part = -1, h = 0, n = 0; if (!I[i].hear) i--; // a line is always heard before it is sung
  // Next and Back go from part to part. False where there is none
  q.jump = (by) => { const to = secs[I.findLast((x) => x.at <= q.pos + .05).p + by]; if (!to) return false; q.pos = to.a; playIcon(true); redo(); return true; };
  $('mid').innerHTML = laneHtml(q); $('lane').onpointerdown = touchNote; const titled = (p) => { if (p === part) return; part = p; $('say').firstChild.firstChild.data = secs[p].t; $('h').textContent = secs[p].say; save(); }; if (P?.s.length === 1) $('dots').innerHTML = '';
  titled(I[i].p); await warm(); drone(true); const first = await bakeFlow(I, i); if (me !== run) throw 'left'; let T = clk() + .3; playFlow(first, T, I[i]);
  const show_ = (k, at, more) => { const x = I[k], y = I[k + 1]; return { L: x.L, T: at, bt: x.bt, how: x.how || 'names', p: [], play: 1, after: y ? { L: y.L, T: at + x.len + x.rest } : null, ...more }; };
  for (; i < I.length; i++) {
    const { L, bt, len, rest, p, hear, at } = I[i], T2 = T + len + rest; q.pos = at; at_ = { i, n: I.length, t: 0, a: at, all }; titled(p);
    // the next line is prepared and set at once. Then it comes in time even if the phone is busy for some seconds
    const next = I[i + 1]; if (next && !next.held) bakeFlow(I, i + 1).then((b) => { if (me === run) playFlow(b, T2, next); }).catch(() => {});
    view = show_(i, T); amp = .8;
    if (hear) { cue('Listen', 'q'); if (!$('tip').textContent) tip('Hear the note first.'); await till(T + .4); echoOn(); const count = countIn(T2); count.catch(() => {}); await till(T + len - .1); echoOff(SOFTER / ALONE); await count; T = T2; continue; }
    cue(secs[p].cue || (I[i].how === 'words' ? 'Sing the words' : 'Sing along')); tip('Match your voice to it.'); const w = view, got = mic ? score(w, 1) : null; tgt = () => { const t = (clk() - T) / bt; return L.n.find((x) => t >= x.at && t < x.at + x.b)?.s ?? null; };
    await till(T + len); hearing = tgt = null; if (got) { const [k, say] = verdict2(L, got, w.hit), heard = !/^I cannot/.test(say); if (heard) { h += k; n += L.n.length; if ($('lp')) $('lp').textContent = Math.round(h / n * 100) + '% in tune'; if (sure()) { keepNotes(L, w.hit); keepLean(L, got); keepGrowth(L, got, w.hit); } } tip(heard ? say : unheard()); } else tip('Let the harmonium carry you.');
    if (!rest) break; view = show_(i + 1, T2, { soon: 1 }); cue('Listen', 'q'); await till(T2 - .03); T = T2;
  }
  await till(clk() + .6); $('turns').textContent = ''; cue(n && h / n > .8 ? 'Beautifully in tune.' : 'Well done.', 'ok'); ready();
};

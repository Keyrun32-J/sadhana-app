// The player under every part of a lesson: the harmonium keys, the slider over the whole lesson, and back, pause, next.
// One part flows into the next by itself, so the learner can keep singing without touching the screen.
ICON.pause = '<rect x="6" y="4.5" width="4.4" height="15" rx="1.4" fill="currentColor"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.4" fill="currentColor"/>';
ICON.back = '<path d="M18 5.5v13L8.5 12z" fill="currentColor"/><path d="M6 5.5v13"/>'; ICON.skip = '<path d="M6 5.5v13l9.500-6.500z" fill="currentColor"/><path d="M18 5.500v13"/>';
$('back').innerHTML = icon('back') + '<span>Back</span>'; $('skip').innerHTML = icon('skip') + '<span>Next</span>';
ICON.rep = '<path d="M4 11V9.500a3 3 0 0 1 3-3h12M16 3l3.500 3.500L16 10M20 13v1.500a3 3 0 0 1-3 3H5M8 21l-3.500-3.500L8 14"/>'; $('rep1').innerHTML = icon('rep') + '<span>Repeat</span>'; ICON.slow = '<path d="M4 16.500a8 8 0 0 1 16 0M12 16.500 7.500 11"/><circle cx="12" cy="16.500" r="1.300"/>'; $('slow').innerHTML = icon('slow') + '<span>Slower</span>';
const playIcon = (on) => { const b = $('pause'); if (on) delete b.dataset.on; else b.dataset.on = 1; b.innerHTML = icon(on ? 'pause' : 'play') + `<span>${on ? 'Pause' : 'Play'}</span>`; b.setAttribute('aria-label', on ? 'Pause' : 'Play'); };

// ---- keys
const LOWEST = -3, HIGHEST = 16, UNDER = [1, 3, 8, 10], NOKEYS = ['rec', 'play', 'pick', 'raag', 'choose', 'speak', 'breathe', 'taal', 'hold', 'write'];
let lit = null, sang = null;
const black = (s) => [1, 3, 6, 8, 10].includes(((s + S.sa + 2) % 12 + 12) % 12);
const drawKeys = () => {
  const v = $('keys'), W0 = v.clientWidth, H = v.clientHeight; if (!W0) return; v.setAttribute('viewBox', `0 0 ${W0} ${H}`); lit = sang = null;
  // the names on the keys are the notes of this lesson
  const used = new Set((cur?.set?.split(' ') || (cur?.L || []).flatMap((x) => line_([].concat(x)[0]).n.map((n) => n.k))).map((k) => SEMI[k])), names = new Set(used.size > 4 ? used : [0, 2, 4, used.has(6) ? 6 : 5, 7, 9, 11]);
  const lo = LOWEST - black(LOWEST), hi = HIGHEST + black(HIGHEST), K = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), W = W0 / K.filter((s) => !black(s)).length; let x = 0, a = '', b = '';
  for (const s of K) {
    const m = (s % 12 + 12) % 12, t = names.has(m) ? ['Sa', 'Re', 'Re', 'Ga', 'Ga', 'Ma', 'Ma', 'Pa', 'Dha', 'Dha', 'Ni', 'Ni'][m] : '', deco = UNDER.includes(m) ? 'text-decoration="underline"' : m === 6 ? 'text-decoration="overline"' : '';
    if (!black(s)) { a += `<g data-s="${s}" id="k${s}" class="w"><rect x="${(x + .8).toFixed(1)}" y="0" width="${(W - 1.6).toFixed(1)}" height="${H}" rx="6"/><text x="${(x + W / 2).toFixed(1)}" y="${H - (H < 62 ? 6 : 9)}" ${deco}>${T(t)}</text></g>`; x += W; }
    else b += `<g data-s="${s}" id="k${s}" class="b"><rect x="${(x - W * .33).toFixed(1)}" y="-4" width="${(W * .66).toFixed(1)}" height="${H * .6 + 4}" rx="5"/><text x="${x.toFixed(1)}" y="${H * .6 - 7}" ${deco}>${T(t)}</text></g>`;
  }
  v.innerHTML = a + b; keyNames(v);
};
// a name never leaves its key, whatever the size of the letters and the language: it is drawn smaller when the key is narrow
const keyNames = (v) => { for (const c of ['.w', '.b']) { const A = [...v.querySelectorAll(c + ' text')], tall = c === '.w' ? (v.clientHeight * .4 - (v.clientHeight < 62 ? 7 : 10)) / (parseFloat(getComputedStyle(A[0] || v).fontSize) * (LANG === 'en' ? .74 : .95)) : 1, k = Math.min(1, tall, ...A.map((t) => (+t.parentElement.firstElementChild.getAttribute('width') - 2) / (t.getComputedTextLength() || 1))); if (k < 1) for (const t of A) { const x = t.getAttribute('x'), y = t.getAttribute('y'); t.setAttribute('transform', `translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})`); } } };
// a lesson is always seen whole, down to the last row of buttons. When large letters or a long language need more room than the window has, the least needed things give way, in the order of [data-t] in sizes.css
// It is measured again when the words change. Within one part things only give way, so nothing jumps back and forth
let fitted = '';
const fitLesson = () => { const L = $('les'); if (L.hidden) return; const k = [P ? 'p' + (P.at || 0) : S.day + '.' + S.step, cur?.k, innerWidth, innerHeight, LANG].join(); if (k !== fitted) { fitted = k; delete L.dataset.t; } let n = +L.dataset.t || 0; while (n < 5 && L.scrollHeight > L.clientHeight + 1) L.dataset.t = ++n; };
{ const o = new MutationObserver(fitLesson); for (const i of ['say', 'mid', 'over', 'foot']) o.observe($(i), { childList: true, characterData: true, subtree: true }); o.observe($('deck'), { attributes: true, attributeFilter: ['hidden', 'class'] }); o.observe($('les'), { attributes: true, attributeFilter: ['hidden'] }); addEventListener('resize', fitLesson); document.fonts?.ready.then(fitLesson); }
// a small still keyboard with the notes of a lesson lit, for the pages
const keyArt = (set) => {
  const on = new Set(set.split(' ').filter(Boolean).map((k) => SEMI[k])); if (!on.size) on.add(0); if (on.size > 4) on.add(12); const K = Array.from({ length: 13 + black(12) }, (_, i) => i), first = black(0) ? [-1] : [], all = [...first, ...K], W = 320 / all.filter((s) => !black(s)).length; let x = 0, a = '', b = '';
  for (const s of all) { const c = on.has(s) ? ' class="on"' : '', t = on.has(s) ? (s === 12 ? 'Sa' : ['Sa', 'Re', 'Re', 'Ga', 'Ga', 'Ma', 'Ma', 'Pa', 'Dha', 'Dha', 'Ni', 'Ni'][s]) : ''; if (!black(s)) { a += `<g${c}><rect x="${x + 1}" width="${W - 2}" height="150" rx="8"/><text x="${x + W / 2}" y="136">${t}</text></g>`; x += W; } else b += `<g class="b${c ? ' on' : ''}"><rect x="${x - W * .33}" y="-6" width="${W * .66}" height="96" rx="6"/><text x="${x}" y="80">${t}</text></g>`; }
  return `<svg class="art" viewBox="0 0 320 150" aria-hidden="true">${a}${b}</svg>`;
};
const mark1 = (was, now, c) => { if (was === now) return; if (was !== null) $('k' + was)?.classList.remove(c); if (now !== null) $('k' + now)?.classList.add(c); };
$('keys').onpointerdown = (e) => { const g = e.target.closest('[data-s]'); if (!g || !eb) return; const s = +g.dataset.s; e.preventDefault(); sustain(s, 0, 1.6, .75, .05, .6); g.classList.add('t'); setTimeout(() => g.classList.remove('t'), 350); if ($('pause').dataset.on) cue(TWELVE[(s % 12 + 12) % 12].replace(/^./, (c) => c.toUpperCase()), 'ok'); };
new ResizeObserver(() => { if (!$('deck').hidden) drawKeys(); }).observe($('keys'));

// ---- the whole lesson as one line of time
let at_ = null, held = null, since = 0; // at_: turn i of n and the seconds since it began. held: the slider while it is being moved
const plan = () => (P ? P.s : lesson(S.day).s).map((q) => q.m * 60);
let mins = [];
// one line over the keys says what comes next, as in the first app
const upNext = () => {
  const c = said($('cue')), name = (L) => { const w = L.n.slice(0, 6).map((n) => cap(n.k)).join(' '); return L.n.length > 6 ? w + ' ...' : w; };
  if ($('pause').dataset.on || WAITS.includes(cur?.k)) return ''; if (cur?.k === 'phrase' && view?.L && at_) { if (/^Listen/.test(c)) return 'Next: now you sing'; if (/^Breathe/.test(c)) return 'Next: ' + name(view.L); if (at_.i + 1 < at_.n) return 'Next: ' + (cur.both ? 'the next line' : 'listen again'); }
  if (cur?.k === 'flow' && at_) return /^(Listen|Breathe)/.test(c) ? 'Then sing' : view?.soon ? 'Next: ' + name(view.L) : view?.after ? 'Then: ' + name(view.after.L) : 'The last note';
  if (P && !P.min) return ''; const q = P ? P.s[(P.at || 0) + 1] : lesson(S.day).s[S.step + 1], z = q?.make ? q.make() : q; return z ? 'After this: ' + z.h : P ? 'Last part' : 'Last part of today';
};
const deckFrame = (dt) => {
  if ($('deck').hidden) return;
  if (!$('pause').dataset.on) { since += dt * SPEED; if (at_) at_.t += dt * SPEED; }
  const i = P ? P.at || 0 : S.step, len = mins[i] || 60, f = Math.min(1, at_?.all ? (at_.a + at_.t) / at_.all : at_ ? (at_.i + Math.min(.98, at_.t / (len / at_.n))) / at_.n : since / len), all = mins.reduce((a, b) => a + b, 0), now = mins.slice(0, i).reduce((a, b) => a + b, 0) + f * len;
  if (held === null) { const at = now / all * 1000; if (Math.abs($('pos').value - at) >= 2) { $('pos').value = at; fillRange($('pos')); } const t = mmss(now); if ($('t0').textContent !== t) { $('t0').textContent = t; $('pos').setAttribute('aria-valuetext', `${t} of ${mmss(all)}`); } }
  // a key lights while the harmonium plays it, and gets a violet mark while the voice is on it. In the ear games the keys keep the secret
  const secret = ['quiz', 'ear'].includes(cur?.k), t = view?.L ? (ear() - view.T) / view.bt : 0, on = secret ? null : view?.L ? (view.play ? view.L.n.find((n) => t >= n.at && t < n.at + n.b)?.s ?? null : null) : amp > .5 ? ampK : null;
  let v = V === null || secret || !hearing ? null : Math.round(V); while (v !== null && v < LOWEST) v += 12; while (v !== null && v > HIGHEST) v -= 12;
  mark1(lit, on, 'on'); lit = on; const u = upNext(); if (said($('nxt')) !== u) $('nxt').textContent = u; mark1(sang, v, 'v'); sang = v; flyFrame();
};
$('pos').oninput = () => { held = $('pos').value / 1000; const all = mins.reduce((a, b) => a + b, 0); $('t0').textContent = mmss(held * all); };
$('pos').onchange = () => {
  let x = $('pos').value / 1000 * mins.reduce((a, b) => a + b, 0), i = 0; held = null; while (i < mins.length - 1 && x >= mins[i]) x -= mins[i++];
  const stay = cur?.go && (P || i === S.step); if (P) { P.at = i; if (P.s[i].k === 'flow') { P.s[i].pos = x; x = 0; } } else S.step = i; S.turn = 0; into = Math.min(.99, x / mins[i]); stay ? redo() : paint(); // a performance that has begun goes on from the new place
};
let into = 0; // where in the next part to begin, 0 to 1
const startAt = (n) => { if (into) { S.turn = cur?.k === 'gate' ? 0 : Math.floor(into * n); into = 0; } if (S.turn >= n) S.turn = 0; };

// ---- which buttons this part has
const dress = () => {
  mins = plan(); at_ = null; since = 0; const k = cur?.k, line = k === 'phrase', bare = NOKEYS.includes(k) || cur?.kind === 'taal' || cur?.opts?.length > 7; $('t1').textContent = mmss(mins.reduce((a, b) => a + b, 0)); for (const id of ['keys', 'fly']) $(id).toggleAttribute('hidden', bare); $('see').hidden = bare; seeing(); $('deck').dataset.k = k; meDress(k);
  $('pause').disabled = ['rec', 'play', 'pick', 'raag', 'choose'].includes(k); $('pos').disabled = false; $('skip').classList.remove('go'); $('deck').classList.toggle('waits', WAITS.includes(k)); $('slow').disabled = !['phrase', 'gate', 'taal', 'flow'].includes(k); $('rep1').disabled = !line; $('slow').setAttribute('aria-pressed', !!S.slow); $('rep1').setAttribute('aria-pressed', rep); drawKeys();
};
$('slow').onclick = () => { S.slow = S.slow ? 0 : 1; $('slow').setAttribute('aria-pressed', !!S.slow); save(); if (!$('pause').dataset.on) redo(); };
$('rep1').onclick = () => { rep = !rep; $('rep1').setAttribute('aria-pressed', rep); tip(rep ? 'This line will come back until you tap Repeat again.' : 'On to the next line.'); };
$('pause').onclick = () => pause();
const goOn = () => { into = 0; S.turn = 0; if (P?.min) { P.at = (P.at || 0) + 1; return P.s[P.at] ? paint() : riyaazDone(P.min); } if (P) return results() || paint(); S.step++; save(); S.step < lesson(S.day).s.length ? paint() : finish(); };
$('skip').onclick = () => { if (cur?.k === 'flow' && cur.jump?.(1)) return; goOn(); };
// Back is always the screen before this one. Before the first part that is the introduction (day 1) or the page the learner came from
$('back').onclick = () => { if (cur?.k === 'flow' && cur.jump?.(-1)) return; into = 0; if (P ? !P.at : !S.step) return before(); S.turn = 0; if (P) P.at--; else S.step--; save(); paint(); };
// a part has ended. The sound stays, and after a breath the next part begins. Parts that wait for a choice do not move on
const WAITS = ['rec', 'play', 'pick', 'raag', 'choose', 'sa3'];
const onward = () => {
  const me = run; if (WAITS.includes(cur?.k)) { $('skip').classList.add('go'); return; } if (P && !P.min) { playIcon(false); return; }
  if (window.__hold) { $('skip').classList.add('go'); return; } const nx = P ? P.s[(P.at || 0) + 1] : lesson(S.day).s[S.step + 1], q = nx?.make ? nx.make() : nx; setTimeout(() => { if (me === run && q) tip('Next: ' + q.h[0].toLowerCase() + q.h.slice(1)); }, 1600 / SPEED);
  setTimeout(() => { if (me === run && les && !$('deck').hidden) goOn(); }, (['tune', 'perform', 'gate', 'check', 'quiz', 'ear'].includes(cur?.k) ? 5000 : 3200) / SPEED);
};

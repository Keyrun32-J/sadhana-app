// The first hum and the screen right after it, for install.html, iphone.html and first.html. KJ, 2027-01-01: after humming is the moment "to get our user hooked".
// Real here: the microphone, the harmonium, the melody from the person's own note. Without a microphone a sample voice hums, and the page says so.
const Hook = (() => {
  // One small story in three moments (KJ, 2027-01-01: "give them more context ... your home note ... 7 notes ... how raag bhoopali will sound with your note"). Every moment waits for a tap
  const KEY = ['D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C', 'C♯'], SUR = { 0: 'Sa', 2: 'Re', 4: 'Ga', 5: 'Ma', 7: 'Pa', 9: 'Dha', 11: 'Ni' }, W = 340;
  const kept = sessionStorage.getItem('hum'); // the hum is kept while this tab is open, so the next page goes on from it
  let sa = kept === null ? -2 : +kept, sample = kept === null, tries = 0, heard = !sample; const pause = (s) => new Promise((r) => setTimeout(r, s * 1000)), key = () => KEY[((sa % 12) + 12) % 12], spoken = () => key().replace('♯', ' sharp');
  const curve = (pts) => pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], m = (a + x) / 2; return `C${m} ${b} ${m} ${y} ${x} ${y}`; }).join('');
  // a row of notes as a picture: higher notes stand higher, each with its name
  const notes = (tune, aria) => { let at = 0; const len = tune.reduce((a, n) => a + n[1], 0) - tune[tune.length - 1][1], pts = tune.map(([s, l]) => { const x = 30 + at / len * (W - 60); at += l; return [x, 158 - s * 11]; });
    return `<svg viewBox="0 0 ${W} 192" role="img" aria-label="${aria}"><path d="${curve(pts)}"/>${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i ? 9 : 15}"/>`).join('')}${pts.map(([x, y], i) => `<text x="${x}" y="${i && pts[i + 1] && y < pts[i - 1][1] && y < pts[i + 1][1] ? y - 17 : y + (i ? 27 : 33)}" text-anchor="middle">${SUR[tune[i][0]]}</text>`).join('')}</svg>`; };
  const SCENES = [
    { h: 'That was good.', tune: [[0, 4]], beat: .6, pic: () => `<svg class="home" viewBox="0 0 240 192" role="img" aria-label="Your home note: ${spoken()}"><defs><radialGradient id="hg" cx="38%" cy="28%"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffdcb0"/><stop offset="1" stop-color="#f7b27c"/></radialGradient></defs><circle class="halo" cx="120" cy="96" r="88"/><circle class="halo" cx="120" cy="96" r="78"/><circle class="sun" cx="120" cy="96" r="64"/><text class="key" x="120" y="115" text-anchor="middle">${key()}</text></svg>`,
      before: () => 'Your hum has shown us <b>your home note.</b>', after: () => `<b>${spoken()}.</b> It sits close to your natural voice. Singers call their home note <b>Sa.</b>`, low: () => `<p class="keep">${sample ? 'This was a sample voice, because the microphone is not on.' : 'The more you sing, the better we get to know it.'}</p>`, go: 'Show me my seven notes' },
    { h: 'Music has seven notes.', tune: [[0, 1], [2, 1], [4, 1], [5, 1], [7, 1], [9, 1], [11, 2]], beat: .62, pic: (t) => notes(t, 'Seven notes rising from yours: Sa, Re, Ga, Ma, Pa, Dha, Ni'),
      before: () => 'Every voice has its own range. So yours begin <b>on your note.</b>', after: () => 'These are <b>your seven notes</b>, placed where your voice feels at home.', low: () => '', go: 'Hear a raag from my note' },
    // the app's own Bhupali (course.js: aroh S R G, then the pakad P G D P / G R S). Day 11 is true for the course of 73 days only: put both out together
    { h: 'Raag Bhupali, from your note.', tune: [[0, 1], [2, 1], [4, 2], [7, 1], [4, 1], [9, 1], [7, 1], [4, 1], [2, 1], [0, 3]], beat: .52, pic: (t) => notes(t, 'A melody that rises from your note and comes back to it'),
      before: () => 'A raag is a mood, made from a few notes. This one takes <b>five of yours.</b> It is calm, for the evening.', after: () => 'Ten quiet minutes a day, and <b>on day 11 you begin to sing it yourself.</b>', low: () => '<p class="keep">Keep Sadhana on your phone, and come back to this quiet place whenever you like.</p>', go: 'Keep it and start learning' }];
  // k: which moment (0 to 2), next: where its button leads, still: only a picture behind the install question
  // own: words to use instead, for a page where Sadhana is already on the phone
  const draw = (box, k, next, still, own) => { const c = { ...SCENES[k], ...own }; box.querySelector('.hk')?.remove(); box.insertAdjacentHTML('afterbegin', `<div class="hk"><div class="tp"><ol class="dots" aria-label="${k + 1} of 3">${SCENES.map((_, i) => `<li class="${i <= k ? 'y' : ''}"></li>`).join('')}</ol><h1>${c.h}</h1></div><div class="tune">${c.pic(c.tune)}<p class="tell" ${still ? '' : 'role="status"'}>${still ? c.after() : ''}</p><button class="later again">Hear it again</button></div><div class="low">${c.low()}<a class="go" href="#${next}">${c.go}</a>${k === 2 && !own ? '<button class="later" data-go="off">Start without keeping it</button>' : ''}</div></div>`); };
  // on: the screen is still open
  const tell = async (box, k, on) => {
    const me = ++tries, c = SCENES[k], ok = () => me === tries && on(), dots = box.querySelectorAll('.hk .tune circle'), t = box.querySelector('.tell'), again = box.querySelector('.again'); again.style.visibility = 'hidden'; t.innerHTML = c.before(); dots.forEach((d, i) => d.classList.toggle('lit', !i));
    try { await Promise.race([Voice.load(), pause(3).then(() => { throw 0; })]); await pause(k ? 1.3 : .6); for (const [i, [s, l]] of c.tune.entries()) { if (!ok()) return; if (k) dots.forEach((d, j) => d.classList.toggle('now', i === j)); dots[i].classList.add('lit'); Voice.play(sa + s, l * c.beat + .35); await pause(l * c.beat); } } catch (e) { /* no sound: the words still tell it */ }
    if (!ok()) return; dots.forEach((d) => { d.classList.remove('now'); d.classList.add('lit'); }); t.innerHTML = c.after(); again.style.visibility = '';
  };
  const listen = async () => { await Voice.wake().catch(() => {}); try { await Voice.open(); sample = false; } catch (e) { sample = true; } Voice.load().catch(() => {}); };
  // any steady note counts. The circle fills only while the voice stays near it, three seconds in all
  const hum = async (on, q, say, fill, note) => {
    q.textContent = 'Hum any note.'; say.textContent = 'Hum: mmm'; fill.setAttribute('stroke-dasharray', '0 200'); note.textContent = sample ? 'Sample voice: the microphone is not on.' : 'Whatever feels easy. There is no wrong note.'; const l = []; let held = 0, home = null, then = performance.now(), t0 = then, quiet = then;
    while (held < 3) {
      await pause(.033); if (!on()) return false; const now = performance.now(), dt = Math.min(.1, (now - then) / 1000), s = sample ? (now - t0 < 1500 ? null : -2 + .1 * Math.sin(now / 95)) : Voice.hear(); then = now;
      if (s === null) { if (now - quiet > 500) say.textContent = held ? 'Breathe, and hum again' : 'Hum: mmm'; if (now - quiet > 1200 && home === null) l.length = 0; if (now - quiet > 9000) note.textContent = 'I cannot hear you yet. Come closer and hum a little louder.'; continue; }
      quiet = now; if (home === null) { l.push([now, s]); while (now - l[0][0] > 900) l.shift(); const x = l.map((v) => v[1]).sort((a, b) => a - b), n = x.length; say.textContent = 'Good. Keep going'; if (n > 17 && now - l[0][0] > 750 && x[Math.floor(n * .9)] - x[Math.floor(n * .1)] < 1.2) { home = x[n >> 1]; held = .75; } }
      else { const d = ((s - home + 6) % 12 + 12) % 12 - 6, ok = Math.abs(d) < .9; if (ok) held += dt; say.textContent = ok ? 'Yes. Stay there' : 'Come back to your note'; }
      fill.setAttribute('stroke-dasharray', `${Math.min(100, held / 3 * 100)} 200`);
    }
    sa = Math.max(-10, Math.min(19, Math.round(home))); heard = !sample; sessionStorage.setItem('hum', sa); Voice.shut(); await pause(.8); return on();
  };
  const home = async () => { await Voice.load(); await Voice.play(sa, 2.4); };
  return { home, pic: () => SCENES[0].pic(), draw, tell, listen, hum, get sa() { return sa; }, get heard() { return heard; } };
})();

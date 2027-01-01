// The first hum and the screen right after it, for install.html and iphone.html. KJ, 2027-01-01: after humming is the moment "to get our user hooked".
// Real here: the microphone, the harmonium, the melody from the person's own note. Without a microphone a sample voice hums, and the page says so.
// The melody is the app's own Bhupali (course.js: aroh S R G, then the pakad P G D P / G R S). Day 11 is true for the course of 73 days only: put both out together
const Hook = (() => {
  const TUNE = [[0, 1], [2, 1], [4, 2], [7, 1], [4, 1], [9, 1], [7, 1], [4, 1], [2, 1], [0, 3]], BEAT = .52, W = 340; let sa = -2, sample = true, tries = 0, heard = false;
  const pause = (s) => new Promise((r) => setTimeout(r, s * 1000)), total = TUNE.reduce((a, n) => a + n[1], 0), Y = (s) => 150 - s * 13.5; let at = 0;
  const pts = TUNE.map(([s, l]) => { const x = 30 + at / (total - 3) * (W - 60); at += l; return [x, Y(s)]; });
  const line = pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], m = (a + x) / 2; return `C${m} ${b} ${m} ${y} ${x} ${y}`; }).join('');
  const html = (live) => `<div><h1>Beautiful. You held your first note.</h1></div><div class="tune"><svg viewBox="0 0 ${W} 192" role="img" aria-label="A melody that rises from your note and comes back to it"><path d="${line}"/>${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i ? 8 : 15}"/>`).join('')}<text x="${pts[0][0] - 16}" y="190">Your note</text></svg><p class="tell" ${live ? 'role="status"' : ''}>${live ? '' : END}</p><button class="later again" ${live ? '' : 'tabindex="-1"'}>Hear it again</button></div><div class="low"><p class="keep">Keep Sadhana on your phone, and come back to this quiet place whenever you like.</p><a class="go" href="#${live || ''}">Keep it and start learning</a><button class="later" data-go="off">Start without keeping it</button></div>`;
  const END = 'That was <b>raag Bhupali</b>, from your note. Ten quiet minutes a day, and <b>on day 11 you begin to sing it.</b>';
  // on: the screen is still open
  const tune = async (box, on) => {
    const me = ++tries, ok = () => me === tries && on(), dots = box.querySelectorAll('circle'), t = box.querySelector('.tell'); box.querySelector('.again').style.visibility = 'hidden'; dots.forEach((d, i) => d.classList.toggle('lit', !i)); t.textContent = 'Listen. This melody begins on your note.';
    try { await Voice.load(); await pause(.9); for (const [i, [s, l]] of TUNE.entries()) { if (!ok()) return; dots.forEach((d, j) => d.classList.toggle('now', i === j)); dots[i].classList.add('lit'); Voice.play(sa + s, l * BEAT + .35); await pause(l * BEAT); } } catch (e) { /* no sound: the words still tell it */ }
    if (!ok()) return; dots.forEach((d) => { d.classList.remove('now'); d.classList.add('lit'); }); t.innerHTML = END; box.querySelector('.again').style.visibility = '';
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
    sa = Math.max(-10, Math.min(19, Math.round(home))); heard = !sample; Voice.shut(); await pause(.8); return on();
  };
  return { html, tune, listen, hum, get sa() { return sa; }, get heard() { return heard; } };
})();

// The countdown on every screen where the learner practises (KJ, 2027-01-02: "a timer on each screen where we are making them practise ... a reverse count down to let them know how much time they have for this"). Not on pages to read, to choose or to listen to recordings.
// One at a time. It begins when the practice begins, not while the microphone or the sounds are being prepared. What happens at zero belongs to the exercise:
//   with the harmonium or the tabla: the lines are counted beforehand, so the last one ends at zero;
//   humming and questions: done well before zero, it goes on earlier; at zero no new turn begins, a note that is being held may be finished;
//   the learner's own music: it ends at zero.
const Timer = (() => {
  let end = 0, all = 0, tick = 0, box = null, name = 'Last one';
  const left = () => (end ? Math.max(0, (end - performance.now()) / 1000) : Infinity), text = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const draw = () => { const s = Math.ceil(left()); box.querySelector('span').textContent = s ? 'Time left' : name; box.querySelector('b').textContent = text(s); box.querySelector('i').style.width = `${left() / all * 100}%`; };
  const stop = () => { clearInterval(tick); box?.remove(); box = null; end = 0; };
  // b: the screen, on: is it still this screen, sec: how long, last: what it says at zero while something is being finished
  const start = (b, on, sec, last = 'Last one') => { stop(); all = sec; name = last; end = performance.now() + sec * 1000; b.querySelector('.top1').insertAdjacentHTML('afterend', `<div class="tm1" role="timer" aria-label="Time left"><p><span></span><b></b></p><u><i></i></u></div>`); box = b.querySelector('.tm1'); draw(); tick = setInterval(() => (on() && box?.isConnected ? draw() : stop()), 250); };
  // the learner has changed the speed: so much is left from now on, and the bar stays where it is
  const set = (sec) => { if (!end) return; all = sec * all / Math.max(1, left()); end = performance.now() + sec * 1000; };
  return { start, set, stop, left, over: () => left() <= 0, get on() { return !!end; } };
})();

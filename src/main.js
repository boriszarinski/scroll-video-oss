// Scroll position drives video.currentTime. The playhead eases toward the target so seeking stays smooth.
const video = document.getElementById('video');
const scrub = document.getElementById('scrub');
const captions = [...document.querySelectorAll('.captions li')];
const timeEl = document.getElementById('time');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let target = 0;   // where the scroll says the playhead should be (seconds)
let current = 0;  // where the playhead is
let duration = 0;

function progress() {
  const r = scrub.getBoundingClientRect();
  const travel = r.height - innerHeight;
  return Math.min(1, Math.max(0, -r.top / travel));
}

function onScroll() {
  const p = progress();
  root.style.setProperty('--p', p.toFixed(4));
  target = p * duration;
  for (const li of captions) li.classList.toggle('on', p >= +li.dataset.from && p < +li.dataset.to);
}

function tick() {
  if (duration) {
    current += (target - current) * (reduced ? 1 : 0.12);
    if (Math.abs(target - current) < 0.001) current = target;
    // Seek only when the frame actually changes, and never while a seek is still decoding.
    if (!video.seeking && Math.abs(video.currentTime - current) > 1 / 60) video.currentTime = current;
    timeEl.textContent = current.toFixed(2);
  }
  requestAnimationFrame(tick);
}

video.addEventListener('loadedmetadata', () => { duration = video.duration; onScroll(); });
// iOS Safari only paints seeks after the video has been played once.
const unlock = () => { video.play().then(() => video.pause()).catch(() => {}); removeEventListener('touchstart', unlock); };
addEventListener('touchstart', unlock, { passive: true });
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
document.getElementById('top').addEventListener('click', () => scrollTo({ top: 0 }));
if (video.readyState >= 1) { duration = video.duration; }
onScroll();
tick();

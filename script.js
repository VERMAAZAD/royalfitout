const TOTAL = 168;
const small = innerWidth < 800;
const dir = small ? 'mobile' : 'desktop';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const hero = document.querySelector('#hero');
const canvas = hero.querySelector('canvas');
const ctx = canvas.getContext('2d');
const loader = document.querySelector('.loader');
const percent = loader.querySelector('span');
const intro = document.querySelector('.intro');

canvas.width = small ? 960 : 1600;
canvas.height = small ? 540 : 900;

const frames = [];
let target = 0, current = 0, done = 0, running = false;

const ready = img => img && img.complete && img.naturalWidth;

function draw() {
  const index = Math.round(current);
  for (let d = 0; d < TOTAL; d++) {          // nearest loaded frame
    const img = [frames[index - d], frames[index + d]].find(ready);
    if (img) return ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }
}

// Ease toward the scroll position for smooth motion
function tick() {
  current += (target - current) * 0.15;
  if (Math.abs(target - current) < 0.1) current = target;
  draw();
  running = current !== target;
  if (running) requestAnimationFrame(tick);
}

// Intro: the animation is seen through an arch that opens as you scroll
const view = document.querySelector('.window');
const frameLine = document.querySelector('.frame');
function place(f, k = 0) {
  const w = view.clientWidth, h = view.clientHeight, tall = w < h;
  const aw = tall ? w * 0.72 : Math.min(w * 0.36, h * 0.62);
  const top = h * (tall ? 0.34 : 0.15), bottom = h * (tall ? 0.16 : 0.09);
  const side = (w - aw) / 2, r = aw / 2 * f;
  const scale = tall ? 0.52 : 0.8;
  // on phones, zoom out at the end so the brand name fits the screen
  const fit = tall ? Math.min(1, 0.92 * w / (0.43 * canvas.offsetWidth)) : 1;
  const shift = (top - bottom) / 2;
  view.style.clipPath = `inset(${top * f}px ${side * f}px ${bottom * f}px ${side * f}px round ${r}px ${r}px 0 0)`;
  canvas.style.transform = `translate(${-2.5 * f}%, ${shift * f}px) scale(${(1 - (1 - scale) * f) * (1 - (1 - fit) * k)})`;
  canvas.style.setProperty('--k', k);
  Object.assign(lines[1].style, { top: `${top - 28}px`, bottom: `${bottom - 14}px`,
    left: `${side - 28}px`, right: `${side - 28}px`, borderRadius: `${aw}px ${aw}px 0 0` });
  Object.assign(frameLine.style, { top: `${top - 14}px`, bottom: `${bottom - 14}px`,
    left: `${side - 14}px`, right: `${side - 14}px`, borderRadius: `${aw}px ${aw}px 0 0` });
}

const lines = document.querySelectorAll('.frame');
const captions = document.querySelectorAll('.caption');
const bar = document.querySelector('.bar');

// gold dust
const dust = document.querySelector('.dust');
for (let i = 0; i < 36; i++) {
  const s = document.createElement('i'), size = 1 + Math.random() * 3;
  s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
    `animation-duration:${9 + Math.random() * 12}s;animation-delay:${-Math.random() * 20}s`;
  dust.append(s);
}
// gentle mouse parallax
if (!still) addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const root = document.documentElement.style;
  root.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
  root.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
});

function onScroll() {
  const r = hero.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  target = p * (TOTAL - 1);
  bar.style.transform = `scaleX(${p})`;
  captions.forEach(c => c.classList.toggle('show', p > +c.dataset.from && p < +c.dataset.to));
  const fade = Math.max(0, 1 - p / 0.12);   // intro fades in first 8%
  intro.style.opacity = fade ** 3;
  place(fade, Math.min(1, Math.max(0, (p - 0.78) / 0.14)));
  intro.style.visibility = fade ? 'visible' : 'hidden';
  if (!running) { running = true; requestAnimationFrame(tick); }
}

// Load a few at a time, rough pass first
const order = [...new Set([
  ...Array.from({ length: TOTAL }, (_, i) => i).filter(i => i % 8 === 0),
  TOTAL - 1,
  ...Array.from({ length: TOTAL }, (_, i) => i)
])];

function loadNext() {
  if (!order.length) return;
  const i = order.shift();
  const img = frames[i] = new Image();
  img.onload = img.onerror = () => {
    percent.textContent = Math.round(++done / TOTAL * 100);
    if (done === TOTAL) loader.classList.add('hidden');
    draw();
    loadNext();
  };
  img.src = `${dir}/frame_${String(i + 1).padStart(3, '0')}.webp`;
}

if (still) {
  order.splice(0, order.length, TOTAL - 1);
  current = target = TOTAL - 1;
  loader.hidden = true;
  loadNext();
} else {
  for (let n = 0; n < 6; n++) loadNext();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
}

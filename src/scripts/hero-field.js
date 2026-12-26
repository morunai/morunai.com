// Hero: a dot-matrix funnel, after Dotspeed. The grid is pulled into a dark well around your
// mouse; light pulses are born at the rim and sweep outward. Idle, it drifts on its own.
// Over the globe the grid fades so the land shows through, but the pulses stay bright.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let dotCount = 0;
export const heroDotCount = () => dotCount;

const cv = document.getElementById('dots');
if (cv) {
  const hero = cv.parentElement;
  const ctx = cv.getContext('2d');
  const GAP = 16;
  let w = 0, h = 0, dpr = 1, raf = 0, visible = true;
  let target = null, pos = null, lastMove = -1e9;
  const pulses = [];
  let nextPulse = 0;
  function size() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dotCount = Math.ceil(w / GAP) * Math.ceil(h / GAP);
    if (reduce) draw(performance.now());
  }
  function draw(now) {
    const t = now / 1000;
    const idle = { x: w * (0.72 + 0.08 * Math.sin(t * 0.35)), y: h * (0.45 + 0.12 * Math.cos(t * 0.27)) };
    const goal = target && now - lastMove < 3000 ? target : idle;
    pos = pos ? { x: pos.x + (goal.x - pos.x) * 0.08, y: pos.y + (goal.y - pos.y) * 0.08 } : { ...goal };
    if (!reduce && now > nextPulse) { pulses.push(now); nextPulse = now + 900; }
    while (pulses.length && now - pulses[0] > 2600) pulses.shift();
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(380, Math.max(w, h) * 0.4);
    const globe = document.querySelector('.hero-globe')?.globeCircle;
    const paths = new Map();
    for (let y = GAP / 2; y < h; y += GAP) {
      for (let x = GAP / 2; x < w; x += GAP) {
        const dx = x - pos.x, dy = y - pos.y;
        const d = Math.hypot(dx, dy);
        const k = Math.max(0, 1 - d / R);
        const pull = k * k * 30;
        const px = x - (dx / (d || 1)) * pull, py = y - (dy / (d || 1)) * pull;
        let a = 0.1 + 0.36 * k;
        const over = globe ? Math.max(0, Math.min(1, (globe.r - Math.hypot(px - globe.x, py - globe.y)) / 40)) : 0;
        a *= 1 - 0.8 * over;
        if (d < R * 0.18) a *= d / (R * 0.18);
        let r = 0.85 + 1 * k;
        let red = 0;
        for (const p of pulses) {
          const ring = ((now - p) / 2600) * R * 1.4 + R * 0.15;
          const band = Math.max(0, 1 - Math.abs(d - ring) / 30);
          const fade = 1 - (now - p) / 2600;
          if (band > 0) { a += band * fade * (0.8 + 0.25 * over); r += band * fade * 1.4; red = Math.max(red, band * fade); }
        }
        a = Math.min(1, a);
        // Dots of (nearly) the same colour share one path: a few dozen fills a frame instead of thousands.
        const ai = Math.round(a * 50), ri = red > 0.05 ? Math.round(red * 10) : 0;
        if (!ai) continue;
        const key = ri * 64 + ai;
        let path = paths.get(key);
        if (!path) paths.set(key, path = new Path2D());
        path.moveTo(px + r, py); path.arc(px, py, r, 0, 6.2832);
      }
    }
    for (const [key, path] of paths) {
      const red = (key >> 6) / 10, a = (key & 63) / 50;
      ctx.fillStyle = `rgba(${Math.round(230 - 139 * red)}, ${Math.round(237 - 97 * red)}, ${Math.round(243 + 12 * red)}, ${a})`;
      ctx.fill(path);
    }
  }
  function frame(now) { raf = 0; if (!visible) return; draw(now); raf = requestAnimationFrame(frame); }
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); target = { x: e.clientX - r.left, y: e.clientY - r.top }; lastMove = performance.now(); }, { passive: true });
  hero.addEventListener('pointerleave', () => { lastMove = -1e9; });
  // Stops once only a sliver of the hero is left on screen: nobody sees it, and it costs the section below its frames.
  new IntersectionObserver((es) => { visible = es.at(-1).intersectionRatio >= .12; if (visible && !raf && !reduce) raf = requestAnimationFrame(frame); }, { threshold: [0, .12] }).observe(hero);
  new ResizeObserver(size).observe(hero);
  size();
  if (!reduce) raf = requestAnimationFrame(frame);
}

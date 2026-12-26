// Gear cards: where the flood of colour runs out it breaks into dust that drifts right and fades.
// Runs for the lead cards while they are on screen, and for any other card while it is hovered or focused.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('.bento-cell').forEach((cell) => {
  const lead = cell.matches(':first-child');
  // The dust is the card's own light (--c1, --c2) and a mix of the two.
  const css = getComputedStyle(cell), [c1, c2] = ['--c1', '--c2'].map((n) => css.getPropertyValue(n).trim().split(' ').map(Number));
  const COLORS = [.1, .35, .6, .85].map((t) => c1.map((v, i) => Math.round(v + (c2[i] - v) * t)).join(' '));
  let cv, ctx, W = 0, H = 0, dots = [], raf = 0, last = 0, stop = 0, seen = false, hot = false;

  const build = () => {
    cv = document.createElement('canvas');
    cv.className = 'card-dust'; cv.setAttribute('aria-hidden', 'true');
    cell.prepend(cv); ctx = cv.getContext('2d');
    new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cell.clientWidth; H = cell.clientHeight;
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(1700, Math.round((W * H) / 115));
      dots = Array.from({ length: n }, () => ({
        // Thickest around the flood's edge, a third of the way across.
        x: .12 + (Math.random() + Math.random()) * .21, y: Math.random(), go: .12 + .6 * Math.random() ** 2,
        age: Math.random(), life: 4 + 5 * Math.random(), r: .5 + 1.15 * Math.random() ** 3,
        a: .55 + .45 * Math.random(), up: Math.random(), w: Math.random() * 6.3, c: COLORS[(Math.random() * 4) | 0],
      }));
      draw();
    }).observe(cell);
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    for (const p of dots) {
      const t = p.age, fade = Math.min(1, t / .15) * Math.min(1, (1 - t) / .55);
      ctx.fillStyle = `rgb(${p.c} / ${p.a * fade})`;
      ctx.beginPath();
      ctx.arc((p.x + p.go * t) * W, p.y * H - p.up * 26 * t + Math.sin(p.w + t * 5) * 4, p.r, 0, 6.3);
      ctx.fill();
    }
  };

  const frame = (now) => {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    for (const p of dots) p.age = (p.age + dt / p.life) % 1;
    draw(); raf = requestAnimationFrame(frame);
  };

  const sync = () => {
    clearTimeout(stop);
    const on = seen && (lead || hot);
    if (on && !cv) build();
    cv?.classList.toggle('on', on);
    if (on && !calm.matches) { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    else if (raf) stop = setTimeout(() => { cancelAnimationFrame(raf); raf = 0; }, on ? 0 : 500); // let it fade out first
  };

  new IntersectionObserver((es) => { seen = es.at(-1).isIntersecting; sync(); }).observe(cell);
  for (const [type, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]])
    cell.addEventListener(type, (e) => { if (e.pointerType !== 'touch') { hot = v; sync(); } });
  calm.addEventListener('change', sync);
});

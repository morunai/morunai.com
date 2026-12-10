// Page background: the homepage's dot-matrix funnel (after Dotspeed), fixed behind the whole page.
// The grid is pulled into a dark well around the cursor and blue pulses sweep outward from it.
// Idle, the well drifts on its own. Pauses when the tab is hidden; static with reduced motion.
(() => {
  const cv = document.querySelector('.page-field');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GAP = 18, LIFE = 2800;
  let w = 0, h = 0, raf = 0;
  let target = null, pos = null, lastMove = -1e9, nextPulse = 0;
  const pulses = [];

  const dprCap = 1.25; // a faint background does not need full retina resolution
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, dprCap);
    w = innerWidth; h = innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce) draw(performance.now());
  }

  // Dots are grouped by brightness and each group is filled once: a dozen fills a frame instead of thousands.
  const LEVELS = 8;
  const white = Array.from({ length: LEVELS }, (_, i) => `rgba(230, 237, 243, ${((i + 1) / LEVELS * 0.62).toFixed(3)})`);
  const reds = Array.from({ length: 4 }, (_, i) => `rgba(${95 - i * 12}, ${140 - i * 20}, 255, ${(0.35 + i * 0.17).toFixed(2)})`); // blue pulses: the Gear accent
  function draw(now) {
    const t = now / 1000;
    const idle = { x: w * (0.7 + 0.12 * Math.sin(t * 0.21)), y: h * (0.5 + 0.18 * Math.cos(t * 0.17)) };
    const goal = target && now - lastMove < 4000 ? target : idle;
    pos = pos ? { x: pos.x + (goal.x - pos.x) * 0.12, y: pos.y + (goal.y - pos.y) * 0.12 } : { ...goal };
    if (!reduce && now > nextPulse) { pulses.push(now); nextPulse = now + 1100; }
    while (pulses.length && now - pulses[0] > LIFE) pulses.shift();
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(360, Math.max(w, h) * 0.32);
    const wp = white.map(() => new Path2D()), rp = reds.map(() => new Path2D());
    const rings = pulses.map((p) => { const age = (now - p) / LIFE; return { ring: age * R * 1.5 + R * 0.15, fade: 1 - age }; });
    for (let y = GAP / 2; y < h; y += GAP) {
      for (let x = GAP / 2; x < w; x += GAP) {
        const dx = x - pos.x, dy = y - pos.y;
        const d = Math.hypot(dx, dy);
        const k = Math.max(0, 1 - d / R);
        const pull = k * k * 26;
        const px = x - (dx / (d || 1)) * pull, py = y - (dy / (d || 1)) * pull;
        let a = 0.06 + 0.2 * k;
        if (d < R * 0.18) a *= d / (R * 0.18);
        let r = 0.75 + 0.8 * k, red = 0;
        for (const g of rings) {
          const band = 1 - Math.abs(d - g.ring) / 30;
          if (band > 0) { const f = band * g.fade; a += f * 0.5; r += f; if (f > red) red = f; }
        }
        if (red > 0.08) { const path = rp[Math.min(3, Math.floor(red * 4))]; path.moveTo(px + r, py); path.arc(px, py, r, 0, 6.2832); continue; }
        const path = wp[Math.min(LEVELS - 1, Math.floor(Math.min(1, a) / 0.62 * LEVELS))];
        path.moveTo(px + r, py); path.arc(px, py, r, 0, 6.2832);
      }
    }
    for (let i = 0; i < LEVELS; i++) { ctx.fillStyle = white[i]; ctx.fill(wp[i]); }
    for (let i = 0; i < reds.length; i++) { ctx.fillStyle = reds[i]; ctx.fill(rp[i]); }
  }

  let lastDraw = 0;
  // Elements marked data-quiet-field (the music player) fade the field out while the cursor is over them;
  // drawing pauses until the fade has finished and resumes when the cursor leaves.
  let quiet = false;
  document.querySelectorAll('[data-quiet-field]').forEach((el) => {
    el.addEventListener('pointerenter', () => { quiet = true; cv.classList.add('is-quiet'); });
    el.addEventListener('pointerleave', () => { quiet = false; cv.classList.remove('is-quiet'); if (!raf && !reduce) raf = requestAnimationFrame(frame); });
  });
  let quietSince = 0;
  function frame(now) {
    raf = 0;
    if (document.hidden) return;
    if (quiet) { quietSince = quietSince || now; if (now - quietSince > 450) return; } else quietSince = 0;
    if (now - lastDraw >= 32) { lastDraw = now; draw(now); }
    raf = requestAnimationFrame(frame);
  }
  addEventListener('pointermove', (e) => { target = { x: e.clientX, y: e.clientY }; lastMove = performance.now(); }, { passive: true });
  document.addEventListener('pointerleave', () => { lastMove = -1e9; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf && !reduce) raf = requestAnimationFrame(frame); });
  addEventListener('resize', size);
  size();
  if (!reduce) raf = requestAnimationFrame(frame);
})();

(() => {
  const stage = document.querySelector('.photo-stage');
  const photo = stage.querySelector('img');
  const canvas = stage.querySelector('canvas.photo-dust');
  if (!canvas) return; // the photo carries the music player instead of the dust edge
  const ctx = canvas.getContext('2d');
  const sample = document.createElement('canvas');
  const sampleCtx = sample.getContext('2d', { willReadFrequently: true });
  const layout = document.querySelector('.workspace-layout');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = matchMedia('(max-width: 900px)');
  if (!ctx || !sampleCtx) return;

  let width = 0, height = 0, particles = [], frame = 0, start = 0;
  let started = false, finished = false, visible = false;
  let lastDraw = 0, lastTime = 0;
  const duration = 1350;
  const interval = 1000 / 30;

  function draw(progress = 1, now = lastTime) {
    ctx.clearRect(0, 0, width, height);
    const eased = 1 - Math.pow(1 - progress, 3);
    const vertical = stacked.matches;
    const moving = !motion.matches;
    const seconds = now / 1000;
    for (const p of particles) {
      if (progress < 1 && p.position > eased + .08) continue;
      const life = moving ? (seconds * p.speed + p.phase) % 1 : 0;
      const drift = life * p.travel;
      const sway = moving ? Math.sin(seconds * .6 + p.phase * Math.PI * 2) * 4 : 0;
      const x = p.x + p.dx * eased + (vertical ? sway : drift);
      const y = p.y + p.dy * eased + (vertical ? drift : sway);
      // Each mote disappears before wrapping to its origin, so the drift has no jump.
      ctx.globalAlpha = p.alpha * (moving ? Math.pow(Math.sin(life * Math.PI), .7) : 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    const box = photo.getBoundingClientRect();
    width = Math.round(box.width); height = Math.round(box.height);
    if (!width || !height || !photo.naturalWidth) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sample.width = width; sample.height = height;
    const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map(n => parseFloat(n) / 100);
    sampleCtx.drawImage(photo, (width - photo.naturalWidth * scale) * px,
      (height - photo.naturalHeight * scale) * py,
      photo.naturalWidth * scale, photo.naturalHeight * scale);
    const pixels = sampleCtx.getImageData(0, 0, width, height).data;
    let seed = 6700;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    particles = [];
    const vertical = stacked.matches;
    const gap = Math.max(6, Math.sqrt(width * height / 5000));
    for (let y = 4; y < height - 4; y += gap) {
      for (let x = 4; x < width - 4; x += gap) {
        const position = vertical ? y / height : x / width;
        if (position < .52 || position > .97 || random() > .62) continue;
        const i = (Math.floor(y) * width + Math.floor(x)) * 4;
        const spread = (position - .52) / .45;
        const crossAxis = vertical ? x / width : y / height;
        const alpha = (.1 + random() * .52) * Math.pow(Math.sin(spread * Math.PI), .7)
          * Math.pow(Math.sin(crossAxis * Math.PI), .35);
        const red = random() < .1;
        particles.push({
          x: x + random() * 4, y: y + random() * 4,
          dx: vertical ? (random() - .5) * 18 : spread * (10 + random() * 38),
          dy: vertical ? spread * (5 + random() * 20) : (random() - .5) * 22,
          radius: .45 + random() * .9, alpha, position,
          phase: random(), speed: .06 + random() * .07, travel: 14 + random() * 25,
          color: red ? '#e5484d' : `rgb(${Math.max(90, pixels[i])} ${Math.max(96, pixels[i + 1])} ${Math.max(105, pixels[i + 2])})`,
        });
      }
    }
    draw(finished || !frame ? 1 : Math.min(1, (performance.now() - start) / duration), lastTime);
  }

  function finishReveal() {
    finished = true;
    stage.classList.remove('is-revealing');
    layout?.classList.remove('is-revealing');
  }

  function animate(now) {
    frame = 0;
    if (!visible || document.hidden || motion.matches) return;
    const progress = finished ? 1 : Math.min(1, (now - start) / duration);
    if (progress === 1 && !finished) finishReveal();
    if (now - lastDraw >= interval) {
      lastDraw = now; lastTime = now;
      draw(progress, now);
    }
    frame = requestAnimationFrame(animate);
  }

  function resume() {
    if (!frame && visible && !document.hidden && !motion.matches) {
      lastDraw = 0;
      frame = requestAnimationFrame(animate);
    }
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (started && !finished) finishReveal();
  }

  function reveal() {
    if (started) return;
    started = true;
    if (motion.matches || stacked.matches || document.hidden) { finishReveal(); return; }
    stage.classList.add('is-revealing');
    layout?.classList.add('is-revealing');
    start = performance.now();
  }

  async function init() {
    try { await photo.decode(); } catch { return; }
    resize();
    new ResizeObserver(resize).observe(photo);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { reveal(); resume(); }
      else pause();
    }, { threshold: 0 });
    observer.observe(stage);
    motion.addEventListener('change', () => {
      if (motion.matches) { pause(); draw(); }
      else resume();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pause();
      else resume();
    });
  }
  init();
})();

// Flair: spotlight cards, tilting photo with a viewfinder, staggered rows.
(() => {
  document.querySelectorAll('.gear-list').forEach((list) =>
    list.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i)));
  document.querySelectorAll('.bento').forEach((grid) =>
    [...grid.children].forEach((cell, i) => cell.style.setProperty('--i', i)));

  document.querySelectorAll('.spot').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true }));

  const fig = document.querySelector('.workspace-photo');
  const stage = fig && fig.querySelector('.photo-stage');
  if (!stage || stage.classList.contains('has-player') || matchMedia('(hover: none)').matches) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let lockTimer = 0;
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    stage.style.setProperty('--gx', `${x * 100}%`);
    stage.style.setProperty('--gy', `${y * 100}%`);
    // The focus box follows the cursor and "locks" once it rests.
    stage.style.setProperty('--fx', `${Math.min(92, Math.max(8, x * 100))}%`);
    stage.style.setProperty('--fy', `${Math.min(90, Math.max(10, y * 100))}%`);
    stage.classList.remove('locked');
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => stage.classList.add('locked'), 380);
    if (calm.matches) return;
    stage.classList.add('tilting');
    stage.style.setProperty('--ry', `${(x - .5) * 7}deg`);
    stage.style.setProperty('--rx', `${(.5 - y) * 6}deg`);
  }, { passive: true });
  stage.addEventListener('pointerleave', () => {
    clearTimeout(lockTimer);
    stage.classList.remove('tilting', 'locked');
    stage.style.setProperty('--rx', '0deg');
    stage.style.setProperty('--ry', '0deg');
    stage.style.removeProperty('--fx');
    stage.style.removeProperty('--fy');
  });
})();

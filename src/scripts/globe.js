// Places globe: a dot-matrix Earth that tours the places in the list, with a broadcast-style lower third.
// Places come from .place buttons beside the stage, or from the stage's data-places JSON (the homepage hero).
import { GLOBE_DOTS as data } from './globe-dots.js';

(() => {
  document.querySelectorAll('.places-stage').forEach(init);

function init(stage) {
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const buttons = [...(stage.closest('.places')?.querySelectorAll('.place') || [])];
  const lt = stage.querySelector('.lower-third') || (stage.dataset.lt ? document.querySelector(stage.dataset.lt) : null);
  const ltName = lt?.querySelector('.lt-name'), ltSub = lt?.querySelector('.lt-sub'), ltCount = lt?.querySelector('.lt-count');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const RAD = Math.PI / 180;

  const mini = stage.dataset.mode === 'mini', hero = stage.dataset.mode === 'hero';
  const vec = (lat, lon) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const focus = vec(11, 106);
  function layer(b64) {
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const ints = new Int16Array(bytes.buffer), n = ints.length / 2;
    const xyz = new Float32Array(n * 3), inBox = new Float32Array(n);
    const [la0, la1, lo0, lo1] = data.box;
    for (let i = 0; i < n; i++) {
      const lat = ints[i * 2] / 100, lon = ints[i * 2 + 1] / 100, v = vec(lat, lon);
      xyz.set(v, i * 3);
      // 0 outside the fine box, easing to 1 four degrees inside it, so the two layers cross-fade without a seam.
      inBox[i] = Math.max(0, Math.min(1, Math.min(lat - la0, la1 - lat, lon - lo0, lo1 - lon) / 4));
    }
    if (hero) {
      // In the hero the fine layer is a soft round patch around Vietnam instead of a box, so it reads as focus, not a seam.
      for (let i = 0; i < n; i++) {
        const d = Math.acos(Math.max(-1, Math.min(1, xyz[i * 3] * focus[0] + xyz[i * 3 + 1] * focus[1] + xyz[i * 3 + 2] * focus[2]))) / RAD;
        inBox[i] = Math.max(0, Math.min(1, (21 - d) / 11));
      }
    }
    return { n, xyz, inBox };
  }
  const globe = layer(mini ? data.c : data.g), region = mini ? null : layer(data.r);

  const source = buttons.length
    ? buttons.map((b) => ({ lat: +b.dataset.lat, lon: +b.dataset.lon, name: b.querySelector('.place-name').textContent, sub: b.dataset.sub, home: b.hasAttribute('data-home') }))
    : JSON.parse(stage.dataset.places || '[]');
  if (!source.length) return;
  const places = source.map((p) => ({ ...p, v: vec(p.lat, p.lon), zoom: p.sub.startsWith('Vietnam') ? 3.4 : 2.1 }));
  const home = places.find((p) => p.home) || places[0];

  // View: centre lat/lon and zoom, eased toward a target.
  const view = { lat: 18, lon: 40, zoom: .9 };
  let target = { lat: 18, lon: 40, zoom: .9 };
  let idx = -1, arrivedAt = 0, arcStart = 0, dragging = false, idleUntil = 0;
  let w = 0, h = 0, dpr = 1, frame = 0, visible = false, last = 0;
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  if (hero) {
    const host = stage.parentElement;
    host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); lean.tx = (e.clientX - r.left) / r.width - .5; lean.ty = (e.clientY - r.top) / r.height - .5; }, { passive: true });
    host.addEventListener('pointerleave', () => { lean.tx = lean.ty = 0; });
  }

  let focusPt = null;
  function measureFocus() {
    const [a, b] = (stage.dataset.focus || '').split(',').map((q) => q && document.querySelector(q));
    if (!a || !b) { focusPt = null; return; }
    const s = stage.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    if (!ra.width) { focusPt = null; return; }
    // Small screens hide the second card: the place then sits in the free space right of the places card,
    // or just above it when there is no room beside it.
    focusPt = rb.width ? { x: (ra.left + ra.right) / 2 - s.left - 30, y: (ra.bottom + rb.top) / 2 - s.top }
      : s.right - ra.right > 220 ? { x: (ra.right + s.right) / 2 - s.left, y: (ra.top + ra.bottom) / 2 - s.top }
      : { x: ra.left + ra.width * .72 - s.left, y: ra.top - s.top - 70 };
  }
  function resize() {
    if (hero) measureFocus();
    const r = stage.getBoundingClientRect();
    w = r.width; h = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!frame) draw(performance.now());
  }

  function project(x, y, z, cl, sl, cp, sp, R, cx, cy, out) {
    const x1 = x * cl + y * sl, y1 = -x * sl + y * cl;
    out[0] = cx + R * y1;
    out[1] = cy - R * (-x1 * sp + z * cp);
    out[2] = x1 * cp + z * sp;
  }

  const steps = places.length + (hero ? 0 : 1); // every stop, then (not in the hero) one zoomed-out overview
  function go(i, now = performance.now()) {
    idx = (i + steps) % steps;
    if (idx === places.length) return overview(now);
    const p = places[idx];
    // Pick the equivalent longitude closest to where we are, so the globe takes the short way round.
    let lon = p.lon; while (lon - view.lon > 180) lon -= 360; while (lon - view.lon < -180) lon += 360;
    target = { lat: hero ? p.lat - 15 : p.lat - 2, lon, zoom: hero ? 1 : p.zoom };
    arrivedAt = 0; arcStart = now;
    buttons.forEach((b, k) => b.classList.toggle('on', k === idx));
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === idx ? 'true' : 'false'));
    ltName.textContent = p.name; ltSub.textContent = p.sub;
    ltCount.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(places.length).padStart(2, '0')}`;
    if (lt) { lt.classList.remove('swap'); void lt.offsetWidth; lt.classList.add('swap'); }
    stage.dispatchEvent(new CustomEvent('globe:place', { detail: { index: idx, place: p } }));
    if (calm.matches) Object.assign(view, target);
  }
  function overview(now) {
    target = { lat: 14, lon: view.lon, zoom: w < 600 ? .85 : .95, spin: true };
    arrivedAt = 0; arcStart = now;
    buttons.forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
    ltName.textContent = 'Southeast Asia'; ltSub.textContent = stage.dataset.summary || `${places.length} stops`;
    ltCount.textContent = 'All';
    lt.classList.remove('swap'); void lt.offsetWidth; lt.classList.add('swap');
  }

  const buckets = 6;
  const paths = Array.from({ length: buckets }, () => new Path2D());
  function dots(L, alphaFor, radius, cl, sl, cp, sp, R, cx, cy) {
    for (let b = 0; b < buckets; b++) paths[b] = new Path2D();
    const o = [0, 0, 0], { n, xyz, inBox } = L;
    for (let i = 0; i < n; i++) {
      project(xyz[i * 3], xyz[i * 3 + 1], xyz[i * 3 + 2], cl, sl, cp, sp, R, cx, cy, o);
      if (o[2] <= 0 || o[0] < -4 || o[0] > w + 4 || o[1] < -4 || o[1] > h + 4) continue;
      const a = alphaFor(inBox[i]) * (.2 + .8 * Math.pow(o[2], .7)) * (hero ? .62 : 1);
      if (a <= .02) continue;
      const b = Math.min(buckets - 1, Math.floor(a * buckets));
      paths[b].moveTo(o[0] + radius, o[1]);
      paths[b].arc(o[0], o[1], radius, 0, Math.PI * 2);
    }
    for (let b = 0; b < buckets; b++) {
      ctx.fillStyle = `rgb(214 222 232 / ${((b + .5) / buckets) * .9})`;
      ctx.fill(paths[b]);
    }
  }

  function arc(a, b, t1, cl, sl, cp, sp, R, cx, cy, style, width) {
    const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    const ang = Math.acos(dot);
    if (ang < 1e-4) return null;
    const lift = .04 + ang * .35, steps = 40, o = [0, 0, 0];
    let head = null;
    ctx.beginPath();
    let pen = false;
    for (let s = 0; s <= steps * t1; s++) {
      const t = s / steps, k1 = Math.sin((1 - t) * ang) / Math.sin(ang), k2 = Math.sin(t * ang) / Math.sin(ang);
      const hgt = 1 + lift * Math.sin(Math.PI * t);
      project((a[0] * k1 + b[0] * k2) * hgt, (a[1] * k1 + b[1] * k2) * hgt, (a[2] * k1 + b[2] * k2) * hgt, cl, sl, cp, sp, R, cx, cy, o);
      if (o[2] < -.05) { pen = false; continue; }
      if (pen) ctx.lineTo(o[0], o[1]); else ctx.moveTo(o[0], o[1]);
      pen = true; head = [o[0], o[1]];
    }
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.stroke();
    return head;
  }

  // Mini: a small badge globe. No tour or drag; it sways around Southeast Asia and pulses home.
  function drawMini(now) {
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * .44, cx = w / 2, cy = h / 2;
    const lon = 104 + (calm.matches ? 0 : Math.sin(now / 5200) * 34), lat = 10;
    const cl = Math.cos(lon * RAD), sl = Math.sin(lon * RAD), cp = Math.cos(lat * RAD), sp = Math.sin(lat * RAD);
    const rim = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.3);
    rim.addColorStop(0, 'rgb(240 228 206 / .28)'); rim.addColorStop(1, 'rgb(240 228 206 / 0)');
    ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, Math.PI * 2); ctx.fill();
    const body = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .05, cx, cy, R);
    body.addColorStop(0, 'rgb(34 34 40)'); body.addColorStop(1, 'rgb(10 10 13)');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    dots(globe, () => 1, Math.max(.7, Math.min(1.3, 4.2 * RAD * R * .28)), cl, sl, cp, sp, R, cx, cy);
    for (const p of places) if (p !== home) arc(home.v, p.v, 1, cl, sl, cp, sp, R, cx, cy, 'rgb(240 228 206 / .45)', .8);
    const o = [0, 0, 0];
    for (const p of places) {
      project(p.v[0], p.v[1], p.v[2], cl, sl, cp, sp, R, cx, cy, o);
      if (o[2] <= 0) continue;
      if (p === home && !calm.matches) {
        const ph = (now / 1700) % 1;
        ctx.strokeStyle = `rgb(240 228 206 / ${(1 - ph) * .8})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(o[0], o[1], 2 + ph * 11, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = p === home ? '#f3e9d7' : 'rgb(240 228 206 / .9)';
      ctx.shadowColor = 'rgb(240 228 206 / .9)'; ctx.shadowBlur = p === home ? 8 : 3;
      ctx.beginPath(); ctx.arc(o[0], o[1], p === home ? 2.4 : 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function draw(now) {
    if (mini) return drawMini(now);
    const dt = Math.min(64, now - (last || now)); last = now;
    if (!dragging && !calm.matches) {
      const k = 1 - Math.pow(1 - .035, dt / 16.7);
      if (target.spin) target.lon += dt * .012;
      view.lat += (target.lat - view.lat) * k;
      view.lon += (target.lon - view.lon) * k;
      view.zoom += (target.zoom - view.zoom) * k;
    }
    const near = Math.abs(target.lat - view.lat) + (target.spin ? 0 : Math.abs(target.lon - view.lon)) + Math.abs(target.zoom - view.zoom) * 4 < .4;
    if (idx >= 0 && near && !arrivedAt) arrivedAt = now;
    if (!calm.matches && !dragging && arrivedAt && now - arrivedAt > (target.spin ? 4200 : hero ? 3400 : 2600) && now > idleUntil) go(idx + 1, now);

    ctx.clearRect(0, 0, w, h);
    // Hero: a big planet rising from the bottom right, leaning a little toward the cursor.
    const narrow = hero && w < 700;
    const base = hero ? (narrow ? Math.min(w * .95, h * .5) : Math.max(h * .62, w * .36)) : Math.min(w, h) * .4, R = base * view.zoom;
    let cx = hero ? w * (narrow ? .92 : .74) : w * .5, cy = hero ? h * (narrow ? .84 : .66) : h * (w < 600 ? .36 : .44);
    // Hero: put the current place in the gap between the two cards (or above the one card on small screens). The place sits 15 degrees
    // above the globe's centre (see go), so the centre goes that far below the gap.
    if (hero && focusPt) { cx = focusPt.x; cy = focusPt.y + R * Math.sin(15 * RAD); }
    if (hero) stage.globeCircle = { x: cx, y: cy, r: R }; // read by the hero dot field to fade its grid over the globe
    lean.x += (lean.tx - lean.x) * .06; lean.y += (lean.ty - lean.y) * .06;
    const vlon = view.lon - lean.x * 6, vlat = view.lat + lean.y * 4;
    const cl = Math.cos(vlon * RAD), sl = Math.sin(vlon * RAD), cp = Math.cos(vlat * RAD), sp = Math.sin(vlat * RAD);

    // Body and a soft accent rim so the globe reads as a sphere when zoomed out.
    const rim = ctx.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.22);
    rim.addColorStop(0, 'rgb(240 228 206 / .16)'); rim.addColorStop(1, 'rgb(240 228 206 / 0)');
    ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R * 1.22, 0, Math.PI * 2); ctx.fill();
    const body = ctx.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R);
    body.addColorStop(0, 'rgb(28 28 34 / .9)'); body.addColorStop(1, 'rgb(7 8 13 / .95)');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

    // Dot size follows the on-screen spacing; the fine layer takes over once the coarse grid spreads out.
    const gap = 1.5 * RAD * R, fineGap = .42 * RAD * R;
    const fine = Math.max(0, Math.min(1, (gap - 7) / 5));
    dots(globe, (wt) => 1 - fine * wt, Math.max(.8, Math.min(2.2, gap * .3)), cl, sl, cp, sp, R, cx, cy);
    if (fine > 0) dots(region, (wt) => fine * wt, Math.max(.6, Math.min(1.9, fineGap * .3)), cl, sl, cp, sp, R, cx, cy);

    // Arcs from home to every other stop; the current one is drawn bright and grows in.
    for (let i = 0; i < places.length; i++) {
      const p = places[i];
      if (p === home) continue;
      arc(home.v, p.v, 1, cl, sl, cp, sp, R, cx, cy, 'rgb(240 228 206 / .22)', 1);
    }
    const cur = places[idx];
    if (cur && cur !== home) {
      const t = calm.matches ? 1 : Math.min(1, (now - arcStart) / 1400);
      const e = 1 - Math.pow(1 - t, 3);
      const headPt = arc(home.v, cur.v, e, cl, sl, cp, sp, R, cx, cy, 'rgb(240 228 206 / .95)', 1.8);
      if (headPt && t < 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(headPt[0], headPt[1], 2.4, 0, Math.PI * 2); ctx.fill(); }
    }

    // Pins
    const o = [0, 0, 0];
    places.forEach((p, i) => {
      project(p.v[0], p.v[1], p.v[2], cl, sl, cp, sp, R, cx, cy, o);
      if (o[2] <= 0) return;
      const on = i === idx;
      if (on && !calm.matches) {
        for (let r = 0; r < 2; r++) {
          const ph = ((now / 1600) + r / 2) % 1;
          ctx.strokeStyle = `rgb(240 228 206 / ${(1 - ph) * .7})`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(o[0], o[1], 4 + ph * 22, 0, Math.PI * 2); ctx.stroke();
        }
      }
      ctx.fillStyle = on ? '#f3e9d7' : 'rgb(240 228 206 / .85)';
      ctx.shadowColor = 'rgb(240 228 206 / .9)'; ctx.shadowBlur = on ? 14 : 6;
      ctx.beginPath(); ctx.arc(o[0], o[1], on ? 4.2 : 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      if (on) {
        ctx.font = '500 11px "JetBrains Mono", ui-monospace, Menlo, monospace';
        ctx.fillStyle = 'rgb(230 237 243 / .9)';
        ctx.fillText(p.name.toUpperCase(), o[0] + 12, o[1] - 10);
      }
    });
  }

  function loop(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    draw(now);
    frame = requestAnimationFrame(loop);
  }
  const start = () => { if (!frame && visible && !document.hidden) { last = 0; frame = requestAnimationFrame(loop); } };

  // Drag to spin; the tour waits a few seconds after you let go.
  let px = 0, py = 0;
  if (!mini && !hero) {
  canvas.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); stage.classList.add('dragging'); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const R = Math.min(w, h) * .4 * view.zoom;
    view.lon -= ((e.clientX - px) / R) / RAD;
    view.lat = Math.max(-70, Math.min(70, view.lat + ((e.clientY - py) / R) / RAD));
    px = e.clientX; py = e.clientY;
    if (!frame) draw(performance.now());
  });
  const release = () => {
    if (!dragging) return;
    dragging = false; stage.classList.remove('dragging');
    target = { ...target, lat: view.lat, lon: view.lon };
    arrivedAt = performance.now(); idleUntil = arrivedAt + 4000;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  }

  // Other widgets (the latitude ruler) can ask for a place by index.
  stage.addEventListener('globe:go', (e) => { idleUntil = performance.now() + 5000; go(e.detail); start(); if (calm.matches) draw(performance.now()); });
  const nextBtn = stage.dataset.next && document.querySelector(stage.dataset.next);
  if (nextBtn) nextBtn.addEventListener('click', () => { idleUntil = performance.now() + 5000; go(idx + 1); start(); if (calm.matches) draw(performance.now()); });
  buttons.forEach((b, i) => b.addEventListener('click', () => { idleUntil = performance.now() + 3000; go(i); start(); if (calm.matches) draw(performance.now()); }));

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && idx < 0 && !mini) go(calm.matches || stage.dataset.start === 'home' ? places.indexOf(home) : 0);
    if (visible) start();
  }, { threshold: .15 }).observe(stage);
  document.addEventListener('visibilitychange', start);
  resize();
}
})();

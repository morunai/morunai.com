// Waveform player: plays a self-hosted audio file and draws its waveform, SoundCloud style.
// Bars above the line, a faint reflection below; the played part is blue (the Gear page accent), hovering previews the seek point.
// The waveform is decoded in the browser from the file itself (Web Audio), no API or key.
(() => {
  document.querySelectorAll('.wave-player').forEach(init);

  function init(root) {
    const src = root.dataset.src;
    const btn = root.querySelector('.wp-play');
    const cv = root.dataset.canvas ? document.querySelector(root.dataset.canvas) : root.querySelector('.wp-wave');
    const cur = root.querySelector('.wp-cur'), dur = root.querySelector('.wp-dur');
    const ctx = cv.getContext('2d');
    const audio = new Audio();
    // With a precomputed waveform the song is only fetched when someone presses play.
    audio.preload = root.dataset.peaks ? 'none' : 'metadata';
    audio.src = src;
    const backdrop = cv.classList.contains('wp-backdrop');
    const BAR = backdrop ? 5 : 2, GAP = backdrop ? 4 : 1;
    const overlay = root.classList.contains('wp-overlay');
    // Card player: blue progress on grey. Overlay on a photo: white bars like SoundCloud, blue seek preview.
    const C = backdrop
      // Huge waveform behind the page: quiet enough to sit under the title, brighter where it has played.
      ? { top: 'rgb(255 255 255 / .12)', bot: 'rgb(255 255 255 / .045)', pTop: 'rgb(110 150 255 / .8)', pBot: 'rgb(59 108 235 / .3)', hTop: 'rgb(255 255 255 / .38)', hBot: 'rgb(255 255 255 / .12)' }
      : overlay
      ? { top: 'rgb(255 255 255 / .42)', bot: 'rgb(255 255 255 / .16)', pTop: '#fff', pBot: 'rgb(255 255 255 / .42)', hTop: 'rgb(130 165 255 / .9)', hBot: 'rgb(59 108 235 / .35)' }
      : { top: 'rgb(214 222 232 / .38)', bot: 'rgb(214 222 232 / .14)', pTop: '#5b8cff', pBot: 'rgb(59 108 235 / .35)', hTop: 'rgb(59 108 235 / .55)', hBot: 'rgb(59 108 235 / .2)' };
    let peaks = null, hover = -1, w = 0, h = 0, raf = 0;
    const literal = cv.dataset.style === 'literal';
    // The literal waveform is scenery until it is used: low and dim at rest, a bit clearer under the pointer,
    // and up to full height and colour while playing. Then the stretch around the playhead swells with the song.
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let lift = 0, level = 0, usual = 0;
    const aim = () => !audio.paused ? 1 : hover >= 0 ? .4 : 0;
    let env = null, shapes = null, fade = null; // literal mode: cached outer (peak) and inner (RMS) paths

    let knownDuration = 0;
    const D = () => audio.duration || knownDuration;
    const fmt = (s) => !isFinite(s) ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    // Precomputed waveform (data-peaks JSON, bytes 0-255): no need to download the song to draw it.
    if (root.dataset.peaks) fetch(root.dataset.peaks).then((r) => r.json()).then((j) => {
      const f = (a, sign = 1) => Float32Array.from(a, (v) => sign * v / 255);
      peaks = f(j.bars);
      env = { n: j.hi.length, hi: f(j.hi), lo: f(j.lo, -1), rms: f(j.rms) };
      knownDuration = j.duration; dur.textContent = fmt(j.duration);
      shapes = null; draw();
    }).catch(() => { root.classList.add('wp-nowave'); draw(); });
    // Otherwise decode the file once to get peaks; until then draw a flat placeholder line.
    else fetch(src).then((r) => r.arrayBuffer()).then((buf) => {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      return ac.decodeAudioData(buf).finally(() => ac.close && ac.close());
    }).then((data) => {
      const ch = data.getChannelData(0), n = 600, step = Math.floor(ch.length / n);
      peaks = new Float32Array(n);
      let max = 0;
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < step; j++) { const v = ch[i * step + j]; sum += v * v; }
        peaks[i] = Math.sqrt(sum / step); // RMS reads closer to SoundCloud's shape than raw peaks
        max = Math.max(max, peaks[i]);
      }
      for (let i = 0; i < n; i++) peaks[i] = Math.pow(peaks[i] / (max || 1), .8);
      // Literal waveform: per-bucket min, max and RMS, like an audio editor draws it.
      const m = 1400, st = Math.floor(ch.length / m);
      env = { n: m, hi: new Float32Array(m), lo: new Float32Array(m), rms: new Float32Array(m) };
      let top = 0;
      for (let i = 0; i < m; i++) {
        let hi = 0, lo = 0, sq = 0;
        for (let j = 0; j < st; j++) { const v = ch[i * st + j]; if (v > hi) hi = v; if (v < lo) lo = v; sq += v * v; }
        env.hi[i] = hi; env.lo[i] = lo; env.rms[i] = Math.sqrt(sq / st);
        top = Math.max(top, hi, -lo);
      }
      for (let i = 0; i < m; i++) { env.hi[i] /= top || 1; env.lo[i] /= top || 1; env.rms[i] /= top || 1; }
      shapes = null;
      if (!isFinite(audio.duration)) dur.textContent = fmt(data.duration);
      draw();
    }).catch(() => { root.classList.add('wp-nowave'); draw(); });

    function size() {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, backdrop ? 1.5 : 2); // the backdrop is huge and faint
      fade = null;
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      shapes = null;
      draw();
    }

    function buildShapes() {
      const mid = h / 2, amp = h / 2 * .94, outer = new Path2D(), inner = new Path2D(), N = env.n;
      const X = (i) => (i / (N - 1)) * w;
      outer.moveTo(0, mid);
      for (let i = 0; i < N; i++) outer.lineTo(X(i), mid - env.hi[i] * amp);
      for (let i = N - 1; i >= 0; i--) outer.lineTo(X(i), mid - env.lo[i] * amp);
      outer.closePath();
      inner.moveTo(0, mid);
      for (let i = 0; i < N; i++) inner.lineTo(X(i), mid - env.rms[i] * amp);
      for (let i = N - 1; i >= 0; i--) inner.lineTo(X(i), mid + env.rms[i] * amp);
      inner.closePath();
      shapes = { outer, inner, mid };
    }
    // The same waveform for x in [a, b] only, taller near px: a soft bump of the given width and gain.
    function bump(a, b, px, reach, gain) {
      const mid = h / 2, amp = h / 2 * .94, N = env.n, outer = new Path2D(), inner = new Path2D();
      const i0 = Math.max(0, Math.floor(a / w * (N - 1)) - 1), i1 = Math.min(N - 1, Math.ceil(b / w * (N - 1)) + 1);
      const X = (i) => (i / (N - 1)) * w, G = (i) => amp * (1 + gain * Math.exp(-(((X(i) - px) / reach) ** 2)));
      for (let i = i0; i <= i1; i++) { outer.lineTo(X(i), mid - env.hi[i] * G(i)); inner.lineTo(X(i), mid - env.rms[i] * G(i)); }
      for (let i = i1; i >= i0; i--) { outer.lineTo(X(i), mid - env.lo[i] * G(i)); inner.lineTo(X(i), mid + env.rms[i] * G(i)); }
      outer.closePath(); inner.closePath();
      return { outer, inner, mid };
    }
    function band(shapes, x0, x1, cOuter, cInner) {
      if (x1 <= x0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, -h, x1 - x0, h * 3); ctx.clip();
      ctx.fillStyle = cOuter; ctx.fill(shapes.outer);
      ctx.fillStyle = cInner; ctx.fill(shapes.inner);
      ctx.restore();
    }
    function edgeFade() {
      if (!backdrop) return;
      if (!fade || fade.lift !== lift) {
        // Both ends dissolve slowly: an eased ramp over a quarter of the width, so no edge shows.
        // While playing they open up, so the playhead is not lost in the dark at the start and end of the song.
        fade = ctx.createLinearGradient(0, 0, w, 0);
        const rest = innerWidth <= 980 ? .18 : .27, span = rest + (.09 - rest) * lift;
        for (let i = 0; i <= 8; i++) {
          const t = i / 8, a = t * t * (3 - 2 * t);
          fade.addColorStop(t * span, `rgba(0, 0, 0, ${a})`); fade.addColorStop(1 - t * span, `rgba(0, 0, 0, ${a})`);
        }
      }
      fade.lift = lift;
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = fade; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    function drawLiteral() {
      ctx.clearRect(0, 0, w, h);
      if (!env) { ctx.fillStyle = 'rgb(255 255 255 / .2)'; ctx.fillRect(0, h / 2, w, 1); return; }
      if (!shapes) buildShapes();
      const px = (D() ? audio.currentTime / D() : 0) * w;
      const hx = hover >= 0 ? hover * w : -1;
      const tall = .62 + .1 * lift, mid = shapes.mid;
      ctx.save();
      ctx.globalAlpha = .38 + .5 * lift;
      ctx.translate(0, mid); ctx.scale(1, tall); ctx.translate(0, -mid);
      // The whole song is deep blue; the played part is lighter, the seek preview sits in between.
      const paint = (shape, a, b) => {
        const cut = (x) => Math.max(a, Math.min(b, x));
        band(shape, a, cut(px), 'rgb(90 140 255 / .9)', 'rgb(175 200 255 / 1)');                            // played
        if (hx > px) band(shape, cut(px), cut(hx), 'rgb(60 110 245 / .8)', 'rgb(130 170 255 / .95)');       // seek preview
        band(shape, cut(Math.max(px, hx)), b, 'rgb(47 95 240 / .6)', 'rgb(92 140 255 / .8)');               // still to come
      };
      const gain = .4 * level * lift, reach = Math.max(26, Math.min(64, w * .045));
      if (gain > .005) {
        const a = Math.max(0, Math.round(px - reach * 2.6)), b = Math.min(w, Math.round(px + reach * 2.6));
        paint(shapes, 0, a); paint(bump(a, b, px, reach, gain), a, b); paint(shapes, b, w);
      } else paint(shapes, 0, w);
      ctx.fillStyle = 'rgb(255 255 255 / .18)'; ctx.fillRect(0, mid, w, 1);                 // zero line
      if (px > 0) { ctx.fillStyle = 'rgb(220 232 255 / 1)'; ctx.fillRect(Math.round(px), 0, 2, h); }
      if (hx >= 0) { ctx.fillStyle = 'rgb(255 255 255 / .8)'; ctx.fillRect(Math.round(hx), 0, 1, h); }
      ctx.restore();
      edgeFade();
    }

    function draw() {
      if (literal) return drawLiteral();
      ctx.clearRect(0, 0, w, h);
      const base = Math.round(h * .7); // bars grow up from here; the reflection hangs below
      const bars = Math.floor(w / (BAR + GAP));
      const played = D() ? audio.currentTime / D() : 0;
      for (let i = 0; i < bars; i++) {
        const p = peaks ? peaks[Math.floor((i / bars) * peaks.length)] : .04;
        const up = Math.max(1, p * (base - 2)), down = Math.max(1, p * (h - base) * .9);
        const x = i * (BAR + GAP), f = i / bars;
        let top = C.top, bot = C.bot;
        if (f < played) { top = C.pTop; bot = C.pBot; }
        else if (hover >= 0 && f < hover) { top = C.hTop; bot = C.hBot; }
        ctx.fillStyle = top; ctx.fillRect(x, base - up, BAR, up);
        ctx.fillStyle = bot; ctx.fillRect(x, base + 1, BAR, down);
      }
      if (overlay && !backdrop) { ctx.fillStyle = 'rgb(255 255 255 / .35)'; ctx.fillRect(0, base, w, 1); }
      if (overlay && played > 0) { ctx.fillStyle = backdrop ? 'rgb(90 135 255 / .9)' : '#fff'; ctx.fillRect(Math.round(played * w), 0, backdrop ? 2 : 1, h); }
      if (hover >= 0) { ctx.fillStyle = overlay ? 'rgb(130 165 255 / .9)' : 'rgb(255 255 255 / .7)'; ctx.fillRect(Math.round(hover * w), 0, 1, h); }
    }

    function tick() {
      raf = 0; cur.textContent = fmt(audio.currentTime);
      let settling = false;
      if (literal) {
        const to = aim(), loud = !audio.paused && env && D() && !calm.matches ? env.rms[Math.min(env.n - 1, Math.floor(audio.currentTime / D() * env.n))] : 0;
        lift = calm.matches ? to : lift + (to - lift) * .07;
        // Louder than the last moments counts most, so hits show; a steady loud part keeps a small swell.
        usual += (loud - usual) * .03;
        const hit = loud ? Math.min(1, .25 + Math.max(0, loud / (usual || loud) - .95) * 2.2) : 0;
        level += (hit - level) * (hit > level ? .4 : .11);
        settling = Math.abs(to - lift) > .004 || level > .01;
        if (!settling) lift = to;
      }
      draw();
      if (!audio.paused || settling) kick();
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const setPlaying = (on) => { root.classList.toggle('playing', on); btn.setAttribute('aria-label', on ? 'Pause' : 'Play'); };

    btn.addEventListener('click', () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); });
    audio.addEventListener('play', () => { setPlaying(true); kick(); });
    audio.addEventListener('pause', () => { setPlaying(false); kick(); });
    audio.addEventListener('ended', () => { audio.currentTime = 0; setPlaying(false); kick(); });
    audio.addEventListener('loadedmetadata', () => { dur.textContent = fmt(audio.duration); draw(); });
    audio.addEventListener('timeupdate', () => { cv.setAttribute('aria-valuenow', Math.round(audio.currentTime)); cv.setAttribute('aria-valuetext', `${fmt(audio.currentTime)} of ${fmt(audio.duration)}`); });

    const at = (e) => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
    cv.addEventListener('pointermove', (e) => { hover = at(e); kick(); }, { passive: true });
    cv.addEventListener('pointerleave', () => { hover = -1; kick(); });
    cv.addEventListener('click', (e) => {
      if (!D()) return;
      audio.currentTime = at(e) * D();
      if (audio.paused) audio.play().catch(() => {});
      kick();
    });
    // Keyboard: the waveform is a slider; arrows seek 5 s.
    cv.addEventListener('keydown', (e) => {
      if (!D()) return;
      if (e.key === 'ArrowRight') audio.currentTime = Math.min(D(), audio.currentTime + 5);
      else if (e.key === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
      else if (e.key === ' ' || e.key === 'Enter') { btn.click(); }
      else return;
      e.preventDefault(); kick();
    });

    new ResizeObserver(size).observe(cv);
    size();
  }
})();

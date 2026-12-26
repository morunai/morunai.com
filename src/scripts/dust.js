// Dust drifting off the people beside the award and off both sides of the photo: points float outward,
// past the photo into the page margins, and fade.
// The photo already shows them half dissolved, so without WebGL or with reduced motion it stands on its own.
// Seeds (award-dust.bin): 8 bytes each: x, y as u16 across the photo, then r, g, b and how dissolved that spot is.
const fig = document.querySelector('.xp-cover');
const img = fig?.querySelector('img');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const COPIES = 3; // each seed is used this many times, with its own timing, path and size

const VERT = `
attribute vec2 p; attribute vec4 c; attribute vec4 r;
uniform float t, px, pad, wind; uniform vec2 scale, off;
varying vec4 v;
void main() {
  float life = fract(t / (5.0 + 5.0 * r.x) + r.y);
  float side = p.x < .493 ? -1.0 : 1.0;
  float go = life * (.45 + .55 * life) * (.07 + .36 * r.z * r.z) * (.45 + .55 * c.a);
  float w = t * .35 + r.x * 6.283;
  vec2 q = p + (r.zw - .5) * .006;
  q.x += side * go + sin(w + p.y * 9.0) * .006 * life;
  q.y -= go * (.15 + .75 * r.w) + cos(w * 1.3 + p.x * 8.0) * .008 * life;
  q.y += wind * life * (.3 + .7 * r.z);                     // scrolling: the dust lags behind the photo
  q.x += side * abs(wind) * life * .35 * r.w;
  vec2 f = q * scale + off;                                  // 0..1 across the photo box
  float cx = (f.x + pad) / (1.0 + 2.0 * pad);                // 0..1 across the canvas, margins included
  gl_Position = vec4(cx * 2.0 - 1.0, 1.0 - f.y * 2.0, 0.0, 1.0);
  gl_PointSize = px * (1.4 + 2.2 * r.x * r.x * r.x) * (1.0 - .45 * life);
  float a = smoothstep(0.0, .12, life) * (1.0 - smoothstep(.4, 1.0, life)) * (.6 + .4 * r.w);
  a *= 1.0 - .92 * smoothstep(.4, 1.0, f.y);                 // darker toward the text, like the photo
  a *= smoothstep(0.0, .16, f.y);
  float outside = max(-f.x, f.x - 1.0);
  a *= mix(1.0, .6, smoothstep(-.12, .04, outside));         // sparser in the margins
  a *= smoothstep(0.0, .06, min(cx, 1.0 - cx));              // never cut off at the screen edge
  v = vec4(min(mix(vec3(dot(c.rgb, vec3(.333))), c.rgb, 1.5) * .92, 1.0), a);
}`;
const FRAG = `
precision mediump float; varying vec4 v;
void main() {
  float a = v.a * smoothstep(.5, .3, length(gl_PointCoord - .5));
  gl_FragColor = vec4(v.rgb * a, a);
}`;

async function init() {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const res = await fetch('/assets/award-dust.bin');
  if (!res.ok) return;
  const seeds = new DataView(await res.arrayBuffer());
  const n = Math.floor(seeds.byteLength / 8), count = n * COPIES;

  const data = new Float32Array(count * 10);
  for (let i = 0; i < count; i++) {
    const s = (i % n) * 8, o = i * 10;
    data[o] = seeds.getUint16(s, true) / 65535;
    data[o + 1] = seeds.getUint16(s + 2, true) / 65535;
    for (let k = 0; k < 4; k++) { data[o + 2 + k] = seeds.getUint8(s + 4 + k) / 255; data[o + 6 + k] = Math.random(); }
  }

  const prog = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, code); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  [['p', 2, 0], ['c', 4, 8], ['r', 4, 24]].forEach(([name, size, at]) => {
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 40, at);
  });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = (name) => gl.getUniformLocation(prog, name);
  const [uT, uPx, uPad, uWind, uScale, uOff] = ['t', 'px', 'pad', 'wind', 'scale', 'off'].map(u);

  cv.className = 'dust'; cv.setAttribute('aria-hidden', 'true');
  img.after(cv);

  // Match the photo's object-fit: cover crop, so the dust leaves from the right spots at every width.
  const fit = () => {
    const W = img.clientWidth, H = img.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    // Reach into the page margins, up to 240px, but never past the screen (no sideways scroll).
    const M = Math.max(0, Math.min(240, Math.floor((document.documentElement.clientWidth - W) / 2)));
    cv.style.left = `${-M}px`; cv.style.width = `${W + 2 * M}px`; cv.style.height = `${H}px`;
    cv.width = Math.round((W + 2 * M) * dpr); cv.height = Math.round(H * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    const iw = img.getAttribute('width'), ih = img.getAttribute('height');
    const s = Math.max(W / iw, H / ih), sx = (iw * s) / W, sy = (ih * s) / H;
    const [ox, oy] = getComputedStyle(img).objectPosition.split(' ').map((x) => parseFloat(x) / 100);
    gl.uniform2f(uScale, sx, sy); gl.uniform2f(uOff, (1 - sx) * ox, (1 - sy) * oy);
    gl.uniform1f(uPad, M / W);
    gl.uniform1f(uPx, dpr * Math.max(.6, Math.min(1, W / 1000)));
  };
  new ResizeObserver(fit).observe(img); addEventListener('resize', fit); fit();

  // Runs only while the photo is on screen and motion is allowed.
  let raf = 0, seen = false, clock = 20, last = 0, wind = 0, y0 = scrollY;
  const frame = (now) => {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    // Scroll speed (screens per second) becomes a gust that eases in and settles in about a second.
    const speed = dt ? (scrollY - y0) / innerHeight / dt : 0; y0 = scrollY;
    const gust = Math.max(-.16, Math.min(.16, speed * .09));
    wind += (gust - wind) * (1 - Math.exp(-dt * (Math.abs(gust) > Math.abs(wind) ? 9 : 2.5)));
    clock += dt * (1 + Math.abs(wind) * 5);
    gl.uniform1f(uT, clock); gl.uniform1f(uWind, wind);
    gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, count);
    raf = requestAnimationFrame(frame);
  };
  const sync = () => {
    cancelAnimationFrame(raf); last = 0; y0 = scrollY;
    const on = seen && !calm.matches;
    cv.classList.toggle('on', on);
    if (on) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver((es) => { seen = es.at(-1).isIntersecting; sync(); }).observe(fig);
  calm.addEventListener('change', sync);
  cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); cv.remove(); });
}

if (fig && img) {
  // Nothing is fetched until the photo is close to the screen.
  const near = new IntersectionObserver((es) => {
    if (!es.at(-1).isIntersecting || calm.matches) return;
    near.disconnect(); init().catch(() => {});
  }, { rootMargin: '600px 0px' });
  near.observe(fig);
}

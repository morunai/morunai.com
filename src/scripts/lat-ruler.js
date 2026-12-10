// Latitude ruler: every place sits at its real latitude on a vertical scale. An accent mark follows the globe tour;
// clicking a name flies the globe there. Labels that would collide are spread apart with a leader to their tick.
(() => {
  const el = document.querySelector('.lat-ruler');
  const stage = el && document.querySelector(el.dataset.globe);
  if (!el || !stage) return;
  const places = JSON.parse(stage.dataset.places || '[]');
  const TOP = 24, BOTTOM = 0, GAP = 15; // degrees north at the ends; min px between labels
  const NS = 'http://www.w3.org/2000/svg';
  const W = 136, RX = 88; // ruler x inside the box
  let current = -1, H = 0;

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const list = document.createElement('ol');
  const mark = document.createElement('div');
  mark.className = 'lat-mark';
  mark.innerHTML = '<i></i><span></span>';
  el.append(svg, list, mark);

  const items = places.map((p, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name;
    b.setAttribute('aria-label', `${p.name}, ${p.lat.toFixed(2)} degrees north`);
    b.addEventListener('click', () => stage.dispatchEvent(new CustomEvent('globe:go', { detail: i })));
    li.append(b); list.append(li);
    return { p, i, li, b, y: 0, ly: 0 };
  });

  const yOf = (lat) => ((TOP - lat) / (TOP - BOTTOM)) * H;

  function layout() {
    H = el.clientHeight;
    if (!H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    let out = `<line x1="${RX}" y1="0" x2="${RX}" y2="${H}" class="spine"/>`;
    for (let d = TOP; d >= BOTTOM; d--) {
      const y = yOf(d).toFixed(1), major = d % 5 === 0;
      out += `<line x1="${RX}" y1="${y}" x2="${RX + (major ? 14 : 7)}" y2="${y}" class="${major ? 'tick major' : 'tick'}"/>`;
      if (major) out += `<text x="${RX + 18}" y="${(+y + 3).toFixed(1)}">${d}°</text>`;
    }
    // Spread labels: keep order by latitude, push down to keep GAP, then pull back up from the bottom edge.
    const sorted = [...items].sort((a, b) => b.p.lat - a.p.lat);
    sorted.forEach((it, k) => { it.y = yOf(it.p.lat); it.ly = Math.max(it.y, k ? sorted[k - 1].ly + GAP : 6); });
    for (let k = sorted.length - 1; k >= 0; k--) {
      const max = k === sorted.length - 1 ? H - 6 : sorted[k + 1].ly - GAP;
      sorted[k].ly = Math.min(sorted[k].ly, max);
    }
    for (const it of items) {
      it.li.style.top = `${it.ly}px`;
      out += `<path data-i="${it.i}" class="lead" d="M${RX - 26} ${it.ly.toFixed(1)} H${RX - 12} L${RX} ${it.y.toFixed(1)}"/>`;
      out += `<circle data-i="${it.i}" class="pin" cx="${RX}" cy="${it.y.toFixed(1)}" r="2"/>`;
    }
    svg.innerHTML = out;
    paint();
  }

  function paint() {
    items.forEach((it) => it.b.classList.toggle('on', it.i === current));
    svg.querySelectorAll('[data-i]').forEach((n) => n.classList.toggle('on', +n.dataset.i === current));
    const it = items[current];
    if (!it) { mark.style.opacity = '0'; return; }
    mark.style.opacity = '1';
    mark.style.transform = `translateY(${it.y.toFixed(1)}px)`;
    mark.querySelector('span').textContent = `${it.p.lat.toFixed(2)}°N`;
  }

  stage.addEventListener('globe:place', (e) => { current = e.detail.index; paint(); });
  new ResizeObserver(layout).observe(el);
  layout();
})();

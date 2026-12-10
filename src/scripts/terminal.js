// The estimate types itself once, when it scrolls into view. The counts are taken from the page.
import { heroDotCount } from './hero-field.js';
import { GLOBE_DOTS } from './globe-dots.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const term = document.getElementById('term');
const out = document.getElementById('termOut');
const globeDots = (atob(GLOBE_DOTS.g).length + atob(GLOBE_DOTS.r).length) / 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));

if (term && out) {
  const certs = document.querySelectorAll('.cert').length;
  const projects = document.querySelectorAll('.proj').length;
  const cmd = 'moru estimate "personal website"';
  const lines = () => [
    ['<span class="k">estimate ...........</span> one afternoon', 380],
    [`<span class="k">scope ..............</span> ${projects} projects, ${certs} certifications`, 260],
    [`<span class="k">dots in the hero ...</span> ${(heroDotCount() + globeDots).toLocaleString('en-US')}, redrawn every frame`, 260],
    ['<span class="k">overengineering ....</span> <span class="warn">within tolerance</span>', 300],
    ['<span class="k">status .............</span> <span class="ok">shipped</span> (this time)', 360],
  ];
  let started = false;
  new IntersectionObserver(async ([e], obs) => {
    if (!e.isIntersecting || started) return;
    started = true; obs.disconnect();
    if (!reduce) for (let i = 1; i <= cmd.length; i++) { out.innerHTML = `<span class="p">$</span> ${cmd.slice(0, i)}<span class="caret"></span>`; await sleep(28); }
    let html = `<span class="p">$</span> ${cmd}\n`;
    for (const [line, wait] of lines()) {
      await sleep(wait);
      html += line + '\n';
      out.innerHTML = html + '<span class="caret"></span>';
    }
    await sleep(300);
    out.innerHTML = html + '<span class="p">$</span> <span class="caret"></span>';
  }, { threshold: 0.5 }).observe(term);
}

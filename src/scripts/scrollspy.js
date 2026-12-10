// Homepage nav highlight follows the section in view. Clicking a link moves it at once and holds it
// while the page scrolls there.
const link = (href) => document.querySelector(`nav .links a[href="${href}"]`);
const links = { home: link('/'), experience: link('/#experience'), blog: link('/blog/'), certs: link('/#certs'), contact: link('/#contact') };
const zones = [['.hero', 'home'], ['#work', 'home'], ['#experience', 'experience'], ['#blog', 'blog'], ['#do', 'experience'], ['#certs', 'certs'], ['section.est', 'certs'], ['#contact', 'contact']]
  .map(([q, k]) => [document.querySelector(q), k]).filter(([el]) => el);
let current = '', holdUntil = 0, queued = 0;
const set = (k) => {
  if (k === current) return; current = k;
  for (const [key, a] of Object.entries(links)) if (a) { if (key === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
};
const spy = () => {
  queued = 0;
  if (performance.now() < holdUntil) return;
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let k = 'home';
  for (const [el, key] of zones) if (el.getBoundingClientRect().top <= 140) k = key;
  set(atBottom ? 'contact' : k);
};
const hold = (key) => { set(key); holdUntil = performance.now() + 1100; setTimeout(spy, 1150); };
addEventListener('scroll', () => { if (!queued) queued = requestAnimationFrame(spy); }, { passive: true });
for (const key of ['experience', 'certs', 'contact']) links[key]?.addEventListener('click', () => hold(key));
// Home and the logo scroll back to the top instead of reloading the page.
for (const a of [links.home, document.querySelector('nav .logo')]) a?.addEventListener('click', (e) => { e.preventDefault(); hold('home'); scrollTo({ top: 0, behavior: 'smooth' }); });
spy();

// Projects. Wide screens: a stage where one project fills the whole section and a roster picks who is on it. Below
// that width the same articles are a plain swipe row (CSS only). A video only plays while its project is looked at.
const deck = document.querySelector('.work');
const cards = [...(deck?.querySelectorAll('.proj') ?? [])];
const picks = [...document.querySelectorAll('.roster button')];
const wide = matchMedia('(min-width: 981px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const inView = new Set();
let near = false, now = 0, timer = 0;

const sync = () => cards.forEach((c) => {
  const v = c.querySelector('video');
  if (!v) return;
  const on = !calm.matches && (wide.matches ? near && c.classList.contains('open') : inView.has(c));
  if (!on) return v.pause();
  if (!v.dataset.begun) { v.dataset.begun = '1'; if (v.dataset.start) v.currentTime = +v.dataset.start; }
  v.play().catch(() => {});
});

const pick = (i) => {
  if (i === now) return;
  clearTimeout(timer);
  deck.classList.add('live'); // no entrance before the first choice
  deck.classList.toggle('back', i < now);
  cards.forEach((c, n) => { c.classList.toggle('was', n === now); c.classList.toggle('open', n === i); });
  picks.forEach((b, n) => { b.setAttribute('aria-pressed', String(n === i)); b.style.setProperty('--d', Math.abs(n - i)); });
  now = i;
  timer = setTimeout(() => cards.forEach((c) => c.classList.remove('was')), 1000); // the old scene stays under the reveal
  sync();
};

picks.forEach((b, i) => {
  b.addEventListener('click', () => pick(i));
  b.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const to = (i + step + picks.length) % picks.length;
    picks[to].focus({ preventScroll: true }); pick(to);
  });
});

// Dotspeed's phone leans towards the pointer.
const phone = deck?.querySelector('.phone');
document.querySelector('#work')?.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !wide.matches || calm.matches || !phone.closest('.open')) return;
  phone.style.setProperty('--px', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
  phone.style.setProperty('--py', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
}, { passive: true });

if (deck) {
  new IntersectionObserver((es) => { near = es.at(-1).isIntersecting; deck.classList.toggle('near', near); sync(); }, { threshold: .15 }).observe(deck);
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.intersectionRatio >= .55 ? inView.add(e.target) : inView.delete(e.target)));
    sync();
  }, { threshold: [0, .55] });
  cards.forEach((c) => io.observe(c));
  wide.addEventListener('change', sync); calm.addEventListener('change', sync);
}

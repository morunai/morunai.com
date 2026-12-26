// Projects: on wide screens a row where one card is open and the others are slim strips. Resting on a strip, or
// pressing it, opens it; the last one stays open. Below that width the cards are a plain swipe row (CSS only).
// Either way a video only plays while its card is the one being looked at.
const deck = document.querySelector('.work');
const cards = [...(deck?.querySelectorAll('.proj') ?? [])];
const wide = matchMedia('(min-width: 981px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const inView = new Set();
let near = false, timer = 0;

const sync = () => cards.forEach((c) => {
  const v = c.querySelector('video');
  if (!v) return;
  const on = !calm.matches && (wide.matches ? near && c.classList.contains('open') : inView.has(c));
  if (!on) return v.pause();
  if (!v.dataset.begun) { v.dataset.begun = '1'; if (v.dataset.start) v.currentTime = +v.dataset.start; }
  v.play().catch(() => {});
});

const open = (card) => {
  if (card.classList.contains('open')) return;
  cards.forEach((c) => c.classList.toggle('open', c === card));
  sync();
};

cards.forEach((card) => {
  card.addEventListener('pointerenter', (e) => {
    clearTimeout(timer);
    if (e.pointerType === 'mouse' && wide.matches) timer = setTimeout(open, 110, card); // passing over is not choosing
  });
  card.addEventListener('pointerleave', () => clearTimeout(timer));
  card.querySelector('.proj-tab').addEventListener('click', (e) => {
    clearTimeout(timer); open(card);
    if (e.detail === 0) card.querySelector('.links a').focus({ preventScroll: true }); // from the keyboard: the strip button is gone now
  });
});

if (deck) {
  new IntersectionObserver((es) => { near = es.at(-1).isIntersecting; sync(); }, { threshold: .2 }).observe(deck);
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => (e.intersectionRatio >= .55 ? inView.add(e.target) : inView.delete(e.target)));
    sync();
  }, { threshold: [0, .55] });
  cards.forEach((c) => io.observe(c));
  wide.addEventListener('change', sync); calm.addEventListener('change', sync);
}

// Email links are put together here, so the address is not sitting in the HTML for scrapers.
document.querySelectorAll('.js-mail').forEach((a) => {
  const addr = `${a.dataset.u}@${a.dataset.d}`;
  a.href = `mailto:${addr}`;
  a.querySelector('span').textContent = addr;
  a.setAttribute('aria-label', `Email ${addr}`);
});

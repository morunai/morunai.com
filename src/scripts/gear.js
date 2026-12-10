// Gear page: bento cards arrive one after another.
document.querySelectorAll('.bento').forEach((grid) =>
  [...grid.children].forEach((cell, i) => cell.style.setProperty('--i', i)));

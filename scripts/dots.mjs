// Draws the dots behind Dotspeed's phone: a flat grid pushed outwards by a round hole, like the app's funnel.
// Usage: node scripts/dots.mjs > public/assets/stage/dots.svg
const W = 2400, H = 1300, step = 46, hole = 330, k = 2.3;
const mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.max(0, Math.min(1, t));
const out = [];
for (let y = step / 2 - H / 2 - step * 2; y < H / 2 + step * 2; y += step) for (let x = step / 2 - W / 2; x < W / 2; x += step) {
  const r = Math.hypot(x, y), R = (r ** k + hole ** k) ** (1 / k), a = Math.atan2(y, x);
  const t = clamp((R - hole) / 330); // 0 at the rim of the hole, 1 on the flat grid
  const px = Math.cos(a) * R, py = Math.sin(a) * R;
  if (Math.abs(px) > W / 2 || Math.abs(py) > H / 2 || R < hole + 5) continue;
  const long = mix(6, 14.5, t ** .6), wide = mix(2, 14, t ** .8);
  const edge = clamp((Math.abs(px) - 620) / 560);
  const rgb = [mix(255, 170, edge), mix(168, 62, edge), mix(24, 20, edge)].map(Math.round);
  out.push(`<ellipse rx="${long.toFixed(1)}" ry="${wide.toFixed(1)}" transform="translate(${(px + W / 2).toFixed(1)} ${(py + H / 2).toFixed(1)}) rotate(${(a * 180 / Math.PI).toFixed(1)})" fill="rgb(${rgb})" fill-opacity="${mix(1, .55, edge).toFixed(2)}"/>`);
}
console.log(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join('')}</svg>`);

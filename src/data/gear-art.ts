// A 65% board drawn key by key: four rows of 14, the bottom row split around the space bar.
function keyboard(): string {
  const key = (col: number, row: number, w = 5.4, cls = '') =>
    `<rect x="${(10 + col * 7.4).toFixed(1)}" y="${(12 + row * 7.4).toFixed(1)}" width="${w}" height="5.4" rx="1.2"${cls}/>`;
  let keys = '<rect x="4" y="6" width="116" height="40" rx="7"/>';
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 14; col++) {
      if (row === 3 && col >= 4 && col <= 9) continue;
      keys += key(col, row, 5.4, row === 0 && col === 0 ? ' class="ac"' : '');
    }
  return keys + key(4, 3, 36.6);
}

// Line art for the gear cards. Strokes come from the card (currentColor); .ac marks the red accent.

export const gearArt: Record<string, { viewBox: string; body: string }> = {
  camera: {
    viewBox: "0 0 100 70",
    body: "<rect x=\"8\" y=\"18\" width=\"84\" height=\"44\" rx=\"7\"/><path d=\"M20 18v-6h18v6\"/><circle cx=\"58\" cy=\"40\" r=\"15\"/><circle cx=\"58\" cy=\"40\" r=\"8\"/><rect x=\"14\" y=\"26\" width=\"10\" height=\"28\" rx=\"4\" opacity=\".4\"/><circle cx=\"82\" cy=\"27\" r=\"2.2\" class=\"ac\" fill=\"currentColor\"/>",
  },
  lens: {
    viewBox: "0 0 110 64",
    body: "<rect x=\"10\" y=\"12\" width=\"70\" height=\"40\" rx=\"5\"/><path d=\"M26 12v40M38 12v40M54 12v40\" opacity=\".45\"/><path d=\"M80 18h10a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H80\"/><path d=\"M66 12v40\" class=\"ac\"/>",
  },
  displays: {
    viewBox: "0 0 170 84",
    body: "<rect x=\"6\" y=\"6\" width=\"96\" height=\"56\" rx=\"4\"/><path d=\"M12 56h84\" opacity=\".35\"/><path d=\"M54 62v10M40 74h28\"/><rect x=\"112\" y=\"16\" width=\"52\" height=\"34\" rx=\"3\"/><path d=\"M138 50v12M128 64h20\"/><circle cx=\"54\" cy=\"59\" r=\".9\" class=\"ac\" fill=\"currentColor\"/><path d=\"M18 18l14 14M18 28l6 6\" opacity=\".25\"/>",
  },
  laptop: {
    viewBox: "0 0 110 64",
    body: "<rect x=\"20\" y=\"6\" width=\"70\" height=\"42\" rx=\"3\"/><path d=\"M8 52h94l-5 6H13z\"/><path d=\"M48 52h14\" opacity=\".4\"/><path d=\"M50 9h10\" class=\"ac\"/>",
  },
  keyboard: { viewBox: "0 0 124 52", body: keyboard() },
  mouse: {
    viewBox: "0 0 64 70",
    body: "<rect x=\"18\" y=\"6\" width=\"28\" height=\"56\" rx=\"14\"/><path d=\"M32 6v20\"/><rect x=\"29.5\" y=\"12\" width=\"5\" height=\"8\" rx=\"2.5\" class=\"ac\"/>",
  },
  mousepad: {
    viewBox: "0 0 80 64",
    body: "<rect x=\"6\" y=\"10\" width=\"68\" height=\"44\" rx=\"5\"/><path d=\"M16 46l22-28M28 48l18-24\" opacity=\".3\"/><path d=\"M62 18v6\" class=\"ac\"/>",
  },
  headphones: {
    viewBox: "0 0 72 70",
    body: "<path d=\"M14 42v-8a22 22 0 0 1 44 0v8\"/><rect x=\"8\" y=\"38\" width=\"12\" height=\"22\" rx=\"5\"/><rect x=\"52\" y=\"38\" width=\"12\" height=\"22\" rx=\"5\"/><path d=\"M60 46v6\" class=\"ac\"/>",
  },
  earbuds: {
    viewBox: "0 0 72 70",
    body: "<circle cx=\"22\" cy=\"24\" r=\"10\"/><path d=\"M27 32l5 24a3 3 0 0 1-5.6 1.6L19 34\"/><circle cx=\"50\" cy=\"24\" r=\"10\"/><path d=\"M45 32l-5 24a3 3 0 0 0 5.6 1.6L53 34\"/><circle cx=\"22\" cy=\"24\" r=\"3.5\" class=\"ac\"/>",
  },
  phone: {
    viewBox: "0 0 64 76",
    body: "<rect x=\"16\" y=\"4\" width=\"32\" height=\"66\" rx=\"8\"/><rect x=\"20\" y=\"9\" width=\"13\" height=\"13\" rx=\"4\"/><circle cx=\"24.5\" cy=\"13.5\" r=\"2\"/><circle cx=\"28.5\" cy=\"18\" r=\"2\"/><rect x=\"36\" y=\"9\" width=\"8\" height=\"3\" rx=\"1.5\" opacity=\".5\"/><path d=\"M28 64h8\" class=\"ac\"/>",
  },
  desk: {
    viewBox: "0 0 120 70",
    body: "<rect x=\"6\" y=\"14\" width=\"108\" height=\"8\" rx=\"2\"/><rect x=\"22\" y=\"22\" width=\"7\" height=\"34\"/><rect x=\"91\" y=\"22\" width=\"7\" height=\"34\"/><path d=\"M14 58h22M84 58h22\"/><path d=\"M60 30v18M55 35l5-5 5 5M55 43l5 5 5-5\" class=\"ac\"/>",
  },
  lamp: {
    viewBox: "0 0 100 70",
    body: "<rect x=\"14\" y=\"8\" width=\"72\" height=\"8\" rx=\"4\"/><path d=\"M44 16v6h12v-6\"/><rect x=\"18\" y=\"22\" width=\"64\" height=\"40\" rx=\"3\" opacity=\".35\"/><path d=\"M22 18l-8 18M78 18l8 18M50 18v12\" class=\"ac\" opacity=\".7\"/>",
  },
};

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

// Line art for the gear cards. Strokes come from the card (currentColor); .ac marks the accent colour.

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
  speakers: {
    viewBox: "0 0 96 64",
    body: "<rect x=\"8\" y=\"6\" width=\"34\" height=\"54\" rx=\"4\"/><circle cx=\"25\" cy=\"19\" r=\"5\" class=\"ac\"/><circle cx=\"25\" cy=\"41\" r=\"11\"/><circle cx=\"25\" cy=\"41\" r=\"3.5\" opacity=\".5\"/><rect x=\"54\" y=\"6\" width=\"34\" height=\"54\" rx=\"4\"/><circle cx=\"71\" cy=\"19\" r=\"5\"/><circle cx=\"71\" cy=\"41\" r=\"11\"/><circle cx=\"71\" cy=\"41\" r=\"3.5\" opacity=\".5\"/>",
  },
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
  // The phone, with the handheld fan that shares its card.
  phone: {
    viewBox: "0 0 112 76",
    body: "<rect x=\"16\" y=\"4\" width=\"32\" height=\"66\" rx=\"8\"/><rect x=\"20\" y=\"9\" width=\"13\" height=\"13\" rx=\"4\"/><circle cx=\"24.5\" cy=\"13.5\" r=\"2\"/><circle cx=\"28.5\" cy=\"18\" r=\"2\"/><rect x=\"36\" y=\"9\" width=\"8\" height=\"3\" rx=\"1.5\" opacity=\".5\"/><path d=\"M28 64h8\" class=\"ac\"/><g transform=\"translate(44 0)\"><rect x=\"16\" y=\"8\" width=\"32\" height=\"62\" rx=\"7\"/><path d=\"M25 4h5M34 4h5\" opacity=\".6\"/><rect x=\"23\" y=\"40\" width=\"18\" height=\"5\" rx=\"1.5\" opacity=\".35\"/><rect x=\"23\" y=\"48\" width=\"18\" height=\"5\" rx=\"1.5\" opacity=\".35\"/><rect x=\"23\" y=\"56\" width=\"18\" height=\"5\" rx=\"1.5\" class=\"ac\"/><path d=\"M33 16l-5 9h6l-5 9\"/></g>",
  },
  chargers: {
    viewBox: "0 0 124 76",
    body: "<rect x=\"8\" y=\"14\" width=\"40\" height=\"54\" rx=\"8\"/><path d=\"M20 14V5M36 14V5\"/><rect x=\"15\" y=\"21\" width=\"26\" height=\"15\" rx=\"3\" class=\"ac\"/><path d=\"M20 32l4-6 4 6 4-6 4 6\" opacity=\".6\"/><rect x=\"21\" y=\"43\" width=\"14\" height=\"4\" rx=\"2\" opacity=\".6\"/><rect x=\"21\" y=\"50\" width=\"14\" height=\"4\" rx=\"2\" opacity=\".6\"/><rect x=\"21\" y=\"57\" width=\"14\" height=\"4\" rx=\"2\" opacity=\".6\"/><rect x=\"68\" y=\"14\" width=\"46\" height=\"36\" rx=\"10\"/><rect x=\"74\" y=\"21\" width=\"34\" height=\"21\" rx=\"6\" opacity=\".5\"/><path d=\"M82 33c0-5 5-5 5 0M95 33c0-5 5-5 5 0M88 37c2 2 4 2 6 0\" class=\"ac\"/><path d=\"M64 27v10M118 27v10M84 14V8M98 14V8\"/><path d=\"M74 50v7a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4v-7\"/><path d=\"M78 61v5a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-5M95 61v5a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-5\"/>",
  },
  desk: {
    viewBox: "0 0 156 70",
    body: "<rect x=\"6\" y=\"14\" width=\"96\" height=\"8\" rx=\"2\"/><rect x=\"20\" y=\"22\" width=\"7\" height=\"34\"/><rect x=\"81\" y=\"22\" width=\"7\" height=\"34\"/><path d=\"M12 58h22M74 58h22\"/><path d=\"M54 30v18M49 35l5-5 5 5M49 43l5 5 5-5\" class=\"ac\"/><rect x=\"126\" y=\"4\" width=\"16\" height=\"6\" rx=\"3\"/><rect x=\"122\" y=\"13\" width=\"24\" height=\"26\" rx=\"6\"/><path d=\"M114 43h34M134 39v4M134 43v12M120 59l14-4 14 4M114 30v9h6\"/><circle cx=\"120\" cy=\"62\" r=\"2\"/><circle cx=\"148\" cy=\"62\" r=\"2\"/>",
  },
  lamp: {
    viewBox: "0 0 132 76",
    body: "<g transform=\"translate(0 3)\"><rect x=\"14\" y=\"8\" width=\"72\" height=\"8\" rx=\"4\"/><path d=\"M44 16v6h12v-6\"/><rect x=\"18\" y=\"22\" width=\"64\" height=\"40\" rx=\"3\" opacity=\".35\"/><path d=\"M22 18l-8 18M78 18l8 18M50 18v12\" class=\"ac\" opacity=\".7\"/></g><g transform=\"translate(26 1)\"><circle cx=\"86\" cy=\"24\" r=\"17\"/><circle cx=\"86\" cy=\"24\" r=\"10\" opacity=\".45\"/><circle cx=\"86\" cy=\"24\" r=\"3\"/><path d=\"M86 21c1-5 5-8 9-7M89 25c5 1 7 5 6 9M84 26c-4 3-9 3-11 0M83 23c-3-4-2-9 1-11\" opacity=\".7\"/><rect x=\"80\" y=\"41\" width=\"12\" height=\"31\" rx=\"5\"/><rect x=\"83\" y=\"47\" width=\"6\" height=\"5\" rx=\"1\" class=\"ac\"/></g>",
  },
};

// Each card's light: hot spot, main light, far side. The colour comes from the thing itself, not from the site.
export const gearGlow: Record<string, [string, string, string]> = {
  "camera": ["255 190 150", "226 92 34", "130 52 24"], // Sony Alpha orange
  "lens": ["226 230 236", "108 114 124", "64 68 78"], // black and silver barrel
  "displays": ["255 158 160", "196 30 52", "110 20 40"], // LG UltraGear red
  "laptop": ["232 236 242", "128 136 148", "74 80 92"], // aluminium
  "keyboard": ["230 234 240", "116 124 136", "70 76 88"], // aluminium case
  "speakers": ["244 208 164", "150 96 52", "88 58 36"], // wood, like a bookshelf speaker
  "mouse": ["230 234 240", "116 124 136", "70 76 88"], // neutral
  "mousepad": ["190 236 236", "58 132 140", "40 84 96"], // tempered glass
  "headphones": ["246 222 186", "156 122 78", "84 68 50"], // Sony 1000X copper
  "earbuds": ["236 240 246", "126 134 146", "56 104 176"], // white, with the blue ear tips
  "phone": ["240 226 206", "142 128 110", "78 72 66"], // titanium
  "chargers": ["186 244 196", "44 150 84", "26 92 58"], // charging green
  "desk": ["244 208 164", "150 96 52", "88 58 36"], // wood
  "lamp": ["255 232 178", "226 150 44", "150 86 22"], // warm end of the light bar
};

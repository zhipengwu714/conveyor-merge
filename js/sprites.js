// ===== Pixel-art crystals =====
// Builds each tier's gem sprite in code and draws gems and tier numbers.

// Each tier's gem is drawn once, pixel by pixel, into a tiny off-screen canvas
// (a "sprite"). When the game draws a gem, it scales that sprite up with
// smoothing turned off, so every sprite pixel becomes a sharp square block.

// Half-size of each tier's gem in sprite pixels (index = tier). Bigger tier = bigger gem.
// A gem with half-size 8 is 17x17 sprite pixels.
const GEM_HALF = [0, 3, 4, 5, 6, 6, 7, 8];

// Screen pixels per sprite pixel in each place the gems appear
const PX_BOARD = 4;
const PX_NOW = 5;
const PX_NEXT = 3;

// Tiny 3x5 pixel font for the tier number in the corner ("#" = filled pixel)
const DIGITS = {
  1: [".#.", "##.", ".#.", ".#.", "###"],
  2: ["##.", "..#", ".#.", "#..", "###"],
  3: ["##.", "..#", ".#.", "..#", "##."],
  4: ["#.#", "#.#", "###", "..#", "..#"],
  5: ["###", "#..", "##.", "..#", "##."],
  6: [".##", "#..", "###", "#.#", "###"],
  7: ["###", "..#", ".#.", ".#.", ".#."],
};

// Mix a "#rrggbb" color toward black (amount < 0) or white (amount > 0)
function shade(hex, amount) {
  const target = amount < 0 ? 0 : 255;
  const k = Math.abs(amount);
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return "rgb(" + rgb.map(v => Math.round(v + (target - v) * k)).join(",") + ")";
}

// Draws one tier's gem: a flat top ("crown") that widens down to the widest
// row ("girdle"), then a point at the bottom ("pavilion"), like a cut jewel.
function makeSprite(tier) {
  const half = GEM_HALF[tier];
  const sprite = document.createElement("canvas");
  sprite.width = half * 2 + 1;
  sprite.height = half * 2 + 1;
  const g = sprite.getContext("2d");

  // Four shades of the tier color. Tier 7 is pure white, which can't get any
  // lighter, so its sprite uses an icy blue-white instead to keep the facets visible.
  const base = tier === 7 ? "#d6e6ff" : COLORS[tier];
  const outline = shade(base, -0.7);
  const dark = shade(base, -0.3);
  const light = shade(base, 0.45);

  // x and y are measured from the center of the sprite
  const top = -half;
  const girdle = -Math.round(half / 3);  // widest row, a third of the way down
  const topW = Math.round(half * 0.5);   // half-width of the flat top

  // How wide the gem is (from the center) on row y; -1 means the row is empty
  function halfWidth(y) {
    if (y < top || y > half) return -1;
    if (y <= girdle) return topW + (half - topW) * (y - top) / (girdle - top); // crown widens
    return half * (half - y) / (half - girdle);                                 // pavilion narrows
  }
  const inside = (x, y) => Math.abs(x) <= halfWidth(y) + 0.5;
  const isEdge = (x, y) =>
    !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
  const dot = (x, y, color) => { g.fillStyle = color; g.fillRect(x + half, y + half, 1, 1); };

  for (let y = -half; y <= half; y++) {
    for (let x = -half; x <= half; x++) {
      if (!inside(x, y)) continue;
      // Split each row into left / middle / right facets
      const w = halfWidth(y);
      const facet = x < -w / 3 ? 0 : x > w / 3 ? 2 : 1;
      if (isEdge(x, y)) dot(x, y, outline);
      else if (y === girdle) dot(x, y, light);                    // bright band across
      else if (y < girdle) dot(x, y, [light, base, dark][facet]); // crown: lit from the left
      else dot(x, y, [base, light, dark][facet]);                 // pavilion: shine down the middle
    }
  }

  // Small white shine in the top-left corner of the crown
  for (const [x, y] of [[-topW + 1, top + 1], [-topW + 2, top + 1], [-topW + 1, top + 2]]) {
    if (inside(x, y) && !isEdge(x, y)) dot(x, y, "#fff");
  }
  return sprite;
}

// Draw the tier number in the pixel font. (x, y) = top-left corner,
// px = screen pixels per font pixel.
function drawDigit(x, y, tier, px) {
  if (!DIGITS[tier]) return;             // rocks have no number
  ctx.fillStyle = COLORS[tier];
  DIGITS[tier].forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      if (ch === "#") ctx.fillRect(x + dx * px, y + dy * px, px, px);
    });
  });
}

// Build every tier's sprite once at startup (index = tier, 0 unused)
const SPRITES = COLORS.map((color, tier) => {
  if (tier === 0) return null;
  if (tier === ROCK) return makeRockSprite();
  return makeSprite(tier);
});

// The rock is drawn from a small text "picture" (13x11 pixels):
//   # = outline, + = light, o = rock color, - = shadow and cracks, . = empty
function makeRockSprite() {
  const art = [
    "....#####....",
    "..##+++oo##..",
    ".#++ooooooo#.",
    "#++oo-ooooo-#",
    "#+ooo--ooo--#",
    "#oooo-oo-ooo#",
    "#ooooooo--oo#",
    ".#oo-oooooo-#",
    ".#-ooooooo--#",
    "..##-----##..",
    "....#####....",
  ];
  const colors = { "#": "#2a2a3a", "+": "#b5b5c8", "o": "#8a8a9e", "-": "#5d5d70" };
  const sprite = document.createElement("canvas");
  sprite.width = art[0].length;
  sprite.height = art.length;
  const g = sprite.getContext("2d");
  art.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (colors[ch]) {
        g.fillStyle = colors[ch];
        g.fillRect(x, y, 1, 1);
      }
    });
  });
  return sprite;
}

// Draw a gem centered at (x, y). px = screen pixels per sprite pixel.
// scale is for animations (1 = normal size).
function drawCrystal(x, y, tier, px, scale = 1) {
  const sprite = SPRITES[tier];
  const w = sprite.width * px * scale;
  const h = sprite.height * px * scale;
  ctx.imageSmoothingEnabled = false;     // keep pixels sharp instead of blurry
  ctx.drawImage(sprite, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
}

// ===== Start page =====
// The how-to-play page shown before the first game.

// Each inner list is one bullet point; each string is one line (max ~44 characters)
const STEPS = [
  ["CLICK AN EMPTY CELL TO PLACE THE CRYSTAL", "IN THE NOW BOX."],
  ["IT MERGES WITH MATCHING CRYSTALS UP, DOWN,", "LEFT OR RIGHT AND BECOMES THE NEXT TIER."],
  ["MERGES CAN CHAIN. LONGER CHAINS MULTIPLY", "YOUR POINTS."],
  ["TWO TIER 7S SHATTER AND CLEAR EVERY", "CRYSTAL AROUND THEM."],
  ["CLICK HOLD (OR PRESS H) TO SAVE A CRYSTAL", "FOR LATER. CLICK AGAIN TO SWAP IT BACK."],
  ["HOVER OVER A CELL TO PREVIEW YOUR MOVE.", "PHONE: TAP ONCE TO PREVIEW, TWICE TO PLACE."],
  ["THE GAME ENDS WHEN THE BOARD IS FULL."],
  ["ROCKS SHOW UP AS YOUR SCORE GROWS. THEY", "DON'T MERGE, BUT A SHATTER CLEARS THEM."],  // last = rock bullet
];

function drawStartScreen() {
  const mid = canvas.width / 2;
  drawTile(16, 16, canvas.width - 32, 556, "#ffe066");  // one big panel
  ctx.textAlign = "center";
  pixelText("HOW TO PLAY", mid, 60, 24, "#ffe066", "shadow");

  // Every tier in a row, small to big, with arrows between
  for (let t = 1; t <= MAX_TIER; t++) {
    const x = mid - 144 + (t - 1) * 48;
    drawCrystal(x, 114, t, 2);
    if (t < MAX_TIER) pixelText(">", x + 24, 114, 8, "#888");
  }
  pixelText("MERGE YOUR WAY UP TO TIER 7", mid, 152, 8, "#aaa");

  // Instructions, each with a small gem as the bullet point (tiers 1-7, then a rock)
  ctx.textAlign = "left";
  let y = 188;
  STEPS.forEach((lines, i) => {
    drawCrystal(42, y, i + 1, 1);
    lines.forEach((line, j) => pixelText(line, 56, y + j * 16, 8, "#eee"));
    y += lines.length * 16 + 8;
  });

  ctx.textAlign = "center";
  if (best > 0) pixelText(`BEST SCORE ${best}`, mid, 496, 8, "#ffe066");
  pixelText("PRESS M TO MUTE SOUND", mid, 514, 8, "#aaa");
  // Blink: visible for half a second, hidden for half a second
  if (Math.floor(performance.now() / 500) % 2 === 0) {
    pixelText("CLICK TO START", mid, 544, 16, "#fff", "shadow");
  }
}

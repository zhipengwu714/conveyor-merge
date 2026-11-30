// ===== Start page =====
// Two tabs at the top (HOW TO PLAY and TOP SCORES) and two buttons at the
// bottom to start a CLASSIC or TIMED game. On small screens (phones) the
// instructions switch to a shorter version with bigger text, because the canvas
// is shrunk there and the full version's small text is hard to read.

let startTab = "howto";  // which tab is open: "howto" or "scores"
let mousePos = null;     // mouse position in canvas pixels, for button highlights

// Clickable areas on the start page: x, y = top-left corner, w, h = size
const TAB_HOWTO = { x: 32, y: 28, w: 200, h: 40 };
const TAB_SCORES = { x: 244, y: 28, w: 184, h: 40 };
const BTN_CLASSIC = { x: 40, y: 492, w: 180, h: 64 };
const BTN_TIMED = { x: 240, y: 492, w: 180, h: 64 };

// Is point p inside box b?
function inside(p, b) {
  return p && p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h;
}

// Full instructions. Each inner list is one bullet point; each string is one
// line (max ~44 characters at 8px).
const STEPS = [
  ["CLICK AN EMPTY CELL TO PLACE THE CRYSTAL", "IN THE NOW BOX."],
  ["IT MERGES WITH MATCHING CRYSTALS UP, DOWN,", "LEFT OR RIGHT AND BECOMES THE NEXT TIER."],
  ["MERGES CAN CHAIN. LONGER CHAINS MULTIPLY", "YOUR POINTS."],
  ["TWO TIER 7S SHATTER AND CLEAR EVERY", "CRYSTAL AROUND THEM."],
  ["CLICK HOLD (OR PRESS H) TO SAVE A CRYSTAL", "FOR LATER. CLICK AGAIN TO SWAP IT BACK."],
  ["HOVER OVER A CELL TO PREVIEW YOUR MOVE.", "PHONE: TAP ONCE TO PREVIEW, TWICE TO PLACE."],
  ["THE GAME ENDS WHEN THE BOARD IS FULL.", "TIMED MODE: BE QUICK OR THE CRYSTAL DROPS!"],
  ["ROCKS SHOW UP AS YOUR SCORE GROWS. THEY", "DON'T MERGE, BUT A SHATTER CLEARS THEM."],  // last = rock bullet
];

// Phone version: fewer words at 16px (max ~23 characters per line).
// `icon` = which crystal (or ROCK) to show as the bullet point.
const PHONE_STEPS = [
  { icon: 1, lines: ["TAP A CELL TO PREVIEW,", "TAP AGAIN TO PLACE."] },
  { icon: 2, lines: ["MATCHING NEIGHBORS", "MERGE INTO THE NEXT", "TIER. CHAINS PAY MORE."] },
  { icon: 7, lines: ["TWO TIER 7S SHATTER", "AND CLEAR AROUND THEM."] },
  { icon: 3, lines: ["TAP HOLD TO SAVE A", "CRYSTAL FOR LATER."] },
  { icon: ROCK, lines: ["ROCKS NEVER MERGE."] },
  { icon: 4, lines: ["FULL BOARD = GAME OVER.", "TIMED: BE QUICK!"] },
];

// Is the canvas being shown small (narrower than 400px on screen)?
function smallScreen() {
  return canvas.getBoundingClientRect().width < 400;
}

// A clickable pixel button: a tile with centered text, yellow outline on hover
function drawButton(b, label, sub, color, active) {
  const hot = active || inside(mousePos, b);
  drawTile(b.x, b.y, b.w, b.h, hot ? "#ffe066" : color);
  ctx.textAlign = "center";
  const cx = b.x + b.w / 2;
  if (sub) {
    pixelText(label, cx, b.y + b.h / 2 - 8, 16, hot ? "#ffe066" : "#fff", "shadow");
    pixelText(sub, cx, b.y + b.h / 2 + 14, 8, "#aaa");
  } else {
    pixelText(label, cx, b.y + b.h / 2, 16, hot ? "#ffe066" : "#aaa", "shadow");
  }
}

function drawStartScreen() {
  drawTile(16, 16, canvas.width - 32, 556, "#3d3d6b");  // one big panel

  // Tabs (the open one is outlined in yellow)
  drawButton(TAB_HOWTO, "HOW TO PLAY", "", "#555", startTab === "howto");
  drawButton(TAB_SCORES, "TOP SCORES", "", "#555", startTab === "scores");

  if (startTab === "scores") drawScoresTab();
  else if (smallScreen()) drawPhoneSteps();
  else drawFullSteps();

  // Mode buttons: click one to start a game
  drawButton(BTN_CLASSIC, "CLASSIC", "NO TIMER", "#7cf29a", false);
  drawButton(BTN_TIMED, "TIMED", `${LEVELS[0].time} SEC PER MOVE`, "#ff6b9d", false);
}

// The tier ladder: every tier in a row, small to big, with arrows between
function drawLadder() {
  const mid = canvas.width / 2;
  ctx.textAlign = "center";
  for (let t = 1; t <= MAX_TIER; t++) {
    const x = mid - 144 + (t - 1) * 48;
    drawCrystal(x, 100, t, 2);
    if (t < MAX_TIER) pixelText(">", x + 24, 100, 8, "#888");
  }
}

function drawFullSteps() {
  const mid = canvas.width / 2;
  drawLadder();
  pixelText("MERGE YOUR WAY UP TO TIER 7", mid, 136, 8, "#aaa");

  // Instructions, each with a small gem as the bullet point (tiers 1-7, then a rock)
  ctx.textAlign = "left";
  let y = 166;
  STEPS.forEach((lines, i) => {
    drawCrystal(42, y, i + 1, 1);
    lines.forEach((line, j) => pixelText(line, 56, y + j * 16, 8, "#eee"));
    y += lines.length * 16 + 8;
  });
}

function drawPhoneSteps() {
  const mid = canvas.width / 2;
  drawLadder();
  pixelText("MERGE UP TO TIER 7", mid, 136, 16, "#aaa");

  ctx.textAlign = "left";
  let y = 172;
  for (const step of PHONE_STEPS) {
    drawCrystal(44, y, step.icon, 2);
    step.lines.forEach((line, j) => pixelText(line, 68, y + j * 22, 16, "#eee"));
    y += step.lines.length * 22 + 10;
  }
}

// Top 5 for each mode, side by side
function drawScoresTab() {
  const columns = [
    { m: "classic", title: "CLASSIC", color: "#7cf29a", x: 126 },
    { m: "timed", title: "TIMED", color: "#ff6b9d", x: 334 },
  ];
  for (const col of columns) {
    ctx.textAlign = "center";
    pixelText(col.title, col.x, 108, 16, col.color, "shadow");
    const list = topScores[col.m];
    ctx.textAlign = "left";
    for (let i = 0; i < 5; i++) {
      const y = 152 + i * 40;
      if (i < list.length) {
        pixelText(`${i + 1}. ${list[i].score}`, col.x - 80, y, 16, i === 0 ? "#ffe066" : "#eee");
        if (list[i].level) pixelText(`LEVEL ${list[i].level}`, col.x - 48, y + 16, 8, "#888");
      } else {
        pixelText(`${i + 1}. ---`, col.x - 80, y, 16, "#555");
      }
    }
  }
  ctx.textAlign = "center";
  const mid = canvas.width / 2;
  pixelText("SCORES ARE SAVED IN THIS BROWSER.", mid, 400, 8, "#888");
  pixelText("KEYS: H = HOLD, M = MUTE", mid, 424, 8, "#888");
}

// Clicks on the start page: switch tabs, or start a game in a mode
function startScreenClick(p) {
  if (inside(p, TAB_HOWTO)) startTab = "howto";
  else if (inside(p, TAB_SCORES)) startTab = "scores";
  else if (inside(p, BTN_CLASSIC)) startGame("classic");
  else if (inside(p, BTN_TIMED)) startGame("timed");
}

function startGame(newMode) {
  mode = newMode;
  screen = "play";
  reset();
}

// ===== Settings =====
// Canvas setup, board size, layout positions, colors and points.
// Loaded first: every other file uses these.

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Pixel font for all canvas text (loaded in the <head>). Use sizes that are multiples of 8.
const FONT = '"Press Start 2P", monospace';

const SIZE = 5;        // 5x5 grid
const CELL = 76;       // cell size in pixels
const GRID_X = 40;     // grid left edge (centers the 380px board on the 460px canvas)
const GRID_Y = 150;    // grid top edge
const MAX_TIER = 7;

// Top row boxes: x, y = top-left corner, size = width and height.
// Center of a box is (x + size / 2, y + size / 2).
const HOLD_BOX = { x: 36, y: 50, size: 60 };
const NOW_BOX = { x: 112, y: 36, size: 88 };
const NEXT_X = 224;    // left edge of the first NEXT box; the others are 72px apart

// A rock is stored in the grid as the number 8. It can't merge with anything;
// only a tier 7 shatter clears it.
const ROCK = 8;

// Index = tier (index 0 unused, index 8 = rock)
const COLORS = [null, "#9be7ff", "#7cf29a", "#ffe066", "#ffa94d", "#ff6b9d", "#c77dff", "#ffffff", "#8a8a9e"];
const POINTS = [0, 1, 3, 9, 27, 81, 243, 729];
const SHATTER_POINTS = 2187;  // two tier 7s shattering (3x a tier 7)

// Chance (in %) that a new crystal is tier 1, 2 or 3
const SPAWN = [60, 30, 10];

// Difficulty levels. When your score reaches a level's `score`, you move up to
// that level and `rocks` % of the pieces on the conveyor are rocks.
// (Sending higher-tier crystals instead was tested and made the game EASIER,
// because they're worth more points. Rocks just take up space.)
// Numbers tuned by simulating hundreds of games.
// In the simulations about half of games reach level 4 and 15% reach level 5.
// `time` = seconds per move in TIMED mode before the crystal drops by itself.
const LEVELS = [
  { score: 0,    rocks: 0,  time: 5 },
  { score: 400,  rocks: 3,  time: 4.5 },
  { score: 1200, rocks: 6,  time: 4 },
  { score: 2400, rocks: 9,  time: 3.5 },
  { score: 4000, rocks: 12, time: 3 },
];

// Game modes. Each one keeps its own top 5 scores.
const MODES = ["classic", "timed"];

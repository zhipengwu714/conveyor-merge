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

// Index = tier (index 0 unused)
const COLORS = [null, "#9be7ff", "#7cf29a", "#ffe066", "#ffa94d", "#ff6b9d", "#c77dff", "#ffffff"];
const POINTS = [0, 1, 3, 9, 27, 81, 243, 729];
const SHATTER_POINTS = 2187;  // two tier 7s shattering (3x a tier 7)

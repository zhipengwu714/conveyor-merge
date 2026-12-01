// ===== Effects =====
// Merge animations, score popups, sparkles, screen shake, and the animation
// loop that redraws the screen while any of them are playing.

// Each merge step adds animations to this list:
//   "slide":   an absorbed crystal moves from its cell into the merge cell
//   "pop":     the merge cell grows briefly and flashes a ring when it goes up a tier
//   "shatter": a crystal bursts and disappears (tier 7 shatter)
//   "blast":   a big white ring around the 3x3 area a shatter clears
// Chain steps are delayed one after another so you can see each merge happen.
const SLIDE_MS = 120;    // how long a crystal takes to slide in
const POP_MS = 180;      // how long the pop lasts
const SHATTER_MS = 320;  // how long a shatter burst lasts
const DURATION = { slide: SLIDE_MS, pop: POP_MS, shatter: SHATTER_MS, blast: SHATTER_MS };
let anims = [];

// Score popups: "+points" text that floats up from the merge cell and fades out.
// Kept in their own list because they last longer, and you shouldn't have to
// wait for them to finish before placing the next piece.
const POPUP_MS = 700;  // how long a popup stays on screen
const CHAIN_POPUP_MS = 1300;  // a chain's summary popup stays longer so it can be read
let popups = [];       // { r, c, text, tier, start, ms (optional, else POPUP_MS) }

// Timed mode: when the crystal drops by itself, its landing cell flashes so the
// player can find it. Two pulses, slower than 3 per second (safe for people
// sensitive to flashing). { r, c, start }
const FLASH_MS = 800;
let flashes = [];

// Sparkles: little square particles that burst out of merges and shatters.
// Each one stores where and when it started plus its speed, and its position
// at any moment is worked out from the time (so nothing is updated per frame).
const SPARKLE_MS = 550;  // how long a sparkle lives
const GRAVITY = 700;     // pulls sparkles down (pixels per second, per second)
let sparkles = [];

// Screen shake on big chains and shatters: { start, power } (power = pixels)
// (sparkles and shakes don't block clicks, same as popups)
const SHAKE_MS = 260;
let shakes = [];

let looping = false;   // true while the animation loop is running

// Burst of `count` sparkles from the middle of cell (r, c), starting at time `start`
function spawnSparkles(r, c, color, count, speed, start) {
  const x = GRID_X + c * CELL + CELL / 2;
  const y = GRID_Y + r * CELL + CELL / 2;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;        // random direction
    const v = speed * (0.5 + Math.random() * 0.5);    // random speed (pixels per second)
    sparkles.push({
      x, y, color, start,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 120,                  // a bit of upward pop
      size: Math.random() < 0.5 ? 4 : 8,              // one or two board pixels big
    });
  }
}

// Start the animation loop if it isn't already running
// (the flag stops two loops from running at once)
function startLoop() {
  if (looping) return;
  looping = true;
  requestAnimationFrame(animate);
}

// Redraw every frame until all merge animations and popups are done.
// It also keeps going on the start page (button hover highlights) and during
// a timed game (the timer bar).
function animate() {
  const now = performance.now();
  anims = anims.filter(a => now < a.start + DURATION[a.type]);
  popups = popups.filter(p => now < p.start + (p.ms || POPUP_MS));
  sparkles = sparkles.filter(s => now < s.start + SPARKLE_MS);
  shakes = shakes.filter(s => now < s.start + SHAKE_MS);
  flashes = flashes.filter(f => now < f.start + FLASH_MS);
  updateTimer(now);                      // timed mode (timer.js)
  draw();
  const busy = anims.length + popups.length + sparkles.length + shakes.length + flashes.length > 0
    || conveyorMoving(now) || timerRunning();
  if (busy || screen === "start") requestAnimationFrame(animate);
  else looping = false;
}

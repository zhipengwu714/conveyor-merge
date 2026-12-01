// ===== Game logic =====
// Game state, the merge rules, placing pieces, HOLD, levels and saving results.

let grid, queue, score, highest, gameOver;
let mode = "classic";  // "classic" or "timed" (see timer.js)
let level = 1;         // difficulty level (see LEVELS in config.js)
let stats;             // this game's numbers for the game over screen
let rank = 0;          // where this game landed in the top 5 (1 = new best, 0 = not in it)
let hold = 0;          // tier of the crystal in the HOLD box (0 = empty)
let screen = "start";  // "start" = start page, "play" = the game
let hover = null;      // board cell under the mouse, as {r, c}, or null
let armed = null;      // touchscreens: cell tapped once (previewing), tap again to place
let lastPointer = "mouse";  // "mouse", "touch" or "pen": what the player last pressed with

// Pick the next piece for the conveyor: sometimes a rock (depending on the
// level), otherwise a crystal using the SPAWN chances.
// Example: SPAWN [60, 30, 10] means 60% tier 1, 30% tier 2, 10% tier 3.
function randomPiece() {
  if (Math.random() * 100 < LEVELS[level - 1].rocks) return ROCK;
  let roll = Math.random() * 100;        // 0 to 100
  for (let i = 0; i < SPAWN.length; i++) {
    roll -= SPAWN[i];
    if (roll < 0) return i + 1;
  }
  return 1;
}

// Which level a score has reached: the number of thresholds it has passed
function levelFor(points) {
  return LEVELS.filter(l => points >= l.score).length;
}

function reset() {
  grid = [];
  for (let r = 0; r < SIZE; r++) grid.push(new Array(SIZE).fill(0)); // 0 = empty
  score = 0;
  level = 1;
  queue = [randomPiece(), randomPiece(), randomPiece(), randomPiece()]; // current + next 3
  highest = 1;
  gameOver = false;
  rank = 0;
  stats = { placed: 0, merges: 0, longestChain: 0, shatters: 0, dropped: 0 };
  hold = 0;
  armed = null;
  anims = [];
  popups = [];
  sparkles = [];
  shakes = [];
  flashes = [];
  beltStart = -Infinity;                 // conveyor isn't moving
  resetTimer();                          // timed mode: full time for the first move
  draw();
  startLoop();                           // the timed mode's timer bar needs the loop running
}

// Save the score of a game that's ending (game over, or the player quit with
// RESTART/MENU). Only counts games where at least one crystal was placed.
function saveResult() {
  if (stats.placed > 0) rank = addTopScore(mode, score, level);
}

// HOLD: put the NOW crystal aside. If HOLD already has one, they swap.
// If HOLD was empty, the conveyor moves forward to give you a new NOW crystal.
function holdPiece() {
  if (hold === 0) {
    hold = queue.shift();
    queue.push(randomPiece());
    moveConveyor();
  } else {
    [hold, queue[0]] = [queue[0], hold];   // swap the two
  }
  playChime(392, 0);                       // low blip
  draw();
}

function neighbors(r, c) {
  // Orthogonal only: up, down, left, right
  return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
    .filter(([a, b]) => a >= 0 && a < SIZE && b >= 0 && b < SIZE);
}

// The merge rules. Works out what happens after a piece lands at (r, c) and
// updates the grid `g` it's given. It takes the grid as a parameter so the
// hover preview can run it on a copy without changing the real board.
// Returns one entry per merge step: { tier, matches, cleared }
//   tier:    tier of the crystals that merged
//   matches: neighbor cells [row, col] absorbed into (r, c)
//   cleared: only for a tier 7 shatter, the cells [row, col, tier] it cleared
//
// Merge rule: every matching neighbor gets absorbed into the placed cell, which
// goes up ONE tier. Then check again from the new tier, so chains can happen.
// Tier 7s can't go higher, so instead they shatter and clear the 3x3 area
// (rocks included). Rocks never merge.
function mergeSteps(g, r, c) {
  const steps = [];
  while (true) {
    const tier = g[r][c];
    if (tier === ROCK) break;
    const matches = neighbors(r, c).filter(([a, b]) => g[a][b] === tier);
    if (matches.length === 0) break;
    for (const [a, b] of matches) g[a][b] = 0;

    if (tier < MAX_TIER) {
      g[r][c] = tier + 1;
      steps.push({ tier, matches, cleared: null });
      continue;                          // check for a chain from the new tier
    }

    // Shatter: clear the merge cell and every crystal in the 3x3 area around it
    const cleared = [];
    for (let a = r - 1; a <= r + 1; a++) {
      for (let b = c - 1; b <= c + 1; b++) {
        if (a >= 0 && a < SIZE && b >= 0 && b < SIZE && g[a][b] !== 0) {
          cleared.push([a, b, g[a][b]]);
          g[a][b] = 0;
        }
      }
    }
    steps.push({ tier, matches, cleared });
    break;                               // the merge cell is empty now, so the chain ends
  }
  return steps;
}

// Runs the merge rules on the real board and adds the animations, sounds,
// score and popups for each step. Returns how many steps there were.
function resolveMerges(r, c) {
  const t0 = performance.now();
  const steps = mergeSteps(grid, r, c);
  stats.longestChain = Math.max(stats.longestChain, steps.length);
  // For the chain summary popup (see the end of this function)
  let total = 0, lastLand = t0, lastTier = 1, shattered = false;
  steps.forEach((step, i) => {
    if (step.cleared) stats.shatters++;
    else stats.merges++;

    const chain = i + 1;                 // longer chains = bigger multiplier
    const start = t0 + i * SLIDE_MS;     // each step starts after the previous slide
    const land = start + SLIDE_MS;       // when the slide finishes
    for (const [a, b] of step.matches) {
      anims.push({ type: "slide", r: a, c: b, tr: r, tc: c, tier: step.tier, start });
    }

    let gained, text;
    if (step.cleared) {
      for (const [a, b, tier] of step.cleared) {
        anims.push({ type: "shatter", r: a, c: b, tier, start: land });
        spawnSparkles(a, b, COLORS[tier], 6, 220, land);
      }
      anims.push({ type: "blast", r, c, start: land });
      spawnSparkles(r, c, "#fff", 16, 320, land);    // extra white burst in the middle
      shakes.push({ start: land, power: 6 });
      playShatterSound(land - t0);
      gained = SHATTER_POINTS * chain;
      text = `SHATTER +${gained}`;
    } else {
      const newTier = step.tier + 1;
      anims.push({ type: "pop", r, c, tier: newTier, start: land });
      spawnSparkles(r, c, COLORS[newTier], 10, 200, land);
      if (chain >= 3) shakes.push({ start: land, power: 3 });  // small shake on long chains
      playMergeSound(newTier, land - t0);
      highest = Math.max(highest, newTier);
      gained = POINTS[newTier] * chain;
      text = chain > 1 ? `+${gained} x${chain}` : `+${gained}`;
    }
    score += gained;
    total += gained;
    lastLand = land;
    lastTier = Math.min(step.tier + 1, MAX_TIER);
    if (step.cleared) shattered = true;
    // A single merge gets its own popup right away
    if (steps.length === 1) popups.push({ r, c, text, tier: lastTier, start: land });
  });

  // A chain gets ONE summary popup when it finishes, like "3 MERGES +102".
  // (Playtest feedback: one popup per step overlapped and couldn't be read.)
  if (steps.length > 1) {
    const text = (shattered ? "SHATTER " : "") + `${steps.length} MERGES +${total}`;
    popups.push({ r, c, text, tier: lastTier, start: lastLand, ms: CHAIN_POPUP_MS });
  }
  return steps.length;
}

function boardFull() {
  return grid.every(row => row.every(cell => cell !== 0));
}

function placePiece(r, c) {
  if (grid[r][c] !== 0) return;          // only empty cells
  grid[r][c] = queue.shift();            // take current piece
  // TOP TIER counts placed crystals too, not only ones made by merging
  // (playtest feedback: it showed 1 while tier 2 crystals were on the board)
  if (grid[r][c] !== ROCK) highest = Math.max(highest, grid[r][c]);
  queue.push(randomPiece());             // conveyor moves forward
  moveConveyor();                        // ...and animates it
  stats.placed++;
  const steps = resolveMerges(r, c);

  // Level up? Show it in the middle of the board once the merges have landed
  const newLevel = levelFor(score);
  if (newLevel > level) {
    level = newLevel;
    const delay = (steps + 1) * SLIDE_MS;
    popups.push({ r: 2, c: 2, text: `LEVEL ${level}!`, tier: 3, start: performance.now() + delay });
    playChime(784, delay);               // two quick rising notes
    playChime(1046.5, delay + 90);
  }

  if (boardFull()) {
    gameOver = true;
    saveResult();                        // add to the top 5
  }
  resetTimer();                          // timed mode: full time for the next move
  startLoop();
}

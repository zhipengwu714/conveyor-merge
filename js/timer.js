// ===== Timed mode =====
// In TIMED mode each move has a time limit (LEVELS[...].time in config.js).
// If it runs out, the conveyor drops the NOW crystal on a random empty cell.
// The timer waits while merges are animating, so you never lose time to them.

let deadline = 0;      // when the NOW crystal drops by itself
let lastFrame = 0;     // time of the previous frame, to notice when frames stopped

function timeLimit() {
  return LEVELS[level - 1].time * 1000;  // in milliseconds
}

function timerRunning() {
  return screen === "play" && mode === "timed" && !gameOver;
}

// Full time again (after each move, and at the start of a game)
function resetTimer() {
  deadline = performance.now() + timeLimit();
  lastFrame = performance.now();
}

// Called every frame by animate() in effects.js
function updateTimer(now) {
  if (!timerRunning()) return;
  if (anims.length > 0) {
    deadline = now + timeLimit();        // merges still playing: don't start counting yet
  } else if (now - lastFrame > 250) {
    // No frames for a while: the browser pauses the game when the tab is hidden.
    // Don't count that time against the player.
    deadline += now - lastFrame;
  }
  lastFrame = now;
  if (now >= deadline) autoDrop();
}

// Time's up: put the NOW crystal on a random empty cell
function autoDrop() {
  const empty = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  stats.dropped++;
  armed = null;                          // cancel a half-finished tap on a phone
  popups.push({ r, c, text: "TOO SLOW!", tier: 5, start: performance.now() });
  flashes.push({ r, c, start: performance.now() });   // flash the landing cell
  playChime(196, 0);                     // low note
  placePiece(r, c);
}

// Thin bar between the conveyor and the board showing the time left.
// Green, then yellow, then red as it runs out.
function drawTimerBar(now) {
  if (mode !== "timed") return;
  const left = GRID_X + 4, width = SIZE * CELL - 8, y = 132;
  let frac = (deadline - now) / timeLimit();          // 1 = full, 0 = out of time
  if (anims.length > 0) frac = 1;                     // waiting for merges
  if (gameOver) frac = 0;
  frac = Math.min(1, Math.max(0, frac));

  ctx.fillStyle = TILE.outline;
  ctx.fillRect(left, y, width, 12);
  ctx.fillStyle = frac > 0.5 ? "#7cf29a" : frac > 0.25 ? "#ffe066" : "#ff6b9d";
  const barWidth = Math.round((frac * (width - 8)) / 4) * 4;   // shrinks in 4px steps
  ctx.fillRect(left + 4, y + 4, barWidth, 4);
}

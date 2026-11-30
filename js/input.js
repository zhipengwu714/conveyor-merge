// ===== Input =====
// Mouse, touch and keyboard: placing pieces, hover/tap preview and HOLD.

canvas.addEventListener("click", (e) => {
  initAudio();                           // turn sound on (needs a click first)
  if (screen === "start") {              // tabs and mode buttons (start-screen.js)
    startScreenClick(canvasPoint(e));
    return;
  }
  if (anims.length > 0) return;          // wait for the merge animation to finish
  if (gameOver) { reset(); return; }

  // Clicked the HOLD box?
  const p = canvasPoint(e);
  const b = HOLD_BOX;
  if (p.x >= b.x && p.x < b.x + b.size && p.y >= b.y && p.y < b.y + b.size) {
    holdPiece();
    return;
  }

  const cell = cellAt(e);
  if (!cell) return;
  // Touchscreens have no hover, so the first tap on an empty cell shows the
  // preview, and a second tap on the same cell places the piece
  const sameAsArmed = armed && armed.r === cell.r && armed.c === cell.c;
  if (lastPointer === "touch" && grid[cell.r][cell.c] === 0 && !sameAsArmed) {
    armed = cell;
    hover = cell;
    draw();
    return;
  }
  armed = null;
  placePiece(cell.r, cell.c);
});

// Remember whether the player is using a mouse or a touchscreen
canvas.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType; });

// H key = hold (same as clicking the HOLD box)
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;   // e.g. Ctrl+H = browser history
  if ((e.key === "h" || e.key === "H") && screen === "play" && !gameOver && anims.length === 0) {
    holdPiece();
  }
});

// Track which cell the mouse is over, for the hover preview
canvas.addEventListener("mousemove", (e) => {
  mousePos = canvasPoint(e);             // for start page button highlights
  const cell = cellAt(e);
  const key = (h) => (h ? h.r + "," + h.c : "none");   // e.g. "2,3"
  const changed = key(cell) !== key(hover);
  hover = cell;
  if (changed && !looping) draw();       // if the loop is running it will redraw anyway
});
canvas.addEventListener("mouseleave", () => {
  hover = null;
  mousePos = null;
  if (!looping) draw();
});

// Mouse/touch position in canvas pixels. The canvas can be shown smaller than
// its real size (on phones), so the position is scaled back up.
function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height),
  };
}

// Which board cell a mouse event is over, as {r, c}, or null if it's off the board
function cellAt(e) {
  const p = canvasPoint(e);
  const c = Math.floor((p.x - GRID_X) / CELL);
  const r = Math.floor((p.y - GRID_Y) / CELL);
  return r >= 0 && r < SIZE && c >= 0 && c < SIZE ? { r, c } : null;
}

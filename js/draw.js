// ===== Drawing =====
// Pixel tiles, rings and text helpers, and draw(), which draws the game screen.

// Built from 4px blocks (same size as a board gem's pixels): a dark outline with
// the corners cut off, a light top/left edge and a shadow on the bottom/right,
// so each cell looks like a raised block.
const P = PX_BOARD;
const TILE = { outline: "#17172b", fill: "#2f2f52", light: "#3d3d6b", shadow: "#26264a" };

function drawTile(x, y, w, h, outline = TILE.outline) {
  // Outline, drawn as two overlapping rectangles so the 4 corner blocks stay empty
  ctx.fillStyle = outline;
  ctx.fillRect(x + P, y, w - 2 * P, h);
  ctx.fillRect(x, y + P, w, h - 2 * P);
  // Inside of the tile
  ctx.fillStyle = TILE.fill;
  ctx.fillRect(x + P, y + P, w - 2 * P, h - 2 * P);
  // Light along the top and left edges
  ctx.fillStyle = TILE.light;
  ctx.fillRect(x + P, y + P, w - 2 * P, P);
  ctx.fillRect(x + P, y + P, P, h - 2 * P);
  // Shadow along the bottom and right edges
  ctx.fillStyle = TILE.shadow;
  ctx.fillRect(x + P, y + h - 2 * P, w - 2 * P, P);
  ctx.fillRect(x + w - 2 * P, y + P, P, h - 2 * P);
}

// Square ring centered at (cx, cy) for the merge effects. Its size is rounded to
// 4px steps (one board pixel) so it matches the pixel-art look.
function drawRing(cx, cy, half, color, width, alpha) {
  const s = Math.round(half / PX_BOARD) * PX_BOARD;
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.strokeRect(cx - s, cy - s, s * 2, s * 2);
  ctx.globalAlpha = 1;
}

// Pixel-font text. size should be a multiple of 8. effect:
//   "shadow":  hard dark copy one font pixel down-right (no blur)
//   "outline": dark copies one font pixel up/down/left/right, like a pixel outline
// Set ctx.textAlign before calling.
function pixelText(text, x, y, size, color, effect = "none") {
  ctx.font = `${size}px ${FONT}`;
  ctx.textBaseline = "middle";
  const d = size / 8;                    // one pixel of the font
  ctx.fillStyle = "#0d0d1a";
  if (effect === "shadow") ctx.fillText(text, x + d, y + d);
  if (effect === "outline") {
    for (const [ox, oy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) ctx.fillText(text, x + ox, y + oy);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (screen === "start") { drawStartScreen(); return; }
  const now = performance.now();

  // Screen shake: everything is drawn shifted by a small random amount that
  // fades out. Rounded to whole pixels so the pixel art stays sharp.
  let shakeX = 0, shakeY = 0;
  for (const s of shakes) {
    if (now < s.start) continue;
    const amount = s.power * (1 - (now - s.start) / SHAKE_MS);
    shakeX += (Math.random() * 2 - 1) * amount;
    shakeY += (Math.random() * 2 - 1) * amount;
  }
  ctx.save();                            // ctx.restore() at the end of draw() undoes the shift
  ctx.translate(Math.round(shakeX), Math.round(shakeY));

  // Top row: HOLD, NOW, and the NEXT pieces on the conveyor
  ctx.textAlign = "center";
  const holdMid = HOLD_BOX.x + HOLD_BOX.size / 2;
  const nowMid = NOW_BOX.x + NOW_BOX.size / 2;
  pixelText("HOLD", holdMid, 20, 8, "#aaa");
  pixelText("NOW", nowMid, 20, 8, "#aaa");
  pixelText("NEXT", NEXT_X + 102, 20, 8, "#aaa");      // centered over the 3 NEXT boxes

  drawTile(HOLD_BOX.x, HOLD_BOX.y, HOLD_BOX.size, HOLD_BOX.size, "#7cf29a");  // green = clickable
  if (hold !== 0) {
    drawCrystal(holdMid, 80, hold, PX_NEXT);
    drawDigit(holdMid + 16, 92, hold, 2);
  } else {
    pixelText("H", holdMid, 80, 8, "#555");          // hint: the H key
  }

  drawConveyor(now);                     // NOW, NEXT and the belt (conveyor.js)
  drawTimerBar(now);                     // timed mode only (timer.js)

  // Hover preview: try the move on a copy of the board to see what it would do,
  // then color those cells' tile outlines
  const highlight = {};                  // "row,col" -> outline color
  const showPreview = hover && !gameOver && anims.length === 0 && grid[hover.r][hover.c] === 0;
  if (showPreview) {
    const copy = grid.map(row => row.slice());
    copy[hover.r][hover.c] = queue[0];
    for (const step of mergeSteps(copy, hover.r, hover.c)) {
      for (const [a, b] of step.matches) highlight[a + "," + b] = "#fff";         // would merge in
      if (step.cleared) {
        for (const [a, b] of step.cleared) highlight[a + "," + b] = "#ff6b9d";  // would shatter
      }
    }
    highlight[hover.r + "," + hover.c] = "#ffe066";                              // where it goes
  }

  // Grid
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const x = GRID_X + c * CELL;
      const y = GRID_Y + r * CELL;
      drawTile(x + 2, y + 2, CELL - 4, CELL - 4, highlight[r + "," + c]);

      // The grid already holds the final tier, but while a merge is animating
      // the merge cell should show the tier of the step currently playing.
      let tier = grid[r][c];
      let scale = 1;
      const pops = anims.filter(a => a.type === "pop" && a.r === r && a.c === c);
      if (pops.length > 0) {
        const started = pops.filter(a => now >= a.start);
        if (started.length === 0) {
          tier = pops[0].tier - 1;                      // first merge hasn't landed yet
        } else {
          const p = started[started.length - 1];        // latest merge that landed
          tier = p.tier;
          const t = (now - p.start) / POP_MS;           // 0 -> 1
          scale = 1 + 0.3 * Math.sin(Math.PI * t);      // grow then shrink back
        }
      }
      // A crystal that's going to shatter stays visible until its burst starts
      // (after that, the "shatter" animation draws it)
      const sh = anims.find(a => a.type === "shatter" && a.r === r && a.c === c);
      if (sh) tier = now < sh.start ? (tier || sh.tier) : 0;

      if (tier !== 0) {
        drawCrystal(x + CELL / 2, y + CELL / 2, tier, PX_BOARD, scale);
        drawDigit(x + CELL - 18, y + CELL - 20, tier, 2);   // bottom-right corner
      }
      // Faded "ghost" of the NOW crystal in the cell under the mouse
      if (showPreview && r === hover.r && c === hover.c) {
        ctx.globalAlpha = 0.4;
        drawCrystal(x + CELL / 2, y + CELL / 2, queue[0], PX_BOARD);
        ctx.globalAlpha = 1;
      }
    }
  }

  // Merge animations drawn on top of the grid
  for (const a of anims) {
    if (a.type === "slide") {
      // Before its step starts, the crystal just waits in its old cell
      const t = Math.min(1, Math.max(0, (now - a.start) / SLIDE_MS));
      const ease = t * t;                               // speeds up as it moves in
      const col = a.c + (a.tc - a.c) * ease;
      const row = a.r + (a.tr - a.r) * ease;
      const x = GRID_X + col * CELL + CELL / 2;
      const y = GRID_Y + row * CELL + CELL / 2;
      drawCrystal(x, y, a.tier, PX_BOARD, 1 - 0.4 * ease); // shrinks a bit
      continue;
    }
    if (now < a.start) continue;                        // hasn't started yet
    const t = (now - a.start) / DURATION[a.type];       // 0 -> 1
    const cx = GRID_X + a.c * CELL + CELL / 2;
    const cy = GRID_Y + a.r * CELL + CELL / 2;
    if (a.type === "pop") {
      drawRing(cx, cy, (CELL / 2) * (0.5 + 0.6 * t), COLORS[a.tier], PX_BOARD, 1 - t);
    } else if (a.type === "shatter") {
      // Burst: the crystal grows and fades out
      ctx.globalAlpha = 1 - t;
      drawCrystal(cx, cy, a.tier, PX_BOARD, 1 + 0.6 * t);
      ctx.globalAlpha = 1;
    } else if (a.type === "blast") {
      // Thick white ring that grows to cover the whole 3x3 area
      drawRing(cx, cy, CELL * (0.5 + 1.1 * t), "#fff", PX_BOARD * 2, 1 - t);
    }
  }

  // Sparkles: fly out, fall with gravity, fade. Positions snap to the 4px grid
  // so they move in pixel steps like old-school particles.
  for (const s of sparkles) {
    if (now < s.start) continue;                      // its merge hasn't happened yet
    const sec = (now - s.start) / 1000;               // seconds since it started
    const t = (now - s.start) / SPARKLE_MS;           // 0 -> 1
    const x = s.x + s.vx * sec;
    const y = s.y + s.vy * sec + 0.5 * GRAVITY * sec * sec;
    const size = t < 0.6 ? s.size : 4;                // big ones shrink near the end
    ctx.globalAlpha = 1 - t * t;
    ctx.fillStyle = s.color;
    ctx.fillRect(Math.round(x / 4) * 4 - size / 2, Math.round(y / 4) * 4 - size / 2, size, size);
  }
  ctx.globalAlpha = 1;

  // Timed mode auto-drop: a pink square closes in on the landing cell, twice
  for (const f of flashes) {
    const t = (now - f.start) / FLASH_MS;             // 0 -> 1
    const pulse = (t * 2) % 1;                        // 0 -> 1, two times
    const cx = GRID_X + f.c * CELL + CELL / 2;
    const cy = GRID_Y + f.r * CELL + CELL / 2;
    drawRing(cx, cy, (CELL / 2) * (1.5 - 0.5 * pulse), "#ff6b9d", PX_BOARD, 1 - 0.6 * pulse);
  }

  // Score popups: float up about 35px and fade out
  ctx.textAlign = "center";
  ctx.font = `16px ${FONT}`;                          // so measureText below is right
  for (const p of popups) {
    if (now < p.start) continue;                      // its merge hasn't happened yet
    const t = (now - p.start) / (p.ms || POPUP_MS);   // 0 -> 1
    // Keep long popups (like "SHATTER +2187") from going off the canvas edge
    const half = ctx.measureText(p.text).width / 2 + 8;
    const cellX = GRID_X + p.c * CELL + CELL / 2;
    const x = Math.round(Math.min(Math.max(cellX, half), canvas.width - half));
    const y = Math.round(GRID_Y + p.r * CELL + CELL / 2 - 20 - 35 * t); // whole pixels stay sharp
    ctx.globalAlpha = 1 - t * t;                      // stays solid, then fades quickly
    pixelText(p.text, x, y, 16, COLORS[p.tier], "outline");
  }
  ctx.globalAlpha = 1;

  // Score: big on the first line, mode, best, top tier and level underneath
  // (the pixel font is wide, so everything on one line wouldn't fit)
  const mid = canvas.width / 2;
  const best = Math.max(bestScore(mode), score);      // counts this game once you pass it
  pixelText(`SCORE ${score}`, mid, 552, 16, "#eee", "shadow");
  pixelText(`${mode.toUpperCase()}   BEST ${best}   TOP TIER ${highest}   LEVEL ${level}`,
    mid, 576, 8, "#aaa");

  ctx.restore();                         // undo the screen shake shift
  // Game over panel is drawn after the shake is undone, so it doesn't shake
  if (gameOver && anims.length === 0) drawGameOver();
}

// Game over: darken the board, then a pixel panel with the score, this game's
// stats and the top 5 for this mode.
// (draw() waits until the last merge animation finishes before showing it.)
function drawGameOver() {
  const mid = canvas.width / 2;
  const left = mid - 172, top = 40, width = 344;
  const right = left + width;
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawTile(left, top, width, 508, "#ff6b9d");

  ctx.textAlign = "center";
  pixelText("GAME OVER", mid, top + 44, 32, "#ff6b9d", "shadow");
  pixelText(mode.toUpperCase() + " MODE", mid, top + 72, 8, "#aaa");
  pixelText(`FINAL SCORE ${score}`, mid, top + 100, 16, "#fff", "shadow");
  if (rank === 1) pixelText("NEW BEST!", mid, top + 130, 16, "#ffe066", "shadow");
  else if (rank > 1) pixelText(`#${rank} ON YOUR TOP 5`, mid, top + 130, 16, "#ffe066", "shadow");

  // A label on the left and a value on the right, for the two tables below
  const row = (y, name, value, color) => {
    ctx.textAlign = "left";
    pixelText(name, left + 36, y, 8, color);
    ctx.textAlign = "right";
    pixelText(String(value), right - 36, y, 8, color);
  };

  // This game's stats
  ctx.textAlign = "center";
  pixelText("THIS GAME", mid, top + 164, 8, "#ffe066");
  const rows = [
    ["CRYSTALS PLACED", stats.placed],
    ["MERGES", stats.merges],
    ["LONGEST CHAIN", stats.longestChain],
    ["SHATTERS", stats.shatters],
    ["HIGHEST TIER", highest],
    ["LEVEL REACHED", level],
  ];
  if (mode === "timed") rows.push(["DROPPED (TOO SLOW)", stats.dropped]);
  rows.forEach(([name, value], i) => row(top + 186 + i * 18, name, value, "#ccc"));

  // Top 5 for this mode, with this game's score highlighted.
  // It starts right under the stats (timed mode has one more stats row).
  const top5Y = top + 186 + rows.length * 18 + 24;
  ctx.textAlign = "center";
  pixelText("TOP 5", mid, top5Y, 8, "#ffe066");
  const list = topScores[mode];
  for (let i = 0; i < 5; i++) {
    const y = top5Y + 22 + i * 18;
    if (i < list.length) {
      const e = list[i];
      const color = i + 1 === rank ? "#ffe066" : "#ccc";    // this game = yellow
      row(y, `${i + 1}. ${e.score}`, e.level ? `LEVEL ${e.level}` : "", color);
    } else {
      row(y, `${i + 1}. ---`, "", "#555");
    }
  }

  ctx.textAlign = "center";
  pixelText("CLICK TO PLAY AGAIN", mid, top + 476, 8, "#aaa");
}

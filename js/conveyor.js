// ===== Conveyor =====
// The NOW box, the NEXT boxes, and the belt underneath them. Each time a crystal
// leaves NOW (placed on the board or put in HOLD), the belt runs for a moment
// and every crystal slides one box to the left. A new one rolls in from the right.

const BELT_MS = 240;       // how long the belt runs after each move
const BELT_Y = 104;        // top edge of the belt
let beltStart = -Infinity; // when the belt last started moving (-Infinity = never)

// Center x of queue slot i: 0 = NOW box, 1-3 = NEXT boxes,
// 4 = just past the right edge of the canvas (where new crystals come from)
function slotX(i) {
  if (i === 0) return NOW_BOX.x + NOW_BOX.size / 2;
  return NEXT_X + (i - 1) * 72 + 30;
}

// Size of a crystal in slot i: NOW draws it bigger than the NEXT boxes
function slotPx(i) {
  return i === 0 ? PX_NOW : PX_NEXT;
}

// Start the belt (called when the NOW crystal is used up)
function moveConveyor() {
  beltStart = performance.now();
  startLoop();
}

function conveyorMoving(now) {
  return now < beltStart + BELT_MS;
}

function drawConveyor(now) {
  // How far along the current move is: 0 = just started, 1 = done
  const t = Math.min(1, (now - beltStart) / BELT_MS);
  const ease = 1 - (1 - t) * (1 - t);    // starts fast, slows down at the end

  // --- The belt: a dark strip with a lighter top and moving treads ---
  const left = NOW_BOX.x + NOW_BOX.size - 4;
  const right = canvas.width - 12;
  ctx.fillStyle = TILE.outline;
  ctx.fillRect(left, BELT_Y, right - left, 20);
  ctx.fillStyle = TILE.light;
  ctx.fillRect(left, BELT_Y + 4, right - left, 12);
  // Treads every 12px. During a move they shift left in 4px steps; a full move
  // is 72px (one box), which is a whole number of treads, so they end up lined
  // up again when the belt stops.
  const offset = (Math.round(ease * 18) * 4) % 12;
  ctx.fillStyle = TILE.shadow;
  for (let x = left; x < right; x += 12) {
    const tx = x + 12 - offset;
    if (tx + 4 <= right) ctx.fillRect(tx, BELT_Y + 4, 4, 12);
  }
  // Roller: a dark block at the right end (the left end is hidden behind NOW)
  ctx.fillStyle = TILE.outline;
  ctx.fillRect(right - 8, BELT_Y - 4, 12, 28);

  // --- The boxes, sitting on the belt ---
  drawTile(NOW_BOX.x, NOW_BOX.y, NOW_BOX.size, NOW_BOX.size, "#ffe066");  // yellow = placed next
  for (let i = 1; i < queue.length; i++) {
    drawTile(slotX(i) - 30, 50, 60, 60, "#555");
  }

  // --- The crystals ---
  for (let i = 0; i < queue.length; i++) {
    if (t < 1) {
      // Moving: slide from the slot on the right (i + 1) into this slot (i),
      // growing from NEXT size to NOW size if it's arriving in NOW
      const x = slotX(i + 1) + (slotX(i) - slotX(i + 1)) * ease;
      const size = slotPx(i + 1) + (slotPx(i) - slotPx(i + 1)) * ease;
      drawCrystal(x, 80, queue[i], size);
    } else {
      drawCrystal(slotX(i), 80, queue[i], slotPx(i));
      // Tier number in the box's bottom-right corner (hidden while moving)
      if (i === 0) drawDigit(slotX(0) + 30, 106, queue[0], 2);
      else drawDigit(slotX(i) + 16, 92, queue[i], 2);
    }
  }
}

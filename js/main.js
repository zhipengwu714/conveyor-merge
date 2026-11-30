// ===== Start-up =====
// Runs last, once everything else is loaded.

reset();
startLoop();   // keeps the start page's "CLICK TO START" blinking
// The canvas can't use the pixel font until it has downloaded,
// so draw once more when it's ready (if it never loads, monospace is used)
document.fonts.load(`16px ${FONT}`).then(() => draw(), () => {});

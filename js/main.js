// ===== Start-up =====
// Runs last, once everything else is loaded.

reset();       // sets up an empty game and starts the animation loop (start page)
// The canvas can't use the pixel font until it has downloaded,
// so draw once more when it's ready (if it never loads, monospace is used)
document.fonts.load(`16px ${FONT}`).then(() => draw(), () => {});

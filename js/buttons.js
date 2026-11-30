// ===== Restart and menu buttons =====
// Both throw away the game in progress, so once you've placed a crystal they
// ask first: the button changes to "SURE?" and you click again within 2 seconds.

const restartButton = document.getElementById("restart");
const menuButton = document.getElementById("menu");

// Is there a game going that the player would lose?
function gameInProgress() {
  return screen === "play" && !gameOver && stats.placed > 0;
}

// Runs `action` now, or on a second click if a game is in progress.
// `label` is the button's normal text, put back afterwards.
function clickWithConfirm(button, label, action) {
  clearTimeout(button.confirmTimer);     // cancel any earlier 2-second timer
  if (gameInProgress() && button.dataset.confirming !== "yes") {
    button.dataset.confirming = "yes";
    button.textContent = "SURE?";
    button.confirmTimer = setTimeout(() => {   // give up waiting after 2 seconds
      button.dataset.confirming = "";
      button.textContent = label;
    }, 2000);
    return;
  }
  button.dataset.confirming = "";
  button.textContent = label;
  action();
}

// RESTART: start a fresh game in the same mode (also works from the start page)
restartButton.addEventListener("click", () => {
  clickWithConfirm(restartButton, "RESTART", () => {
    if (gameInProgress()) saveResult();  // a quit game's score still counts
    initAudio();
    screen = "play";
    reset();
  });
});

// MENU: back to the start page
menuButton.addEventListener("click", () => {
  clickWithConfirm(menuButton, "MENU", () => {
    if (gameInProgress()) saveResult();
    screen = "start";
    reset();                             // clears the board; draw() shows the start page
  });
});

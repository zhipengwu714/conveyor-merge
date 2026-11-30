// ===== Sound =====
// Merge and shatter chimes (Web Audio API, no sound files) and the mute button.

let audio = null;
// Musical note (in Hz) for each tier a merge creates. Index = tier.
// They're from a pentatonic scale, so a chain sounds like a rising melody.
const NOTES = [0, 0, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
// Mute button below the canvas; the M key does the same thing.
// The setting is saved in localStorage (browser storage for this site), so it's
// remembered next visit. try/catch is there because some browsers block storage
// (for example in private mode); then the game just starts with sound on.
const muteButton = document.getElementById("mute");
let muted = false;
try { muted = localStorage.getItem("muted") === "true"; } catch (e) {}

function updateMuteButton() {
  muteButton.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
}
function toggleMute() {
  muted = !muted;
  updateMuteButton();
  try { localStorage.setItem("muted", muted); } catch (e) {}
}
updateMuteButton();   // show the saved setting when the page loads
muteButton.addEventListener("click", toggleMute);
document.addEventListener("keydown", (e) => {
  // Ignore Ctrl/Cmd/Alt combos (like Cmd+M, which minimizes the window on a Mac)
  // and the repeats you get from holding a key down
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.key === "m" || e.key === "M") toggleMute();
});

function initAudio() {
  // Browsers only allow sound after the player interacts with the page,
  // so this runs on click instead of when the page loads.
  // try/catch: if the browser has no Web Audio at all, the game still works,
  // just silently (otherwise the error would stop every click from working).
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
  } catch (e) {
    audio = null;
  }
}

// Short chime for a merge into `tier`, played `delayMs` from now
function playMergeSound(tier, delayMs) {
  playChime(NOTES[tier], delayMs);
}

// Shatter: four quick rising notes (C, E, G, high C)
function playShatterSound(delayMs) {
  [1046.5, 1318.5, 1568.0, 2093.0].forEach((freq, i) => playChime(freq, delayMs + i * 60));
}

// One chime at `freq` Hz, played `delayMs` from now
function playChime(freq, delayMs) {
  if (!audio || muted) return;
  const t = audio.currentTime + delayMs / 1000;
  // Two tones: the main note plus a quieter one an octave higher for sparkle
  for (const [mult, vol, type] of [[1, 0.25, "sine"], [2, 0.08, "triangle"]]) {
    const osc = audio.createOscillator();   // makes the tone
    const gain = audio.createGain();        // controls its volume
    osc.type = type;
    osc.frequency.value = freq * mult;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);    // quick fade in
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);  // ring out
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.32);
  }
}

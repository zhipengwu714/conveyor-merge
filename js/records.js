// ===== Top scores =====
// The 5 best scores for each mode, saved in localStorage so they're still
// there next visit. Each entry is { score, level }, highest score first.

let topScores = { classic: [], timed: [] };

function loadTopScores() {
  for (const m of MODES) {
    try {
      const saved = JSON.parse(localStorage.getItem("top5-" + m));
      if (Array.isArray(saved)) {
        // Only keep entries that look right, in case the saved data got messed up
        topScores[m] = saved.filter(e => e && typeof e.score === "number").slice(0, 5);
      }
    } catch (e) {}                       // storage blocked or bad data: start empty
  }
  // Older versions of the game only saved one best score (classic mode).
  // Bring it into the list so nobody loses their record.
  try {
    const oldBest = Number(localStorage.getItem("best")) || 0;
    if (oldBest > 0 && topScores.classic.length === 0) {
      topScores.classic.push({ score: oldBest, level: 0 });   // level 0 = unknown
      saveTopScores("classic");
    }
  } catch (e) {}
}

function saveTopScores(m) {
  try { localStorage.setItem("top5-" + m, JSON.stringify(topScores[m])); } catch (e) {}
}

// Best score so far in a mode (0 if none yet)
function bestScore(m) {
  return topScores[m].length > 0 ? topScores[m][0].score : 0;
}

// Add a finished game's score. Returns its place in the top 5 (1 = new best),
// or 0 if it wasn't good enough to make the list.
function addTopScore(m, score, level) {
  if (score <= 0) return 0;
  const entry = { score, level };
  const list = topScores[m];
  list.push(entry);
  list.sort((a, b) => b.score - a.score);   // highest first
  list.length = Math.min(list.length, 5);   // keep only 5
  saveTopScores(m);
  return list.indexOf(entry) + 1;           // indexOf is -1 if it got cut, so 0
}

loadTopScores();

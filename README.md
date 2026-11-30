# Conveyor Merge

A pixel-art merge puzzle game made with plain JavaScript and HTML5 Canvas.

**[▶ Play it in your browser](https://zhipengwu714.github.io/conveyor-merge/)**: works on desktop and phones.

<p>
  <img src="screenshots/gameplay.png" alt="Gameplay: a 5x5 board of pixel-art crystals with HOLD, NOW and NEXT boxes above it" width="380">
  <img src="screenshots/how-to-play.png" alt="The how-to-play start page" width="380">
</p>

## How to play

- Crystals arrive on a conveyor. The **NOW** box shows the crystal you place next, and the **NEXT** boxes show the three after it.
- Click an empty cell to place the crystal. It merges with matching crystals directly **up, down, left or right**, and they become one crystal of the next tier.
- Merges can **chain**: if the new crystal matches its neighbors, it merges again. Each step of a chain multiplies the points.
- There are **7 tiers**. When two tier 7s touch, they **shatter** and clear every crystal in the 3×3 area around them.
- Put a crystal in the **HOLD** box to save it for later, and swap it back when you need it.
- The game ends when the board is full.

## Controls

| Action | Mouse and keyboard | Phone |
| --- | --- | --- |
| Preview a move | Hover over a cell | Tap a cell once |
| Place a crystal | Click an empty cell | Tap the same cell again |
| Hold / swap | Click the HOLD box or press **H** | Tap the HOLD box |
| Mute sound | Press **M** or the sound button | Sound button |

The preview outlines the cell you're placing in (yellow), the crystals that would merge in (white), and the crystals a shatter would clear (pink).

## Scoring

| Merge into | Points |
| --- | --- |
| Tier 2 | 3 |
| Tier 3 | 9 |
| Tier 4 | 27 |
| Tier 5 | 81 |
| Tier 6 | 243 |
| Tier 7 | 729 |
| Shatter (two tier 7s) | 2187 |

Points are multiplied by the step number in a chain: the first merge ×1, the second ×2, the third ×3, and so on. Your best score is saved in your browser.

## Features

- Pixel-art crystals, tiles and effects, all drawn in code (no image files)
- Merge animations, floating score popups, pixel sparkles and screen shake
- Sound effects generated with the Web Audio API (no audio files), with a mute setting that's remembered
- Move preview, hold slot and a how-to-play start page
- Best score saved between visits
- Scales down to fit phone screens

## Running it locally

There's nothing to install or build.

1. Clone or download this repository.
2. Open `index.html` in a browser, or use the VS Code **Live Server** extension.

The pixel font loads from Google Fonts, so it needs an internet connection. Without one, the game still works and uses a plain monospace font.

## Project structure

```
index.html            the page: loads the stylesheet and scripts
css/style.css         page styles (pixel borders, phone sizing)
js/config.js          settings: board size, layout, colors, points
js/sound.js           sound effects and the mute button
js/effects.js         animations, score popups, sparkles, screen shake
js/game.js            game state and rules: merging, placing, hold, best score
js/sprites.js         pixel-art crystals drawn in code
js/draw.js            tiles, text and drawing the game screen
js/start-screen.js    the how-to-play page
js/input.js           mouse, touch and keyboard controls
js/main.js            starts the game
screenshots/          images for this README
```

The scripts are plain JavaScript files (not modules) that share variables, so `index.html` loads them in a specific order.

## Built with

- HTML5 Canvas and vanilla JavaScript, with no libraries or game engine
- Web Audio API for sound
- [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) font by CodeMan38 (SIL Open Font License)

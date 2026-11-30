# Conveyor Merge: Design Document

*Author: [your name] · Course: [course name] · Date: [date]*

**Play:** https://zhipengwu714.github.io/conveyor-merge/ · **Code:** https://github.com/zhipengwu714/conveyor-merge

---

## 1. Overview

Conveyor Merge is a single-player puzzle game played on a 5×5 board. Crystals arrive one at a time on a conveyor, and the player places each one on an empty cell. When a placed crystal touches crystals of the same tier, they merge into one crystal of the next tier. The goal is to build up high-tier crystals and score as many points as possible before the board fills up.

- **Genre:** merge puzzle
- **Platform:** web browser (desktop and phone)
- **Game length:** around 100–130 placements in simulated games (see section 6)
- **Technology:** HTML5 Canvas and plain JavaScript, with no engine or libraries

## 2. Design goals

1. **Easy to learn, hard to master.** One action (place a crystal) and one rule (matching neighbors merge) to learn, with depth coming from planning ahead.
2. **Planning matters more than luck.** The player always sees what's coming and has tools to manage bad pieces.
3. **Every move feels good.** Merges should be satisfying to watch and hear, so that even small moves feel rewarding.
4. **A game should end in tension, not boredom.** Pressure should rise over time so games build to a finish instead of dragging on.

## 3. Core loop

1. Look at the **NOW** crystal and the next three on the conveyor.
2. Choose an empty cell. The preview shows what will happen.
3. Place the crystal. It merges, maybe chains, and scores points.
4. The conveyor moves forward with a new crystal.
5. Repeat until the board is full.

## 4. Mechanics and why they work this way

### 4.1 Merge rule
A placed crystal merges with every orthogonal neighbor (up, down, left, right) of the same tier, and the result goes up **one** tier and stays in the **cell where the player placed it**.

- *Why the placed cell:* the player decides where the result ends up. That makes merging a positioning decision, not just a matching one.
- *Why one tier even when several neighbors match:* it keeps the result predictable, so the player can count ahead. Merging three crystals at once still helps, because it clears more space.
- *Why orthogonal only:* it keeps the board easy to read. With diagonals, almost every placement would touch a match, so there would be much less to plan.

### 4.2 Chains and scoring
After a merge, the new crystal checks its neighbors again, so one placement can cause several merges in a row (a **chain**).

| Merge into tier | 2 | 3 | 4 | 5 | 6 | 7 | Shatter |
|---|---|---|---|---|---|---|---|
| Points | 3 | 9 | 27 | 81 | 243 | 729 | 2187 |

Points triple with every tier, and each step of a chain is multiplied by its position (×1, ×2, ×3…). Tripling makes each tier worth much more than the one below it, so building high tiers is clearly the main goal, not just placing lots of crystals. The chain multiplier rewards setting up "staircases" of crystals ahead of time, which is the main skill the game teaches.

### 4.3 Shatter (tier 7)
Tier 7 is the highest tier. When two tier 7s touch, they **shatter**: they disappear along with every crystal in the 3×3 area around them, for 2187 points.

- *Why:* without it, tier 7s would just sit on the board taking up space, and reaching the top tier would hurt the player. The shatter turns the hardest achievement into a reward: a big score and free space. It also became the only way to clear rocks (see 4.6).

### 4.4 Conveyor (NOW + NEXT 3)
The player sees the current crystal plus the next three. An animated belt moves them along after every placement.

- *Why show three ahead:* it supports the planning goal. Players can prepare a spot for a crystal that is two or three moves away.

### 4.5 Hold slot
The player can put the NOW crystal in a HOLD box and swap it back later.

- *Why:* random spawns sometimes give a crystal that fits nowhere. Hold gives the player one way to deal with bad luck, which supports the "planning over luck" goal. There's no limit on swapping, because swapping back and forth gives no extra advantage.

### 4.6 Difficulty levels and rocks
As the score passes 400, 1200, 2400 and 4000, the player reaches levels 2–5. From level 2, some of the pieces on the conveyor are **rocks** (3%, 6%, 9% and 12% of pieces by level). Rocks take up a cell, never merge, and can only be removed by a shatter.

This mechanic came from testing (see section 6). The first idea, sending higher-tier crystals at higher levels, made the game *easier*. Rocks do the opposite: they take space without giving any points, so pressure rises as the game goes on (goal 4). They also make the shatter more valuable.

### 4.7 Move preview
Hovering over a cell (or tapping it once on a phone) shows a faded copy of the crystal and outlines what will happen: yellow for the placed cell, white for crystals that will merge in, and pink for crystals a shatter would clear. The preview uses the same code as the real move, so it is always correct.

- *Why:* chains are hard to predict in your head. The preview turns them into something the player can learn to see.

### 4.8 Two modes: Classic and Timed
**Classic** has no timer. **Timed** gives each move a time limit (5 seconds at level 1, down to 3 seconds at level 5), shown as a bar that turns from green to yellow to red. If it runs out, the conveyor drops the crystal on a random empty cell. The timer waits while merges animate, and it pauses if the browser tab is hidden.

- *Why:* Classic rewards careful planning; Timed tests how quickly a player can read the board, and it makes the "conveyor" theme literal, since the belt keeps moving whether you're ready or not. Speeding up with each level adds a second kind of rising pressure on top of the rocks.
- *Why pause during merge animations:* otherwise a long chain, the best thing a player can do, would cost them time.
- Each mode has its own top 5 list, because timed scores aren't comparable to classic ones.

## 5. Look, sound and feel

- **Pixel art made in code.** Crystals, tiles, the belt and rocks are all drawn from code at startup, with no image files. Each tier has its own color, gets bigger as the tier rises, and shows its number in the corner, so tiers can be told apart without relying on color alone.
- **One consistent style.** Everything uses 4-pixel blocks, the Press Start 2P pixel font, cut-corner borders and hard shadows.
- **Feedback on every merge** (goal 3):
  - absorbed crystals slide in, and the merged crystal pops with a ring
  - a "+points" popup shows the chain multiplier
  - pixel sparkles burst out, and the screen shakes on long chains and shatters
  - a chime plays, rising in pitch with each tier, so a chain sounds like a short melody
- **Sound** is generated with the Web Audio API (no sound files). A mute setting is remembered between visits.

## 6. Balancing with simulation

To set the difficulty numbers, I wrote a small program that plays the game automatically using the game's real merge rules. Each simulated game used a simple greedy bot: it puts each crystal in the cell that scores the most points right away, puts rocks where they block the fewest open cells, and never uses HOLD. Each setting below was tested over 400–500 games.

| Version | Median score | Median game length (moves) | Notes |
|---|---|---|---|
| No difficulty levels | ~3,000 | ~125 | Baseline |
| Higher-tier crystals at higher levels | ~14,800 | ~190 | Much *easier*: high tiers arrive already worth a lot |
| Flatter odds of tiers 1–3 | ~4,200 | ~128 | Still easier than baseline |
| **Rocks (final version)** | **~2,500** | **~108** | Harder; games end sooner |

With the final settings, about 99% of simulated games reached level 2, 86% reached level 3, 51% reached level 4 and 15% reached level 5. So level 5 is something to aim for, not something every game reaches.

**What I learned:** my first idea for making the game harder was wrong, and I only found out because I measured it. Since each tier is worth three times the one below it, any change that gives the player higher tiers for free makes the game easier. Difficulty has to come from something that costs the player space without giving value back.

*Limitation:* the bot is simpler than a real player (it doesn't plan ahead or use HOLD), so real players should score higher. The numbers are most useful for comparing versions, not as exact predictions.

## 7. User experience

- **Start page** with two tabs (How to play, Top scores) and a button for each mode. On phones the instructions switch to a shorter, larger-text version.
- **Phone support:** the game scales to the screen. Because touchscreens can't hover, the first tap shows the preview and the second tap places the crystal.
- **No lost games by accident:** RESTART and MENU need a second click during a game. A game you quit still counts toward your top 5.
- **End-of-game summary:** final score, your place in the top 5 ("NEW BEST!" or "#3 ON YOUR TOP 5"), stats (crystals placed, merges, longest chain, shatters, highest tier, level reached, and crystals dropped in timed mode), and the top 5 list with this game highlighted. It gives players a reason to try again.
- **Top 5 scores** for each mode are saved in the browser.

## 8. Playtesting

*[Fill in after watching 2–3 people play. Suggested format below.]*

| Tester | Played before? | What confused them | What they enjoyed | Score / level |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |

**Changes made because of playtesting:**
- [ ]

## 9. Technical notes

- Plain HTML5 Canvas and JavaScript, split into files by topic (settings, game logic, effects, sprites, conveyor, drawing, input and so on). See the README for the file list.
- The merge rules live in one function that works on any copy of the board. The game, the preview and the balancing simulation all use it, so they can't disagree.
- Animations are stored with start times and calculated from the clock each frame. Merges, popups, sparkles and the belt can play at the same time, and only merge animations block the next move.

**Testing.** Besides playing it, I ran an automated stress test in the browser. It performed tens of thousands of random actions (clicks, taps, HOLD, keyboard shortcuts, RESTART and MENU, both modes, time passing) and, after every action, checked that the game state was still valid. For example: the board only holds real tiers, "game over" happens exactly when the board is full, the level always matches the score, and the top 5 lists stay sorted. It found no problems. A code review before that found and fixed three bugs:
- the game could stop responding to clicks in a browser without Web Audio
- keyboard shortcuts also fired with Ctrl/Cmd (Cmd+M on a Mac muted the game) and repeated when a key was held down
- the game over panel shook along with the screen shake

## 10. Known issues and future work

- **Known issues:** the small labels (HOLD, NOW, NEXT and the tier numbers) get quite small on phones, and the pixel font needs an internet connection (offline, the game falls back to a plain monospace font).
- **Possible additions:**
  - one undo per game
  - background music
  - more sound effects
  - bundling the font so the game works fully offline

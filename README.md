# MIRRORFALL — The Twin Archive

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Meledak666/spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Meledak666/spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference detective game. Two illustrated worlds hang side by
side — the **ORIGINAL** and its **MIRROR** — identical except for eight
"cracks" where the mirror changed, hid, or invented something. You are the
archivist who seals them.

## What's inside

- **Six hand-painted chapters**, every scene drawn in code on canvas (no
  image assets): the Clockwork Conservatory, the Lantern Night Market, the
  Sunken Library, the Alpine Sky-Train, the Aurora Lighthouse, and the
  Mirror Archive itself. Both panels are alive — gears turn, jellyfish
  drift, auroras ripple — with identical animation, so only the cracks differ.
- **48 named differences** (missing, extra, colour, symbol, direction,
  count, pattern, state…), each with a lore entry in the Archivist's Journal.
- **The Twin Lens**: a magnifier synchronised on *both* panels at once, so
  the same spot can be compared at ×2.2 zoom.
- **Five modes**: Story (stars + unlocks), Rush (90-second countdown),
  Zen (no clock, no penalties), Daily Mirror (seeded daily remix), and
  Shuffle (endless seeded remixes with shareable seed codes).
- Streak multiplier scoring, hint pulses, wrong-tap penalties, chapter
  map with live thumbnails, 10 achievements, persistent progress and
  settings (sound, reduced motion, high-contrast markers) in localStorage.
- Fully synthesised WebAudio sound: pentatonic found-chimes that climb
  with your streak, plus an ambient pad chord per chapter.
- Keyboard play (arrow-key reticle, Tab switches panel, Enter marks,
  H hint, Z lens, P pause, R restart), mouse and touch.

## Play

Static files, no build step, no network:

```sh
node serve.ts   # then open http://localhost:8080
```

Deep links work too: `?chapter=3&mode=rush`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, unchanged from the kit).

## Layout

- `game/index.html` — page shell and HUD
- `game/css/style.css` — candlelit archive styling
- `game/js/scenes.js` — the six chapter painters and 48 differences
- `game/js/art.js` — procedural painting kit (lanterns, gears, cats…)
- `game/js/main.js` — game controller, Twin Lens, overlays
- `game/js/audio.js` — synthesised sound
- `game/js/save.js` — progress, journal, achievements, settings
- `screenshots/` — real renders of the game being played

MIT licensed. Built for the make.fun "Make the best spot the difference
game" bounty.

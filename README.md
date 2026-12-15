# SECOND LOOK — Every Difference Hides a Secret

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/agungtriyonode/spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/agungtriyonode/spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference mystery across six stops of a night ferry: Lantern
Pier Market, the ferry deck, the hill observatory, a sleeper train, the
lighthouse kitchen and the glass greenhouse. Wren, the ferryman's daughter,
crossed ahead of you and touched one thing at every stop. Each difference
you find reveals a clue; together they tell why she left the trail.

## How it plays

- Two pictures side by side — the same place, four minutes apart. Click
  anything that changed, on either panel. A ring marks each find on both.
- Tiers of 7, 8 or 10 differences per scene, chosen on the route map.
- **Echo Lens** (hold `L`): ghosts the opposite panel inside a ring at your
  cursor while its charge lasts. It helps you compare; it never marks the
  answer.
- Combo multiplier for chained finds, hint that pulses the right quarter
  (`H`, −40 pts), wrong clicks cost points and time, stars per scene,
  a clue board collecting every secret, and a dawn ending.
- All art is procedural canvas 2D in one dusk palette; all sound is
  synthesized WebAudio. No libraries, no network, no build step.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser.

## Entry program

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`
via the vendored make.fun library. Screenshot staging lives at
`?shot=cover|hard|clues|win`; `?validate=1` runs the pixel proof that
panel A and B differ only inside declared hit circles.

## Layout

- `game/src/rng.js` — deterministic seeded randomness
- `game/src/art.js` — procedural painters and backdrops
- `game/src/scenes.js` — six scenes as data: props + differences + clues
- `game/src/render.js` — diff application, panel prerender, pixel validation
- `game/src/ui.js` — header, route map, clue board, win card, ending
- `game/src/game.js` — state, input, scoring, Echo Lens
- `game/src/audio.js` — synthesized chimes, thud and harbour ambience
- `game/src/shots.js` — screenshot staging and validation entry

# Turkey Run — The Great Thanksgiving Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/qyhchy999-jpg/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/qyhchy999-jpg/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey is on the menu, and it has other plans. Outrun the farmer from the
farmyard, through the barn, to the kitchen door — 1000 metres to freedom.

## How it plays

- The turkey runs on its own. You jump, duck and dash.
- **Space / ↑ / click** — jump. Press again mid-air to flap once more.
- **↓ / S** — duck under hanging lanterns.
- **Shift / D** — dash: a burst of speed that also opens the gap to the farmer.
- **P** — pause. **M** — mute.
- Grab corn to pull away from the farmer. A golden feather gives a life back.
- Hit a fence, a hay bale, a pumpkin, a pitchfork, a hot oven or a falling
  carving knife and you lose a life — and the farmer closes in. Three hits
  without a breather, or the farmer catching up, ends the run.
- Reach 1000 m and the turkey escapes. Get caught and it is dinner.

The run gets harder as it goes: the farmyard (0–300 m) is fences and hay,
the barn (300–700 m) adds crates, pitchforks and low lanterns, and the
kitchen (700–1000 m) brings hot ovens, boiling pots and knives falling from
above. The farmer never stops: every stumble lets him gain, every corn cob
pushes him back.

## Sound

All sound is synthesized with the Web Audio API — gobbles, jumps, corn
plucks, thuds and a little win jingle. No audio files, no network.

## Files

- `game/index.html` — the page, a 960×540 canvas scaled to the window.
- `game/src/config.js` — every tuning number: speeds, stages, palettes.
- `game/src/random.js` — a seeded generator for repeatable scenes.
- `game/src/audio.js` — the synthesized sound bank.
- `game/src/input.js` — keyboard and mouse, read as one input.
- `game/src/turkey.js` — the player: run, jump, flap, duck, dash.
- `game/src/farmer.js` — the chaser and his closing gap.
- `game/src/obstacles.js` — fences, hay, pumpkins, knives, ovens, and the
  spawner that lays them out along the road.
- `game/src/pickups.js` — corn arcs and golden feathers.
- `game/src/world.js` — parallax sky, hills, farm props and ground.
- `game/src/hud.js` — the HUD, title, pause and end screens.
- `game/src/shots.js` — `?shot=title|play|caught|escaped` poses for the
  screenshots, so each one is a real render of the game's own code.
- `game/src/game.js` — the state machine, the loop, collisions, scoring.
- `game/src/main.js` — bootstrap: fit the canvas, build the game, start.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`.

## Play it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

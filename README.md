# Rimba Reef Grand Prix

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/CarmyLevi/makefun-best-kart-racer-game-1222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/CarmyLevi/makefun-best-kart-racer-game-1222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

An original coastal kart racer built for the [make.fun](https://make.fun/bounty/best-kart-racer-game-20261222-1600) bounty **best-kart-racer-game-20261222-1600**.

Six colour-coded karts race five laps around a reef island circuit shown whole in one frame: kerbed asphalt, a hairpin, an S-bend, and a signed sandy **shortcut** that cuts the S-bend for racers brave enough to leave the racing line. You start last on the grid and hunt the pack.

## How to play

- **WASD / arrow keys** — drive. **SHIFT** — drift through a corner; release a charged drift for a boost burst.
- **E or mouse click** — use the held item. **P** pause, **R** restart, **M** mute.
- Drive through glowing **★ crates** for a comeback item: **TURBO** boost, **COCONUT** thrown ahead (spins a rival exactly once), **KELP SLICK** dropped behind, or a **BUBBLE** shield that eats one hit. Trailing racers draw stronger items.
- Grass is slow, kerbs rumble, shortcut sand is nearly as fast as asphalt.
- Live HUD: lap counter, position, race timer, item slot, speed and full standings. First across the finish line after lap 5 wins; the results table shows every racer's time.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged with `?shot=cover`, `?shot=grid`, `?shot=items` and `?shot=finish`.

## Structure

- `game/src/config.js` — racers, items, tuning and colours.
- `game/src/track.js` — spline centerline, shortcut geometry, item crate rows, start grid.
- `game/src/karts.js` — arcade kart physics, drift/boost, rival AI, collisions, ranking.
- `game/src/items.js` — crate pickups, item effects, projectiles, slicks, one-spin hits.
- `game/src/race.js` — race orchestration (countdown, laps, finish), DOM-free for testing.
- `game/src/render.js` — canvas renderer for the island circuit and karts.
- `game/src/hud.js` — HUD, standings, menu item gallery, countdown and results.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/audio.js` — generated WebAudio sound effects, no audio files.
- `game/src/shots.js` — deterministic screenshot staging.
- `game/src/main.js` — browser shell and frame loop.

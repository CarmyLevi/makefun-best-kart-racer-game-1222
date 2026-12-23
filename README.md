# Rimba Reef Grand Prix

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/CarmyLevi/makefun-best-kart-racer-game-1222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/CarmyLevi/makefun-best-kart-racer-game-1222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

An original kart racer built for the [make.fun](https://make.fun/bounty/best-kart-racer-game-20261222-1600) bounty **best-kart-racer-game-20261222-1600**.

**Eight colour-coded karts** race five laps on **three circuits** — Reef Coast, Ember Caldera (volcano) and Neon Terraces (night) — each shown whole in one frame with kerbed asphalt, a signed **shortcut**, and twelve glowing item orbs. Race one circuit, or run the **CUP**: all three in sequence with championship points (10-8-6-5-4-3-2-1) and a cup podium. You start 8th on the grid and hunt the pack.

## How to play

- **1 / 2 / 3** pick a circuit in the menu, **C** starts the CUP, **Enter** starts the race.
- **WASD / arrow keys** — drive. **SHIFT** — drift through a corner: hold for blue **mini-turbo**, keep holding for orange **super mini-turbo**, release to boost.
- **E or mouse click** — use the held item. **P** pause, **R** restart, **M** mute.
- Drive through glowing **★ orbs** for one of six items: **TURBO** boost, **ROCKET** (homing — hunts the kart ahead), **STAR** (invincible, fast, ram rivals into a spin), **COCONUT** thrown ahead, **KELP SLICK** dropped behind, or a **BUBBLE** shield. Comeback weighting: 7th–8th draw STAR/ROCKET, the leader draws defence.
- Grass is slow, kerbs rumble, every shortcut is fast if you commit.
- Live HUD: lap counter, position, race timer, **best lap**, item slot, speed, **eight-kart standings**, **minimap with all eight karts**, and **battle gaps** to the kart ahead and behind. First across the finish after lap 5 wins the race; cup points across all three circuits decide the champion.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged with `?shot=cover`, `?shot=menu`, `?shot=volcano` and `?shot=cup`.

## Structure

- `game/src/config.js` — eight racers, six items, cup points, drift tiers, tuning.
- `game/src/track.js` — three circuit splines, shortcuts, themes, orb rows, eight-kart grid.
- `game/src/karts.js` — arcade kart physics, two-tier drift, lap timing, rival AI, battle gaps.
- `game/src/items.js` — orb pickups, comeback draw, homing rocket, star, one-spin hits.
- `game/src/race.js` — circuit/cup orchestration, countdown, laps, points, finish (DOM-free).
- `game/src/render.js` — canvas renderer for the three themed circuits and karts.
- `game/src/hud.js` — HUD, minimap, standings, circuit/cup menu, results and cup table.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/audio.js` — generated WebAudio sound effects, no audio files.
- `game/src/shots.js` — deterministic screenshot staging.
- `game/src/main.js` — browser shell and frame loop.

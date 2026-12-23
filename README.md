# Rimba Reef Grand Prix

[![make.fun](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/CarmyLevi/makefun-best-kart-racer-game-1222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/CarmyLevi/makefun-best-kart-racer-game-1222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

An original kart racer built for the [make.fun](https://make.fun/bounty/best-kart-racer-game-20261222-1600) bounty **best-kart-racer-game-20261222-1600**.

**Twelve colour-coded karts** (YOU, BARA, SARI, KIKO, MANGO, DEWA, NUSA, TARA, OMBAK, LARAS, JAKA, PUTRI) race five laps on **eight circuits** — Reef Coast, Ember Caldera (volcano), Neon Terraces (night), Glacier Loop (ice), Dune Bazaar (desert), Sakura Harbor, Monsoon Market (rain-slick grip) and Aurora Ridge (aurora night) — each shown whole in one frame with kerbed asphalt, a signed **shortcut**, **chevron ramp pads** and twelve glowing item orbs. Hit a ramp fast to catch air, press **SHIFT mid-air for an air trick** and land it for boost; tail a rival to charge the **SLIPSTREAM** meter and burst past. Race one circuit, run the **CUP ×8** (all eight in sequence, championship points 15-12-10-8-6-5-4-3-2-1-1-0), or chase your own recorded best lap in the **GHOST TRIAL**. Toggle **200cc** for faster karts and **MIRROR** to flip any circuit left-right. You start 12th on the grid and hunt the pack.

## How to play

- **1–8** pick a circuit in the codex menu, **C** starts the eight-circuit CUP ×8, **G** starts the GHOST TRIAL, **F** toggles 150/200cc, **B** toggles MIRROR, **Enter** starts the race.
- **WASD / arrow keys** — drive. **SHIFT** — drift through a corner: hold for blue **mini-turbo**, keep holding for orange **super mini-turbo**, release to boost. **SHIFT in the air** flips an **air trick**.
- **Ramp pads** (chevrons on every shortcut + main straight): hit one fast to go airborne — no drift or item use in the air — trick and land clean for **AIR TRICK +BOOST**.
- **Slipstream:** tail a rival closely and the SLIPSTREAM meter fills; full meter bursts into boost. The whole pack drafts, AI included.
- **E or mouse click** — use the held item. **P** pause, **R** restart, **M** mute.
- Drive through glowing **★ orbs** for one of ten items: **TURBO** boost, **ROCKET** (homing — hunts the kart ahead), **STAR** (invincible, fast, ram rivals into a spin), **COCONUT** thrown ahead, **KELP SLICK** dropped behind, **BUBBLE** shield, **STORM** (lightning strikes the kart ahead), **SWAP** (trade places with the kart ahead), **MAGNET** (steal the boost off the kart ahead), or **PHANTOM** (phase through karts and hazards). Comeback weighting: 9th–12th draw STAR/ROCKET/STORM/SWAP/MAGNET/PHANTOM, the leader draws defence.
- **Ghost trial:** lap 1 you chase a pace ghost; your lap is recorded and replayed as the translucent GHOST kart, with a live delta — race your own best lap.
- Grass is slow, kerbs rumble, Monsoon Market rain makes every kart slide, every shortcut is fast if you commit.
- Live HUD: lap counter, position, race timer, **best lap**, item slot, speed, **SLIPSTREAM meter**, **sector split S1/S2/S3**, **twelve-kart standings**, **minimap with all twelve karts**, and **battle gaps** to the kart ahead and behind. First across the finish after lap 5 wins the race; cup points across all eight circuits decide the champion.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged with `?shot=cover`, `?shot=menu`, `?shot=monsoon` and `?shot=cup`.

## Structure

- `game/src/config.js` — twelve racers, ten items, cup points, speed classes, drift tiers, tuning.
- `game/src/track.js` — eight circuit splines, shortcuts, ramp pads, themes, mirror flip, orb rows, grid.
- `game/src/karts.js` — arcade kart physics, two-tier drift, air tricks, lap/sector timing, rival AI, battle gaps.
- `game/src/ramps.js` — chevron ramp pads, airborne launch, SHIFT air trick, trick-landing boost.
- `game/src/slipstream.js` — drafting wake detection, SLIPSTREAM meter charge and boost burst.
- `game/src/items.js` — orb pickups, comeback draw, homing rocket, star, storm, swap, magnet, phantom, one-spin hits.
- `game/src/race.js` — circuit/cup/ghost-trial orchestration, slipstream, 200cc/mirror options, points, finish (DOM-free).
- `game/src/render.js` — canvas renderer for the eight themed circuits, rain/aurora, karts, ghost, bolts, magnet tethers.
- `game/src/hud.js` — HUD, slipstream meter, sector split, minimap, standings, codex menu, results and cup table.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/audio.js` — generated WebAudio sound effects, no audio files.
- `game/src/shots.js` — deterministic screenshot staging.
- `game/src/main.js` — browser shell and frame loop.

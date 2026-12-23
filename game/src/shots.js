// Deterministic screenshot staging (?shot=cover|menu|monsoon|cup).
// Every frame is the real renderer over a real race state whose lap,
// position, timer, item slot, slipstream meter and standings agree
// with the karts shown. Cover: YOU airborne off the shortcut ramp,
// air trick flipping, slipstream charging behind BARA.
import { rankKarts } from "./karts.js";
import { createRace } from "./race.js";
import { offsetPoint, START_LINE_DISTANCE, TRACK_LENGTH } from "./track.js";

function place(kart, progress, lane, speed) {
  const p = offsetPoint(progress, lane);
  kart.x = p.x;
  kart.y = p.y;
  kart.angle = p.angle;
  kart.progress = progress;
  kart.speed = speed;
  kart.vx = Math.cos(p.angle) * speed;
  kart.vy = Math.sin(p.angle) * speed;
  kart.lap = Math.max(1, Math.min(5, Math.floor((progress - START_LINE_DISTANCE) / TRACK_LENGTH) + 1));
  kart.trackIndex = p.index || kart.trackIndex;
}
function byName(race, name) {
  return race.karts.find((kart) => kart.racer.name === name);
}
function resetTo(race, circuitIndex, options) {
  const fresh = createRace(7, circuitIndex, undefined, options);
  Object.assign(race, fresh);
  race.selectedCircuit = circuitIndex;
}

export function stageShot(race, shot) {
  if (shot === "menu") {
    // Codex: eight true-shape circuits, ten items, twelve karts,
    // 200cc + mirror ON, cup ×8 and ghost buttons in one frame.
    resetTo(race, 7, { cc: 200, mirror: true, ghost: false });
    race.phase = "menu";
    race.selectedCircuit = 7;
    race.menuPulse = 0.4;
    return;
  }
  if (shot === "monsoon" || shot === "glacier") {
    // Monsoon Market ghost trial in the rain, 200cc mirror: YOU chase
    // the translucent best-lap GHOST on lap 3, PHANTOM active, delta live.
    resetTo(race, 6, { cc: 200, mirror: true, ghost: true });
    const base = START_LINE_DISTANCE + TRACK_LENGTH * 2 + TRACK_LENGTH * 0.85;
    race.phase = "racing";
    race.elapsed = 36.4;
    const you = byName(race, "YOU");
    // Staged a little further down the curve, clear of the item-orb
    // cluster, so the PHANTOM callout and name pill both read clean.
    place(you, base + 50, 16, 286);
    you.item = "magnet";
    you.phantomUntil = race.elapsed + 3;
    you.drifting = true;
    you.driftCharge = 1.5;
    you.driftTier = 2;
    you.bestLapTime = 12.4;
    you.lastLapTime = 12.9;
    you.lapStartedAt = race.elapsed - 9.9;
    you.place = 1;
    const ghostPoint = offsetPoint(base + 165, 14);
    race.ghost.x = ghostPoint.x;
    race.ghost.y = ghostPoint.y;
    race.ghost.angle = ghostPoint.angle;
    race.ghost.progress = base + 165;
    race.ghost.delta = 0.8;
    race.ghost.replay = [{ t: 0, x: ghostPoint.x, y: ghostPoint.y, angle: ghostPoint.angle }];
    race.message = "GHOST +0.8s";
    race.messageUntil = race.elapsed + 3;
    race.standings = [you];
    return;
  }
  if (shot === "cup") {
    // Cup final on Aurora Ridge: YOU win race 8 of 8 under the aurora
    // and the cup points table (eight races, twelve karts) crowns YOU.
    resetTo(race, 7, { cc: 200, mirror: false, ghost: false });
    race.cup.active = true;
    race.cup.index = 7;
    race.cup.awarded = true;
    race.cup.points = {
      YOU: 98, BARA: 84, SARI: 76, KIKO: 64, MANGO: 55, DEWA: 47,
      NUSA: 39, TARA: 32, OMBAK: 25, LARAS: 18, JAKA: 12, PUTRI: 7,
    };
    race.cup.results = [
      { circuit: "REEF COAST", winner: "BARA", playerPlace: 2 },
      { circuit: "EMBER CALDERA", winner: "YOU", playerPlace: 1 },
      { circuit: "NEON TERRACES", winner: "SARI", playerPlace: 3 },
      { circuit: "GLACIER LOOP", winner: "YOU", playerPlace: 1 },
      { circuit: "DUNE BAZAAR", winner: "YOU", playerPlace: 1 },
      { circuit: "SAKURA HARBOR", winner: "BARA", playerPlace: 2 },
      { circuit: "MONSOON MARKET", winner: "YOU", playerPlace: 1 },
      { circuit: "AURORA RIDGE", winner: "YOU", playerPlace: 1 },
    ];
    const base = START_LINE_DISTANCE + TRACK_LENGTH * 5;
    race.phase = "finished";
    race.elapsed = 75.8;
    const order = [
      ["YOU", 120, -14, 61.2], ["BARA", 40, 24, 62.8], ["SARI", -50, -26, 64.1],
      ["KIKO", -160, 16, 65.4], ["MANGO", -280, -18, 66.7], ["DEWA", -400, 8, 68.0],
      ["NUSA", -520, -10, 69.3], ["TARA", -640, 20, 70.6], ["OMBAK", -760, -16, 71.9],
      ["LARAS", -880, 12, 73.2], ["JAKA", -1000, -20, 74.5], ["PUTRI", -1120, 16, 75.8],
    ];
    for (const [name, ahead, lane, time] of order) {
      const kart = byName(race, name);
      place(kart, base + ahead, lane, 168);
      kart.lap = 5;
      kart.finishedAt = time;
    }
    const you = byName(race, "YOU");
    you.bestLapTime = 11.8;
    you.boostUntil = race.elapsed + 2;
    race.standings = rankKarts(race.karts);
    return;
  }
  // Cover (default): Reef Coast lap 2, all twelve karts visible and
  // all on lap 2. BARA leads out of the shortcut; YOU are AIRBORNE off
  // its chevron ramp in 2nd, mid air-trick flip with separated shadow,
  // SLIPSTREAM meter at 78% in BARA's wake, ROCKET in hand. Behind:
  // KIKO's MAGNET tether steals SARI's boost, TARA phases as PHANTOM,
  // a STORM bolt spins LARAS. Standings/minimap/gaps/sector all agree.
  resetTo(race, 0, { cc: 150, mirror: false, ghost: false });
  const base = START_LINE_DISTANCE + TRACK_LENGTH + TRACK_LENGTH * 0.66;
  race.phase = "racing";
  race.elapsed = 17.7;
  const bara = byName(race, "BARA");
  place(bara, base + 140, -14, 208);
  bara.x = 508; bara.y = 172; bara.angle = Math.PI - 0.04;
  const you = byName(race, "YOU");
  place(you, base, 0, 252);
  you.x = 648; you.y = 162; you.angle = Math.PI + 0.05;
  you.airborne = true;
  you.airStartedAt = race.elapsed - 0.35;
  you.airUntil = race.elapsed + 0.5;
  you.airHeight = 0.92;
  you.trickDone = true;
  you.trickAt = race.elapsed + 0.18;
  you.slipMeter = 0.78;
  you.slipTarget = "BARA";
  you.item = "rocket";
  you.bestLapTime = 10.9;
  you.lastLapTime = 10.9;
  you.lapStartedAt = race.elapsed - 6.8;
  const sari = byName(race, "SARI");
  place(sari, base - 320, -34, 199);
  sari.x = 852; sari.y = 202; sari.angle = Math.PI + 0.3;
  sari.item = "shield";
  sari.magnetUntil = race.elapsed + 1;
  const kiko = byName(race, "KIKO");
  place(kiko, base - 460, -22, 214);
  kiko.x = 962; kiko.y = 276; kiko.angle = 2.25;
  kiko.boostUntil = race.elapsed + 1.2;
  race.magnets.push({ from: kiko, to: sari, bornAt: race.elapsed });
  const mango = byName(race, "MANGO");
  place(mango, base - 680, 10, 188);
  mango.x = 1046; mango.y = 404; mango.angle = 1.85;
  // Tail pack spread by hand along the right curve and bottom
  // straight: every name pill clears its neighbours, the PHANTOM
  // callout, the STORM bolt and the bottom HUD panels, while the
  // progress values keep standings/laps exactly as ranked.
  const dewa = byName(race, "DEWA");
  place(dewa, base - 830, -8, 183);
  dewa.x = 1000; dewa.y = 484; dewa.angle = 2.05;
  const nusa = byName(race, "NUSA");
  place(nusa, base - 970, 16, 179);
  nusa.x = 1062; nusa.y = 544;
  const tara = byName(race, "TARA");
  place(tara, base - 1080, -16, 196);
  tara.x = 912; tara.y = 588;
  tara.phantomUntil = race.elapsed + 3;
  const ombak = byName(race, "OMBAK");
  place(ombak, base - 1180, 20, 173);
  ombak.x = 866; ombak.y = 636;
  const laras = byName(race, "LARAS");
  place(laras, base - 1280, -24, 70);
  laras.x = 732; laras.y = 594;
  laras.spinUntil = race.elapsed + 1;
  laras.spinAngle = 2.0;
  const jaka = byName(race, "JAKA");
  place(jaka, base - 1380, 14, 168);
  jaka.x = 620; jaka.y = 618;
  const putri = byName(race, "PUTRI");
  place(putri, base - 1480, 14, 165);
  putri.x = 508; putri.y = 636;
  // A STORM bolt just struck LARAS, staged into the gap between her
  // name pill and OMBAK's so neither label is covered.
  race.bolts.push({ x: laras.x + 48, y: laras.y, bornAt: race.elapsed });
  race.message = "";
  race.messageUntil = 0;
  race.standings = rankKarts(race.karts);
}

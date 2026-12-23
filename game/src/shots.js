// Deterministic screenshot staging (?shot=cover|menu|glacier|cup).
// Every frame is the real renderer over a real race state whose lap,
// position, timer, item slot and standings agree with the karts shown.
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
    // Codex: six circuits, eight items, twelve karts, 200cc + mirror
    // toggled ON, cup and ghost-trial buttons all named in one frame.
    resetTo(race, 3, { cc: 200, mirror: true, ghost: false });
    race.phase = "menu";
    race.selectedCircuit = 3;
    race.menuPulse = 0.4;
    return;
  }
  if (shot === "glacier") {
    // Glacier Loop ghost trial, 200cc mirror: YOU chase the translucent
    // best-lap GHOST on lap 3, STORM in hand, delta panel live.
    resetTo(race, 3, { cc: 200, mirror: true, ghost: true });
    const base = START_LINE_DISTANCE + TRACK_LENGTH * 2 + TRACK_LENGTH * 0.84;
    race.phase = "racing";
    race.elapsed = 31.8;
    const you = byName(race, "YOU");
    place(you, base, -8, 286);
    you.item = "storm";
    you.drifting = true;
    you.driftCharge = 1.5;
    you.driftTier = 2;
    you.bestLapTime = 12.4;
    you.lastLapTime = 12.9;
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
    // Cup final on Sakura Harbor: YOU win race 6 of 6 and the cup
    // points table (six races, twelve karts) crowns the champion.
    resetTo(race, 5, { cc: 200, mirror: false, ghost: false });
    race.cup.active = true;
    race.cup.index = 5;
    race.cup.awarded = true;
    race.cup.points = {
      YOU: 74, BARA: 63, SARI: 57, KIKO: 48, MANGO: 42, DEWA: 36,
      NUSA: 30, TARA: 24, OMBAK: 19, LARAS: 14, JAKA: 9, PUTRI: 5,
    };
    race.cup.results = [
      { circuit: "REEF COAST", winner: "BARA", playerPlace: 2 },
      { circuit: "EMBER CALDERA", winner: "YOU", playerPlace: 1 },
      { circuit: "NEON TERRACES", winner: "SARI", playerPlace: 3 },
      { circuit: "GLACIER LOOP", winner: "YOU", playerPlace: 1 },
      { circuit: "DUNE BAZAAR", winner: "YOU", playerPlace: 1 },
      { circuit: "SAKURA HARBOR", winner: "YOU", playerPlace: 1 },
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
    you.bestLapTime = 13.2;
    you.boostUntil = race.elapsed + 2;
    race.standings = rankKarts(race.karts);
    return;
  }
  // Cover (default): Reef Coast lap 2, all twelve karts visible. BARA
  // leads, YOU cut the signed shortcut in 2nd holding a ROCKET, blue
  // mini-turbo drift lit, standings/minimap/battle gap all live.
  resetTo(race, 0, { cc: 150, mirror: false, ghost: false });
  const base = START_LINE_DISTANCE + TRACK_LENGTH + TRACK_LENGTH * 0.58;
  race.phase = "racing";
  race.elapsed = 21.6;
  place(byName(race, "BARA"), base + 150, -18, 205);
  const you = byName(race, "YOU");
  place(you, base, 0, 252);
  you.x = 664; you.y = 138; you.angle = Math.PI + 0.08;
  you.item = "rocket";
  you.drifting = true;
  you.driftCharge = 0.95;
  you.driftTier = 1;
  you.bestLapTime = 10.9;
  you.lastLapTime = 10.9;
  place(byName(race, "SARI"), base - 420, 24, 199);
  byName(race, "SARI").item = "shield";
  place(byName(race, "KIKO"), base - 640, -22, 194);
  place(byName(race, "MANGO"), base - 780, 18, 188);
  place(byName(race, "DEWA"), base - 960, -8, 183);
  place(byName(race, "NUSA"), base - 1140, 16, 179);
  place(byName(race, "TARA"), base - 1290, -16, 176);
  place(byName(race, "OMBAK"), base - 1440, 20, 173);
  const laras = byName(race, "LARAS");
  place(laras, base - 1600, 16, 70);
  laras.spinUntil = race.elapsed + 1;
  laras.spinAngle = 2.0;
  place(byName(race, "JAKA"), base - 1760, 14, 168);
  place(byName(race, "PUTRI"), base - 1920, 14, 165);
  // A STORM bolt just struck LARAS - the new item, visible mid-race.
  race.bolts.push({ x: laras.x, y: laras.y, bornAt: race.elapsed });
  race.message = "SHORTCUT!";
  race.messageUntil = race.elapsed + 3;
  race.standings = rankKarts(race.karts);
}

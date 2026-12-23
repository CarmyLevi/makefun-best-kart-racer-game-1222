// Deterministic screenshot staging (?shot=cover|menu|volcano|cup).
// Every frame is the real renderer over a real race state whose lap,
// position, timer, item slot and standings agree with the karts shown.
import { rankKarts } from "./karts.js";
import { createRace } from "./race.js";
import { offsetPoint, setCircuit, START_LINE_DISTANCE, TRACK_LENGTH } from "./track.js";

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
function resetTo(race, circuitIndex) {
  const fresh = createRace(7, circuitIndex);
  Object.assign(race, fresh);
  race.selectedCircuit = circuitIndex;
}

export function stageShot(race, shot) {
  if (shot === "menu") {
    resetTo(race, 0);
    race.phase = "menu";
    race.selectedCircuit = 1;
    race.menuPulse = 0.4;
    return;
  }
  if (shot === "volcano") {
    // Ember Caldera lap 3: YOU starred in 3rd, rocket homing on SARI,
    // eight karts spread around the lava circuit, minimap live.
    resetTo(race, 1);
    const base = START_LINE_DISTANCE + TRACK_LENGTH * 2 + TRACK_LENGTH * 0.34;
    race.phase = "racing";
    race.elapsed = 33.4;
    place(byName(race, "BARA"), base + 330, -16, 206);
    place(byName(race, "SARI"), base + 150, 20, 201);
    const you = byName(race, "YOU");
    place(you, base, -8, 268);
    you.item = "rocket";
    you.starUntil = race.elapsed + 5;
    you.bestLapTime = 13.8;
    you.lastLapTime = 14.1;
    place(byName(race, "KIKO"), base - 240, 22, 196);
    byName(race, "KIKO").drifting = true;
    byName(race, "KIKO").driftCharge = 1.5;
    byName(race, "KIKO").driftTier = 2;
    place(byName(race, "MANGO"), base - 430, -20, 190);
    const dewa = byName(race, "DEWA");
    place(dewa, base - 580, 14, 70);
    dewa.spinUntil = race.elapsed + 1;
    dewa.spinAngle = 2.2;
    place(byName(race, "NUSA"), base - 810, -12, 184);
    place(byName(race, "TARA"), base - 1040, 18, 178);
    const sari = byName(race, "SARI");
    race.projectiles.push({
      kind: "rocket", x: you.x + 70, y: you.y - 56, vx: 300, vy: -160,
      angle: -0.5, owner: you, target: sari, bornAt: race.elapsed,
    });
    race.message = "STAR POWER!";
    race.messageUntil = race.elapsed + 3;
    race.standings = rankKarts(race.karts);
    return;
  }
  if (shot === "cup") {
    // Cup final on Neon Terraces: YOU win race 3 and the cup points
    // table (three races of points) crowns the champion.
    resetTo(race, 2);
    race.cup.active = true;
    race.cup.index = 2;
    race.cup.awarded = true;
    race.cup.points = { YOU: 26, BARA: 22, SARI: 19, KIKO: 15, MANGO: 12, DEWA: 9, NUSA: 7, TARA: 4 };
    race.cup.results = [
      { circuit: "REEF COAST", winner: "BARA", playerPlace: 2 },
      { circuit: "EMBER CALDERA", winner: "YOU", playerPlace: 1 },
      { circuit: "NEON TERRACES", winner: "YOU", playerPlace: 1 },
    ];
    const base = START_LINE_DISTANCE + TRACK_LENGTH * 5;
    race.phase = "finished";
    race.elapsed = 76.4;
    const order = [
      ["YOU", 120, -14, 68.9], ["BARA", 40, 24, 70.6], ["SARI", -50, -26, 72.1],
      ["KIKO", -160, 16, 73.8], ["MANGO", -280, -18, 75.2], ["DEWA", -400, 8, 76.4],
      ["NUSA", -520, -10, 77.9], ["TARA", -640, 20, 79.5],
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
  // Cover (default): Reef Coast lap 2, all eight karts visible. BARA
  // leads, YOU cut the signed shortcut in 2nd holding a ROCKET, blue
  // mini-turbo drift lit, standings/minimap/battle gap all live.
  resetTo(race, 0);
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
  place(byName(race, "KIKO"), base - 600, -22, 194);
  place(byName(race, "MANGO"), base - 780, 18, 188);
  place(byName(race, "DEWA"), base - 960, -8, 183);
  place(byName(race, "NUSA"), base - 1140, 16, 179);
  place(byName(race, "TARA"), base - 1320, -16, 174);
  race.message = "SHORTCUT!";
  race.messageUntil = race.elapsed + 3;
  race.standings = rankKarts(race.karts);
  void setCircuit;
}

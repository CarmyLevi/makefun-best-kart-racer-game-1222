// Deterministic screenshot staging (?shot=cover|grid|items|finish).
// Every frame is the real renderer over a real race state whose lap,
// position, timer and item slot all agree with where the karts sit.
import { rankKarts } from "./karts.js";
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
}

function byName(race, name) {
  return race.karts.find((kart) => kart.racer.name === name);
}

export function stageShot(race, shot) {
  if (shot === "grid") {
    race.phase = "countdown";
    race.countdown = 0.1;
    race.elapsed = 0;
    race.standings = rankKarts(race.karts);
    return;
  }
  if (shot === "cover") {
    // Lap 2: BARA leads on the racing line, YOU cut the sandy shortcut in
    // 2nd with a drift boost lit and a TURBO still in the slot.
    const base = START_LINE_DISTANCE + TRACK_LENGTH + TRACK_LENGTH * 0.58;
    race.phase = "racing";
    race.elapsed = 21.6;
    place(byName(race, "BARA"), base + 140, -18, 204);
    const you = byName(race, "YOU");
    place(you, base, 0, 252);
    you.x = 664; you.y = 138; you.angle = Math.PI + 0.08;
    you.item = "turbo";
    you.boostUntil = race.elapsed + 2;
    you.drifting = false;
    place(byName(race, "SARI"), base - 395, 24, 198);
    byName(race, "SARI").item = "shield";
    place(byName(race, "KIKO"), base - 540, -22, 193);
    place(byName(race, "MANGO"), base - 780, 18, 187);
    place(byName(race, "DEWA"), base - 1030, -8, 181);
    race.message = "SHORTCUT!";
    race.messageUntil = race.elapsed + 3;
    race.standings = rankKarts(race.karts);
    return;
  }
  if (shot === "items") {
    // Lap 2 on the east curve: bubble up, kelp slick just spun MANGO,
    // a coconut is mid-flight and the next crate row is in reach.
    const base = START_LINE_DISTANCE + TRACK_LENGTH + TRACK_LENGTH * 0.3;
    race.phase = "racing";
    race.elapsed = 18.9;
    place(byName(race, "BARA"), base + 250, -16, 203);
    place(byName(race, "SARI"), base + 125, 22, 200);
    const you = byName(race, "YOU");
    place(you, base, -6, 208);
    you.item = "slick";
    you.shieldUntil = race.elapsed + 6;
    const mango = byName(race, "MANGO");
    place(mango, base - 115, 26, 60);
    mango.spinUntil = race.elapsed + 1;
    mango.spinAngle = 2.4;
    place(byName(race, "KIKO"), base - 310, -20, 191);
    byName(race, "KIKO").drifting = true;
    byName(race, "KIKO").driftCharge = 1.1;
    place(byName(race, "DEWA"), base - 520, 12, 183);
    race.slicks.push({ x: mango.x + 34, y: mango.y + 20, owner: you, bornAt: race.elapsed - 2, armedAt: race.elapsed - 1 });
    race.projectiles.push({
      x: you.x + 30,
      y: you.y - 82,
      vx: 0, vy: 0, owner: byName(race, "KIKO"), bornAt: race.elapsed,
    });
    race.message = "KELP SLICK SPIN!";
    race.messageUntil = race.elapsed + 3;
    race.standings = rankKarts(race.karts);
    return;
  }
  if (shot === "finish") {
    const base = START_LINE_DISTANCE + TRACK_LENGTH * 5;
    race.phase = "finished";
    race.elapsed = 84.2;
    const order = [
      ["YOU", 90, -14, 71.4], ["BARA", 30, 24, 73.9], ["SARI", -60, -26, 76.2],
      ["KIKO", -170, 16, 79.5], ["MANGO", -290, -18, 81.8], ["DEWA", -420, 8, 84.2],
    ];
    for (const [name, ahead, lane, time] of order) {
      const kart = byName(race, name);
      place(kart, base + ahead, lane, 168);
      kart.lap = 5;
      kart.finishedAt = time;
    }
    byName(race, "YOU").boostUntil = race.elapsed + 2;
    race.standings = rankKarts(race.karts);
  }
}

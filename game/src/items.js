// Item system v2: twelve glowing orbs grant six comeback tools - turbo,
// homing rocket, invincible star, thrown coconut, kelp slick, bubble.
// Comeback weighting: 7th-8th draw star/rocket, the leader draws defence.
// Hits spin a kart exactly once; bubble or star eats the hit instead.
import { ITEM_ORDER, RACE, TUNING } from "./config.js";

export function seededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function drawItem(place, random) {
  const roll = random();
  if (place >= 7) return roll < 0.34 ? "star" : roll < 0.68 ? "rocket" : roll < 0.88 ? "turbo" : "coconut";
  if (place >= 5) return roll < 0.3 ? "rocket" : roll < 0.55 ? "turbo" : roll < 0.75 ? "coconut" : roll < 0.9 ? "star" : "shield";
  if (place >= 3) return roll < 0.24 ? "turbo" : roll < 0.46 ? "coconut" : roll < 0.64 ? "rocket" : roll < 0.84 ? "slick" : "shield";
  return roll < 0.4 ? "slick" : roll < 0.72 ? "shield" : roll < 0.9 ? "turbo" : "coconut";
}
export function updateItemBoxes(race, now) {
  for (const box of race.boxes) {
    if (!box.active && now >= box.respawnAt) box.active = true;
  }
  for (const kart of race.karts) {
    if (kart.item || kart.finishedAt !== null) continue;
    for (const box of race.boxes) {
      if (!box.active) continue;
      if (Math.hypot(kart.x - box.x, kart.y - box.y) < RACE.itemBoxRadius + 12) {
        box.active = false;
        box.respawnAt = now + RACE.itemRespawnSeconds;
        kart.item = drawItem(kart.place, race.random);
        race.events.push({ kind: "pickup", kart, item: kart.item, at: now });
        break;
      }
    }
  }
}
export function useItem(race, kart, now) {
  if (!kart.item || now < kart.spinUntil) return false;
  const item = kart.item;
  kart.item = null;
  if (item === "turbo") {
    kart.boostUntil = now + 1.35;
  } else if (item === "star") {
    kart.starUntil = now + TUNING.starSeconds;
    kart.boostUntil = Math.max(kart.boostUntil, now + 0.4);
  } else if (item === "shield") {
    kart.shieldUntil = now + 9;
  } else if (item === "rocket") {
    // Homing rocket locks the kart directly ahead in the standings.
    const sorted = [...race.karts].sort((a, b) => a.place - b.place);
    const target = kart.place > 1 ? sorted[kart.place - 2] : null;
    race.projectiles.push({
      kind: "rocket",
      x: kart.x + Math.cos(kart.angle) * 34,
      y: kart.y + Math.sin(kart.angle) * 34,
      vx: Math.cos(kart.angle) * 330 + kart.vx * 0.35,
      vy: Math.sin(kart.angle) * 330 + kart.vy * 0.35,
      owner: kart, target, bornAt: now,
    });
  } else if (item === "coconut") {
    race.projectiles.push({
      kind: "coconut",
      x: kart.x + Math.cos(kart.angle) * 30,
      y: kart.y + Math.sin(kart.angle) * 30,
      vx: Math.cos(kart.angle) * 392 + kart.vx * 0.4,
      vy: Math.sin(kart.angle) * 392 + kart.vy * 0.4,
      owner: kart, target: null, bornAt: now,
    });
  } else if (item === "slick") {
    race.slicks.push({
      x: kart.x - Math.cos(kart.angle) * 34,
      y: kart.y - Math.sin(kart.angle) * 34,
      owner: kart, bornAt: now, armedAt: now + 0.7,
    });
  }
  race.events.push({ kind: "use", kart, item, at: now });
  return true;
}
export function applyHit(race, kart, source, now) {
  if (kart.finishedAt !== null || now < kart.spinUntil) return "ignored";
  if (now < kart.starUntil) {
    race.events.push({ kind: "blocked", kart, source, at: now });
    return "blocked";
  }
  if (now < kart.shieldUntil) {
    kart.shieldUntil = 0;
    race.events.push({ kind: "blocked", kart, source, at: now });
    return "blocked";
  }
  kart.spinUntil = now + TUNING.spinSeconds;
  kart.spinAngle = 0;
  kart.drifting = false;
  kart.driftCharge = 0;
  kart.driftTier = 0;
  kart.boostUntil = 0;
  race.events.push({ kind: "spin", kart, source, at: now });
  return "spun";
}
export function updateProjectiles(race, dt, now) {
  race.projectiles = race.projectiles.filter((shot) => {
    if (shot.kind === "rocket" && shot.target && shot.target.finishedAt === null) {
      // Steer toward the locked kart; the rocket reads before it hits.
      const desired = Math.atan2(shot.target.y - shot.y, shot.target.x - shot.x);
      const current = Math.atan2(shot.vy, shot.vx);
      let turn = desired - current;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      const next = current + Math.max(-3.4 * dt, Math.min(3.4 * dt, turn));
      const speed = TUNING.rocketSpeed;
      shot.vx = Math.cos(next) * speed;
      shot.vy = Math.sin(next) * speed;
      shot.angle = next;
    }
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    const life = shot.kind === "rocket" ? 4.5 : 1.6;
    if (now - shot.bornAt > life || shot.x < 8 || shot.x > 1272 || shot.y < 8 || shot.y > 792) return false;
    for (const kart of race.karts) {
      if (kart === shot.owner) continue;
      if (Math.hypot(kart.x - shot.x, kart.y - shot.y) < 27) {
        applyHit(race, kart, shot.kind, now);
        return false;
      }
    }
    return true;
  });
  race.slicks = race.slicks.filter((slick) => {
    if (now - slick.bornAt > 22) return false;
    if (now < slick.armedAt) return true;
    for (const kart of race.karts) {
      if (kart === slick.owner && now - slick.bornAt < 2.2) continue;
      if (Math.hypot(kart.x - slick.x, kart.y - slick.y) < 27) {
        applyHit(race, kart, "slick", now);
        return false;
      }
    }
    return true;
  });
}
export function aiMaybeUseItem(race, kart, dt, now) {
  if (!kart.item) return;
  kart.itemCooldown -= dt;
  if (kart.itemCooldown > 0) return;
  const player = race.karts[0];
  const gapToPlayer = Math.hypot(kart.x - player.x, kart.y - player.y);
  const shouldUse =
    kart.item === "turbo" || kart.item === "shield" || kart.item === "star" || kart.item === "rocket" ||
    (kart.item === "coconut" && gapToPlayer < 330) ||
    (kart.item === "slick" && gapToPlayer < 260);
  if (shouldUse) {
    useItem(race, kart, now);
    kart.itemCooldown = 2.5 + race.random() * 3;
  } else {
    kart.itemCooldown = 0.6;
  }
}
export function itemLabel(itemId) {
  return ITEM_ORDER.includes(itemId) ? itemId.toUpperCase() : "EMPTY";
}

// Item system v3: twelve glowing orbs grant eight comeback tools -
// turbo, homing rocket, star, coconut, kelp slick, bubble, STORM bolt
// (strikes the kart ahead) and SWAP (trade places with the kart ahead).
// Comeback weighting: 9th-12th draw star/rocket/storm, leader defence.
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
  // Twelve-kart comeback table: the back of the pack draws the big
  // tools (star/rocket/storm/swap), the leader only ever draws defence.
  if (place >= 9) return roll < 0.26 ? "star" : roll < 0.52 ? "rocket" : roll < 0.7 ? "storm" : roll < 0.86 ? "swap" : "turbo";
  if (place >= 6) return roll < 0.26 ? "rocket" : roll < 0.48 ? "turbo" : roll < 0.66 ? "coconut" : roll < 0.8 ? "storm" : roll < 0.92 ? "star" : "shield";
  if (place >= 3) return roll < 0.22 ? "turbo" : roll < 0.42 ? "coconut" : roll < 0.58 ? "rocket" : roll < 0.74 ? "slick" : roll < 0.88 ? "swap" : "shield";
  return roll < 0.4 ? "slick" : roll < 0.72 ? "shield" : roll < 0.9 ? "turbo" : "coconut";
}
// The kart directly ahead in the standings, or null for the leader.
export function kartAhead(race, kart) {
  const sorted = [...race.karts].sort((a, b) => a.place - b.place);
  return kart.place > 1 ? sorted[kart.place - 2] : null;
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
  } else if (item === "storm") {
    // STORM: a lightning bolt strikes the kart directly ahead; a
    // bubble or star eats it, exactly like any other hit. The bolt
    // is drawn for a beat so the hit reads before the spin.
    const target = kartAhead(race, kart);
    if (target) {
      race.bolts = race.bolts || [];
      race.bolts.push({ x: target.x, y: target.y, bornAt: now });
      applyHit(race, target, "storm", now);
    } else {
      kart.boostUntil = now + 0.9; // leader's storm fizzles into boost
    }
  } else if (item === "swap") {
    // SWAP: trade track position with the kart directly ahead -
    // the cleanest comeback in the game, no spin, pure places.
    const target = kartAhead(race, kart);
    if (target) {
      const mine = { x: kart.x, y: kart.y, angle: kart.angle, vx: kart.vx, vy: kart.vy, progress: kart.progress, trackIndex: kart.trackIndex, lap: kart.lap };
      kart.x = target.x; kart.y = target.y; kart.angle = target.angle;
      kart.vx = target.vx; kart.vy = target.vy;
      kart.progress = target.progress; kart.trackIndex = target.trackIndex; kart.lap = target.lap;
      target.x = mine.x; target.y = mine.y; target.angle = mine.angle;
      target.vx = mine.vx; target.vy = mine.vy;
      target.progress = mine.progress; target.trackIndex = mine.trackIndex; target.lap = mine.lap;
      kart.boostUntil = Math.max(kart.boostUntil, now + 0.5);
    } else {
      kart.boostUntil = now + 0.9;
    }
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
    kart.item === "storm" || kart.item === "swap" ||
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

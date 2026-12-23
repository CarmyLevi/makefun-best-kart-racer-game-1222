// Kart physics and rival AI for twelve karts: arcade grip, two-tier
// drift mini-turbo (blue then orange flame), star power, one-spin hits,
// lap timing, 200cc speed scaling, racing-line followers, rubber-band.
import { RACERS, TUNING, RACE, DRIFT_TIERS, driftTier } from "./config.js";
import { gridSlot, nearestTrackPoint, nearestTrackPointGlobal, offsetPoint, START_LINE_DISTANCE, surfaceAt, TRACK_LENGTH } from "./track.js";

export function createKarts() {
  // Eleven rivals ahead on the grid; the player starts 12th and hunts.
  const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
  return RACERS.map((racer, i) => {
    const slotIndex = order.indexOf(i);
    const slot = gridSlot(slotIndex);
    return {
      racer,
      isPlayer: i === 0,
      x: slot.x, y: slot.y, angle: slot.angle,
      vx: 0, vy: 0, speed: 0,
      progress: START_LINE_DISTANCE - 40 - Math.floor(slotIndex / 2) * 60 - (slotIndex % 2) * 7,
      ccScale: 1,
      trackIndex: nearestTrackPoint(slot.x, slot.y, 0).index,
      lap: 1, place: slotIndex + 1,
      item: null,
      shieldUntil: 0, boostUntil: 0, starUntil: 0,
      spinUntil: 0, spinAngle: 0,
      drifting: false, driftCharge: 0, driftDir: 0, driftTier: 0,
      finishedAt: null, surface: "asphalt",
      lapStartedAt: 0, lastLapTime: null, bestLapTime: null,
      aiSeed: i * 1.7, itemCooldown: 2 + i, wobble: 0,
    };
  });
}
function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
export function driveKart(kart, input, dt, now) {
  const spinning = now < kart.spinUntil;
  const boosting = now < kart.boostUntil;
  const starred = now < kart.starUntil;
  const surf = surfaceAt(kart.x, kart.y, kart.trackIndex);
  kart.surface = surf.kind;
  kart.trackIndex = surf.near.index;
  const forwardX = Math.cos(kart.angle);
  const forwardY = Math.sin(kart.angle);
  let forwardSpeed = kart.vx * forwardX + kart.vy * forwardY;
  const lateralSpeed = -kart.vx * forwardY + kart.vy * forwardX;
  const catchUp = kart.aiCatchUp || 1;
  const cc = kart.ccScale || 1; // 200cc scales every top speed up
  const topSpeed = (boosting ? TUNING.boostSpeed
    : starred ? TUNING.starSpeed
    : surf.kind === "grass" ? TUNING.grassTopSpeed
    : surf.kind === "shortcut" ? TUNING.shortcutTopSpeed
    : kart.isPlayer ? TUNING.playerTopSpeed : TUNING.aiTopSpeed * kart.racer.skill * catchUp) * (surf.kind === "grass" ? 1 : cc);
  if (!spinning) {
    if (input.throttle) forwardSpeed += TUNING.acceleration * cc * dt;
    if (input.brake) forwardSpeed -= (forwardSpeed > 12 ? TUNING.brakePower : TUNING.acceleration * 0.55) * dt;
    if (!input.throttle && !input.brake) forwardSpeed -= forwardSpeed * 0.55 * dt;
    if (boosting || starred) forwardSpeed += 380 * dt;
  } else {
    forwardSpeed -= forwardSpeed * 2.4 * dt;
    kart.spinAngle += dt * 11;
  }
  forwardSpeed = Math.max(-TUNING.reverseTopSpeed, Math.min(topSpeed, forwardSpeed));
  if (surf.kind === "grass" && forwardSpeed > TUNING.grassTopSpeed && !starred) {
    forwardSpeed = Math.max(TUNING.grassTopSpeed, forwardSpeed - 300 * dt);
  }
  const steerInput = spinning ? 0 : input.steer;
  const wantsDrift = input.drift && Math.abs(steerInput) > 0 && forwardSpeed > 108 && !spinning;
  if (wantsDrift && !kart.drifting) {
    kart.drifting = true;
    kart.driftDir = Math.sign(steerInput);
    kart.driftCharge = 0;
  }
  if (kart.drifting) {
    if (!input.drift || forwardSpeed < 76) {
      // Release pays the tier reached: blue mini-turbo, orange super.
      const tier = driftTier(kart.driftCharge);
      if (tier > 0) kart.boostUntil = now + DRIFT_TIERS[tier - 1].boost;
      kart.lastDriftTier = tier;
      kart.drifting = false;
      kart.driftCharge = 0;
      kart.driftTier = 0;
    } else {
      kart.driftCharge += dt;
      kart.driftTier = driftTier(kart.driftCharge);
    }
  }
  const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 130);
  const steerRate = kart.drifting ? TUNING.driftSteerRate : TUNING.steerRate;
  kart.angle += steerInput * steerRate * speedFactor * dt * (forwardSpeed < 0 ? -1 : 1);
  const grip = kart.drifting ? TUNING.driftGrip : TUNING.grip;
  const keptLateral = lateralSpeed * Math.exp(-grip * dt);
  kart.vx = forwardX * forwardSpeed - forwardY * keptLateral;
  kart.vy = forwardY * forwardSpeed + forwardX * keptLateral;
  kart.x += kart.vx * dt;
  kart.y += kart.vy * dt;
  kart.x = Math.max(26, Math.min(1254, kart.x));
  kart.y = Math.max(26, Math.min(774, kart.y));
  kart.speed = forwardSpeed;
  kart.wobble = surf.kind === "kerb" || surf.kind === "grass" ? Math.min(1, Math.abs(forwardSpeed) / 240) : 0;
  updateProgress(kart, now);
}
function updateProgress(kart, now) {
  let near = nearestTrackPoint(kart.x, kart.y, kart.trackIndex);
  if (near.gap > 170) {
    const global = nearestTrackPointGlobal(kart.x, kart.y);
    if (global.gap < near.gap - 20) near = global;
  }
  kart.trackIndex = near.index;
  let delta = near.dist - (((kart.progress % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH);
  if (delta > TRACK_LENGTH / 2) delta -= TRACK_LENGTH;
  if (delta < -TRACK_LENGTH / 2) delta += TRACK_LENGTH;
  // Accept small deltas always; a kart back on the asphalt after a cut
  // or a spin resyncs to its true loop distance instead of freezing.
  if (near.gap < 190 && (Math.abs(delta) < 60 || near.gap < 95)) kart.progress += delta;
  const newLap = Math.max(1, Math.min(RACE.laps, Math.floor((kart.progress - START_LINE_DISTANCE) / TRACK_LENGTH) + 1));
  if (newLap > kart.lap && kart.finishedAt === null) {
    // Crossing the line closes a lap time and may set a new best.
    if (now > kart.lapStartedAt + 3) {
      kart.lastLapTime = now - kart.lapStartedAt;
      if (kart.bestLapTime === null || kart.lastLapTime < kart.bestLapTime) kart.bestLapTime = kart.lastLapTime;
    }
    kart.lapStartedAt = now;
  }
  kart.lap = newLap;
  if (kart.finishedAt === null && kart.progress >= START_LINE_DISTANCE + TRACK_LENGTH * RACE.laps) {
    kart.finishedAt = now;
    if (now > kart.lapStartedAt + 3) {
      kart.lastLapTime = now - kart.lapStartedAt;
      if (kart.bestLapTime === null || kart.lastLapTime < kart.bestLapTime) kart.bestLapTime = kart.lastLapTime;
    }
  }
}
export function aiInput(kart, race, dt, now) {
  if (now < kart.spinUntil) return { throttle: false, brake: false, steer: 0, drift: false };
  const lookAhead = 95 + Math.abs(kart.speed) * 0.42;
  const laneWave = Math.sin(now * 0.35 + kart.aiSeed) * 13;
  // Recovery: a kart knocked far off line steers back to the nearest
  // point of the loop instead of chasing a stale progress anchor.
  const anchor = nearestTrackPointGlobal(kart.x, kart.y);
  const progressMod = ((kart.progress % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  let anchorDelta = anchor.dist - progressMod;
  if (anchorDelta > TRACK_LENGTH / 2) anchorDelta -= TRACK_LENGTH;
  if (anchorDelta < -TRACK_LENGTH / 2) anchorDelta += TRACK_LENGTH;
  const baseProgress = Math.abs(anchorDelta) > 260 ? kart.progress + anchorDelta : kart.progress;
  const target = offsetPoint(baseProgress + lookAhead, kart.racer.lane + laneWave);
  const desired = Math.atan2(target.y - kart.y, target.x - kart.x);
  const delta = angleDelta(desired, kart.angle);
  const steer = Math.max(-1, Math.min(1, delta * 2.4));
  const sharpTurn = Math.abs(delta) > 0.62;
  const player = race.karts[0];
  const gap = kart.progress - player.progress;
  kart.aiCatchUp = gap < -420 ? 1.045 : gap > 520 ? 0.965 : 1;
  void dt;
  return {
    throttle: !(sharpTurn && kart.speed > 148),
    brake: sharpTurn && kart.speed > 172,
    steer,
    drift: Math.abs(delta) > 0.48 && kart.speed > 138,
  };
}
export function collideKarts(karts, now, onStarRam) {
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i];
      const b = karts[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = RACE.kartRadius * 1.72;
      if (dist > 0.01 && dist < minDist) {
        const push = (minDist - dist) / 2;
        const ux = dx / dist;
        const uy = dy / dist;
        a.x -= ux * push; a.y -= uy * push;
        b.x += ux * push; b.y += uy * push;
        a.vx -= ux * 26; a.vy -= uy * 26;
        b.vx += ux * 26; b.vy += uy * 26;
        // A starred kart rams rivals into a spin on contact.
        if (onStarRam && now !== undefined) {
          if (now < a.starUntil && !(now < b.starUntil)) onStarRam(b, a);
          else if (now < b.starUntil && !(now < a.starUntil)) onStarRam(a, b);
        }
      }
    }
  }
}
export function rankKarts(karts) {
  const sorted = [...karts].sort((a, b) => {
    if (a.finishedAt !== null && b.finishedAt !== null) return a.finishedAt - b.finishedAt;
    if (a.finishedAt !== null) return -1;
    if (b.finishedAt !== null) return 1;
    return b.progress - a.progress;
  });
  sorted.forEach((kart, i) => { kart.place = i + 1; });
  return sorted;
}
// Battle gaps in seconds for the HUD: kart ahead and kart behind.
export function battleGaps(race) {
  const player = race.karts[0];
  const sorted = race.standings;
  const idx = sorted.indexOf(player);
  const toSeconds = (gap) => Math.round(Math.abs(gap) / 205 * 10) / 10;
  return {
    ahead: idx > 0 ? { name: sorted[idx - 1].racer.name, seconds: toSeconds(sorted[idx - 1].progress - player.progress) } : null,
    behind: idx < sorted.length - 1 ? { name: sorted[idx + 1].racer.name, seconds: toSeconds(player.progress - sorted[idx + 1].progress) } : null,
  };
}

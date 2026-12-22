// Kart physics and rival AI: arcade grip model, intentional drift with a
// charge-and-release boost, one-spin hits, and racing-line followers.
import { RACERS, TUNING, RACE } from "./config.js";
import { gridSlot, nearestTrackPoint, offsetPoint, START_LINE_DISTANCE, surfaceAt, TRACK_LENGTH } from "./track.js";

export function createKarts() {
  // Grid order puts the five rivals ahead; the player starts last and hunts.
  const order = [1, 2, 3, 4, 5, 0];
  return RACERS.map((racer, i) => {
    const slot = gridSlot(order.indexOf(i));
    return {
      racer,
      isPlayer: i === 0,
      x: slot.x,
      y: slot.y,
      angle: slot.angle,
      vx: 0,
      vy: 0,
      speed: 0,
      progress: START_LINE_DISTANCE - 40 - Math.floor(order.indexOf(i) / 2) * 74 - (order.indexOf(i) % 2) * 7,
      trackIndex: nearestTrackPoint(slot.x, slot.y, 0).index,
      lap: 1,
      place: order.indexOf(i) + 1,
      item: null,
      shieldUntil: 0,
      boostUntil: 0,
      spinUntil: 0,
      spinAngle: 0,
      drifting: false,
      driftCharge: 0,
      driftDir: 0,
      finishedAt: null,
      surface: "asphalt",
      aiSeed: i * 1.7,
      itemCooldown: 2 + i,
      wobble: 0,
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
  const surf = surfaceAt(kart.x, kart.y, kart.trackIndex);
  kart.surface = surf.kind;
  kart.trackIndex = surf.near.index;

  const forwardX = Math.cos(kart.angle);
  const forwardY = Math.sin(kart.angle);
  let forwardSpeed = kart.vx * forwardX + kart.vy * forwardY;
  const lateralSpeed = -kart.vx * forwardY + kart.vy * forwardX;

  const topSpeed = boosting
    ? TUNING.boostSpeed
    : surf.kind === "grass"
      ? TUNING.grassTopSpeed
      : surf.kind === "shortcut"
        ? TUNING.shortcutTopSpeed
        : kart.isPlayer ? TUNING.playerTopSpeed : TUNING.aiTopSpeed * kart.racer.skill;

  if (!spinning) {
    if (input.throttle) forwardSpeed += TUNING.acceleration * dt;
    if (input.brake) {
      forwardSpeed -= (forwardSpeed > 12 ? TUNING.brakePower : TUNING.acceleration * 0.55) * dt;
    }
    if (!input.throttle && !input.brake) forwardSpeed -= forwardSpeed * 0.55 * dt;
    if (boosting) forwardSpeed += 380 * dt;
  } else {
    forwardSpeed -= forwardSpeed * 2.4 * dt;
    kart.spinAngle += dt * 11;
  }
  forwardSpeed = Math.max(-TUNING.reverseTopSpeed, Math.min(topSpeed, forwardSpeed));
  if (surf.kind === "grass" && forwardSpeed > TUNING.grassTopSpeed) {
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
      // Release: a charged drift pays out as a readable boost burst.
      if (kart.driftCharge > 0.55) kart.boostUntil = now + 0.55 + Math.min(0.85, kart.driftCharge * 0.5);
      kart.drifting = false;
      kart.driftCharge = 0;
    } else {
      kart.driftCharge += dt;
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
  const near = nearestTrackPoint(kart.x, kart.y, kart.trackIndex);
  kart.trackIndex = near.index;
  let delta = near.dist - ((kart.progress % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  if (delta > TRACK_LENGTH / 2) delta -= TRACK_LENGTH;
  if (delta < -TRACK_LENGTH / 2) delta += TRACK_LENGTH;
  // Only trust progress while reasonably near the loop; deep grass still counts.
  if (near.gap < 190 && Math.abs(delta) < 60) kart.progress += delta;
  kart.lap = Math.max(1, Math.min(RACE.laps, Math.floor((kart.progress - START_LINE_DISTANCE) / TRACK_LENGTH) + 1));
  if (kart.finishedAt === null && kart.progress >= START_LINE_DISTANCE + TRACK_LENGTH * RACE.laps) {
    kart.finishedAt = now;
  }
}

export function aiInput(kart, race, dt, now) {
  if (now < kart.spinUntil) return { throttle: false, brake: false, steer: 0, drift: false };
  const lookAhead = 95 + Math.abs(kart.speed) * 0.42;
  const laneWave = Math.sin(now * 0.35 + kart.aiSeed) * 13;
  const target = offsetPoint(kart.progress + lookAhead, kart.racer.lane + laneWave);
  const desired = Math.atan2(target.y - kart.y, target.x - kart.x);
  const delta = angleDelta(desired, kart.angle);
  const steer = Math.max(-1, Math.min(1, delta * 2.4));
  const sharpTurn = Math.abs(delta) > 0.62;
  // Mild rubber-banding keeps the pack in frame without deciding the race.
  const player = race.karts[0];
  const gap = kart.progress - player.progress;
  const catchUp = gap < -420 ? 1.045 : gap > 520 ? 0.965 : 1;
  kart.aiCatchUp = catchUp;
  return {
    throttle: !(sharpTurn && kart.speed > 148),
    brake: sharpTurn && kart.speed > 172,
    steer,
    drift: Math.abs(delta) > 0.48 && kart.speed > 138,
  };
}

export function collideKarts(karts) {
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
        const bump = 26;
        a.vx -= ux * bump; a.vy -= uy * bump;
        b.vx += ux * bump; b.vy += uy * bump;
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

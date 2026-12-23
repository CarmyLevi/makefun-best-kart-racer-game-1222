// Slipstream drafting: tail a rival closely and the SLIPSTREAM meter
// fills; a full meter bursts into a boost with wind lines streaming
// off the kart. Stealing the draft is the pack-racing comeback skill.
// Pure logic (no DOM) so the Node test can charge and burst a meter.
// AI karts draft too: the whole pack surges, not just the player.
export const SLIPSTREAM = {
  range: 138, // px behind the rival that still catches the draft
  minGap: 34, // closer than this is a collision, not a draft
  alignment: 0.8, // forward-dot threshold: must be roughly behind
  maxLateral: 38, // sideways offset that still counts as in the wake
  chargeSeconds: 1.15, // tailing time to fill the meter
  decayPerSecond: 0.75, // meter drain once the draft is lost
  boostSeconds: 1.05, // burst paid at a full meter
};

// The rival whose wake this kart is sitting in, or null.
export function slipstreamTarget(kart, karts) {
  if (kart.airborne || kart.finishedAt !== null) return null;
  const fx = Math.cos(kart.angle);
  const fy = Math.sin(kart.angle);
  let best = null;
  let bestDist = Infinity;
  for (const rival of karts) {
    if (rival === kart || rival.finishedAt !== null) continue;
    const dx = rival.x - kart.x;
    const dy = rival.y - kart.y;
    const dist = Math.hypot(dx, dy);
    if (dist < SLIPSTREAM.minGap || dist > SLIPSTREAM.range || dist >= bestDist) continue;
    const dot = (dx * fx + dy * fy) / dist;
    const lateral = Math.abs(-dx * fy + dy * fx);
    if (dot >= SLIPSTREAM.alignment && lateral <= SLIPSTREAM.maxLateral) {
      best = rival;
      bestDist = dist;
    }
  }
  return best;
}
// Charge or drain every kart's meter; a full meter pays the burst.
// Returns the karts that burst this step (for HUD message + events).
export function updateSlipstream(race, dt, now) {
  const burst = [];
  for (const kart of race.karts) {
    if (race.options && race.options.ghost && !kart.isPlayer) continue;
    const target = slipstreamTarget(kart, race.karts);
    kart.slipTarget = target ? target.racer.name : null;
    if (target && Math.abs(kart.speed) > 90) {
      kart.slipMeter = Math.min(1, (kart.slipMeter || 0) + dt / SLIPSTREAM.chargeSeconds);
    } else {
      kart.slipMeter = Math.max(0, (kart.slipMeter || 0) - dt * SLIPSTREAM.decayPerSecond);
    }
    if (kart.slipMeter >= 1) {
      kart.slipMeter = 0;
      kart.slipBurstUntil = now + SLIPSTREAM.boostSeconds;
      kart.boostUntil = Math.max(kart.boostUntil || 0, now + SLIPSTREAM.boostSeconds);
      race.events.push({ kind: "slipstream", kart, at: now });
      burst.push(kart);
    }
  }
  return burst;
}

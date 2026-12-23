// Ramp pads and air tricks: chevron ramps on every shortcut and one
// main straight launch a fast kart airborne; pressing SHIFT mid-air
// flips a trick, and a clean trick landing pays an AIR TRICK boost.
// Pure logic (no DOM) so the Node test can launch, trick and land.
// Every circuit carries two pads: one on its signed shortcut, one on
// the main straight, so the air-trick line is a choice, not a gate.
export const RAMP = {
  launchSpeed: 150, // minimum speed that catches air off a ramp pad
  airSeconds: 0.85, // time spent airborne after a launch
  trickBoostSeconds: 0.9, // boost paid for a clean trick landing
  padRadius: 36, // how close to the pad centre still launches
  cooldownSeconds: 2.2, // per-kart delay before the next launch
};

// True when a grounded kart is fast enough and centred on a ramp pad.
export function rampUnderKart(kart, ramps, now) {
  if (kart.airborne || now < (kart.rampCooldownUntil || 0)) return null;
  if (Math.abs(kart.speed) < RAMP.launchSpeed) return null;
  for (const ramp of ramps || []) {
    if (Math.hypot(kart.x - ramp.x, kart.y - ramp.y) <= RAMP.padRadius) return ramp;
  }
  return null;
}
// Launch: the kart leaves the ground, drift and items lock out.
export function launchKart(kart, ramp, now) {
  kart.airborne = true;
  kart.airStartedAt = now;
  kart.airUntil = now + RAMP.airSeconds;
  kart.airHeight = 0.05;
  kart.trickDone = false;
  kart.trickAt = 0;
  kart.rampCooldownUntil = now + RAMP.cooldownSeconds;
  kart.drifting = false;
  kart.driftCharge = 0;
  kart.driftTier = 0;
  kart.lastRampKind = ramp ? ramp.kind : "straight";
  return kart;
}
// SHIFT in the air flips the kart once per jump.
export function tryAirTrick(kart, now) {
  if (!kart.airborne || kart.trickDone) return false;
  kart.trickDone = true;
  kart.trickAt = now;
  return true;
}
// Height 0..1 along the jump arc; drives sprite scale and shadow gap.
export function airHeightAt(kart, now) {
  if (!kart.airborne) return 0;
  const span = Math.max(0.01, kart.airUntil - kart.airStartedAt);
  const t = Math.max(0, Math.min(1, (now - kart.airStartedAt) / span));
  return Math.sin(t * Math.PI);
}
// Advance the jump; returns "trick" / "plain" on the landing step.
export function updateAirborne(kart, now) {
  if (!kart.airborne) { kart.airHeight = 0; return null; }
  kart.airHeight = airHeightAt(kart, now);
  if (now < kart.airUntil) return null;
  kart.airborne = false;
  kart.airHeight = 0;
  const tricked = kart.trickDone;
  kart.trickDone = false;
  if (tricked) {
    kart.boostUntil = Math.max(kart.boostUntil || 0, now + RAMP.trickBoostSeconds);
    kart.lastTrickAt = now;
    return "trick";
  }
  kart.lastLandingAt = now;
  return "plain";
}

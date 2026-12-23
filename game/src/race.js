// Race orchestration v4: eight-circuit CUP, ghost time-trial with a
// recorded best-lap replay, ramp air tricks, slipstream drafting,
// 200cc and mirror options, countdown, laps, places, item traffic and
// the finish. Pure logic (no DOM) so the Node test can drive whole
// races, a whole cup and a ghost trial.
import { CUP_POINTS, RACE, SPEED_CLASSES } from "./config.js";
import { aiInput, collideKarts, createKarts, driveKart, rankKarts } from "./karts.js";
import { aiMaybeUseItem, applyHit, seededRandom, updateItemBoxes, updateProjectiles, useItem } from "./items.js";
import { updateSlipstream } from "./slipstream.js";
import { buildItemBoxes, CIRCUITS, circuitIndex, nearestTrackPointGlobal, offsetPoint, setCircuit, setMirror, START_LINE_DISTANCE, TRACK_LENGTH } from "./track.js";

export function freshCup() {
  return { active: false, index: 0, points: {}, results: [], awarded: false };
}
export function freshOptions() {
  return { cc: 150, mirror: false, ghost: false };
}
export function createRace(seed, circuitIdx, cup, options) {
  const opts = { ...freshOptions(), ...(options || {}) };
  setMirror(opts.mirror);
  if (circuitIdx !== undefined && circuitIdx !== null) setCircuit(circuitIdx);
  const karts = createKarts();
  const scale = (SPEED_CLASSES[opts.cc] || SPEED_CLASSES[150]).scale;
  for (const kart of karts) kart.ccScale = scale;
  return {
    phase: "menu", // menu -> countdown -> racing -> finished
    circuitIndex: circuitIndex(),
    selectedCircuit: circuitIndex(),
    cup: cup || freshCup(),
    options: opts,
    karts,
    boxes: buildItemBoxes(),
    projectiles: [],
    slicks: [],
    bolts: [],
    magnets: [],
    // Ghost trial: a translucent pace ghost on lap 1, then a replay
    // of your own recorded best lap to chase on every lap after.
    ghost: opts.ghost ? { x: 0, y: 0, angle: 0, progress: START_LINE_DISTANCE - 40, replay: null, trail: [], sampleAt: 0, delta: 0 } : null,
    events: [],
    random: seededRandom(seed || 7),
    elapsed: 0,
    countdown: RACE.countdownSeconds,
    message: "",
    messageUntil: 0,
    menuPulse: 0,
    standings: rankKarts(karts),
    lastPlayerLap: 1,
    beepedAt: 99,
  };
}
export function startRace(race, options) {
  const opts = options || {};
  const circuitIdx = opts.circuit !== undefined ? opts.circuit : race.selectedCircuit;
  const cup = opts.cup || race.cup || freshCup();
  const raceOptions = { ...(race.options || freshOptions()), ...(opts.options || {}) };
  const fresh = createRace(7 + circuitIdx * 13, circuitIdx, cup, raceOptions);
  Object.assign(race, fresh);
  race.selectedCircuit = circuitIdx;
  race.phase = "countdown";
  race.countdown = RACE.countdownSeconds;
  race.standings = rankKarts(race.karts);
}
export function startCup(race) {
  // GRAND CUP: all eight circuits in sequence, points every race.
  const cup = freshCup();
  cup.active = true;
  cup.index = 0;
  startRace(race, { circuit: 0, cup, options: { ghost: false } });
  race.message = "CUP RACE 1/" + CIRCUITS.length;
  race.messageUntil = 2;
}
// Ghost time-trial: you alone against the ghost on the picked circuit.
export function startGhostTrial(race) {
  startRace(race, { circuit: race.selectedCircuit, cup: freshCup(), options: { ghost: true } });
  race.message = "GHOST TRIAL";
  race.messageUntil = 2;
}
export function cupStandings(cup) {
  return Object.entries(cup.points)
    .map(([name, points]) => ({ name, points }))
    .sort((a, b) => b.points - a.points);
}
export function awardCupPoints(race) {
  if (!race.cup.active || race.cup.awarded) return cupStandings(race.cup);
  race.cup.awarded = true;
  for (const kart of race.standings) {
    const pts = CUP_POINTS[kart.place - 1] || 0;
    race.cup.points[kart.racer.name] = (race.cup.points[kart.racer.name] || 0) + pts;
  }
  race.cup.results.push({
    circuit: CIRCUITS[race.circuitIndex].name,
    winner: race.standings[0].racer.name,
    playerPlace: race.karts[0].place,
  });
  return cupStandings(race.cup);
}
// After a cup race: next circuit, or the cup is complete after race 8.
export function advanceCup(race) {
  if (!race.cup.active) return false;
  awardCupPoints(race);
  if (race.cup.index >= CIRCUITS.length - 1) return false;
  race.cup.index += 1;
  race.cup.awarded = false;
  startRace(race, { circuit: race.cup.index, cup: race.cup });
  return true;
}
// Ghost trial engine: lap 1 the ghost runs a steady racing-line pace;
// your lap is recorded every 0.1s and replayed as the ghost after, so
// you literally race your own best lap. Delta is in seconds.
export function updateGhost(race, dt, now) {
  const ghost = race.ghost;
  const player = race.karts[0];
  if (now >= ghost.sampleAt) {
    ghost.trail.push({ t: now - player.lapStartedAt, x: player.x, y: player.y, angle: player.angle });
    ghost.sampleAt = now + 0.1;
  }
  if (ghost.replay && ghost.replay.length) {
    const lapTime = now - player.lapStartedAt;
    let frame = ghost.replay[ghost.replay.length - 1];
    for (const sample of ghost.replay) {
      if (sample.t >= lapTime) { frame = sample; break; }
    }
    ghost.x = frame.x; ghost.y = frame.y; ghost.angle = frame.angle;
    const lapBase = START_LINE_DISTANCE + TRACK_LENGTH * (player.lap - 1);
    ghost.progress = lapBase + ((nearestTrackPointGlobal(frame.x, frame.y).dist - START_LINE_DISTANCE + TRACK_LENGTH) % TRACK_LENGTH);
  } else {
    ghost.progress += 196 * (race.options.cc === 200 ? 1.18 : 1) * dt;
    const p = offsetPoint(ghost.progress, -12);
    ghost.x = p.x; ghost.y = p.y; ghost.angle = p.angle;
  }
  ghost.delta = Math.round((ghost.progress - player.progress) / 205 * 10) / 10;
  return ghost;
}
// Called when the player crosses the line in a trial: the finished
// lap becomes the replay ghost for the next lap.
export function bankGhostLap(race) {
  if (!race.ghost || race.ghost.trail.length < 20) return false;
  race.ghost.replay = race.ghost.trail;
  race.ghost.trail = [];
  return true;
}
export function stepRace(race, playerInput, dt) {
  race.menuPulse += dt;
  if (race.phase === "menu" || race.phase === "finished") return;
  if (race.phase === "countdown") {
    race.countdown -= dt;
    if (race.countdown <= 0) {
      race.phase = "racing";
      race.message = "GO!";
      race.messageUntil = race.elapsed + 1.1;
      for (const kart of race.karts) kart.lapStartedAt = 0;
    }
    return;
  }
  race.elapsed += dt;
  const now = race.elapsed;
  for (const kart of race.karts) {
    if (race.options.ghost && !kart.isPlayer) continue; // solo trial
    const input = kart.isPlayer ? playerInput : aiInput(kart, race, dt, now);
    if (!kart.isPlayer) aiMaybeUseItem(race, kart, dt, now);
    driveKart(kart, input, dt, now);
  }
  if (race.ghost) updateGhost(race, dt, now);
  // Slipstream drafting charges behind rivals and bursts into boost;
  // a clean air-trick landing toasts its boost for the player.
  updateSlipstream(race, dt, now);
  const me = race.karts[0];
  if (Math.abs(me.lastTrickAt - now) < dt * 1.5) {
    race.message = "AIR TRICK +BOOST!";
    race.messageUntil = now + 1.6;
    race.events.push({ kind: "airtrick", kart: me, at: now });
  } else if (race.events.some((e) => e.kind === "slipstream" && e.kart.isPlayer && Math.abs(e.at - now) < dt * 1.5)) {
    race.message = "SLIPSTREAM BOOST!";
    race.messageUntil = now + 1.6;
  }
  race.bolts = (race.bolts || []).filter((bolt) => now - bolt.bornAt < 0.45);
  race.magnets = (race.magnets || []).filter((m) => now - m.bornAt < 1.2);
  collideKarts(race.karts, now, (victim) => applyHit(race, victim, "star", now));
  updateItemBoxes(race, now);
  updateProjectiles(race, dt, now);
  race.standings = rankKarts(race.karts);
  const player = race.karts[0];
  if (race.options.ghost) {
    player.place = 1;
    race.standings = [player];
  }
  if (player.lap > race.lastPlayerLap) {
    bankGhostLap(race);
    race.lastPlayerLap = player.lap;
    race.message = player.lap >= RACE.laps ? "FINAL LAP!" : "LAP " + player.lap + "!";
    race.messageUntil = now + 1.6;
    race.events.push({ kind: "lap", kart: player, at: now });
  }
  if (player.finishedAt !== null && race.phase === "racing") {
    race.phase = "finished";
    race.message = "";
    awardCupPoints(race);
    race.events.push({ kind: "finish", kart: player, at: now });
  }
}
export function playerUseItem(race) {
  if (race.phase !== "racing") return false;
  return useItem(race, race.karts[0], race.elapsed);
}
export function raceSummary(race) {
  return race.standings.map((kart) => ({
    name: kart.racer.name,
    place: kart.place,
    lap: kart.lap,
    progress: Math.round(kart.progress),
    finishedAt: kart.finishedAt === null ? null : Math.round(kart.finishedAt * 10) / 10,
    bestLap: kart.bestLapTime === null ? null : Math.round(kart.bestLapTime * 10) / 10,
  }));
}
export { TRACK_LENGTH };

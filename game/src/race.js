// Race orchestration v2: circuit choice, three-race CUP mode with points,
// countdown, laps, places, item traffic and the finish. Pure logic
// (no DOM) so the Node test can drive whole races and a whole cup.
import { CUP_POINTS, RACE } from "./config.js";
import { aiInput, collideKarts, createKarts, driveKart, rankKarts } from "./karts.js";
import { aiMaybeUseItem, applyHit, seededRandom, updateItemBoxes, updateProjectiles, useItem } from "./items.js";
import { buildItemBoxes, CIRCUITS, circuitIndex, setCircuit, TRACK_LENGTH } from "./track.js";

export function freshCup() {
  return { active: false, index: 0, points: {}, results: [], awarded: false };
}
export function createRace(seed, circuitIdx, cup) {
  if (circuitIdx !== undefined && circuitIdx !== null) setCircuit(circuitIdx);
  const karts = createKarts();
  return {
    phase: "menu", // menu -> countdown -> racing -> finished
    circuitIndex: circuitIndex(),
    selectedCircuit: circuitIndex(),
    cup: cup || freshCup(),
    karts,
    boxes: buildItemBoxes(),
    projectiles: [],
    slicks: [],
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
  const fresh = createRace(7 + circuitIdx * 13, circuitIdx, cup);
  Object.assign(race, fresh);
  race.selectedCircuit = circuitIdx;
  race.phase = "countdown";
  race.countdown = RACE.countdownSeconds;
  race.standings = rankKarts(race.karts);
}
export function startCup(race) {
  // CUP: Reef Coast -> Ember Caldera -> Neon Terraces, points each race.
  const cup = freshCup();
  cup.active = true;
  cup.index = 0;
  startRace(race, { circuit: 0, cup });
  race.message = "CUP RACE 1/3";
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
// After a cup race: next circuit, or the cup is complete after race 3.
export function advanceCup(race) {
  if (!race.cup.active) return false;
  awardCupPoints(race);
  if (race.cup.index >= CIRCUITS.length - 1) return false;
  race.cup.index += 1;
  race.cup.awarded = false;
  startRace(race, { circuit: race.cup.index, cup: race.cup });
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
    const input = kart.isPlayer ? playerInput : aiInput(kart, race, dt, now);
    if (!kart.isPlayer) aiMaybeUseItem(race, kart, dt, now);
    driveKart(kart, input, dt, now);
  }
  collideKarts(race.karts, now, (victim) => applyHit(race, victim, "star", now));
  updateItemBoxes(race, now);
  updateProjectiles(race, dt, now);
  race.standings = rankKarts(race.karts);
  const player = race.karts[0];
  if (player.lap > race.lastPlayerLap) {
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

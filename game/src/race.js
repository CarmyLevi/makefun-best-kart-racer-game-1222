// Race orchestration: countdown, laps, places, item traffic and the
// finish. Pure logic (no DOM) so the Node test can drive whole races.
import { RACE } from "./config.js";
import { aiInput, collideKarts, createKarts, driveKart, rankKarts } from "./karts.js";
import { aiMaybeUseItem, seededRandom, updateItemBoxes, updateProjectiles, useItem } from "./items.js";
import { buildItemBoxes, TRACK_LENGTH } from "./track.js";

export function createRace(seed) {
  const karts = createKarts();
  const race = {
    phase: "menu", // menu -> countdown -> racing -> finished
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
  return race;
}

export function startRace(race) {
  const fresh = createRace(7);
  Object.assign(race, fresh);
  race.phase = "countdown";
  race.countdown = RACE.countdownSeconds;
  race.standings = rankKarts(race.karts);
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
  collideKarts(race.karts);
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
  }));
}

export { TRACK_LENGTH };

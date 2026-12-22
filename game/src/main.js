// Browser shell: canvas, frame loop, menu/countdown/race/results flow,
// sound cues from race events, and ?shot= staging for screenshots.
import { createAudio } from "./audio.js";
import { drawCountdown, drawHud, drawMenu, drawResults } from "./hud.js";
import { createInput } from "./input.js";
import { createRace, playerUseItem, startRace, stepRace } from "./race.js";
import { drawWorld } from "./render.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const race = createRace(Number(params.get("seed") || 7));
const audio = createAudio();
let paused = false;
let lastBeepSecond = 99;

if (shot) {
  stageShot(race, shot);
  document.getElementById("hint").style.display = "none";
  canvas.style.borderRadius = "0";
}

const input = createInput(canvas, {
  onUseItem() {
    audio.unlock();
    if (playerUseItem(race)) audio.boost();
  },
  onPause() {
    if (race.phase === "racing") paused = !paused;
  },
  onRestart() {
    if (!shot) {
      startRace(race);
      paused = false;
      lastBeepSecond = 99;
    }
  },
  onConfirm() {
    audio.unlock();
    if (race.phase === "menu" || race.phase === "finished") startRace(race);
  },
  onMute() { audio.toggleMute(); },
  onClick(x, y) {
    audio.unlock();
    if (race.phase === "menu") {
      if (x > 470 && x < 810 && y > 610 && y < 694) startRace(race);
      return;
    }
    if (race.phase === "finished") {
      if (x > 470 && x < 810 && y > 612 && y < 694) startRace(race);
      return;
    }
    if (playerUseItem(race)) audio.boost();
  },
});

function drainEvents() {
  for (const event of race.events.splice(0)) {
    if (event.kind === "pickup" && event.kart.isPlayer) audio.pickup();
    if (event.kind === "spin" && event.kart.isPlayer) audio.spin();
    if (event.kind === "blocked" && event.kart.isPlayer) audio.blocked();
    if (event.kind === "lap") audio.lap();
    if (event.kind === "finish") audio.fanfare();
    if (event.kind === "use" && event.item === "turbo" && event.kart.isPlayer) audio.boost();
  }
}

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!shot && !paused) {
    // Fixed substeps keep kart physics stable on slow frames.
    const steps = Math.max(1, Math.round(dt / (1 / 120)));
    for (let i = 0; i < steps; i++) stepRace(race, input, dt / steps);
    if (race.phase === "countdown") {
      const second = Math.ceil(race.countdown);
      if (second !== lastBeepSecond && second >= 0) {
        lastBeepSecond = second;
        audio.beep(second === 0);
      }
    }
    drainEvents();
  } else if (race.phase === "menu") {
    race.menuPulse += dt;
  }

  const now = shot ? race.elapsed + 0.35 : race.elapsed;
  drawWorld(ctx, race, now);
  if (race.phase === "menu") {
    drawMenu(ctx, race);
  } else {
    drawHud(ctx, race, now);
    if (race.phase === "countdown") drawCountdown(ctx, race);
    if (race.phase === "finished") drawResults(ctx, race);
    if (paused) {
      ctx.fillStyle = "rgba(6,24,43,0.55)";
      ctx.fillRect(0, 0, 1280, 800);
      ctx.fillStyle = "#fff";
      ctx.font = "900 64px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", 640, 400);
      ctx.font = "700 24px system-ui, sans-serif";
      ctx.fillText("Press P to resume", 640, 446);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

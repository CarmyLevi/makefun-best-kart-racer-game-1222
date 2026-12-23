// Browser shell v2: canvas, frame loop, circuit/cup menu flow, sound
// cues from race events, and ?shot= staging for screenshots.
import { createAudio } from "./audio.js";
import { drawCountdown, drawHud, drawMenu, drawResults } from "./hud.js";
import { createInput } from "./input.js";
import { advanceCup, createRace, playerUseItem, startCup, startRace, stepRace } from "./race.js";
import { drawWorld } from "./render.js";
import { stageShot } from "./shots.js";
import { setCircuit } from "./track.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const race = createRace(Number(params.get("seed") || 7), 0);
const audio = createAudio();
let paused = false;
let lastBeepSecond = 99;

if (shot) {
  stageShot(race, shot);
  document.getElementById("hint").style.display = "none";
  canvas.style.borderRadius = "0";
}
function beginRace() {
  startRace(race, { circuit: race.selectedCircuit });
  paused = false;
  lastBeepSecond = 99;
}
function beginCup() {
  audio.unlock();
  startCup(race);
  paused = false;
  lastBeepSecond = 99;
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
    if (!shot) beginRace();
  },
  onConfirm() {
    audio.unlock();
    if (race.phase === "menu") beginRace();
    else if (race.phase === "finished" && !advanceCup(race)) beginRace();
  },
  onMute() { audio.toggleMute(); },
  onSelectCircuit(index) {
    if (race.phase === "menu" && !shot) {
      race.selectedCircuit = index;
      setCircuit(index);
      const fresh = createRace(7, index);
      fresh.selectedCircuit = index;
      Object.assign(race, fresh);
      audio.click();
    }
  },
  onStartCup() {
    if (race.phase === "menu" && !shot) beginCup();
  },
  onClick(x, y) {
    audio.unlock();
    if (shot) return;
    if (race.phase === "menu") {
      for (let i = 0; i < 3; i++) {
        const cx = 232 + i * 284;
        if (x > cx && x < cx + 268 && y > 182 && y < 340) {
          race.selectedCircuit = i;
          setCircuit(i);
          const fresh = createRace(7, i);
          fresh.selectedCircuit = i;
          Object.assign(race, fresh);
          audio.click();
          return;
        }
      }
      if (x > 320 && x < 620 && y > 630 && y < 694) beginRace();
      else if (x > 670 && x < 970 && y > 630 && y < 694) beginCup();
      return;
    }
    if (race.phase === "finished") {
      if (x > 470 && x < 810 && y > 656 && y < 712) {
        if (!advanceCup(race)) beginRace();
      }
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
    if (event.kind === "use" && event.kart.isPlayer) audio.boost();
  }
}
let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!shot && !paused) {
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

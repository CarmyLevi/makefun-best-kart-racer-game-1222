// Browser shell v4: canvas, frame loop, codex menu flow (eight
// circuits, cup ×8, ghost trial, 200cc, mirror), sound cues for
// air tricks and slipstream bursts, ?shot= screenshot staging.
import { createAudio } from "./audio.js";
import { drawCountdown, drawHud, drawMenu, drawResults } from "./hud.js";
import { createInput } from "./input.js";
import { advanceCup, createRace, playerUseItem, startCup, startGhostTrial, startRace, stepRace } from "./race.js";
import { drawWorld } from "./render.js";
import { stageShot } from "./shots.js";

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
function beginGhost() {
  audio.unlock();
  startGhostTrial(race);
  paused = false;
  lastBeepSecond = 99;
}
function refreshMenu() {
  const options = { ...race.options };
  const fresh = createRace(7, race.selectedCircuit, undefined, options);
  fresh.selectedCircuit = race.selectedCircuit;
  Object.assign(race, fresh);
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
      refreshMenu();
      audio.click();
    }
  },
  onStartCup() {
    if (race.phase === "menu" && !shot) beginCup();
  },
  onStartGhost() {
    if (race.phase === "menu" && !shot) beginGhost();
  },
  onToggleCc() {
    if (race.phase === "menu" && !shot) {
      race.options.cc = race.options.cc === 200 ? 150 : 200;
      refreshMenu();
      audio.click();
    }
  },
  onToggleMirror() {
    if (race.phase === "menu" && !shot) {
      race.options.mirror = !race.options.mirror;
      refreshMenu();
      audio.click();
    }
  },
  onClick(x, y) {
    audio.unlock();
    if (shot) return;
    if (race.phase === "menu") {
      for (let i = 0; i < 8; i++) {
        const cx = 92 + (i % 4) * 282;
        const cy = 124 + Math.floor(i / 4) * 116;
        if (x > cx && x < cx + 268 && y > cy && y < cy + 106) {
          race.selectedCircuit = i;
          refreshMenu();
          audio.click();
          return;
        }
      }
      if (y > 652 && y < 712) {
        if (x > 160 && x < 460) beginRace();
        else if (x > 490 && x < 790) beginCup();
        else if (x > 820 && x < 1120) beginGhost();
      }
      return;
    }
    if (race.phase === "finished") {
      if (x > 470 && x < 810 && y > 692 && y < 746) {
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

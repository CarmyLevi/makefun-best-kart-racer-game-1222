// HUD and overlays: lap, position, timer, item slot, live standings,
// countdown, start menu with the item gallery, and the results podium.
import { COLORS, ITEMS, ITEM_ORDER, RACE, formatRaceTime, ordinal } from "./config.js";
import { roundRect } from "./render.js";

function panel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawHud(ctx, race, now) {
  const player = race.karts[0];
  // Lap / position / time, big enough to read at thumbnail size.
  panel(ctx, 18, 16, 392, 86);
  ctx.textAlign = "left";
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillText("LAP", 38, 44);
  ctx.fillText("POSITION", 150, 44);
  ctx.fillText("TIME", 292, 44);
  ctx.fillStyle = "#fff";
  ctx.font = "900 42px system-ui, sans-serif";
  ctx.fillText(player.lap + "/" + RACE.laps, 36, 90);
  ctx.fillStyle = "#ffd60a";
  ctx.fillText(ordinal(player.place), 148, 90);
  ctx.fillStyle = "#fff";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText(formatRaceTime(race.elapsed), 288, 88);

  // Live standings with colour dots.
  panel(ctx, 1044, 16, 218, 182);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText("STANDINGS", 1062, 42);
  race.standings.forEach((kart, i) => {
    const y = 68 + i * 22;
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(1072, y - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kart.isPlayer ? "#ffd60a" : "#fff";
    ctx.font = (kart.isPlayer ? "900" : "700") + " 18px system-ui, sans-serif";
    ctx.fillText((i + 1) + ". " + kart.racer.name, 1088, y);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(kart.finishedAt !== null ? "FIN" : "L" + kart.lap, 1246, y);
    ctx.textAlign = "left";
  });

  // Item slot: icon, name, and the key that fires it.
  panel(ctx, 18, 664, 300, 118);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillText("ITEM  [E / CLICK]", 38, 694);
  if (player.item) {
    const item = ITEMS[player.item];
    ctx.fillStyle = item.color;
    roundRect(ctx, 38, 706, 58, 58, 13);
    ctx.fill();
    ctx.fillStyle = "#14213d";
    ctx.font = "900 36px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(item.icon, 67, 747);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText(item.label, 112, 738);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText(item.blurb, 112, 760);
  } else {
    ctx.fillStyle = "#5b7a99";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText("— EMPTY —", 38, 742);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Drive through a ★ crate", 38, 766);
  }
  ctx.textAlign = "right";
  if (player.drifting) {
    ctx.fillStyle = player.driftCharge > 0.9 ? "#4cc9f0" : "#ffd60a";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.fillText(player.driftCharge > 0.9 ? "DRIFT READY!" : "DRIFTING…", 302, 694);
  } else if (now < player.boostUntil) {
    ctx.fillStyle = "#ff8500";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.fillText("▲ BOOST!", 302, 694);
  } else if (now < player.shieldUntil) {
    ctx.fillStyle = "#8ecae6";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.fillText("◎ BUBBLE UP", 302, 694);
  }
  ctx.textAlign = "left";

  // Speed + controls.
  panel(ctx, 946, 688, 316, 94);
  ctx.fillStyle = "#fff";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(Math.round(Math.abs(player.speed) * 0.9) + "", 1150, 740);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.fillText("km/h", 1242, 740);
  ctx.textAlign = "left";
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText("WASD drive · SHIFT drift · E item", 966, 766);

  if (race.message && now < race.messageUntil) {
    ctx.save();
    ctx.translate(640, 404);
    ctx.font = "900 54px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#0a2540";
    ctx.strokeText(race.message, 0, 0);
    ctx.fillStyle = "#ffd60a";
    ctx.fillText(race.message, 0, 0);
    ctx.restore();
  }
}

export function drawCountdown(ctx, race) {
  const left = race.countdown;
  const text = left > 0.2 ? String(Math.ceil(left)) : "GO!";
  ctx.save();
  ctx.translate(640, 360);
  ctx.font = "900 150px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 18;
  ctx.strokeStyle = "#0a2540";
  ctx.strokeText(text, 0, 50);
  ctx.fillStyle = text === "GO!" ? "#06d6a0" : "#ffd60a";
  ctx.fillText(text, 0, 50);
  ctx.font = "800 26px system-ui, sans-serif";
  ctx.fillStyle = "#fff";
  ctx.strokeText("5 LAPS · 6 KARTS · FIND THE SHORTCUT", 0, 112);
  ctx.fillText("5 LAPS · 6 KARTS · FIND THE SHORTCUT", 0, 112);
  ctx.restore();
}

export function drawMenu(ctx, race) {
  ctx.fillStyle = "rgba(6, 24, 43, 0.72)";
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 290, 92, 700, 616);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 58px system-ui, sans-serif";
  ctx.fillText("RIMBA REEF", 640, 176);
  ctx.fillStyle = "#fff";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText("GRAND PRIX", 640, 224);
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "600 21px system-ui, sans-serif";
  ctx.fillText("Six karts · five laps · one sandy shortcut past the S-bend.", 640, 262);
  ctx.fillText("You start last. Drift the hairpin, grab ★ crates, come back.", 640, 292);

  // Item gallery: every pickup named before the race starts.
  ITEM_ORDER.forEach((id, i) => {
    const item = ITEMS[id];
    const x = 356 + i * 152;
    ctx.fillStyle = item.color;
    roundRect(ctx, x, 330, 128, 104, 16);
    ctx.fill();
    ctx.fillStyle = "#14213d";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.fillText(item.icon, x + 64, 384);
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.fillText(item.label, x + 64, 416);
  });
  ctx.fillStyle = "#fff";
  ctx.font = "700 21px system-ui, sans-serif";
  ctx.fillText("W A S D / ←↑↓→  drive        SHIFT  drift (release = boost)", 640, 492);
  ctx.fillText("E or CLICK  use item        P  pause        R  restart", 640, 528);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText("Grass is slow, kerbs rumble, the shortcut sand is fast.", 640, 564);
  ctx.fillText("A coconut or kelp slick spins a kart exactly once.", 640, 592);

  const pulse = 1 + Math.sin(race.menuPulse * 5) * 0.02;
  ctx.save();
  ctx.translate(640, 652);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -170, -32, 340, 64, 18);
  ctx.fillStyle = "#06d6a0";
  ctx.fill();
  ctx.fillStyle = "#06351f";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("▶  START RACE", 0, 11);
  ctx.restore();
}

export function drawResults(ctx, race) {
  ctx.fillStyle = "rgba(6, 24, 43, 0.66)";
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 340, 84, 600, 632);
  const player = race.karts[0];
  const won = player.place === 1;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 64px system-ui, sans-serif";
  ctx.fillText(won ? "🏆 YOU WIN!" : ordinal(player.place) + " PLACE", 640, 168);
  ctx.fillStyle = "#fff";
  ctx.font = "700 24px system-ui, sans-serif";
  ctx.fillText(
    won ? "First across the line at Rimba Reef." : "The reef keeps its crown this time — run it back.",
    640, 208,
  );
  race.standings.forEach((kart, i) => {
    const y = 262 + i * 58;
    if (kart.isPlayer) {
      roundRect(ctx, 386, y - 38, 508, 50, 13);
      ctx.fillStyle = "rgba(255,214,10,0.22)";
      ctx.fill();
    }
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(428, y - 13, 15, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = "900 28px system-ui, sans-serif";
    ctx.fillText((i + 1) + ".  " + kart.racer.name, 460, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "700 25px system-ui, sans-serif";
    const time = kart.finishedAt !== null ? formatRaceTime(kart.finishedAt) : "+" + Math.max(1, Math.round((race.standings[0].progress - kart.progress) / 290)) + "s";
    ctx.fillText(time, 886, y);
    ctx.textAlign = "center";
  });
  ctx.fillStyle = "#06d6a0";
  roundRect(ctx, 470, 622, 340, 62, 18);
  ctx.fill();
  ctx.fillStyle = "#06351f";
  ctx.font = "900 27px system-ui, sans-serif";
  ctx.fillText("↻  RACE AGAIN  [R]", 640, 662);
}

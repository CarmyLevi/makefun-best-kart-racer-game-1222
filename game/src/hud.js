// HUD and overlays v2: lap/position/time/best-lap, eight-kart standings,
// live minimap with battle gaps, item slot, three-circuit + CUP menu,
// countdown, and results with cup points podium.
import { COLORS, ITEMS, ITEM_ORDER, RACE, formatRaceTime, ordinal } from "./config.js";
import { battleGaps } from "./karts.js";
import { cupStandings } from "./race.js";
import { roundRect } from "./render.js";
import { buildCenterline, CENTERLINE, CIRCUITS } from "./track.js";

function panel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
}
export function drawMinimap(ctx, race, x, y, w, h) {
  const pts = CENTERLINE.points;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 6) {
    const px = x + (pts[i].x / 1280) * w;
    const py = y + (pts[i].y / 800) * h;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  for (const kart of race.karts) {
    const px = x + (kart.x / 1280) * w;
    const py = y + (kart.y / 800) * h;
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(px, py, kart.isPlayer ? 7 : 5, 0, Math.PI * 2); ctx.fill();
    if (kart.isPlayer) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }
  ctx.restore();
}
export function drawHud(ctx, race, now) {
  const player = race.karts[0];
  const circuit = CIRCUITS[race.circuitIndex];
  panel(ctx, 18, 16, 500, 96);
  ctx.textAlign = "left";
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText("LAP", 38, 42);
  ctx.fillText("POSITION", 136, 42);
  ctx.fillText("TIME", 272, 42);
  ctx.fillText("BEST LAP", 404, 42);
  ctx.fillStyle = "#fff";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText(player.lap + "/" + RACE.laps, 36, 90);
  ctx.fillStyle = "#ffd60a";
  ctx.fillText(ordinal(player.place), 134, 90);
  ctx.fillStyle = "#fff";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText(formatRaceTime(race.elapsed), 270, 88);
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillStyle = "#06d6a0";
  ctx.fillText(player.bestLapTime ? formatRaceTime(player.bestLapTime) : "--.-", 402, 87);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText(circuit.name + (race.cup.active ? " · CUP RACE " + (race.cup.index + 1) + "/3" : " · SINGLE RACE"), 38, 108);

  // Eight-kart live standings.
  panel(ctx, 1044, 16, 218, 226);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText("STANDINGS · 8 KARTS", 1062, 42);
  race.standings.forEach((kart, i) => {
    const y = 68 + i * 21;
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(1072, y - 6, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kart.isPlayer ? "#ffd60a" : "#fff";
    ctx.font = (kart.isPlayer ? "900" : "700") + " 17px system-ui, sans-serif";
    ctx.fillText((i + 1) + ". " + kart.racer.name, 1088, y);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "700 13px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(kart.finishedAt !== null ? "FIN" : "L" + kart.lap, 1246, y);
    ctx.textAlign = "left";
  });

  // Item slot.
  panel(ctx, 18, 664, 300, 118);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 16px system-ui, sans-serif";
  ctx.fillText("ITEM [E]", 38, 694);
  if (player.item) {
    const item = ITEMS[player.item];
    ctx.fillStyle = item.color;
    roundRect(ctx, 38, 706, 58, 58, 13);
    ctx.fill();
    ctx.fillStyle = "#14213d";
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(item.icon, 67, 747);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = "900 29px system-ui, sans-serif";
    ctx.fillText(item.label, 112, 738);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillText(item.blurb, 112, 760);
  } else {
    ctx.fillStyle = "#5b7a99";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText("— EMPTY —", 38, 742);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("Drive through a ★ orb", 38, 766);
  }
  ctx.textAlign = "right";
  if (now < player.starUntil) {
    ctx.fillStyle = "#ffe45e";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.fillText("★ STAR POWER!", 302, 694);
  } else if (player.drifting) {
    const tier = player.driftTier || 0;
    ctx.fillStyle = tier >= 2 ? "#ff8500" : tier === 1 ? "#4cc9f0" : "#ffd60a";
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.fillText(tier >= 2 ? "SUPER TURBO!" : tier === 1 ? "MINI-TURBO!" : "DRIFTING…", 302, 694);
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

  // Minimap + battle gaps, bottom centre.
  panel(ctx, 332, 664, 300, 118);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 14px system-ui, sans-serif";
  ctx.fillText("MINIMAP", 348, 688);
  drawMinimap(ctx, race, 344, 694, 170, 80);
  const gaps = battleGaps(race);
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillStyle = "#ef476f";
  ctx.fillText(gaps.ahead ? "▲ " + gaps.ahead.name + " +" + gaps.ahead.seconds.toFixed(1) + "s" : "▲ LEADING!", 524, 722);
  ctx.fillStyle = "#06d6a0";
  ctx.fillText(gaps.behind ? "▼ " + gaps.behind.name + " -" + gaps.behind.seconds.toFixed(1) + "s" : "▼ LAST KART", 524, 748);
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText("battle gap", 524, 770);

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
  const sub = "5 LAPS · 8 KARTS · " + CIRCUITS[race.circuitIndex].name;
  ctx.strokeText(sub, 0, 112);
  ctx.fillText(sub, 0, 112);
  ctx.restore();
}
function drawCircuitCard(ctx, circuit, x, y, selected) {
  roundRect(ctx, x, y, 268, 158, 16);
  ctx.fillStyle = selected ? "rgba(255,214,10,0.28)" : "rgba(255,255,255,0.10)";
  ctx.fill();
  ctx.strokeStyle = selected ? "#ffd60a" : "rgba(255,255,255,0.4)";
  ctx.lineWidth = selected ? 5 : 2;
  ctx.stroke();
  const line = buildCenterline(circuit);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < line.points.length; i += 8) {
    const px = x + 24 + (line.points[i].x / 1280) * 220;
    const py = y + 14 + (line.points[i].y / 800) * 86;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = circuit.theme.accent;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillText(circuit.short, x + 134, y + 126);
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.fillText(circuit.tagline, x + 134, y + 147);
}
export function drawMenu(ctx, race) {
  ctx.fillStyle = "rgba(6, 24, 43, 0.74)";
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 190, 56, 900, 688);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 54px system-ui, sans-serif";
  ctx.fillText("RIMBA REEF GRAND PRIX", 640, 126);
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "700 21px system-ui, sans-serif";
  ctx.fillText("8 karts · 5 laps · 3 circuits · drift mini-turbo · comeback items", 640, 160);
  CIRCUITS.forEach((circuit, i) => {
    drawCircuitCard(ctx, circuit, 232 + i * 284, 182, race.selectedCircuit === i);
  });
  ctx.fillStyle = "#8ecae6";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText("Pick a circuit [1/2/3] — or race all three for the CUP [C]", 640, 368);
  // Six-item gallery.
  ITEM_ORDER.forEach((id, i) => {
    const item = ITEMS[id];
    const x = 240 + i * 136;
    ctx.fillStyle = item.color;
    roundRect(ctx, x, 388, 120, 92, 14);
    ctx.fill();
    ctx.fillStyle = "#14213d";
    ctx.font = "900 38px system-ui, sans-serif";
    ctx.fillText(item.icon, x + 60, 436);
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.fillText(item.label, x + 60, 464);
  });
  ctx.fillStyle = "#fff";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("W A S D / arrows drive · SHIFT drift: blue = mini-turbo, orange = super", 640, 522);
  ctx.fillText("E or CLICK use item · P pause · R restart · M mute", 640, 554);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "600 17px system-ui, sans-serif";
  ctx.fillText("Trailing? ★ orbs pay out ROCKET and STAR. Leader gets defence.", 640, 588);
  const pulse = 1 + Math.sin(race.menuPulse * 5) * 0.02;
  ctx.save();
  ctx.translate(470, 662);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -150, -32, 300, 64, 18);
  ctx.fillStyle = "#06d6a0";
  ctx.fill();
  ctx.fillStyle = "#06351f";
  ctx.font = "900 28px system-ui, sans-serif";
  ctx.fillText("▶  START RACE", 0, 10);
  ctx.restore();
  ctx.save();
  ctx.translate(820, 662);
  roundRect(ctx, -150, -32, 300, 64, 18);
  ctx.fillStyle = "#ffd60a";
  ctx.fill();
  ctx.fillStyle = "#4a3200";
  ctx.font = "900 28px system-ui, sans-serif";
  ctx.fillText("🏆  START CUP", 0, 10);
  ctx.restore();
}
export function drawResults(ctx, race) {
  ctx.fillStyle = "rgba(6, 24, 43, 0.68)";
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 300, 64, 680, 672);
  const player = race.karts[0];
  const won = player.place === 1;
  const cupDone = race.cup.active && race.cup.index >= 2;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 56px system-ui, sans-serif";
  ctx.fillText(cupDone ? "🏆 CUP FINAL" : won ? "🏆 YOU WIN!" : ordinal(player.place) + " PLACE", 640, 138);
  ctx.fillStyle = "#fff";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText(
    CIRCUITS[race.circuitIndex].name + (race.cup.active ? " · Cup race " + (race.cup.index + 1) + "/3" : "") +
      (player.bestLapTime ? " · your best lap " + formatRaceTime(player.bestLapTime) : ""),
    640, 174,
  );
  race.standings.forEach((kart, i) => {
    const y = 218 + i * 42;
    if (kart.isPlayer) {
      roundRect(ctx, 348, y - 30, 584, 38, 11);
      ctx.fillStyle = "rgba(255,214,10,0.22)";
      ctx.fill();
    }
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(388, y - 10, 13, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText((i + 1) + ".  " + kart.racer.name, 416, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "700 22px system-ui, sans-serif";
    const time = kart.finishedAt !== null ? formatRaceTime(kart.finishedAt) : "+" + Math.max(1, Math.round((race.standings[0].progress - kart.progress) / 290)) + "s";
    ctx.fillText(time, 900, y);
    ctx.textAlign = "center";
  });
  if (race.cup.active) {
    const table = cupStandings(race.cup);
    ctx.fillStyle = "#ffd60a";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText("CUP POINTS", 640, 578);
    ctx.font = "800 20px system-ui, sans-serif";
    ctx.fillStyle = "#fff";
    const line = table.slice(0, 4).map((row, i) => (i + 1) + ". " + row.name + " " + row.points).join("   ");
    const line2 = table.slice(4).map((row, i) => (i + 5) + ". " + row.name + " " + row.points).join("   ");
    ctx.fillText(line, 640, 608);
    if (line2) ctx.fillText(line2, 640, 636);
  }
  ctx.fillStyle = "#06d6a0";
  roundRect(ctx, 470, 656, 340, 56, 16);
  ctx.fill();
  ctx.fillStyle = "#06351f";
  ctx.font = "900 25px system-ui, sans-serif";
  ctx.fillText(race.cup.active && !cupDone ? "▶  NEXT CUP RACE" : "↻  RACE AGAIN  [R]", 640, 692);
}

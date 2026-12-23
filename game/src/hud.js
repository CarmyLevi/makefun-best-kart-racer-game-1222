// HUD and overlays v3: lap/position/time/best-lap, twelve-kart
// standings, live minimap with battle gaps, item slot, codex menu
// (six circuits, eight items, twelve karts, cup/ghost/200cc/mirror),
// countdown, and results with cup points podium.
import { COLORS, ITEMS, ITEM_ORDER, RACERS, RACE, formatRaceTime, ordinal } from "./config.js";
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
  const visible = race.options && race.options.ghost ? [race.karts[0]] : race.karts;
  for (const kart of visible) {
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
  if (race.ghost) {
    ctx.fillStyle = "#e8f6ff";
    ctx.beginPath();
    ctx.arc(x + (race.ghost.x / 1280) * w, y + (race.ghost.y / 800) * h, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7fb8d8";
    ctx.lineWidth = 2.5;
    ctx.stroke();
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
  const modeLabel = race.options.ghost ? " · GHOST TRIAL"
    : race.cup.active ? " · CUP RACE " + (race.cup.index + 1) + "/6" : " · SINGLE RACE";
  const tuneLabel = " · " + race.options.cc + "cc" + (race.options.mirror ? " · MIRROR" : "");
  ctx.fillText(circuit.name + modeLabel + tuneLabel, 38, 108);

  // Twelve-kart live standings (or the ghost delta in a trial).
  panel(ctx, 1044, 16, 218, race.options.ghost ? 196 : 290);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 15px system-ui, sans-serif";
  if (race.options.ghost && race.ghost) {
    ctx.fillText("GHOST TRIAL", 1062, 42);
    ctx.fillStyle = "#fff";
    ctx.font = "900 30px system-ui, sans-serif";
    const delta = race.ghost.delta;
    ctx.fillText((delta >= 0 ? "GHOST +" : "YOU +") + Math.abs(delta).toFixed(1) + "s", 1062, 84);
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.fillText(race.ghost.replay ? "Chasing your best lap" : "Pace ghost · lap 1", 1062, 116);
    ctx.fillText("Best lap " + (player.bestLapTime ? formatRaceTime(player.bestLapTime) : "--.-"), 1062, 146);
    ctx.fillText("Lap " + player.lap + "/" + RACE.laps + " · " + circuit.name, 1062, 176);
  } else {
    ctx.fillText("STANDINGS · 12 KARTS", 1062, 42);
  }
  (race.options.ghost ? [] : race.standings).forEach((kart, i) => {
    const y = 66 + i * 19;
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(1072, y - 5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kart.isPlayer ? "#ffd60a" : "#fff";
    ctx.font = (kart.isPlayer ? "900" : "700") + " 15px system-ui, sans-serif";
    ctx.fillText((i + 1) + ". " + kart.racer.name, 1086, y);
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
  if (race.options.ghost && race.ghost) {
    ctx.fillStyle = "#cfeaf8";
    ctx.fillText("GHOST " + (race.ghost.delta >= 0 ? "+" : "") + race.ghost.delta.toFixed(1) + "s", 524, 722);
    ctx.fillStyle = "#06d6a0";
    ctx.fillText(race.ghost.replay ? "replay ghost" : "pace ghost", 524, 748);
  } else {
    ctx.fillStyle = "#ef476f";
    ctx.fillText(gaps.ahead ? "▲ " + gaps.ahead.name + " +" + gaps.ahead.seconds.toFixed(1) + "s" : "▲ LEADING!", 524, 722);
    ctx.fillStyle = "#06d6a0";
    ctx.fillText(gaps.behind ? "▼ " + gaps.behind.name + " -" + gaps.behind.seconds.toFixed(1) + "s" : "▼ LAST KART", 524, 748);
  }
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText(race.options.ghost ? "ghost delta" : "battle gap", 524, 770);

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
  const sub = race.options.ghost
    ? "GHOST TRIAL · 5 LAPS · " + CIRCUITS[race.circuitIndex].name
    : "5 LAPS · 12 KARTS · " + race.options.cc + "cc" + (race.options.mirror ? " MIRROR" : "") + " · " + CIRCUITS[race.circuitIndex].name;
  ctx.strokeText(sub, 0, 112);
  ctx.fillText(sub, 0, 112);
  ctx.restore();
}
function drawCircuitCard(ctx, circuit, x, y, selected) {
  roundRect(ctx, x, y, 350, 118, 16);
  ctx.fillStyle = selected ? "rgba(255,214,10,0.28)" : "rgba(255,255,255,0.10)";
  ctx.fill();
  ctx.strokeStyle = selected ? "#ffd60a" : "rgba(255,255,255,0.4)";
  ctx.lineWidth = selected ? 5 : 2;
  ctx.stroke();
  const line = buildCenterline(circuit);
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < line.points.length; i += 8) {
    const px = x + 75 + (line.points[i].x / 1280) * 200;
    const py = y + 4 + (line.points[i].y / 800) * 62;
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
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText(circuit.short, x + 175, y + 90);
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.fillText(circuit.tagline, x + 175, y + 110);
}
// Codex menu: every circuit, item and kart named in one frame, plus
// the mode toggles - the depth proof behind the cover.
export function drawMenu(ctx, race) {
  ctx.fillStyle = "rgba(6, 24, 43, 0.78)";
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 70, 24, 1140, 752);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 48px system-ui, sans-serif";
  ctx.fillText("RIMBA REEF GRAND PRIX", 640, 82);
  ctx.fillStyle = "#b8d8ea";
  ctx.font = "700 21px system-ui, sans-serif";
  ctx.fillText("12 karts · 5 laps · 6 circuits · 8 items · cup · ghost trial · 200cc · mirror", 640, 112);
  CIRCUITS.forEach((circuit, i) => {
    drawCircuitCard(ctx, circuit, 100 + (i % 3) * 370, 128 + Math.floor(i / 3) * 130, race.selectedCircuit === i);
  });
  // Eight-item gallery.
  ITEM_ORDER.forEach((id, i) => {
    const item = ITEMS[id];
    const x = 100 + i * 136;
    ctx.fillStyle = item.color;
    roundRect(ctx, x, 396, 128, 76, 14);
    ctx.fill();
    ctx.fillStyle = "#14213d";
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.fillText(item.icon, x + 64, 434);
    ctx.font = "900 14px system-ui, sans-serif";
    ctx.fillText(item.label, x + 64, 460);
  });
  // Twelve-kart roster chips.
  RACERS.forEach((racer, i) => {
    const x = 100 + (i % 6) * 182;
    const y = 486 + Math.floor(i / 6) * 42;
    roundRect(ctx, x, y, 172, 34, 17);
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.fill();
    ctx.fillStyle = racer.color;
    ctx.beginPath(); ctx.arc(x + 22, y + 17, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "900 16px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(racer.name, x + 42, y + 23);
    ctx.textAlign = "center";
  });
  ctx.fillStyle = "#fff";
  ctx.font = "700 19px system-ui, sans-serif";
  ctx.fillText("WASD drive · SHIFT drift (blue mini-turbo, orange super) · E item · P pause · R restart", 640, 600);
  ctx.fillStyle = "#8ecae6";
  ctx.font = "800 18px system-ui, sans-serif";
  ctx.fillText(
    "[1-6] circuit · [C] CUP ×6 · [G] GHOST TRIAL · [F] " + race.options.cc + "cc" +
      (race.options.cc === 200 ? " ON" : " (200cc off)") + " · [B] MIRROR " + (race.options.mirror ? "ON" : "off"),
    640, 630,
  );
  const pulse = 1 + Math.sin(race.menuPulse * 5) * 0.02;
  const buttons = [
    { cx: 310, label: "▶  START RACE", fill: "#06d6a0", ink: "#06351f", pulse: true },
    { cx: 640, label: "🏆  CUP ×6", fill: "#ffd60a", ink: "#4a3200", pulse: false },
    { cx: 970, label: "👻  GHOST TRIAL", fill: "#cfeaf8", ink: "#173a52", pulse: false },
  ];
  for (const button of buttons) {
    ctx.save();
    ctx.translate(button.cx, 682);
    if (button.pulse) ctx.scale(pulse, pulse);
    roundRect(ctx, -150, -30, 300, 60, 18);
    ctx.fillStyle = button.fill;
    ctx.fill();
    ctx.fillStyle = button.ink;
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillText(button.label, 0, 9);
    ctx.restore();
  }
}
export function drawResults(ctx, race) {
  ctx.fillStyle = "rgba(6, 24, 43, 0.68)";
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 300, 30, 680, 740);
  const player = race.karts[0];
  const won = player.place === 1;
  const cupDone = race.cup.active && race.cup.index >= CIRCUITS.length - 1;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 52px system-ui, sans-serif";
  ctx.fillText(
    race.options.ghost ? "👻 GHOST TRIAL" : cupDone ? "🏆 CUP FINAL" : won ? "🏆 YOU WIN!" : ordinal(player.place) + " PLACE",
    640, 98,
  );
  ctx.fillStyle = "#fff";
  ctx.font = "700 21px system-ui, sans-serif";
  ctx.fillText(
    CIRCUITS[race.circuitIndex].name + (race.cup.active ? " · Cup race " + (race.cup.index + 1) + "/6" : "") +
      " · " + race.options.cc + "cc" + (race.options.mirror ? " mirror" : "") +
      (player.bestLapTime ? " · best lap " + formatRaceTime(player.bestLapTime) : ""),
    640, 130,
  );
  race.standings.forEach((kart, i) => {
    const y = 168 + i * 33;
    if (kart.isPlayer) {
      roundRect(ctx, 348, y - 24, 584, 30, 11);
      ctx.fillStyle = "rgba(255,214,10,0.22)";
      ctx.fill();
    }
    ctx.fillStyle = kart.racer.color;
    ctx.beginPath(); ctx.arc(388, y - 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff";
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillText((i + 1) + ".  " + kart.racer.name, 416, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#b8d8ea";
    ctx.font = "700 20px system-ui, sans-serif";
    const time = kart.finishedAt !== null ? formatRaceTime(kart.finishedAt) : "+" + Math.max(1, Math.round((race.standings[0].progress - kart.progress) / 290)) + "s";
    ctx.fillText(time, 900, y);
    ctx.textAlign = "center";
  });
  if (race.cup.active) {
    const table = cupStandings(race.cup);
    ctx.fillStyle = "#ffd60a";
    ctx.font = "900 23px system-ui, sans-serif";
    ctx.fillText("CUP POINTS · 6 CIRCUITS", 640, 584);
    ctx.font = "800 19px system-ui, sans-serif";
    ctx.fillStyle = "#fff";
    for (let row = 0; row < 3; row++) {
      const line = table.slice(row * 4, row * 4 + 4)
        .map((entry, i) => (row * 4 + i + 1) + ". " + entry.name + " " + entry.points).join("   ");
      if (line) ctx.fillText(line, 640, 612 + row * 26);
    }
  }
  ctx.fillStyle = "#06d6a0";
  roundRect(ctx, 470, 692, 340, 54, 16);
  ctx.fill();
  ctx.fillStyle = "#06351f";
  ctx.font = "900 25px system-ui, sans-serif";
  ctx.fillText(race.cup.active && !cupDone ? "▶  NEXT CUP RACE" : "↻  RACE AGAIN  [R]", 640, 727);
}

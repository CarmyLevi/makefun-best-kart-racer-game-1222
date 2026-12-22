// Canvas renderer: the whole coastal circuit in one readable frame -
// kerbed asphalt, sandy shortcut, star crates, six colour-coded karts.
import { COLORS, RACE, VIEW } from "./config.js";
import { CENTERLINE, SHORTCUT, START_LINE_DISTANCE, pointAtDistance, TRACK_LENGTH } from "./track.js";

const TREES = [
  [120, 130], [168, 96], [1120, 120], [1180, 210], [1160, 620], [1080, 700],
  [140, 700], [92, 560], [420, 320], [520, 380], [700, 330], [850, 360],
  [640, 470], [470, 500], [820, 500], [360, 430], [980, 430], [560, 280],
];
const PALMS = [[250, 110], [1010, 110], [90, 330], [1200, 430], [740, 540], [300, 590]];
const TENTS = [[430, 742], [520, 748], [880, 742], [970, 748]];

function traceCenterline(ctx) {
  const pts = CENTERLINE.points;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function strokeLoop(ctx, width, style, dash) {
  ctx.save();
  ctx.lineWidth = width;
  ctx.strokeStyle = style;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (dash) ctx.setLineDash(dash);
  traceCenterline(ctx);
  ctx.stroke();
  ctx.restore();
}

function drawIsland(ctx, now) {
  ctx.fillStyle = COLORS.seaDeep;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = COLORS.sea;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % VIEW.width;
    const y = i % 2 === 0 ? 18 + (i * 29) % 40 : VIEW.height - 24 - (i * 31) % 40;
    ctx.beginPath();
    ctx.ellipse(x, y, 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLORS.sand;
  roundRect(ctx, 42, 38, VIEW.width - 84, VIEW.height - 76, 90);
  ctx.fill();
  ctx.fillStyle = COLORS.grass;
  roundRect(ctx, 66, 60, VIEW.width - 132, VIEW.height - 120, 76);
  ctx.fill();
  ctx.fillStyle = COLORS.grassDark;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.ellipse(180 + (i * 211) % 920, 140 + (i * 167) % 520, 74, 30, i, 0, Math.PI * 2);
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Reef pond inside the loop.
  ctx.fillStyle = "#39c2d7";
  ctx.beginPath();
  ctx.ellipse(612, 408, 118, 58, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b8f1ff";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "700 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("REEF POND", 612, 414);
  void now;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function drawShortcut(ctx) {
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(SHORTCUT.from.x, SHORTCUT.from.y);
  ctx.quadraticCurveTo(SHORTCUT.via.x, SHORTCUT.via.y - 14, SHORTCUT.to.x, SHORTCUT.to.y);
  ctx.lineWidth = SHORTCUT.halfWidth * 2 + 14;
  ctx.strokeStyle = "#c98f4e";
  ctx.stroke();
  ctx.lineWidth = SHORTCUT.halfWidth * 2;
  ctx.strokeStyle = "#eec27f";
  ctx.stroke();
  ctx.setLineDash([16, 20]);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#fff3d6";
  ctx.stroke();
  ctx.setLineDash([]);
  // Boost pad chevrons at the shortcut mouth.
  ctx.fillStyle = "#00b4d8";
  for (let i = 0; i < 3; i++) {
    const x = 742 - i * 30;
    const y = 158 - i * 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 17);
    ctx.lineTo(x - 18, y);
    ctx.lineTo(x, y + 17);
    ctx.lineTo(x - 9, y);
    ctx.closePath();
    ctx.fill();
  }
  // Wooden sign so the shortcut reads before a racer commits to it.
  ctx.translate(884, 116);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#7f4f24";
  ctx.fillRect(-4, 12, 8, 30);
  roundRect(ctx, -86, -20, 172, 38, 9);
  ctx.fillStyle = "#a9744f";
  ctx.fill();
  ctx.strokeStyle = "#5f3a17";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#fff8e7";
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("← SHORTCUT", 0, 7);
  ctx.restore();
}

function drawTrack(ctx) {
  strokeLoop(ctx, RACE.trackHalfWidth * 2 + 34, "rgba(20,33,61,0.28)");
  strokeLoop(ctx, RACE.trackHalfWidth * 2 + 24, COLORS.kerbRed);
  strokeLoop(ctx, RACE.trackHalfWidth * 2 + 24, COLORS.kerbWhite, [24, 24]);
  strokeLoop(ctx, RACE.trackHalfWidth * 2, COLORS.asphalt);
  strokeLoop(ctx, RACE.trackHalfWidth * 2 - 30, COLORS.asphaltLight);
  strokeLoop(ctx, 5, "rgba(255,255,255,0.55)", [34, 30]);
  drawStartLine(ctx);
}

function drawStartLine(ctx) {
  const p = pointAtDistance(START_LINE_DISTANCE);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  const half = RACE.trackHalfWidth;
  const cell = 15;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < Math.floor((half * 2) / cell); col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? "#111" : "#fff";
      ctx.fillRect(-cell + row * cell, -half + col * cell, cell, cell);
    }
  }
  ctx.restore();
  // Gantry banner over the start straight.
  ctx.save();
  ctx.translate(560, 546);
  ctx.fillStyle = "#14213d";
  ctx.fillRect(-238, -8, 12, 44);
  ctx.fillRect(226, -8, 12, 44);
  roundRect(ctx, -252, -44, 504, 42, 12);
  ctx.fillStyle = "#0a2540";
  ctx.fill();
  ctx.strokeStyle = "#ffd60a";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#ffd60a";
  ctx.font = "900 29px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("RIMBA REEF GRAND PRIX", 0, -15);
  ctx.restore();
}

function drawScenery(ctx) {
  for (const [x, y] of TREES) {
    ctx.fillStyle = "rgba(20,33,61,0.22)";
    ctx.beginPath(); ctx.ellipse(x + 6, y + 10, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2d6a4f";
    ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#40916c";
    ctx.beginPath(); ctx.arc(x - 8, y - 8, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#74c69d";
    ctx.beginPath(); ctx.arc(x + 7, y - 13, 9, 0, Math.PI * 2); ctx.fill();
  }
  for (const [x, y] of PALMS) {
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.quadraticCurveTo(x + 8, y, x + 16, y - 18); ctx.stroke();
    ctx.strokeStyle = "#2d9d63";
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      const a = -2.7 + i * 0.52;
      ctx.beginPath();
      ctx.moveTo(x + 16, y - 18);
      ctx.quadraticCurveTo(x + 16 + Math.cos(a) * 26, y - 18 + Math.sin(a) * 20 - 8, x + 16 + Math.cos(a) * 42, y - 18 + Math.sin(a) * 34);
      ctx.stroke();
    }
  }
  for (const [x, y] of TENTS) {
    ctx.fillStyle = "#e63946";
    ctx.beginPath(); ctx.moveTo(x - 34, y + 18); ctx.lineTo(x, y - 24); ctx.lineTo(x + 34, y + 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.moveTo(x - 12, y + 18); ctx.lineTo(x, y - 24); ctx.lineTo(x + 12, y + 18); ctx.closePath(); ctx.fill();
  }
  // Crowd dots behind the start straight.
  const crowd = ["#ffd60a", "#ef476f", "#4cc9f0", "#06d6a0", "#ff8c42", "#ffffff"];
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = crowd[i % crowd.length];
    ctx.beginPath();
    ctx.arc(330 + (i * 37) % 620, 726 + (i * 13) % 34, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawItemBoxes(ctx, race, now) {
  for (const box of race.boxes) {
    if (!box.active) continue;
    const bob = Math.sin(now * 4 + box.spin) * 3;
    ctx.save();
    ctx.translate(box.x, box.y + bob);
    ctx.rotate(Math.sin(now * 2.2 + box.spin) * 0.16);
    ctx.shadowColor = "#ffd60a";
    ctx.shadowBlur = 18;
    roundRect(ctx, -19, -19, 38, 38, 9);
    ctx.fillStyle = "#ffb703";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#7f4f24";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#fff3c4";
    ctx.font = "900 27px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", 0, 10);
    ctx.restore();
  }
}

function drawHazards(ctx, race, now) {
  for (const slick of race.slicks) {
    ctx.save();
    ctx.translate(slick.x, slick.y);
    ctx.fillStyle = "rgba(46,196,182,0.88)";
    ctx.beginPath(); ctx.ellipse(0, 0, 27, 17, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#0b6e63";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#e0fff9";
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("≈", 0, 7);
    ctx.restore();
  }
  for (const shot of race.projectiles) {
    ctx.save();
    ctx.translate(shot.x, shot.y);
    ctx.fillStyle = "rgba(20,33,61,0.25)";
    ctx.beginPath(); ctx.ellipse(4, 12, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c98f4e";
    ctx.beginPath(); ctx.arc(-4, -5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  void now;
}

export function drawKart(ctx, kart, now) {
  const spinning = now < kart.spinUntil;
  const boosting = now < kart.boostUntil;
  ctx.save();
  ctx.translate(kart.x, kart.y + (kart.wobble ? Math.sin(now * 55) * 1.6 : 0));
  // Name plate stays upright so standings read at thumbnail size.
  ctx.fillStyle = "rgba(10,25,47,0.82)";
  const label = kart.place + " " + kart.racer.name;
  ctx.font = "900 15px system-ui, sans-serif";
  const w = ctx.measureText(label).width + 18;
  roundRect(ctx, -w / 2, -52, w, 22, 11);
  ctx.fill();
  ctx.fillStyle = kart.racer.color;
  ctx.beginPath(); ctx.arc(-w / 2 + 12, -41, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "left";
  ctx.fillText(label, -w / 2 + 22, -36);

  ctx.rotate(kart.angle + (spinning ? kart.spinAngle : 0));
  if (boosting) {
    const flicker = 30 + Math.sin(now * 42) * 10;
    ctx.fillStyle = "#ff8500";
    ctx.beginPath(); ctx.moveTo(-24, -10); ctx.lineTo(-24 - flicker, 0); ctx.lineTo(-24, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath(); ctx.moveTo(-24, -6); ctx.lineTo(-24 - flicker * 0.62, 0); ctx.lineTo(-24, 6); ctx.closePath(); ctx.fill();
  }
  if (kart.drifting) {
    ctx.fillStyle = kart.driftCharge > 0.9 ? "rgba(76,201,240,0.85)" : "rgba(255,255,255,0.75)";
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.arc(-20, side * 17, 8 + kart.driftCharge * 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = "rgba(20,33,61,0.30)";
  ctx.beginPath(); ctx.ellipse(2, 7, 30, 19, 0, 0, Math.PI * 2); ctx.fill();
  // Wheels
  ctx.fillStyle = "#16161d";
  for (const [wx, wy] of [[16, -17], [16, 17], [-17, -18], [-17, 18]]) {
    roundRect(ctx, wx - 8, wy - 6, 16, 12, 4);
    ctx.fill();
  }
  // Body + nose + spoiler
  roundRect(ctx, -26, -17, 52, 34, 12);
  ctx.fillStyle = kart.racer.color;
  ctx.fill();
  ctx.strokeStyle = kart.racer.dark;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = kart.racer.dark;
  ctx.beginPath(); ctx.moveTo(26, -11); ctx.lineTo(38, 0); ctx.lineTo(26, 11); ctx.closePath(); ctx.fill();
  roundRect(ctx, -31, -21, 10, 42, 4);
  ctx.fillStyle = kart.racer.dark;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, -8, -13, 24, 26, 8);
  ctx.fill();
  // Driver helmet + visor
  ctx.fillStyle = kart.racer.helmet;
  ctx.beginPath(); ctx.arc(1, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = kart.racer.dark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#14213d";
  roundRect(ctx, 5, -8, 9, 16, 4);
  ctx.fill();
  ctx.fillStyle = kart.racer.color;
  ctx.beginPath(); ctx.arc(-4, 0, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (now < kart.shieldUntil) {
    ctx.save();
    ctx.translate(kart.x, kart.y);
    ctx.strokeStyle = "rgba(142,202,230,0.95)";
    ctx.lineWidth = 5;
    ctx.fillStyle = "rgba(142,202,230,0.22)";
    ctx.beginPath(); ctx.arc(0, 0, 40 + Math.sin(now * 6) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (spinning) {
    ctx.save();
    ctx.translate(kart.x, kart.y - 34);
    ctx.fillStyle = "#ffd60a";
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const a = now * 9 + i * 2.1;
      ctx.fillText("★", Math.cos(a) * 24, Math.sin(a) * 8);
    }
    ctx.restore();
  }
}

export function drawWorld(ctx, race, now) {
  drawIsland(ctx, now);
  drawTrack(ctx);
  drawShortcut(ctx);
  drawScenery(ctx);
  drawHazards(ctx, race, now);
  drawItemBoxes(ctx, race, now);
  const ordered = [...race.karts].sort((a, b) => a.y - b.y);
  for (const kart of ordered) drawKart(ctx, kart, now);
  void TRACK_LENGTH;
}

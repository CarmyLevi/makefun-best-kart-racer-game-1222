// Track geometry for Rimba Reef: a closed coastal loop sampled from a
// Catmull-Rom spline, plus the sandy shortcut that cuts the northern S-bend.
import { RACE } from "./config.js";

const CONTROL_POINTS = [
  [330, 648], [560, 656], [790, 640], [962, 578], [1062, 452],
  [1046, 300], [928, 196], [756, 168], [612, 224], [478, 158],
  [322, 168], [208, 262], [188, 420], [238, 556],
];
const SAMPLES_PER_SEGMENT = 36;

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildCenterline() {
  const points = [];
  const n = CONTROL_POINTS.length;
  for (let i = 0; i < n; i++) {
    const p0 = CONTROL_POINTS[(i - 1 + n) % n];
    const p1 = CONTROL_POINTS[i];
    const p2 = CONTROL_POINTS[(i + 1) % n];
    const p3 = CONTROL_POINTS[(i + 2) % n];
    for (let s = 0; s < SAMPLES_PER_SEGMENT; s++) {
      const [x, y] = catmullRom(p0, p1, p2, p3, s / SAMPLES_PER_SEGMENT);
      points.push({ x, y });
    }
  }
  let length = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    a.angle = Math.atan2(b.y - a.y, b.x - a.x);
    a.segLen = Math.hypot(b.x - a.x, b.y - a.y);
    a.dist = length;
    length += a.segLen;
  }
  return { points, length };
}

export const CENTERLINE = buildCenterline();
export const TRACK_LENGTH = CENTERLINE.length;

// The shortcut leaves the racing line before the S-bend and rejoins after it.
// Riding the sand is nearly as fast as asphalt; the grass beside it is not.
export const SHORTCUT = {
  from: { x: 838, y: 178 },
  via: { x: 668, y: 150 },
  to: { x: 520, y: 176 },
  halfWidth: 33,
};

export function pointAtDistance(distance) {
  const pts = CENTERLINE.points;
  let d = ((distance % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pts[mid].dist <= d) lo = mid; else hi = mid - 1;
  }
  const a = pts[lo];
  const b = pts[(lo + 1) % pts.length];
  const t = a.segLen > 0 ? (d - a.dist) / a.segLen : 0;
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle,
    index: lo,
  };
}

export function offsetPoint(distance, laneOffset) {
  const p = pointAtDistance(distance);
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  return { x: p.x + nx * laneOffset, y: p.y + ny * laneOffset, angle: p.angle };
}

// Nearest centerline sample near a kart's last known index (windowed search
// keeps progress honest through the hairpin, where the loop folds close).
export function nearestTrackPoint(x, y, hintIndex) {
  const pts = CENTERLINE.points;
  const n = pts.length;
  let best = hintIndex || 0;
  let bestD2 = Infinity;
  const window = 90;
  for (let k = -window; k <= window; k++) {
    const i = ((hintIndex + k) % n + n) % n;
    const dx = x - pts[i].x;
    const dy = y - pts[i].y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) { bestD2 = d2; best = i; }
  }
  const p = pts[best];
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  const lateral = (x - p.x) * nx + (y - p.y) * ny;
  return { index: best, dist: p.dist, lateral, gap: Math.sqrt(bestD2), angle: p.angle };
}

function distanceToSegment(x, y, a, b) {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const wx = x - a.x;
  const wy = y - a.y;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
  const px = a.x + vx * t;
  const py = a.y + vy * t;
  return Math.hypot(x - px, y - py);
}

export function surfaceAt(x, y, hintIndex) {
  const near = nearestTrackPoint(x, y, hintIndex);
  if (Math.abs(near.lateral) <= RACE.trackHalfWidth) return { kind: "asphalt", near };
  const cut = Math.min(
    distanceToSegment(x, y, SHORTCUT.from, SHORTCUT.via),
    distanceToSegment(x, y, SHORTCUT.via, SHORTCUT.to),
  );
  if (cut <= SHORTCUT.halfWidth) return { kind: "shortcut", near };
  if (Math.abs(near.lateral) <= RACE.trackHalfWidth + 13) return { kind: "kerb", near };
  return { kind: "grass", near };
}

// Item crate rows sit across the racing line at three readable spots.
export const ITEM_ROWS = [0.16, 0.47, 0.78];
export function buildItemBoxes() {
  const boxes = [];
  for (const frac of ITEM_ROWS) {
    for (const lane of [-34, 0, 34]) {
      const p = offsetPoint(TRACK_LENGTH * frac, lane);
      boxes.push({ x: p.x, y: p.y, angle: p.angle, active: true, respawnAt: 0, spin: lane });
    }
  }
  return boxes;
}

// Start grid: two columns behind the finish line on the home straight,
// player at the back. The line sits 150px into the loop so the whole
// grid fits on the straight instead of wrapping into the west bend.
export const START_LINE_DISTANCE = 150;
export function gridSlot(slotIndex) {
  const row = Math.floor(slotIndex / 2);
  const col = slotIndex % 2 === 0 ? -30 : 30;
  return offsetPoint(START_LINE_DISTANCE - 40 - row * 74, col);
}

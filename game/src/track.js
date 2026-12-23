// Three original circuits for Rimba Reef v2, each a closed Catmull-Rom
// loop with its own signed shortcut, theme and item-orb rows:
//  1 Reef Coast (coastal), 2 Ember Caldera (volcano), 3 Neon Terraces.
import { RACE } from "./config.js";

export const CIRCUITS = [
  {
    id: "reef", name: "REEF COAST", short: "1 · REEF COAST",
    tagline: "Sandy shortcut past the S-bend",
    gantry: "RIMBA REEF GRAND PRIX",
    points: [
      [330, 648], [560, 656], [790, 640], [962, 578], [1062, 452],
      [1046, 300], [928, 196], [756, 168], [612, 224], [478, 158],
      [322, 168], [208, 262], [188, 420], [238, 556],
    ],
    shortcut: { from: { x: 838, y: 178 }, via: { x: 668, y: 150 }, to: { x: 520, y: 176 }, halfWidth: 33, label: "← SHORTCUT", sign: [884, 116] },
    itemRows: [0.14, 0.38, 0.62, 0.86],
    theme: { outer: "#0a5d68", outer2: "#0e7c86", rim: "#f2d492", ground: "#57a773", groundDark: "#478c60", asphalt: "#3d405b", asphaltLight: "#4a4e69", kerbA: "#e63946", kerbB: "#f8f9fa", cutEdge: "#c98f4e", cut: "#eec27f", accent: "#ffd60a", pond: "#39c2d7", pondLabel: "REEF POND" },
  },
  {
    id: "ember", name: "EMBER CALDERA", short: "2 · EMBER CALDERA",
    tagline: "Lava shortcut across the crater rim",
    gantry: "EMBER CALDERA GP",
    points: [
      [310, 642], [560, 660], [820, 632], [1006, 540], [1084, 384],
      [982, 232], [800, 168], [624, 242], [472, 158], [302, 192],
      [192, 322], [212, 502],
    ],
    shortcut: { from: { x: 800, y: 176 }, via: { x: 642, y: 128 }, to: { x: 492, y: 168 }, halfWidth: 32, label: "← LAVA CUT", sign: [852, 116] },
    itemRows: [0.12, 0.36, 0.6, 0.84],
    theme: { outer: "#2b0f14", outer2: "#571c1c", rim: "#8a5a3b", ground: "#4a3a3a", groundDark: "#3a2c2c", asphalt: "#2e2a33", asphaltLight: "#403a47", kerbA: "#ff6b35", kerbB: "#ffe8d6", cutEdge: "#7f2d12", cut: "#c65a2e", accent: "#ffb703", pond: "#ff5a1f", pondLabel: "LAVA LAKE" },
  },
  {
    id: "neon", name: "NEON TERRACES", short: "3 · NEON TERRACES",
    tagline: "Night terraces, west-wall shortcut",
    gantry: "NEON TERRACES GP",
    points: [
      [340, 650], [610, 642], [870, 648], [1040, 552], [1062, 400],
      [1000, 258], [860, 176], [700, 226], [556, 152], [396, 190],
      [270, 170], [212, 292], [222, 462], [272, 576],
    ],
    shortcut: { from: { x: 396, y: 198 }, via: { x: 330, y: 340 }, to: { x: 262, y: 552 }, halfWidth: 32, label: "SHORTCUT ↓", sign: [452, 300] },
    itemRows: [0.13, 0.37, 0.61, 0.85],
    theme: { outer: "#0b1030", outer2: "#1b2452", rim: "#2ec4b6", ground: "#14532d", groundDark: "#0f4023", asphalt: "#232946", asphaltLight: "#323a63", kerbA: "#ff2e88", kerbB: "#4cc9f0", cutEdge: "#0e7c86", cut: "#39c2d7", accent: "#4cc9f0", pond: "#123a6d", pondLabel: "MOON POOL" },
  },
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
export function buildCenterline(circuit) {
  const points = [];
  const control = circuit.points;
  const n = control.length;
  for (let i = 0; i < n; i++) {
    const p0 = control[(i - 1 + n) % n];
    const p1 = control[i];
    const p2 = control[(i + 1) % n];
    const p3 = control[(i + 2) % n];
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

// Active circuit state; setCircuit swaps geometry for menu/cup/test use.
export let CIRCUIT = CIRCUITS[0];
export let CENTERLINE = buildCenterline(CIRCUIT);
export let TRACK_LENGTH = CENTERLINE.length;
export let SHORTCUT = CIRCUIT.shortcut;
export const START_LINE_DISTANCE = 150;

export function setCircuit(indexOrId) {
  const found = typeof indexOrId === "number"
    ? CIRCUITS[((indexOrId % CIRCUITS.length) + CIRCUITS.length) % CIRCUITS.length]
    : CIRCUITS.find((c) => c.id === indexOrId) || CIRCUITS[0];
  CIRCUIT = found;
  CENTERLINE = buildCenterline(found);
  TRACK_LENGTH = CENTERLINE.length;
  SHORTCUT = found.shortcut;
  return found;
}
export function circuitIndex() { return CIRCUITS.indexOf(CIRCUIT); }

export function pointAtDistance(distance) {
  const pts = CENTERLINE.points;
  const d = ((distance % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (pts[mid].dist <= d) lo = mid; else hi = mid - 1;
  }
  const a = pts[lo];
  const b = pts[(lo + 1) % pts.length];
  const t = a.segLen > 0 ? (d - a.dist) / a.segLen : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: a.angle, index: lo };
}
export function offsetPoint(distance, laneOffset) {
  const p = pointAtDistance(distance);
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  return { x: p.x + nx * laneOffset, y: p.y + ny * laneOffset, angle: p.angle };
}
export function nearestTrackPoint(x, y, hintIndex) {
  const pts = CENTERLINE.points;
  const n = pts.length;
  let best = hintIndex || 0;
  let bestD2 = Infinity;
  const window = 90;
  for (let k = -window; k <= window; k++) {
    const i = (((hintIndex + k) % n) + n) % n;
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
// Full-loop nearest sample, used to resync a kart knocked far off line
// (shortcut grass, star ram) so its progress can never freeze.
export function nearestTrackPointGlobal(x, y) {
  const pts = CENTERLINE.points;
  let best = 0;
  let bestD2 = Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    const dx = x - pts[i].x;
    const dy = y - pts[i].y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) { bestD2 = d2; best = i; }
  }
  const p = pts[best];
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  return { index: best, dist: p.dist, lateral: (x - p.x) * nx + (y - p.y) * ny, gap: Math.sqrt(bestD2), angle: p.angle };
}
function distanceToSegment(x, y, a, b) {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const wx = x - a.x;
  const wy = y - a.y;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
  return Math.hypot(x - (a.x + vx * t), y - (a.y + vy * t));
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
// Four orb rows x three lanes = twelve glowing item orbs per circuit.
export function buildItemBoxes() {
  const boxes = [];
  for (const frac of CIRCUIT.itemRows) {
    for (const lane of [-34, 0, 34]) {
      const p = offsetPoint(TRACK_LENGTH * frac, lane);
      boxes.push({ x: p.x, y: p.y, angle: p.angle, active: true, respawnAt: 0, spin: lane + frac * 10 });
    }
  }
  return boxes;
}
// Eight-kart grid: four rows of two behind the finish, player last.
export function gridSlot(slotIndex) {
  const row = Math.floor(slotIndex / 2);
  const col = slotIndex % 2 === 0 ? -30 : 30;
  return offsetPoint(START_LINE_DISTANCE - 40 - row * 72, col);
}

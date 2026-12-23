// Eight original circuits for Rimba Reef v4, each a closed Catmull-Rom
// loop with its own signed shortcut, chevron ramp pads, theme and
// item-orb rows: 1 Reef Coast, 2 Ember Caldera, 3 Neon Terraces,
// 4 Glacier Loop, 5 Dune Bazaar, 6 Sakura Harbor, 7 Monsoon Market
// (rain, slippery grip), 8 Aurora Ridge (night). Mirror flips any.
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
  {
    id: "glacier", name: "GLACIER LOOP", short: "4 · GLACIER LOOP",
    tagline: "Ice shortcut over the frozen lake",
    gantry: "GLACIER LOOP GP",
    points: [
      [320, 640], [580, 652], [840, 628], [1010, 536], [1076, 392],
      [1006, 248], [852, 176], [688, 238], [540, 160], [386, 214],
      [262, 168], [200, 300], [214, 478], [252, 580],
    ],
    shortcut: { from: { x: 852, y: 184 }, via: { x: 688, y: 140 }, to: { x: 542, y: 168 }, halfWidth: 33, label: "← ICE CUT", sign: [906, 118] },
    itemRows: [0.13, 0.37, 0.61, 0.85],
    theme: { outer: "#7fb8d8", outer2: "#a8d4ec", rim: "#ffffff", ground: "#dceef7", groundDark: "#bcd9ea", asphalt: "#4a5d75", asphaltLight: "#5d728c", kerbA: "#118ab2", kerbB: "#ffffff", cutEdge: "#7fb8d8", cut: "#cfeaf8", accent: "#118ab2", pond: "#9fd8f0", pondLabel: "FROZEN LAKE" },
  },
  {
    id: "dune", name: "DUNE BAZAAR", short: "5 · DUNE BAZAAR",
    tagline: "Oasis shortcut through the market",
    gantry: "DUNE BAZAAR GP",
    points: [
      [350, 652], [620, 640], [880, 650], [1046, 548], [1054, 396],
      [972, 252], [812, 182], [648, 226], [498, 154], [344, 196],
      [226, 258], [200, 438], [262, 574],
    ],
    shortcut: { from: { x: 812, y: 190 }, via: { x: 648, y: 140 }, to: { x: 500, y: 162 }, halfWidth: 32, label: "← OASIS CUT", sign: [866, 120] },
    itemRows: [0.12, 0.36, 0.6, 0.84],
    theme: { outer: "#b5772e", outer2: "#d99a44", rim: "#f2d492", ground: "#e8c476", groundDark: "#d4ab55", asphalt: "#5c4a3a", asphaltLight: "#705a47", kerbA: "#c1443c", kerbB: "#fff3dd", cutEdge: "#2a9d8f", cut: "#7fd1c0", accent: "#c1443c", pond: "#2a9d8f", pondLabel: "OASIS" },
  },
  {
    id: "sakura", name: "SAKURA HARBOR", short: "6 · SAKURA HARBOR",
    tagline: "Harbor shortcut under the blossoms",
    gantry: "SAKURA HARBOR GP",
    points: [
      [330, 646], [570, 658], [810, 636], [984, 562], [1072, 430],
      [1032, 282], [896, 192], [722, 172], [588, 232], [446, 162],
      [308, 180], [202, 280], [196, 452], [246, 570],
    ],
    shortcut: { from: { x: 896, y: 200 }, via: { x: 724, y: 146 }, to: { x: 590, y: 184 }, halfWidth: 33, label: "← HARBOR CUT", sign: [946, 124] },
    itemRows: [0.14, 0.38, 0.62, 0.86],
    theme: { outer: "#274b73", outer2: "#35618f", rim: "#f7c8d8", ground: "#5f8f5a", groundDark: "#4d7a49", asphalt: "#3c4457", asphaltLight: "#4c566e", kerbA: "#ff70a6", kerbB: "#ffffff", cutEdge: "#c98ba6", cut: "#f4c6d4", accent: "#ff70a6", pond: "#3d7ea6", pondLabel: "HARBOR BAY" },
  },
  {
    id: "monsoon", name: "MONSOON MARKET", short: "7 · MONSOON MARKET",
    tagline: "Rain-slick market, alley shortcut",
    gantry: "MONSOON MARKET GP",
    gripScale: 0.7, // wet asphalt: every kart slides wider
    points: [
      [360, 650], [600, 618], [780, 662], [980, 600], [1078, 470],
      [980, 380], [1064, 262], [900, 168], [706, 216], [560, 140],
      [380, 196], [252, 150], [196, 300], [286, 420], [212, 548],
    ],
    shortcut: { from: { x: 900, y: 176 }, via: { x: 712, y: 132 }, to: { x: 562, y: 150 }, halfWidth: 32, label: "← ALLEY CUT", sign: [954, 142] },
    itemRows: [0.12, 0.36, 0.6, 0.84],
    theme: { outer: "#173a4d", outer2: "#1f4d63", rim: "#7fb3c8", ground: "#3d6b5a", groundDark: "#2f5749", asphalt: "#33404f", asphaltLight: "#42536a", kerbA: "#ffb703", kerbB: "#eaf6ff", cutEdge: "#8a5a2b", cut: "#c98f4e", accent: "#ffb703", pond: "#2a7ea6", pondLabel: "FLOOD POOL" },
  },
  {
    id: "aurora", name: "AURORA RIDGE", short: "8 · AURORA RIDGE",
    tagline: "Night ridge under the aurora",
    gantry: "AURORA RIDGE GP",
    points: [
      [420, 656], [700, 640], [940, 656], [1086, 520], [1020, 360],
      [1088, 220], [920, 140], [720, 196], [600, 300], [470, 196],
      [300, 150], [196, 268], [262, 430], [196, 560],
    ],
    shortcut: { from: { x: 920, y: 150 }, via: { x: 728, y: 118 }, to: { x: 566, y: 210 }, halfWidth: 32, label: "← RIDGE CUT", sign: [976, 104] },
    itemRows: [0.13, 0.37, 0.61, 0.85],
    theme: { outer: "#0a1030", outer2: "#16204f", rim: "#3ddc97", ground: "#1d3350", groundDark: "#162740", asphalt: "#2a3350", asphaltLight: "#39466b", kerbA: "#3ddc97", kerbB: "#c77dff", cutEdge: "#2a9d8f", cut: "#57d9c0", accent: "#3ddc97", pond: "#1b3a6b", pondLabel: "STAR LAKE" },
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
export function buildCenterline(circuit, mirror) {
  const points = [];
  // Mirror mode flips the whole circuit left-right (x -> 1280-x);
  // the loop then runs the other way round every corner.
  const control = mirror ? circuit.points.map(([x, y]) => [1280 - x, y]) : circuit.points;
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
export let MIRROR = false;
export let CENTERLINE = buildCenterline(CIRCUIT, MIRROR);
export let TRACK_LENGTH = CENTERLINE.length;
export let SHORTCUT = CIRCUIT.shortcut;
export let RAMPS = [];
export const START_LINE_DISTANCE = 150;

// Two chevron ramp pads per circuit: one mid-shortcut (the air-trick
// line over the cut) and one on the main straight at 32% of the lap.
function buildRamps() {
  const s = SHORTCUT;
  const cutRamp = {
    x: s.from.x + (s.via.x - s.from.x) * 0.45,
    y: s.from.y + (s.via.y - s.from.y) * 0.45,
    angle: Math.atan2(s.via.y - s.from.y, s.via.x - s.from.x),
    kind: "shortcut",
  };
  const straight = pointAtDistance(TRACK_LENGTH * 0.32);
  const straightRamp = { x: straight.x, y: straight.y, angle: straight.angle, kind: "straight" };
  return [cutRamp, straightRamp];
}

function mirroredShortcut(circuit) {
  const s = circuit.shortcut;
  const flip = (p) => ({ x: 1280 - p.x, y: p.y });
  return { ...s, from: flip(s.from), via: flip(s.via), to: flip(s.to), sign: [1280 - s.sign[0], s.sign[1]] };
}
export function setCircuit(indexOrId) {
  const found = typeof indexOrId === "number"
    ? CIRCUITS[((indexOrId % CIRCUITS.length) + CIRCUITS.length) % CIRCUITS.length]
    : CIRCUITS.find((c) => c.id === indexOrId) || CIRCUITS[0];
  CIRCUIT = found;
  CENTERLINE = buildCenterline(found, MIRROR);
  TRACK_LENGTH = CENTERLINE.length;
  SHORTCUT = MIRROR ? mirroredShortcut(found) : found.shortcut;
  RAMPS = buildRamps();
  return found;
}
// Mirror toggle: rebuild the active circuit flipped, same length.
export function setMirror(on) {
  MIRROR = Boolean(on);
  return setCircuit(circuitIndex());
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
// Twelve-kart grid: six rows of two behind the finish, player last.
export function gridSlot(slotIndex) {
  const row = Math.floor(slotIndex / 2);
  const col = slotIndex % 2 === 0 ? -30 : 30;
  return offsetPoint(START_LINE_DISTANCE - 40 - row * 60, col);
}

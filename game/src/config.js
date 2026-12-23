// Rimba Reef Grand Prix v4 - shared constants: canvas, twelve racers,
// ten items, eight-circuit cup, ramp air tricks, slipstream drafting,
// ghost trial, 200cc/mirror, two-tier drift mini-turbo.
export const VIEW = { width: 1280, height: 800 };
export const RACE = {
  laps: 5,
  countdownSeconds: 3.2,
  trackHalfWidth: 59,
  kartRadius: 17,
  itemBoxRadius: 20,
  itemRespawnSeconds: 5,
};
export const RACERS = [
  { id: "you", name: "YOU", color: "#ffcf3f", dark: "#b97e10", helmet: "#fff3c4", skill: 1.0, lane: 0 },
  { id: "bara", name: "BARA", color: "#ef476f", dark: "#9e2447", helmet: "#ffd6e0", skill: 0.988, lane: -26 },
  { id: "sari", name: "SARI", color: "#06d6a0", dark: "#04805f", helmet: "#d2fff0", skill: 0.976, lane: 24 },
  { id: "kiko", name: "KIKO", color: "#4cc9f0", dark: "#24779c", helmet: "#dcf6ff", skill: 0.964, lane: -14 },
  { id: "mango", name: "MANGO", color: "#ff8c42", dark: "#b15417", helmet: "#ffe8d6", skill: 0.952, lane: 15 },
  { id: "dewa", name: "DEWA", color: "#b388ff", dark: "#6d43b8", helmet: "#eee4ff", skill: 0.94, lane: -20 },
  { id: "nusa", name: "NUSA", color: "#e63946", dark: "#8d1d27", helmet: "#ffe3e3", skill: 0.93, lane: 20 },
  { id: "tara", name: "TARA", color: "#f1fa8c", dark: "#8a8f2e", helmet: "#ffffff", skill: 0.92, lane: 0 },
  { id: "ombak", name: "OMBAK", color: "#118ab2", dark: "#0a5a75", helmet: "#d9f4ff", skill: 0.912, lane: -18 },
  { id: "laras", name: "LARAS", color: "#ff70a6", dark: "#b23a68", helmet: "#ffe0ec", skill: 0.904, lane: 18 },
  { id: "jaka", name: "JAKA", color: "#70d6ff", dark: "#2b7fa8", helmet: "#eaf9ff", skill: 0.896, lane: -8 },
  { id: "putri", name: "PUTRI", color: "#ffd670", dark: "#a97b1e", helmet: "#fff6dd", skill: 0.888, lane: 10 },
];
// Speed classes: 150cc standard, 200cc = faster karts, twitchier drift.
export const SPEED_CLASSES = {
  150: { cc: 150, label: "150cc", scale: 1.0 },
  200: { cc: 200, label: "200cc", scale: 1.18 },
};
export const ITEMS = {
  turbo: { id: "turbo", label: "TURBO", icon: "▲", color: "#ffd60a", blurb: "Instant boost burst" },
  rocket: { id: "rocket", label: "ROCKET", icon: "➤", color: "#ff6b35", blurb: "Homing: hunts kart ahead" },
  star: { id: "star", label: "STAR", icon: "★", color: "#ffe45e", blurb: "Invincible + fast, ram rivals" },
  coconut: { id: "coconut", label: "COCONUT", icon: "●", color: "#c98f4e", blurb: "Throw ahead: spin hit" },
  slick: { id: "slick", label: "KELP SLICK", icon: "≈", color: "#2ec4b6", blurb: "Drop behind: spin trap" },
  shield: { id: "shield", label: "BUBBLE", icon: "◎", color: "#8ecae6", blurb: "Shield blocks one hit" },
  storm: { id: "storm", label: "STORM", icon: "ϟ", color: "#b388ff", blurb: "Lightning strikes kart ahead" },
  swap: { id: "swap", label: "SWAP", icon: "⇄", color: "#70d6ff", blurb: "Trade places with kart ahead" },
  magnet: { id: "magnet", label: "MAGNET", icon: "∩", color: "#ef476f", blurb: "Steal boost off rival ahead" },
  phantom: { id: "phantom", label: "PHANTOM", icon: "◐", color: "#9d7bff", blurb: "Phase through karts + hazards" },
};
export const ITEM_ORDER = ["turbo", "rocket", "star", "coconut", "slick", "shield", "storm", "swap", "magnet", "phantom"];
export const CUP_POINTS = [15, 12, 10, 8, 6, 5, 4, 3, 2, 1, 1, 0];
export const DRIFT_TIERS = [
  { charge: 0.55, name: "MINI-TURBO", color: "#4cc9f0", boost: 0.75 },
  { charge: 1.3, name: "SUPER MINI-TURBO", color: "#ff8500", boost: 1.45 },
];
export const TUNING = {
  playerTopSpeed: 224,
  aiTopSpeed: 212,
  acceleration: 198,
  brakePower: 252,
  reverseTopSpeed: 78,
  grassTopSpeed: 98,
  shortcutTopSpeed: 206,
  steerRate: 2.65,
  driftSteerRate: 3.55,
  grip: 7.5,
  driftGrip: 2.1,
  boostSpeed: 312,
  starSpeed: 292,
  spinSeconds: 1.15,
  starSeconds: 6,
  rocketSpeed: 430,
};
export const COLORS = {
  sea: "#0e7c86",
  seaDeep: "#0a5d68",
  sand: "#f2d492",
  grass: "#57a773",
  grassDark: "#478c60",
  asphalt: "#3d405b",
  asphaltLight: "#4a4e69",
  kerbRed: "#e63946",
  kerbWhite: "#f8f9fa",
  ink: "#14213d",
  panel: "rgba(10, 25, 47, 0.90)",
  panelEdge: "#ffd60a",
};
export function formatRaceTime(seconds) {
  const tenths = Math.round(Math.max(0, seconds || 0) * 10);
  const minutes = Math.floor(tenths / 600);
  const rest = tenths - minutes * 600;
  const whole = Math.floor(rest / 10);
  return minutes + ":" + String(whole).padStart(2, "0") + "." + (rest % 10);
}
export function ordinal(place) {
  return ["1ST", "2ND", "3RD", "4TH", "5TH", "6TH", "7TH", "8TH", "9TH", "10TH", "11TH", "12TH"][place - 1] || place + "TH";
}
export function driftTier(charge) {
  if (charge >= DRIFT_TIERS[1].charge) return 2;
  if (charge >= DRIFT_TIERS[0].charge) return 1;
  return 0;
}

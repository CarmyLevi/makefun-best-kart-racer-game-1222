// Rimba Reef Grand Prix - shared constants: canvas, racers, items, tuning.
// Original coastal kart racer: six karts, five laps, one sandy shortcut.
export const VIEW = { width: 1280, height: 800 };
export const RACE = {
  laps: 5,
  countdownSeconds: 3.2,
  trackHalfWidth: 59,
  kartRadius: 17,
  itemBoxRadius: 20,
  itemRespawnSeconds: 6,
};
export const RACERS = [
  { id: "you", name: "YOU", color: "#ffcf3f", dark: "#b97e10", helmet: "#fff3c4", skill: 1.0, lane: 0 },
  { id: "bara", name: "BARA", color: "#ef476f", dark: "#9e2447", helmet: "#ffd6e0", skill: 0.985, lane: -26 },
  { id: "sari", name: "SARI", color: "#06d6a0", dark: "#04805f", helmet: "#d2fff0", skill: 0.972, lane: 24 },
  { id: "kiko", name: "KIKO", color: "#4cc9f0", dark: "#24779c", helmet: "#dcf6ff", skill: 0.958, lane: -14 },
  { id: "mango", name: "MANGO", color: "#ff8c42", dark: "#b15417", helmet: "#ffe8d6", skill: 0.945, lane: 15 },
  { id: "dewa", name: "DEWA", color: "#b388ff", dark: "#6d43b8", helmet: "#eee4ff", skill: 0.932, lane: 0 },
];
export const ITEMS = {
  turbo: { id: "turbo", label: "TURBO", icon: "▲", color: "#ffd60a", blurb: "Instant boost burst" },
  coconut: { id: "coconut", label: "COCONUT", icon: "●", color: "#a9744f", blurb: "Throw ahead: spin hit" },
  slick: { id: "slick", label: "KELP SLICK", icon: "≈", color: "#2ec4b6", blurb: "Drop behind: spin trap" },
  shield: { id: "shield", label: "BUBBLE", icon: "◎", color: "#8ecae6", blurb: "Shield blocks one hit" },
};
export const ITEM_ORDER = ["turbo", "coconut", "slick", "shield"];
export const TUNING = {
  playerTopSpeed: 222,
  aiTopSpeed: 211,
  acceleration: 196,
  brakePower: 252,
  reverseTopSpeed: 78,
  grassTopSpeed: 98,
  shortcutTopSpeed: 204,
  steerRate: 2.65,
  driftSteerRate: 3.55,
  grip: 7.5,
  driftGrip: 2.1,
  boostSpeed: 306,
  spinSeconds: 1.15,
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
  panel: "rgba(10, 25, 47, 0.88)",
  panelEdge: "#ffd60a",
};
export function formatRaceTime(seconds) {
  const safe = Math.max(0, seconds || 0);
  const minutes = Math.floor(safe / 60);
  const rest = safe - minutes * 60;
  const whole = Math.floor(rest);
  const tenth = Math.floor((rest - whole) * 10);
  return minutes + ":" + String(whole).padStart(2, "0") + "." + tenth;
}
export function ordinal(place) {
  return ["1ST", "2ND", "3RD", "4TH", "5TH", "6TH"][place - 1] || place + "TH";
}

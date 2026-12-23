// Keyboard and mouse input: WASD/arrows drive, Shift drifts, E or a click
// fires the held item, 1/2/3 pick a circuit, C starts the cup.
export function createInput(canvas, hooks) {
  const keys = new Set();
  const state = { throttle: false, brake: false, steer: 0, drift: false };
  function refresh() {
    const left = keys.has("arrowleft") || keys.has("a");
    const right = keys.has("arrowright") || keys.has("d");
    state.steer = (right ? 1 : 0) - (left ? 1 : 0);
    state.throttle = keys.has("arrowup") || keys.has("w");
    state.brake = keys.has("arrowdown") || keys.has("s");
    state.drift = keys.has("shift") || keys.has(" ");
  }
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (event.repeat) return;
    keys.add(key);
    refresh();
    if (key === "e" || key === "x" || key === "f") hooks.onUseItem();
    if (key === "p") hooks.onPause();
    if (key === "r") hooks.onRestart();
    if (key === "enter") hooks.onConfirm();
    if (key === "m") hooks.onMute();
    if (key === "1" || key === "2" || key === "3") hooks.onSelectCircuit(Number(key) - 1);
    if (key === "c") hooks.onStartCup();
  });
  window.addEventListener("keyup", (event) => {
    keys.delete(event.key.toLowerCase());
    refresh();
  });
  window.addEventListener("blur", () => { keys.clear(); refresh(); });
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    hooks.onClick(x, y);
  });
  return state;
}

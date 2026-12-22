// Tiny WebAudio synth: countdown beeps, pickup chime, boost whoosh,
// spin slide and finish fanfare. No audio files, everything generated.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, seconds, type, gain, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
    amp.gain.setValueAtTime(gain || 0.08, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  }
  return {
    unlock() { ensure(); },
    click() { tone(660, 0.08, "sine", 0.05); },
    toggleMute() { muted = !muted; return muted; },
    beep(final) { tone(final ? 880 : 440, final ? 0.45 : 0.18, "square", 0.05); },
    pickup() { tone(740, 0.12, "sine", 0.07); setTimeout(() => tone(1108, 0.16, "sine", 0.07), 70); },
    boost() { tone(220, 0.5, "sawtooth", 0.045, 720); },
    spin() { tone(620, 0.55, "triangle", 0.08, 140); },
    blocked() { tone(520, 0.2, "sine", 0.07, 780); },
    lap() { tone(659, 0.16, "square", 0.05); setTimeout(() => tone(988, 0.24, "square", 0.05), 120); },
    fanfare() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, "square", 0.055), i * 150));
    },
  };
}

// Tiny synthesized sound: no audio files, everything is an oscillator blip.
export function createAudio() {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur = 0.14, type = 'square', gain = 0.05, slide = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  return {
    unlock: ensure,
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    pickup() { tone(880, 0.1, 'square', 0.045); setTimeout(() => tone(1320, 0.14, 'square', 0.045), 70); },
    boost() { tone(220, 0.38, 'sawtooth', 0.05, 660); },
    spin() { tone(720, 0.42, 'triangle', 0.07, -560); },
    shield() { tone(520, 0.22, 'sine', 0.06, 380); },
    count(final) { tone(final ? 1046 : 523, final ? 0.4 : 0.16, 'square', 0.06); },
    finish() { [659, 784, 988, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'square', 0.055), i * 130)); },
    click() { tone(660, 0.06, 'square', 0.035); }
  };
}

// A soft two-note reef-market jingle for the title screen, started by a user gesture.
export function titleJingle(audio) {
  audio.click();
}

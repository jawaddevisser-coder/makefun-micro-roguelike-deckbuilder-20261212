// audio.js — tiny WebAudio blips, synthesized on the spot.
// No audio files, no network: a few oscillator envelopes for card plays,
// hits, blocks, heals and UI clicks. Starts on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  card() { tone(440, 0.09, 'triangle', 0.06, 720); },
  hit() { tone(180, 0.14, 'square', 0.07, 70); },
  block() { tone(300, 0.1, 'triangle', 0.07, 210); },
  poison() { tone(520, 0.18, 'sine', 0.06, 260); },
  heal() { tone(523, 0.16, 'sine', 0.06); tone(784, 0.2, 'sine', 0.06, null, 0.09); },
  gold() { tone(988, 0.08, 'triangle', 0.06); tone(1319, 0.12, 'triangle', 0.06, null, 0.07); },
  hurt() { tone(140, 0.2, 'sawtooth', 0.08, 60); },
  turn() { tone(392, 0.1, 'triangle', 0.05); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.26, 'triangle', 0.07, null, i * 0.14)); },
};

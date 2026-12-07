// Warung Mie Tengah Malam — synthesized sounds: no audio files, every effect
// is a few oscillators through WebAudio, built on the first user gesture.

let audioCtx = null;

/** Create (or reuse) the audio context; silent when the browser forbids it. */
function context() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    return null;
  }
  return audioCtx;
}

/** Unlock audio on the first click or key, so later effects can play. */
export function unlockAudio() {
  const ctx = context();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/** One short tone: frequency, seconds, shape and volume. */
function tone(freq, seconds, type, volume, when = 0, slideTo = null) {
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + when;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

/** A soft tick when dialogue advances. */
export function playTick() {
  tone(620, 0.06, 'sine', 0.08);
}

/** A warm chime when the player receives something. */
export function playChime() {
  tone(660, 0.25, 'sine', 0.12);
  tone(990, 0.3, 'sine', 0.1, 0.08);
}

/** Two bright clinks for the old coin changing hands. */
export function playCoin() {
  tone(1320, 0.09, 'triangle', 0.14);
  tone(1760, 0.14, 'triangle', 0.12, 0.07);
}

/** A rising bubble-slurp for the noodles cooking. */
export function playSlurp() {
  tone(300, 0.35, 'sine', 0.12, 0, 620);
  tone(420, 0.3, 'sine', 0.09, 0.12, 760);
}

/** A warm little arpeggio when the lantern lights. */
export function playLanternLit() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.4, 'sine', 0.1, i * 0.09));
}

/** The ending chord: the spirit finds her way home. */
export function playHomecoming() {
  [392, 494, 587, 784].forEach((freq, i) => tone(freq, 0.7, 'triangle', 0.1, i * 0.12));
  tone(1047, 1.1, 'sine', 0.08, 0.5);
}

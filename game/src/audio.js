// Tiny synth sounds for Sunny Hollow Garden: every sound is made with the
// Web Audio API, so the game ships no audio files and needs no network.

let audioCtx = null;
let melodyTimer = null;

/** Lazily create the audio context on the first user gesture. */
export function ensureAudio() {
  if (audioCtx) return audioCtx;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioCtx = new Ctor();
  return audioCtx;
}

function tone(freq, startAt, length, type, volume) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime + startAt);
  gain.gain.setValueAtTime(0, audioCtx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, audioCtx.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + startAt + length);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + startAt);
  osc.stop(audioCtx.currentTime + startAt + length + 0.05);
}

/** Play a named effect: plant, water, harvest, coin, pest, day, win, lose. */
export function playSound(name) {
  if (!audioCtx || audioCtx.state === 'suspended') return;
  if (name === 'plant') {
    tone(520, 0, 0.12, 'triangle', 0.18);
    tone(780, 0.06, 0.14, 'triangle', 0.14);
  } else if (name === 'water') {
    tone(300, 0, 0.08, 'sine', 0.12);
    tone(240, 0.07, 0.08, 'sine', 0.12);
    tone(190, 0.14, 0.12, 'sine', 0.12);
  } else if (name === 'harvest') {
    tone(660, 0, 0.1, 'triangle', 0.18);
    tone(880, 0.08, 0.12, 'triangle', 0.18);
    tone(1320, 0.16, 0.16, 'triangle', 0.12);
  } else if (name === 'coin') {
    tone(988, 0, 0.09, 'square', 0.08);
    tone(1319, 0.08, 0.16, 'square', 0.08);
  } else if (name === 'pest') {
    tone(180, 0, 0.18, 'sawtooth', 0.1);
  } else if (name === 'day') {
    tone(392, 0, 0.14, 'triangle', 0.14);
    tone(523, 0.12, 0.14, 'triangle', 0.14);
    tone(659, 0.24, 0.22, 'triangle', 0.14);
  } else if (name === 'win') {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.24, 'triangle', 0.16));
  } else if (name === 'lose') {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.26, 'triangle', 0.14));
  }
}

const MELODY = [523, 0, 659, 0, 784, 0, 659, 0, 587, 0, 659, 0, 523, 0, 0, 0];

/** Start the gentle looping garden melody (soft, every 0.45s a note). */
export function startMelody() {
  if (!audioCtx || melodyTimer) return;
  let step = 0;
  melodyTimer = setInterval(() => {
    if (audioCtx.state === 'suspended') return;
    const freq = MELODY[step % MELODY.length];
    if (freq) tone(freq, 0, 0.4, 'sine', 0.05);
    step++;
  }, 450);
}

/** Stop the melody (kept for the mute toggle). */
export function stopMelody() {
  if (melodyTimer) {
    clearInterval(melodyTimer);
    melodyTimer = null;
  }
}

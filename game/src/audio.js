// Synthesized sound effects for Lantern Brawl.
// No audio files: every sound is a short WebAudio oscillator burst made
// at run time, so the game ships no assets and loads nothing. Everything
// is guarded: if the browser has no audio, the game plays silent.

let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

// Unlock audio on the first user gesture; browsers block it before that.
export function installAudio() {
  const unlock = () => { ensureContext(); };
  window.addEventListener('keydown', unlock, { once: true });
  window.addEventListener('pointerdown', unlock, { once: true });
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freqFrom, freqTo, seconds, type, volume) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  } catch {
    // A sound failing must never break the fight.
  }
}

export const sfx = {
  jab() { tone(220, 90, 0.09, 'square', 0.16); },
  kick() { tone(160, 45, 0.16, 'sawtooth', 0.22); },
  block() { tone(620, 520, 0.06, 'triangle', 0.14); },
  jump() { tone(300, 520, 0.12, 'sine', 0.08); },
  land() { tone(120, 70, 0.07, 'sine', 0.1); },
  ko() { tone(90, 28, 0.7, 'sawtooth', 0.3); tone(55, 30, 0.8, 'sine', 0.25); },
  round() { tone(440, 440, 0.1, 'triangle', 0.14); tone(660, 660, 0.16, 'triangle', 0.14); },
  win() { tone(523, 523, 0.14, 'triangle', 0.15); tone(659, 659, 0.14, 'triangle', 0.15); tone(784, 784, 0.3, 'triangle', 0.16); },
};

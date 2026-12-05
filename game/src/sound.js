// Tiny synthesized sounds (WebAudio oscillators, no audio files, no network). The context
// is created lazily on the first user gesture; every call is guarded, so a browser without
// audio simply plays silent.
let context = null;
let muted = false;

function ensureContext() {
  if (context !== null) return context;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

function blip(frequency, seconds, type, gainValue) {
  if (muted) return;
  const audio = ensureContext();
  if (audio === null) return;
  try {
    if (audio.state === 'suspended') void audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export const soundKey = () => blip(520, 0.05, 'sine', 0.05);
export const soundGood = () => { blip(660, 0.09, 'sine', 0.08); setTimeout(() => blip(880, 0.12, 'sine', 0.08), 70); };
export const soundBad = () => blip(180, 0.18, 'sawtooth', 0.06);
export const soundMelt = () => blip(300, 0.08, 'triangle', 0.04);
export const soundOver = () => { blip(392, 0.15, 'sine', 0.08); setTimeout(() => blip(262, 0.3, 'sine', 0.08), 140); };

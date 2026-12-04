import type { Severity } from '../types';

// Audio is created lazily and ONLY after a user gesture (browser autoplay policy + project requirement).
let ctx: AudioContext | null = null;
let unlocked = false;

if (typeof window !== 'undefined') {
  const unlock = () => {
    unlocked = true;
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctx && AC) ctx = new AC();
      if (ctx && ctx.state === 'suspended') void ctx.resume();
    } catch { /* audio unsupported */ }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock);
}

function beep(freq: number, start: number, dur: number, vol = 0.07, type: OscillatorType = 'sine') {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export function playSeverity(sev: Severity) {
  if (!unlocked || !ctx) return;
  if (sev === 'critical') [0, 0.22, 0.44].forEach((t) => beep(880, t, 0.16, 0.09, 'square'));
  else if (sev === 'warning') [0, 0.25].forEach((t) => beep(620, t, 0.18, 0.07, 'triangle'));
  else if (sev === 'normal') { beep(523, 0, 0.14); beep(784, 0.15, 0.22); }
  else beep(660, 0, 0.12, 0.04);
}

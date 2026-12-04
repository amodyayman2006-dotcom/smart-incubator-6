import { jitter, round2 } from '../utils/format';

/** Rise above target caused by the simulated "sensor touch" (key V). */
export const TOUCH_DELTA = 1.5;

/**
 * One simulation step of the temperature model.
 * - Heater ON: moves toward `desired` in bounded steps (~0.3 °C per tick), easing near the goal.
 * - Heater OFF: passive Newtonian drift toward ambient (slow exponential cooling).
 * No random jumps: every step is bounded and smoothed.
 */
export function nextTemperature(temp: number, desired: number, heaterOn: boolean): number {
  const d = desired - temp;
  const ad = Math.abs(d);
  let step: number;
  if (!heaterOn) {
    step = d * 0.016 + jitter(0.01);
  } else if (ad < 0.12) {
    step = d * 0.3 + jitter(0.035);
  } else {
    const mag = Math.min(0.32, Math.max(0.06, ad * 0.35)) * (0.85 + Math.random() * 0.3);
    step = Math.sign(d) * Math.min(mag, ad);
  }
  return round2(temp + step);
}

/** Slowly varying simulated room temperature. */
export const ambientDrift = (base: number, now: number) => round2(base + Math.sin(now / 90000) * 0.35);

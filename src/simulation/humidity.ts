import { jitter, round2, clamp } from '../utils/format';

/** Humidity model: converges to the target while running, drifts to ambient when idle/off. */
export function nextHumidity(hum: number, desired: number, active: boolean): number {
  const d = desired - hum;
  let step: number;
  if (!active) step = d * 0.03 + jitter(0.03);
  else if (Math.abs(d) < 0.4) step = d * 0.3 + jitter(0.12);
  else step = Math.sign(d) * Math.min(Math.abs(d), Math.max(0.15, Math.min(0.45, Math.abs(d) * 0.2))) + jitter(0.05);
  return round2(clamp(hum + step, 10, 95));
}

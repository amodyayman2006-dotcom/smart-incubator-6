import type { Emit, Params, SimState } from '../types';
import { ambientDrift, nextTemperature, TOUCH_DELTA } from './temperature';
import { nextHumidity } from './humidity';
import { classify, heaterActive } from './alerts';
import { elapsedAt } from './countdown';
import { clamp } from '../utils/format';

/**
 * Advance the simulation by one tick. Pure with respect to inputs (aside from controlled randomness).
 * Returns the next state plus a list of events to record.
 *
 * ESP32 / Arduino note: replace `stepSimulation` with a function that maps real sensor
 * readings (see services/deviceAdapter.ts) onto { temp, hum } and keep the zone logic below.
 */
export function stepSimulation(prev: SimState, p: Params, baseAmbient: { t: number; h: number }, now: number): { state: SimState; emits: Emit[] } {
  const emits: Emit[] = [];
  const s: SimState = { ...prev, lastTick: now };
  s.ambientTemp = ambientDrift(baseAmbient.t, now);
  s.ambientHum = baseAmbient.h;

  const heater = heaterActive(s);
  const desiredT = heater ? p.temp + (s.touch ? TOUCH_DELTA : 0) : s.ambientTemp;
  s.temp = nextTemperature(s.temp, desiredT, heater);

  const hot = heater && s.temp > p.temp + 0.3 ? (s.temp - p.temp) * 0.8 : 0;
  s.hum = nextHumidity(s.hum, heater ? p.hum - hot : s.ambientHum, heater);

  // Completion check (pause-aware clock)
  if (heater && s.phase === 'running' && elapsedAt(s, now) >= s.totalMs) {
    s.phase = 'completed';
    s.elapsedMs = s.totalMs;
    s.runningSince = null;
    emits.push({ type: 'completed' });
  }

  if (heaterActive(s)) {
    const tz = classify(s.temp, p.tempMin, p.tempMax, s.tempZone, 0.05);
    if (tz !== s.tempZone) {
      if (tz === 'high') emits.push({ type: 'highTemp' });
      else if (tz === 'low') emits.push({ type: 'lowTemp' });
      else if (s.tempZone === 'high') emits.push({ type: 'restored' });
      else emits.push({ type: 'stable' });
      s.tempZone = tz;
      s.stableTicks = 0;
    } else if (tz === 'ok') s.stableTicks = Math.min(s.stableTicks + 1, 999);

    const hz = classify(s.hum, p.humMin, p.humMax, s.humZone, 0.2);
    if (hz !== s.humZone) {
      if (hz === 'low') emits.push({ type: 'lowHum' });
      else if (hz === 'high') emits.push({ type: 'highHum' });
      else emits.push({ type: 'humOk' });
      s.humZone = hz;
    }
  } else {
    // Heater inactive: reset zones silently so alerts re-evaluate cleanly when power returns.
    s.tempZone = 'ok';
    s.humZone = 'ok';
    s.stableTicks = 0;
  }
  s.temp = clamp(s.temp, -5, 60);
  return { state: s, emits };
}

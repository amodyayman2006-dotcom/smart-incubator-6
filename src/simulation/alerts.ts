import type { EventType, Params, Severity, SimState, Zone } from '../types';
import { clamp } from '../utils/format';

type Meta = { severity: Severity; alert: boolean; reading: 'temp' | 'hum' | 'none'; toast: boolean };
export const EVENT_META: Record<EventType, Meta> = {
  started:    { severity: 'info',     alert: true,  reading: 'temp', toast: true },
  heatingOn:  { severity: 'info',     alert: false, reading: 'temp', toast: false },
  rising:     { severity: 'info',     alert: false, reading: 'temp', toast: false },
  stable:     { severity: 'normal',   alert: true,  reading: 'temp', toast: true },
  touch:      { severity: 'warning',  alert: false, reading: 'temp', toast: true },
  highTemp:   { severity: 'critical', alert: true,  reading: 'temp', toast: true },
  release:    { severity: 'info',     alert: false, reading: 'temp', toast: true },
  restored:   { severity: 'normal',   alert: true,  reading: 'temp', toast: true },
  powerOff:   { severity: 'critical', alert: true,  reading: 'none', toast: true },
  powerOn:    { severity: 'normal',   alert: true,  reading: 'none', toast: true },
  recognized: { severity: 'normal',   alert: true,  reading: 'none', toast: true },
  lowTemp:    { severity: 'warning',  alert: true,  reading: 'temp', toast: true },
  lowHum:     { severity: 'warning',  alert: true,  reading: 'hum',  toast: true },
  highHum:    { severity: 'warning',  alert: true,  reading: 'hum',  toast: true },
  humOk:      { severity: 'normal',   alert: true,  reading: 'hum',  toast: false },
  completed:  { severity: 'normal',   alert: true,  reading: 'none', toast: true },
  eggChanged: { severity: 'info',     alert: false, reading: 'none', toast: false },
  reset:      { severity: 'info',     alert: false, reading: 'none', toast: false },
  skip:       { severity: 'info',     alert: false, reading: 'none', toast: false },
};

/** Zone classification with a little hysteresis so warnings never chatter. */
export function classify(v: number, lo: number, hi: number, prev: Zone, h: number): Zone {
  if (v > hi) return 'high';
  if (v < lo) return 'low';
  if (prev === 'high' && v > hi - h) return 'high';
  if (prev === 'low' && v < lo + h) return 'low';
  return 'ok';
}

export const heaterActive = (s: SimState) => s.power && s.phase !== 'idle';

export type StatusId = 'offline' | 'ready' | 'running' | 'heating' | 'stable' | 'warning' | 'completed';
export function deriveStatus(s: SimState, p: Params): StatusId {
  if (!s.power) return 'offline';
  if (s.phase === 'idle') return 'ready';
  if (s.phase === 'completed') return 'completed';
  if (s.temp > p.tempMax || s.humZone !== 'ok' && s.tempZone === 'ok') return 'warning';
  if (s.temp < p.tempMin) return 'heating';
  return s.stableTicks >= 5 ? 'stable' : 'running';
}

export interface ActiveWarning { id: 'highTemp' | 'lowTemp' | 'lowHum' | 'highHum' | 'powerOff' | 'completed'; severity: Severity }
export function activeWarnings(s: SimState, p: Params): ActiveWarning[] {
  const w: ActiveWarning[] = [];
  if (!s.power && s.phase !== 'idle') w.push({ id: 'powerOff', severity: 'critical' });
  if (heaterActive(s)) {
    if (s.temp > p.tempMax) w.push({ id: 'highTemp', severity: 'critical' });
    else if (s.temp < p.tempMin) w.push({ id: 'lowTemp', severity: 'warning' });
    if (s.hum < p.humMin) w.push({ id: 'lowHum', severity: 'warning' });
    else if (s.hum > p.humMax) w.push({ id: 'highHum', severity: 'warning' });
  }
  if (s.phase === 'completed') w.push({ id: 'completed', severity: 'normal' });
  return w;
}

export function healthScore(s: SimState, p: Params): number {
  if (!s.power) return 28;
  if (s.phase === 'idle') return 100;
  const tPen = clamp((Math.abs(s.temp - p.temp) / Math.max(p.tempTol, 0.1)) * 14, 0, 55);
  const hPen = clamp((Math.abs(s.hum - p.hum) / Math.max(p.humTol, 0.5)) * 8, 0, 30);
  return Math.round(clamp(100 - tPen - hPen, 5, 100));
}

export function stability(temps: number[]): { sd: number; level: 'excellent' | 'good' | 'unstable' } {
  const a = temps.slice(-20);
  if (a.length < 5) return { sd: 0, level: 'good' };
  const m = a.reduce((x, y) => x + y, 0) / a.length;
  const sd = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length);
  return { sd, level: sd < 0.12 ? 'excellent' : sd < 0.35 ? 'good' : 'unstable' };
}

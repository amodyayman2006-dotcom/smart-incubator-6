export type Lang = 'ar' | 'en';
export type Theme = 'light' | 'dark';
export type Severity = 'critical' | 'warning' | 'normal' | 'info';
export type Phase = 'idle' | 'running' | 'completed';
export type Zone = 'low' | 'ok' | 'high';
export type PageId =
  | 'dashboard' | 'eggs' | 'management' | 'analytics' | 'events'
  | 'alerts' | 'team' | 'settings';

export type EggId = 'chicken' | 'duck' | 'turkey' | 'goose' | 'quail' | 'lovebird' | 'cockatiel';

export interface EggSpec {
  id: EggId;
  ar: string;
  en: string;
  days: number;
  approxDays: boolean;
  temp: number;
  approxTemp: boolean;
  humMin: number;
  humMax: number;
}

export type EventType =
  | 'started' | 'heatingOn' | 'rising' | 'stable' | 'touch' | 'highTemp' | 'release'
  | 'restored' | 'powerOff' | 'powerOn' | 'lowTemp' | 'lowHum' | 'highHum' | 'humOk'
  | 'completed' | 'eggChanged' | 'reset' | 'skip' | 'recognized';

export interface SimEvent {
  id: string;
  ts: number;
  type: EventType;
  severity: Severity;
  alert: boolean;
  temp: number;
  hum: number;
  params?: Record<string, string | number>;
}

export interface SimState {
  eggId: EggId;
  phase: Phase;
  power: boolean;
  touch: boolean;
  startedAt: number | null;
  totalMs: number;
  elapsedMs: number;            // accumulated running time (excludes paused periods)
  runningSince: number | null;  // timestamp when the clock last resumed; null while paused
  temp: number;
  hum: number;
  ambientTemp: number;
  ambientHum: number;
  tempZone: Zone;
  humZone: Zone;
  stableTicks: number;
  lastTick: number;
}

export interface HistoryPoint {
  t: number;
  temp: number;
  hum: number;
  target: number;
  health: number;
  progress: number;
  heater: number;
  mark?: 'start' | 'touch' | 'release' | 'off' | 'on';
}

export interface EggOverride { temp?: number; humTarget?: number; tempTol?: number; humTol?: number }

export interface Settings {
  sound: boolean;
  ambientTemp: number;
  ambientHum: number;
  custom: Partial<Record<EggId, EggOverride>>;
}

export interface Params {
  temp: number; tempTol: number; tempMin: number; tempMax: number;
  hum: number; humTol: number; humMin: number; humMax: number;
}

export interface Emit { type: EventType; params?: Record<string, string | number> }

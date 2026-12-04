import type { EggId, Emit, EggOverride, HistoryPoint, Params, Settings, Severity, SimEvent, SimState } from '../types';
import { getEgg, DAY_MS } from '../data/eggs';
import { getParams } from './params';
import { stepSimulation } from './engine';
import { EVENT_META, healthScore, heaterActive } from './alerts';
import { elapsedAt, pauseClock, progressAt, resumeClock } from './countdown';
import { load, save, remove } from '../services/storage';
import { playSeverity } from '../services/sound';

export const TICK_MS = 1200;
const MAX_EVENTS = 300;
const MAX_HISTORY = 300;

export interface Toast { id: string; severity: Severity; eventId?: string; msg?: string; ts: number }
export interface Snapshot {
  sim: SimState; events: SimEvent[]; history: HistoryPoint[]; settings: Settings; params: Params;
  toasts: Toast[]; startupToken: number; completionToken: number;
}

const DEFAULT_SETTINGS: Settings = { sound: true, ambientTemp: 25, ambientHum: 38, custom: {} };

function freshSim(eggId: EggId, settings: Settings, keep?: Pick<SimState, 'temp' | 'hum' | 'power'>): SimState {
  const now = Date.now();
  return {
    eggId, phase: 'idle', power: keep?.power ?? false, touch: false, startedAt: null,
    totalMs: getEgg(eggId).days * DAY_MS, elapsedMs: 0, runningSince: null,
    temp: keep?.temp ?? settings.ambientTemp, hum: keep?.hum ?? settings.ambientHum,
    ambientTemp: settings.ambientTemp, ambientHum: settings.ambientHum,
    tempZone: 'ok', humZone: 'ok', stableTicks: 0, lastTick: now,
  };
}

let uid = 0;
const newId = () => `${Date.now().toString(36)}-${(uid++).toString(36)}`;

class SimStore {
  private settings: Settings = { ...DEFAULT_SETTINGS, ...load<Partial<Settings>>('settings', {}) };
  private sim: SimState;
  private events: SimEvent[] = load('events2', []);
  private history: HistoryPoint[] = load('history2', []);
  private toasts: Toast[] = [];
  private mark: HistoryPoint['mark'];
  private startupToken = 0;
  private completionToken = 0;
  private listeners = new Set<() => void>();
  private snap!: Snapshot;
  private timer: number | undefined;

  constructor() {
    const saved = load<SimState | null>('sim2', null);
    this.sim = saved ?? freshSim('chicken', this.settings);
    this.build();
  }

  subscribe = (l: () => void) => { this.listeners.add(l); return () => { this.listeners.delete(l); }; };
  getSnapshot = () => this.snap;

  private build() {
    this.snap = {
      sim: this.sim, events: this.events, history: this.history, settings: this.settings,
      params: getParams(this.settings, this.sim.eggId), toasts: this.toasts,
      startupToken: this.startupToken, completionToken: this.completionToken,
    };
  }
  private commit() {
    this.events = this.events.slice(-MAX_EVENTS);
    this.build();
    save('sim2', this.sim); save('events2', this.events); save('history2', this.history); save('settings', this.settings);
    this.listeners.forEach((l) => l());
  }

  private record(e: Emit) {
    const meta = EVENT_META[e.type];
    let severity = meta.severity;
    const ev: SimEvent = { id: newId(), ts: Date.now(), type: e.type, severity, alert: meta.alert, temp: this.sim.temp, hum: this.sim.hum, params: e.params };
    this.events = [...this.events, ev];
    if (meta.toast) this.toasts = [...this.toasts.slice(-3), { id: ev.id, severity, eventId: ev.id, ts: ev.ts }];
    if (meta.toast && this.settings.sound) playSeverity(severity);
  }
  private notify(msg: string, severity: Severity = 'info') {
    this.toasts = [...this.toasts.slice(-3), { id: newId(), severity, msg, ts: Date.now() }];
    if (this.settings.sound) playSeverity(severity);
    this.commit();
  }
  dismissToast = (id: string) => { this.toasts = this.toasts.filter((t) => t.id !== id); this.build(); this.listeners.forEach((l) => l()); };

  // ---- lifecycle ----
  run() {
    if (this.timer) return;
    this.timer = window.setInterval(() => this.tick(), TICK_MS);
  }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = undefined; } }

  tick() {
    const now = Date.now();
    const p = getParams(this.settings, this.sim.eggId);
    const { state, emits } = stepSimulation(this.sim, p, { t: this.settings.ambientTemp, h: this.settings.ambientHum }, now);
    const wasCompleted = this.sim.phase === 'completed';
    this.sim = state;
    emits.forEach((e) => { this.record(e); if (e.type === 'completed' && !wasCompleted) { this.completionToken++; } });
    const pt: HistoryPoint = {
      t: now, temp: state.temp, hum: state.hum, target: p.temp, health: healthScore(state, p),
      progress: Math.round(progressAt(state, now) * 10000) / 100, heater: heaterActive(state) ? 1 : 0, mark: this.mark,
    };
    this.mark = undefined;
    this.history = [...this.history, pt].slice(-MAX_HISTORY);
    this.commit();
  }

  // ---- user actions ----
  selectEgg(id: EggId) {
    if (id === this.sim.eggId) return;
    this.sim = { ...freshSim(id, this.settings, this.sim), touch: false };
    this.record({ type: 'eggChanged', params: { egg: id } });
    this.commit();
  }

  startIncubation() {
    const now = Date.now();
    if (this.sim.phase === 'running') return;
    if (!this.sim.power) return this.notify('needPower', 'warning');
    const egg = this.sim.eggId;
    this.sim = { ...freshSim(egg, this.settings, this.sim), phase: 'running', startedAt: now, touch: false,
      runningSince: this.sim.power ? now : null };
    // a new cycle begins at room temperature
    this.sim.temp = this.sim.ambientTemp; this.sim.hum = this.sim.ambientHum;
    this.mark = 'start';
    this.startupToken++;
    this.record({ type: 'started', params: { egg } });
    if (this.sim.power) { this.record({ type: 'heatingOn' }); this.record({ type: 'rising' }); }
    this.commit();
  }

  togglePower() {
    const now = Date.now();
    if (this.sim.power) {
      this.sim = { ...pauseClock(this.sim, now), power: false };
      this.mark = 'off';
      this.record({ type: 'powerOff' });
    } else {
      this.sim = { ...this.sim, power: true };
      if (this.sim.phase === 'running') this.sim = resumeClock(this.sim, now);
      if (this.sim.phase === 'idle') {
        this.record({ type: 'recognized' });
      } else {
        this.mark = 'on';
        this.record({ type: 'powerOn' });
        this.record({ type: 'heatingOn' });
      }
    }
    this.commit();
  }

  touch() {
    // Silent by design: no toast, no log entry, no marker. The only visible effect is the temperature itself
    // (and the normal high-temperature warning once the safe limit is crossed).
    if (!heaterActive(this.sim) || this.sim.touch) return;
    this.sim = { ...this.sim, touch: true };
    this.commit();
  }
  release() {
    if (!this.sim.touch) return;
    this.sim = { ...this.sim, touch: false };
    this.commit();
  }

  /** Demo helper: jump the countdown to its final 15 seconds to showcase the completion screen. */
  skipToEnd() {
    if (this.sim.phase !== 'running') return this.notify('needRunning', 'warning');
    const now = Date.now();
    this.sim = { ...this.sim, elapsedMs: this.sim.totalMs - 15000, runningSince: this.sim.power ? now : null };
    this.commit();
  }

  resetDemo() {
    this.sim = freshSim('chicken', this.settings);
    this.events = []; this.history = []; this.toasts = []; this.mark = undefined;
    this.record({ type: 'reset' });
    this.commit();
  }
  clearEvents() { this.events = []; this.commit(); }

  setSettings(patch: Partial<Settings>) {
    this.settings = { ...this.settings, ...patch };
    this.commit();
  }
  setOverride(egg: EggId, o: EggOverride | null) {
    const custom = { ...this.settings.custom };
    if (o) custom[egg] = o; else delete custom[egg];
    this.settings = { ...this.settings, custom };
    this.commit();
  }
  wipeAll() { ['sim2', 'events2', 'history2', 'settings'].forEach(remove); }
}

export const store = new SimStore();
export { elapsedAt };

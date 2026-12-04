import type { SimState } from '../types';

/** Reliable, pause-aware clock: elapsed = accumulated + (now - runningSince). Survives refresh. */
export const elapsedAt = (s: SimState, now: number) =>
  Math.min(s.totalMs, s.elapsedMs + (s.runningSince != null ? Math.max(0, now - s.runningSince) : 0));
export const remainingAt = (s: SimState, now: number) => Math.max(0, s.totalMs - elapsedAt(s, now));
export const progressAt = (s: SimState, now: number) =>
  s.phase === 'idle' ? 0 : s.totalMs > 0 ? elapsedAt(s, now) / s.totalMs : 0;
/** Projected completion (moves forward while paused, fixed while running). */
export const expectedEnd = (s: SimState, now: number) => now + remainingAt(s, now);
export const pauseClock = (s: SimState, now: number): SimState =>
  s.runningSince == null ? s : { ...s, elapsedMs: elapsedAt(s, now), runningSince: null };
export const resumeClock = (s: SimState, now: number): SimState =>
  s.runningSince != null ? s : { ...s, runningSince: now };

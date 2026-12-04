import { useEffect, useState, useSyncExternalStore } from 'react';
import { store } from '../simulation/store';

export const useSim = () => useSyncExternalStore(store.subscribe, store.getSnapshot);

/** Re-renders every `ms` and returns Date.now() (used by the countdown). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return now;
}

/** Smoothly animates a displayed number toward `target`. */
export function useAnimatedNumber(target: number, duration = 700) {
  const [v, setV] = useState(target);
  useEffect(() => {
    const from = v; const t0 = performance.now(); let raf = 0;
    const run = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setV(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return v;
}

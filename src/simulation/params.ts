import type { EggId, Params, Settings } from '../types';
import { getEgg } from '../data/eggs';
import { round2 } from '../utils/format';

export const DEFAULT_TEMP_TOL = 0.5;

/** Effective target / safe-range parameters for an egg type (defaults + user overrides). */
export function getParams(settings: Settings, eggId: EggId): Params {
  const egg = getEgg(eggId);
  const o = settings.custom[eggId] ?? {};
  const temp = o.temp ?? egg.temp;
  const tempTol = o.tempTol ?? DEFAULT_TEMP_TOL;
  const hum = o.humTarget ?? (egg.humMin + egg.humMax) / 2;
  const humTol = o.humTol ?? (egg.humMax - egg.humMin) / 2;
  return {
    temp, tempTol, tempMin: round2(temp - tempTol), tempMax: round2(temp + tempTol),
    hum, humTol, humMin: round2(hum - humTol), humMax: round2(hum + humTol),
  };
}

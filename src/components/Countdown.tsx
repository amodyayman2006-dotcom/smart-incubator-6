import { useApp } from '../context/AppContext';
import { useNow } from '../hooks/useSim';
import { remainingAt } from '../simulation/countdown';
import type { SimState } from '../types';
import { pad, splitDuration } from '../utils/format';

export function Countdown({ sim, big }: { sim: SimState; big?: boolean }) {
  const { t } = useApp();
  const now = useNow(250);
  const idle = sim.phase === 'idle';
  const rem = idle ? sim.totalMs : remainingAt(sim, now);
  const { d, h, m, s } = splitDuration(rem);
  const paused = sim.phase === 'running' && sim.runningSince == null;
  const cells: [string, number, string][] = [[t('unit.days'), d, 'd'], [t('unit.hours'), h, 'h'], [t('unit.minutes'), m, 'm'], [t('unit.seconds'), s, 's']];
  return (
    <div dir="ltr" className={`flex items-stretch justify-center gap-1.5 sm:gap-2 ${idle ? 'opacity-60' : ''}`} aria-label={t('dash.remaining')}>
      {cells.map(([label, val, k], i) => (
        <div key={k} className="flex items-stretch gap-1.5 sm:gap-2">
          <div className={`flex flex-col items-center rounded-xl border border-edge bg-raised ${big ? 'min-w-[7.5rem] px-5 py-5' : 'min-w-[3.1rem] px-1.5 py-2.5 sm:min-w-[3.6rem]'} ${paused ? 'border-warn/50' : ''}`}>
            <span className={`num font-bold leading-none ${big ? 'text-7xl' : 'text-3xl'} ${paused ? 'text-warn' : 'text-ink'}`}>{k === 'd' ? String(val) : pad(val)}</span>
            <span className={`mt-1.5 font-medium text-mute ${big ? 'text-base' : 'text-[11px]'}`}>{label}</span>
          </div>
          {i < 3 && <span className={`self-center font-bold text-mute ${big ? 'text-5xl' : 'text-xl'}`}>:</span>}
        </div>
      ))}
    </div>
  );
}

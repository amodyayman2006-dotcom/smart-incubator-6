import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { deriveStatus } from '../simulation/alerts';
import { getEgg } from '../data/eggs';
import { Countdown } from './Countdown';
import { Gauge } from './Gauge';
import { StatusBadge } from './StatusBadge';
import { WarningStack } from './WarningStack';
import { StartButton } from './Controls';

export function Presentation({ onExit }: { onExit: () => void }) {
  const { t, lang } = useApp();
  const { sim, params: p } = useSim();
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => undefined);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onExit(); };
    const onFs = () => { if (!document.fullscreenElement) onExit(); };
    window.addEventListener('keydown', onKey); document.addEventListener('fullscreenchange', onFs);
    return () => {
      window.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFs);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    };
  }, [onExit]);
  const status = deriveStatus(sim, p);
  const egg = getEgg(sim.eggId);
  const active = sim.power;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[60] flex flex-col overflow-auto bg-bg p-4 sm:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold sm:text-5xl">{t('app.name')}</h1>
          <p className="text-mute sm:text-xl">{lang === 'ar' ? egg.ar : egg.en}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={status} large />
          <button className="btn btn-ghost" onClick={onExit}><X size={18} />{t('pres.exit')}</button>
        </div>
      </div>
      <WarningStack big />
      <div className="grid flex-1 content-center gap-4 lg:grid-cols-2">
        <div className="card flex items-center justify-center p-4"><Gauge value={sim.temp} min={15} max={45} lo={p.tempMin} hi={p.tempMax} unit="°C" label={t('dash.temp')} size={Math.min(520, window.innerWidth - 80)} active={active} idle={sim.phase === 'idle'} /></div>
        <div className="card flex items-center justify-center p-4"><Gauge value={sim.hum} min={20} max={80} lo={p.humMin} hi={p.humMax} unit="%" label={t('dash.hum')} size={Math.min(520, window.innerWidth - 80)} active={active} idle={sim.phase === 'idle'} /></div>
      </div>
      <div className="card mt-4 p-4 text-center">
        <p className="mb-3 text-lg font-semibold text-mute">{sim.phase === 'running' && sim.runningSince == null ? `${t('dash.remaining')} — ${t('common.paused')}` : t('dash.remaining')}</p>
        <Countdown sim={sim} big />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2"><StartButton /></div>
    </motion.div>
  );
}

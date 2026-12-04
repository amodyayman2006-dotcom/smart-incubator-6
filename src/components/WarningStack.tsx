import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Snowflake, Droplets, Power, PartyPopper, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { activeWarnings, type ActiveWarning } from '../simulation/alerts';
import { useSim, useNow } from '../hooks/useSim';
import { sevSoft } from './ui';
import type { ReactNode } from 'react';

export function WarningStack({ compact, big }: { compact?: boolean; big?: boolean }) {
  const { t } = useApp();
  const { sim, params, events } = useSim();
  const now = useNow(1000);
  const list = activeWarnings(sim, params);

  const content = (w: ActiveWarning): { icon: ReactNode; title: string; desc: string } => {
    switch (w.id) {
      case 'highTemp': return { icon: <Flame />, title: t('warn.highTemp.t'), desc: t('warn.highTemp.gen') };
      case 'lowTemp': return { icon: <Snowflake />, title: t('warn.lowTemp.t'), desc: t('warn.lowTemp.d') };
      case 'lowHum': return { icon: <Droplets />, title: t('warn.lowHum.t'), desc: t('warn.lowHum.d') };
      case 'highHum': return { icon: <Droplets />, title: t('warn.highHum.t'), desc: t('warn.highHum.d') };
      case 'powerOff': return { icon: <Power />, title: t('warn.off.t'), desc: t('warn.off.d') };
      default: return { icon: <PartyPopper />, title: t('warn.done.t'), desc: t('warn.done.d') };
    }
  };

  // Positive confirmation that lingers for a few seconds after recovery.
  const last = [...events].reverse().find((e) => e.type === 'restored' || e.type === 'stable' || e.type === 'powerOn');
  const recent = last && now - last.ts < 9000 && !list.some((w) => w.id === 'highTemp' || w.id === 'powerOff') ? last : null;
  const okText = recent ? t(recent.type === 'restored' ? 'ok.restored' : recent.type === 'stable' ? 'ok.ideal' : 'ok.powerOn') : '';

  return (
    <div className={`space-y-2 ${compact ? '' : 'mb-4'}`} aria-live="assertive">
      <AnimatePresence initial={false}>
        {list.map((w) => {
          const c = content(w);
          const hot = w.id === 'highTemp';
          return (
            <motion.div key={w.id} layout initial={{ opacity: 0, height: 0, y: -8 }} animate={{ opacity: 1, height: 'auto', y: 0 }} exit={{ opacity: 0, height: 0 }}
              className={`overflow-hidden rounded-2xl border-2 ${sevSoft[w.severity]} ${hot ? 'animate-shake' : ''}`}>
              <div className={`flex items-start gap-3 ${big ? 'p-6' : 'p-4'}`}>
                <motion.span className="mt-0.5 shrink-0" animate={hot || w.id === 'powerOff' ? { scale: [1, 1.18, 1] } : {}} transition={{ repeat: Infinity, duration: 1.1 }}>{c.icon}</motion.span>
                <div>
                  <p className={`font-bold ${big ? 'text-3xl' : hot ? 'text-lg' : 'text-base'}`}>{c.title}</p>
                  <p className={`mt-0.5 text-ink/80 ${big ? 'text-xl' : 'text-sm'}`}>{c.desc}</p>
                </div>
              </div>
              {hot && <motion.div className="h-1 bg-crit" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} />}
            </motion.div>
          );
        })}
        {recent && (
          <motion.div key={`ok-${recent.id}`} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className={`overflow-hidden rounded-2xl border-2 ${sevSoft.normal}`}>
            <div className={`flex items-center gap-3 ${big ? 'p-6 text-2xl' : 'p-4'} font-bold`}><CheckCircle2 />{okText}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

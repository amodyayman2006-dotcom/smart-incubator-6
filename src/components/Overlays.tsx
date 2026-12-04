import { AnimatePresence, motion } from 'framer-motion';
import { Check, Egg } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import type { Key } from '../data/i18n';

const STEPS: Key[] = ['s1', 's2', 's3', 's4', 's5'];

/** Animated startup sequence shown when "Start incubation" is pressed. */
export function StartupSequence() {
  const { t } = useApp();
  const { startupToken } = useSim();
  const first = useRef(startupToken);
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (startupToken === first.current) return;
    setOpen(true); setI(0);
    const iv = setInterval(() => setI((x) => x + 1), 650);
    const to = setTimeout(() => { setOpen(false); clearInterval(iv); }, STEPS.length * 650 + 700);
    return () => { clearInterval(iv); clearTimeout(to); };
  }, [startupToken]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-bg/85 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="card w-[90%] max-w-sm p-7">
            <div className="mb-5 flex items-center gap-3">
              <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 1.4 }} className="rounded-2xl bg-brand/15 p-3 text-brand"><Egg size={28} /></motion.div>
              <h2 className="text-lg font-bold">{t('start.t')}</h2>
            </div>
            <ul className="space-y-3">
              {STEPS.map((k, n) => (
                <motion.li key={k} initial={{ opacity: 0.3 }} animate={{ opacity: n <= i ? 1 : 0.3 }} className="flex items-center gap-3 text-sm font-medium">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full ${n < i ? 'bg-ok text-white' : 'bg-raised'}`}>
                    {n < i ? <Check size={14} /> : n === i ? <motion.span className="h-2.5 w-2.5 rounded-full bg-brand" animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} /> : null}
                  </span>
                  {t(k)}
                </motion.li>
              ))}
            </ul>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-raised">
              <motion.div className="h-full bg-gradient-to-r from-brand to-cyan" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: (STEPS.length * 650) / 1000, ease: 'linear' }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Celebration overlay when the countdown reaches zero (does NOT claim actual hatching). */
export function CompletionOverlay() {
  const { t } = useApp();
  const { completionToken } = useSim();
  const first = useRef(completionToken);
  const [open, setOpen] = useState(false);
  useEffect(() => { if (completionToken !== first.current) setOpen(true); }, [completionToken]);
  const bits = Array.from({ length: 28 }, (_, i) => i);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] flex items-center justify-center overflow-hidden bg-bg/90 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          {bits.map((i) => (
            <motion.span key={i} className="absolute top-0 h-3 w-2 rounded-sm" style={{ left: `${(i * 37) % 100}%`, background: ['#12B5C9', '#1677C8', '#E8892B', '#1F9D6B'][i % 4] }}
              initial={{ y: -40, rotate: 0, opacity: 1 }} animate={{ y: '105vh', rotate: 360 * (i % 2 ? 1 : -1) }} transition={{ duration: 3 + (i % 5) * 0.5, delay: (i % 7) * 0.2, repeat: Infinity, ease: 'linear' }} />
          ))}
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }} className="card relative max-w-lg p-8 text-center">
            <motion.div animate={{ scale: [1, 1.12, 1], rotate: [0, -4, 4, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-ok/15 text-ok"><Egg size={52} /></motion.div>
            <h2 className="mb-2 text-3xl font-bold text-ok">{t('done.t')}</h2>
            <p className="mb-6 text-sm leading-relaxed text-mute">{t('done.d')}</p>
            <button className="btn btn-primary" onClick={() => setOpen(false)}>{t('common.close')}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

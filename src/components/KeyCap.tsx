import { motion } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';

/** Keyboard-style button: animates when its physical key is pressed or when clicked. */
export function KeyCap({ k, code, title, desc, state, onPress, tone = 'brand' }: { k: string; code: string; title: string; desc: string; state: ReactNode; onPress: () => void; tone?: 'brand' | 'crit' | 'ok' }) {
  const [down, setDown] = useState(false);
  useEffect(() => {
    const d = (e: KeyboardEvent) => { if (e.code === code) setDown(true); };
    const u = (e: KeyboardEvent) => { if (e.code === code) setDown(false); };
    window.addEventListener('keydown', d); window.addEventListener('keyup', u);
    return () => { window.removeEventListener('keydown', d); window.removeEventListener('keyup', u); };
  }, [code]);
  const ring = tone === 'crit' ? 'text-crit' : tone === 'ok' ? 'text-ok' : 'text-brand';
  return (
    <div className="card flex flex-col items-center gap-3 p-5 text-center">
      <motion.button onClick={onPress} animate={{ y: down ? 6 : 0, boxShadow: down ? '0 0px 0 rgb(var(--edge))' : '0 6px 0 rgb(var(--edge))' }} transition={{ duration: 0.08 }}
        whileTap={{ y: 6, boxShadow: '0 0px 0 rgb(var(--edge))' }} aria-label={`${k} - ${title}`}
        className={`focus-ring flex h-24 w-24 items-center justify-center rounded-2xl border border-edge bg-raised text-5xl font-bold ${ring}`}>
        {k}
      </motion.button>
      <h3 className="font-bold leading-snug">{title}</h3>
      <p className="min-h-[2.5rem] text-sm text-mute">{desc}</p>
      <div className="w-full rounded-lg bg-raised px-3 py-2 text-sm font-semibold">{state}</div>
    </div>
  );
}

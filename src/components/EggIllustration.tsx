import { motion } from 'framer-motion';
import { clamp } from '../utils/format';

interface Props { temp: number; powered: boolean; heating: boolean; hot: boolean; completed: boolean; size?: number; idle?: boolean }
const EGG = 'M100 12 C152 12 182 92 182 132 C182 182 146 208 100 208 C54 208 18 182 18 132 C18 92 48 12 100 12 Z';

/** Animated "digital egg": the fill level and colour follow the live temperature. */
export function EggIllustration({ temp, powered, heating, hot, completed, size = 180, idle }: Props) {
  const level = clamp((temp - 20) / 22, 0.05, 1);
  const color = !powered ? 'var(--mute)' : hot ? 'var(--crit)' : temp < 36.5 ? 'var(--cyan)' : 'var(--warn)';
  const y = 208 - level * 196;
  return (
    <div className="relative animate-floaty" style={{ width: size, height: size * 1.1 }}>
      {powered && !idle && <div className="absolute inset-4 rounded-full blur-2xl" style={{ background: `rgb(${color} / ${hot ? 0.45 : 0.22})` }} />}
      <svg viewBox="0 0 200 220" className="relative h-full w-full" aria-hidden>
        <defs>
          <clipPath id="eggclip"><path d={EGG} /></clipPath>
          <linearGradient id="shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgb(var(--surface))" /><stop offset="1" stopColor="rgb(var(--raised))" />
          </linearGradient>
        </defs>
        <path d={EGG} fill="url(#shell)" />
        <g clipPath="url(#eggclip)">
          <motion.rect x="0" width="200" height="220" fill={`rgb(${color} / .55)`} initial={false} animate={{ y }} transition={{ type: 'spring', stiffness: 40, damping: 14 }} />
          <motion.path d="M-20 0 Q 30 -10 80 0 T 180 0 T 280 0 V 40 H -20 Z" fill={`rgb(${color} / .85)`} initial={false} animate={{ y: y - 3, x: [0, -100] }}
            transition={{ y: { type: 'spring', stiffness: 40, damping: 14 }, x: { repeat: Infinity, duration: 4, ease: 'linear' } }} />
          <ellipse cx="70" cy="70" rx="14" ry="30" fill="white" opacity=".25" transform="rotate(20 70 70)" />
        </g>
        <path d={EGG} fill="none" stroke="rgb(var(--edge))" strokeWidth="3" />
        {completed && <path d="M72 96 L92 110 L84 126 L108 138 L98 156" fill="none" stroke="rgb(var(--ink))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {heating && powered && (
        <div className="absolute -top-3 inset-x-0 flex justify-center gap-4" aria-hidden>
          {[0, 1, 2].map((i) => (
            <motion.svg key={i} width="14" height="30" viewBox="0 0 14 30" animate={{ y: [8, -10], opacity: [0, 0.9, 0] }} transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.45 }}>
              <path d="M7 0 Q 0 8 7 15 T 7 30" fill="none" stroke={`rgb(${color})`} strokeWidth="2.5" strokeLinecap="round" />
            </motion.svg>
          ))}
        </div>
      )}
    </div>
  );
}

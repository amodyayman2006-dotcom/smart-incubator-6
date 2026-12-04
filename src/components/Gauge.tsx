import { useAnimatedNumber } from '../hooks/useSim';
import { clamp } from '../utils/format';

interface Props { value: number; min: number; max: number; lo: number; hi: number; unit: string; label: string; decimals?: number; size?: number; active?: boolean; idle?: boolean }

const START = 135, SWEEP = 270;
const pt = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, r, a0); const [x1, y1] = pt(cx, cy, r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

/** Circular animated gauge with a highlighted safe band. Colours follow the theme tokens. */
export function Gauge({ value, min, max, lo, hi, unit, label, decimals = 1, size = 240, active = true, idle = false }: Props) {
  const v = useAnimatedNumber(value, 900);
  const ang = (x: number) => START + clamp((x - min) / (max - min), 0, 1) * SWEEP;
  const zone = value > hi ? 'crit' : value < lo ? 'warn' : 'ok';
  const color = !active ? 'rgb(var(--mute))' : idle ? 'rgb(var(--brand))' : `rgb(var(--${zone}))`;
  const c = 100, r = 80;
  const [nx, ny] = pt(c, c, r, ang(v));
  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: size, aspectRatio: '200 / 184', containerType: 'inline-size' }}>
      <svg viewBox="0 0 200 184" className="h-full w-full" role="img" aria-label={`${label} ${value.toFixed(decimals)} ${unit}`}>
        <path d={arc(c, c, r, START, START + SWEEP)} fill="none" stroke="rgb(var(--raised))" strokeWidth="14" strokeLinecap="round" />
        <path d={arc(c, c, r, ang(lo), ang(hi))} fill="none" stroke="rgb(var(--ok) / .35)" strokeWidth="14" />
        <path d={arc(c, c, r, START, Math.max(START + 0.5, ang(v)))} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: 'stroke .4s' }} />
        <circle cx={nx} cy={ny} r="7" fill="rgb(var(--surface))" stroke={color} strokeWidth="3.5" />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-2">
        <span className="font-medium text-mute" style={{ fontSize: '5.6cqw' }}>{label}</span>
        <span className="num font-bold leading-none" style={{ color, fontSize: '25cqw' }}>
          {v.toFixed(decimals)}<span className="font-medium text-mute" style={{ fontSize: '9cqw' }}>{unit}</span>
        </span>
      </div>
    </div>
  );
}

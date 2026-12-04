import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '../context/AppContext';
import type { HistoryPoint, Params, SimState } from '../types';
import { fmtTime } from '../utils/format';
import { elapsedAt } from '../simulation/countdown';
import { useNow } from '../hooks/useSim';
import { Info } from 'lucide-react';

export function useColors() {
  const { theme } = useApp();
  return theme === 'dark'
    ? { brand: '#46AAFF', cyan: '#38D6E8', ok: '#34CD8C', warn: '#FFA83C', crit: '#FF635C', grid: '#213A5A', text: '#8CA3BC', tip: '#0F1D30', raised: '#162A44' }
    : { brand: '#1677C8', cyan: '#0EA5BE', ok: '#169664', warn: '#E07D18', crit: '#D83A34', grid: '#D6E0EB', text: '#607687', tip: '#FFFFFF', raised: '#E8EFF6' };
}

function Empty() {
  const { t } = useApp();
  return <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-mute"><Info size={22} />{t('an.noData')}</div>;
}

const MARK_COLOR = { start: 'brand', touch: 'crit', release: 'ok', off: 'warn', on: 'ok' } as const;

function SeriesChart({ data, field, color, target, band, unit, height, domain, marks = true }: {
  data: HistoryPoint[]; field: 'temp' | 'hum'; color: string; target: number; band: [number, number]; unit: string; height: number; domain: [number, number]; marks?: boolean;
}) {
  const { t, lang, rtl } = useApp();
  const c = useColors();
  if (data.length < 2) return <div style={{ height }}><Empty /></div>;
  const gid = `g-${field}`;
  const marked = marks ? data.filter((d) => d.mark).slice(-8) : [];
  return (
    <div style={{ height }} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 22, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.35} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient>
          </defs>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} reversed={rtl} tickFormatter={(v: number) => fmtTime(v, lang)} tick={{ fill: c.text, fontSize: 11 }} stroke={c.grid} minTickGap={50} />
          <YAxis orientation={rtl ? 'right' : 'left'} domain={domain} tick={{ fill: c.text, fontSize: 11 }} stroke={c.grid} width={42} tickFormatter={(v: number) => v.toFixed(0)} />
          <ReferenceArea y1={band[0]} y2={band[1]} fill={c.ok} fillOpacity={0.1} stroke="none" />
          <ReferenceLine y={target} stroke={c.ok} strokeDasharray="5 4" label={{ value: `${t('an.target')}: \u200E${target}${unit}\u200E`, fill: c.ok, fontSize: 11, position: rtl ? 'insideTopLeft' : 'insideTopRight' }} />
          {marked.map((m) => (
            <ReferenceLine key={m.t} x={m.t} stroke={c[MARK_COLOR[m.mark!]]} strokeDasharray="2 3" label={{ value: t(`mark.${m.mark!}`), fill: c[MARK_COLOR[m.mark!]], fontSize: 10, position: 'top' }} />
          ))}
          <Tooltip contentStyle={{ background: c.tip, border: `1px solid ${c.grid}`, borderRadius: 12, fontSize: 12, color: c.text }} labelFormatter={(v) => fmtTime(Number(v), lang)}
            formatter={(v) => [`${Number(v).toFixed(1)}${unit}`, field === 'temp' ? t('unit.temp') : t('unit.hum')]} />
          <Area type="monotone" dataKey={field} stroke={color} strokeWidth={2.5} fill={`url(#${gid})`} isAnimationActive={false} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TempChart({ data, p, height = 280, marks }: { data: HistoryPoint[]; p: Params; height?: number; marks?: boolean }) {
  const c = useColors();
  const lo = Math.floor(Math.min(...data.map((d) => d.temp), p.tempMin) - 1);
  const hi = Math.ceil(Math.max(...data.map((d) => d.temp), p.tempMax) + 1);
  return <SeriesChart data={data} field="temp" color={c.brand} target={p.temp} band={[p.tempMin, p.tempMax]} unit="°C" height={height} domain={[lo, hi]} marks={marks} />;
}
export function HumChart({ data, p, height = 280 }: { data: HistoryPoint[]; p: Params; height?: number }) {
  const c = useColors();
  const lo = Math.floor(Math.min(...data.map((d) => d.hum), p.humMin) - 3);
  const hi = Math.ceil(Math.max(...data.map((d) => d.hum), p.humMax) + 3);
  return <SeriesChart data={data} field="hum" color={c.cyan} target={p.hum} band={[p.humMin, p.humMax]} unit="%" height={height} domain={[lo, hi]} marks={false} />;
}

export function PerfChart({ data, height = 280 }: { data: HistoryPoint[]; height?: number }) {
  const { t, lang, rtl } = useApp();
  const c = useColors();
  if (data.length < 2) return <div style={{ height }}><Empty /></div>;
  return (
    <div style={{ height }} dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <defs><linearGradient id="g-health" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.ok} stopOpacity={0.4} /><stop offset="1" stopColor={c.ok} stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} reversed={rtl} tickFormatter={(v: number) => fmtTime(v, lang)} tick={{ fill: c.text, fontSize: 11 }} stroke={c.grid} minTickGap={50} />
          <YAxis orientation={rtl ? 'right' : 'left'} domain={[0, 100]} tick={{ fill: c.text, fontSize: 11 }} stroke={c.grid} width={42} />
          <Tooltip contentStyle={{ background: c.tip, border: `1px solid ${c.grid}`, borderRadius: 12, fontSize: 12, color: c.text }} labelFormatter={(v) => fmtTime(Number(v), lang)} formatter={(v) => [`${v}%`, t('an.health')]} />
          <Area type="stepAfter" dataKey="health" stroke={c.ok} strokeWidth={2.5} fill="url(#g-health)" isAnimationActive={false} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProgressDonut({ sim, height = 240 }: { sim: SimState; height?: number }) {
  const { t } = useApp();
  const c = useColors();
  const now = useNow(1000);
  const el = sim.phase === 'idle' ? 0 : elapsedAt(sim, now);
  const pct = sim.totalMs ? (el / sim.totalMs) * 100 : 0;
  const data = [{ n: t('an.elapsed'), v: Math.max(el, 1) }, { n: t('an.remaining'), v: Math.max(sim.totalMs - el, 1) }];
  return (
    <div style={{ height }} className="relative" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="v" innerRadius="68%" outerRadius="90%" startAngle={90} endAngle={-270} stroke="none" isAnimationActive={false}>
            <Cell fill={c.brand} /><Cell fill={c.raised} />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-4xl font-bold">{pct.toFixed(pct < 10 ? 2 : 1)}%</span>
        <span className="text-xs text-mute">{t('dash.progress')}</span>
      </div>
    </div>
  );
}

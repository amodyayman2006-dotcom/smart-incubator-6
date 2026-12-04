import { motion } from 'framer-motion';
import { CalendarClock, CalendarPlus, Droplets, Hourglass, Thermometer, Timer, Flag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNow, useSim } from '../hooks/useSim';
import { deriveStatus } from '../simulation/alerts';
import { elapsedAt, expectedEnd, progressAt, remainingAt } from '../simulation/countdown';
import { getEgg } from '../data/eggs';
import { Card, PageTitle } from '../components/ui';
import { StatusBadge } from '../components/StatusBadge';
import { Countdown } from '../components/Countdown';
import { StartButton } from '../components/Controls';
import { fmtDateTime, pad, splitDuration } from '../utils/format';

function dur(ms: number, t: ReturnType<typeof useApp>['t']) {
  const { d, h, m, s } = splitDuration(ms);
  return `${d} ${t('unit.day')} ${pad(h)}:${pad(m)}:${pad(s)}`;
}

export default function Management() {
  const { t, lang } = useApp();
  const { sim, params: p } = useSim();
  const now = useNow(1000);
  const egg = getEgg(sim.eggId);
  const idle = sim.phase === 'idle';
  const prog = progressAt(sim, now) * 100;
  const total = egg.days;
  const stages = [
    { k: 'mgmt.tl.start', at: 0 }, { k: 'mgmt.tl.c1', at: 0.33 }, { k: 'mgmt.tl.c2', at: 0.66 }, { k: 'mgmt.tl.lock', at: 0.86 }, { k: 'mgmt.tl.end', at: 1 },
  ] as const;
  const Row = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
    <div className="flex items-start gap-3 rounded-xl bg-raised/60 p-3"><span className="mt-0.5 text-brand">{icon}</span><div className="min-w-0"><p className="text-xs text-mute">{label}</p><p className="font-bold">{value}</p></div></div>
  );
  return (
    <div className="space-y-4">
      <PageTitle title={t('mgmt.title')} />
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><h2 className="text-xl font-bold">{lang === 'ar' ? egg.ar : egg.en}</h2><StatusBadge status={deriveStatus(sim, p)} /></div>
          <div className="flex gap-2"><StartButton /></div>
        </div>
        {idle && <p className="mb-4 rounded-xl border border-edge bg-raised/60 p-3 text-sm text-mute">{t('mgmt.notStarted')}</p>}
        {sim.phase === 'running' && !sim.power && <p className="mb-4 rounded-xl border border-warn/40 bg-warn/10 p-3 text-sm font-semibold text-warn">{t('mgmt.pausedNote')}</p>}
        <Countdown sim={sim} />
        <div className="mt-5">
          <div className="mb-1 flex justify-between text-sm"><span className="text-mute">{t('dash.progress')}</span><b className="num">{prog.toFixed(2)}%</b></div>
          <div className="relative h-4 overflow-hidden rounded-full bg-raised">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-cyan" animate={{ width: `${Math.max(prog, 0.8)}%` }} transition={{ duration: 0.8 }} />
            <motion.div className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/30 to-transparent" animate={{ x: ['-100%', '1600%'] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'linear' }} style={{ insetInlineStart: 0 }} />
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Row icon={<CalendarPlus size={18} />} label={t('mgmt.start')} value={sim.startedAt ? <span className="num">{fmtDateTime(sim.startedAt, lang)}</span> : t('common.notStarted')} />
        <Row icon={<CalendarClock size={18} />} label={t('mgmt.end')} value={idle ? '—' : <span className="num">{fmtDateTime(expectedEnd(sim, now), lang)}</span>} />
        <Row icon={<Hourglass size={18} />} label={t('mgmt.total')} value={<span className="num">{total} {t('unit.day')}</span>} />
        <Row icon={<Timer size={18} />} label={t('mgmt.elapsed')} value={<span className="num">{idle ? '—' : dur(elapsedAt(sim, now), t)}</span>} />
        <Row icon={<Timer size={18} />} label={t('mgmt.remaining')} value={<span className="num">{idle ? '—' : dur(remainingAt(sim, now), t)}</span>} />
        <Row icon={<Thermometer size={18} />} label={t('dash.temp')} value={<span className="num">{sim.temp.toFixed(1)}°C <span className="text-xs font-normal text-mute">/ {p.temp.toFixed(1)}°C</span></span>} />
        <Row icon={<Droplets size={18} />} label={t('dash.hum')} value={<span className="num">{sim.hum.toFixed(1)}% <span className="text-xs font-normal text-mute">/ {p.hum.toFixed(1)}%</span></span>} />
      </div>

      <Card title={t('mgmt.timeline')} icon={<Flag size={16} />}>
        <ol className="relative ms-3 border-s-2 border-edge">
          {stages.map((s) => {
            const done = !idle && prog / 100 >= s.at - 1e-9 && (s.at < 1 || sim.phase === 'completed');
            const day = Math.round(s.at * total);
            const next = !done && stages.find((x) => !( !idle && prog / 100 >= x.at - 1e-9)) === s;
            return (
              <li key={s.k} className="mb-6 ms-6 last:mb-0">
                <span className={`absolute -start-[9px] flex h-4 w-4 items-center justify-center rounded-full border-2 ${done ? 'border-ok bg-ok' : next ? 'border-brand bg-surface' : 'border-edge bg-surface'}`}>
                  {next && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />}
                </span>
                <p className={`font-semibold ${done ? 'text-ok' : ''}`}>{t(s.k)}</p>
                <p className="text-xs text-mute">{s.at === 0 ? t('mgmt.tl.day', { d: 1 }) : t('mgmt.tl.day', { d: day })}</p>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-xs text-mute">{t('mgmt.tl.note')}</p>
      </Card>
    </div>
  );
}

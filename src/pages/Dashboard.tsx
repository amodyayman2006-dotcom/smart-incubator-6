import { motion } from 'framer-motion';
import { Activity, Droplets, Gauge as GaugeIcon, HeartPulse, Thermometer, Timer, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNow, useSim } from '../hooks/useSim';
import { deriveStatus, healthScore, heaterActive, stability } from '../simulation/alerts';
import { progressAt } from '../simulation/countdown';
import { getEgg } from '../data/eggs';
import type { PageId } from '../types';
import { Card, SevIcon, sevText } from '../components/ui';
import { StatusBadge } from '../components/StatusBadge';
import { Gauge } from '../components/Gauge';
import { Countdown } from '../components/Countdown';
import { EggIllustration } from '../components/EggIllustration';
import { TempChart } from '../components/Charts';
import { WarningStack } from '../components/WarningStack';
import { StartButton } from '../components/Controls';
import { eventText } from '../utils/eventText';
import { fmtTime } from '../utils/format';

function Stat({ icon, label, value, sub, tone }: { icon: React.ReactNode; label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: string }) {
  return (
    <Card className="!p-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-mute"><span className={tone ?? 'text-brand'}>{icon}</span>{label}</div>
      <div className="text-xl font-bold leading-tight">{value}</div>
      {sub && <div className="mt-1 text-xs text-mute">{sub}</div>}
    </Card>
  );
}

export default function Dashboard({ go }: { go: (p: PageId) => void }) {
  const { t, lang } = useApp();
  const { sim, params: p, history, events } = useSim();
  const now = useNow(1000);
  const egg = getEgg(sim.eggId);
  const eggName = lang === 'ar' ? egg.ar : egg.en;
  const status = deriveStatus(sim, p);
  const heaterOn = heaterActive(sim);
  const hot = sim.temp > p.tempMax;
  const heating = heaterOn && sim.temp < p.temp - 0.15;
  const prog = progressAt(sim, now) * 100;
  const health = healthScore(sim, p);
  const stab = stability(history.map((h) => h.temp));
  const recent = history.slice(-4);
  const slope = recent.length > 2 ? recent[recent.length - 1].temp - recent[0].temp : 0;
  const trend = slope > 0.08 ? 'rising' : slope < -0.08 ? 'falling' : 'steady';
  const TrendIcon = trend === 'rising' ? ArrowUpRight : trend === 'falling' ? ArrowDownRight : Minus;
  const paused = sim.phase === 'running' && !sim.power;
  const cycleLabel = paused ? t('dash.cycle.paused') : t(`dash.cycle.${sim.phase}` as never);
  const healthTone = health >= 80 ? 'text-ok' : health >= 50 ? 'text-warn' : 'text-crit';

  return (
    <div className="space-y-4">
      <WarningStack />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="relative overflow-hidden lg:col-span-2">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(circle_at_30%_30%,black,transparent_70%)]" />
          <div className="relative grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
            <div className="flex flex-col items-center gap-3">
              <EggIllustration temp={sim.temp} powered={sim.power} heating={heating} hot={hot} completed={sim.phase === 'completed'} idle={sim.phase === 'idle'} />
              <StatusBadge status={status} large />
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <div><p className="text-xs text-mute">{t('dash.egg')}</p><p className="text-lg font-bold">{eggName}</p></div>
                <div><p className="text-xs text-mute">{t('dash.cycle')}</p><p className="text-lg font-bold">{cycleLabel}</p></div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:gap-4">
                <div>
                  <Gauge value={sim.temp} min={15} max={45} lo={p.tempMin} hi={p.tempMax} unit="°C" label={t('dash.temp')} active={sim.power} idle={sim.phase === 'idle'} size={220} />
                  <p className="-mt-1 text-center text-xs text-mute">{t('common.target')} <span className="num">{p.temp.toFixed(1)}°C</span> · <TrendIcon size={13} className="inline" /> {t(`common.${trend}` as never)}</p>
                </div>
                <div>
                  <Gauge value={sim.hum} min={20} max={80} lo={p.humMin} hi={p.humMax} unit="%" label={t('dash.hum')} active={sim.power} idle={sim.phase === 'idle'} size={220} />
                  <p className="-mt-1 text-center text-xs text-mute">{t('common.target')} <span className="num">{p.hum.toFixed(1)}%</span></p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title={t('dash.remaining')} icon={<Timer size={16} />} className="flex flex-col gap-4">
          <Countdown sim={sim} />
          {sim.phase === 'running' && !sim.power && <p className="rounded-lg bg-warn/10 p-2 text-center text-xs font-semibold text-warn">{t('common.paused')} — {t('mgmt.pausedNote')}</p>}
          <div>
            <div className="mb-1 flex justify-between text-xs text-mute"><span>{t('dash.progress')}</span><span className="num font-semibold text-ink">{prog.toFixed(prog < 10 ? 2 : 1)}%</span></div>
            <div className="h-2.5 overflow-hidden rounded-full bg-raised"><motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-cyan" animate={{ width: `${Math.max(prog, 0.6)}%` }} transition={{ duration: 0.8 }} /></div>
          </div>
          {sim.phase !== 'running' && <div className="flex flex-wrap gap-2"><StartButton big /></div>}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-6">
        <Stat icon={<Thermometer size={16} />} label={t('dash.idealTemp')} value={<span className="num">{p.temp.toFixed(1)}°C</span>} sub={<span className="num">{t('common.safeRange')}: {p.tempMin.toFixed(1)}–{p.tempMax.toFixed(1)}</span>} />
        <Stat icon={<Droplets size={16} />} label={t('dash.idealHum')} value={<span className="num">{p.hum.toFixed(1)}%</span>} sub={<span className="num">{t('common.safeRange')}: {p.humMin.toFixed(1)}–{p.humMax.toFixed(1)}</span>} tone="text-cyan" />
        <Stat icon={<HeartPulse size={16} />} label={t('dash.health')} value={<span className={`num ${healthTone}`}>{health}%</span>} sub={<div className="h-1.5 rounded-full bg-raised"><div className={`h-full rounded-full ${health >= 80 ? 'bg-ok' : health >= 50 ? 'bg-warn' : 'bg-crit'}`} style={{ width: `${health}%` }} /></div>} tone={healthTone} />
        <Stat icon={<Activity size={16} />} label={t('dash.stability')} value={t(`dash.stab.${stab.level}` as never)} sub={<span className="num">σ = {stab.sd.toFixed(2)}°C</span>} tone={stab.level === 'unstable' ? 'text-crit' : 'text-ok'} />
        <Stat icon={<GaugeIcon size={16} />} label={t('dash.heater')} value={!sim.power || sim.phase === 'idle' ? t('dash.heater.off') : heating ? t('dash.heater.on') : t('dash.heater.holding')} sub={`${t('dash.power')}: ${sim.power ? t('common.on') : t('common.off')} · ${t('dash.monitoring')}: ${sim.power ? t('common.active') : t('common.suspended')}`} tone={sim.power ? 'text-ok' : 'text-crit'} />
        <Stat icon={<Thermometer size={16} />} label={t('dash.ambient')} value={<span className="num">{sim.ambientTemp.toFixed(1)}°C</span>} sub={<span className="num">{sim.ambientHum.toFixed(0)}%</span>} tone="text-mute" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title={t('dash.liveTemp')} className="lg:col-span-2" action={<button className="text-xs font-semibold text-brand" onClick={() => go('analytics')}>{t('nav.analytics')}</button>}>
          <TempChart data={history.slice(-150)} p={p} height={260} />
        </Card>
        <Card title={t('dash.recent')} action={<button className="text-xs font-semibold text-brand" onClick={() => go('events')}>{t('nav.events')}</button>}>
          {events.length === 0 ? <p className="py-8 text-center text-sm text-mute">{t('dash.noEvents')}</p> : (
            <ul className="max-h-[260px] space-y-2 overflow-auto scroll-thin">
              {[...events].reverse().slice(0, 8).map((e) => { const x = eventText(e, t, lang); return (
                <li key={e.id} className="flex items-start gap-2 rounded-lg bg-raised/60 p-2 text-sm">
                  <span className={sevText[e.severity]}><SevIcon s={e.severity} size={16} /></span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{x.title}</p><p className="num text-xs text-mute">{fmtTime(e.ts, lang)} · {e.temp.toFixed(1)}°C</p></div>
                </li>); })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

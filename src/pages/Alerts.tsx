import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { activeWarnings, heaterActive } from '../simulation/alerts';
import type { Severity } from '../types';
import { Card, PageTitle, SevBadge, SevIcon, sevSoft } from '../components/ui';
import { eventText, readingOf } from '../utils/eventText';
import { fmtDateTime } from '../utils/format';
import { WarningStack } from '../components/WarningStack';

export default function Alerts() {
  const { t, lang } = useApp();
  const { sim, params: p, events } = useSim();
  const w = activeWarnings(sim, p);
  const has = (id: string) => w.some((x) => x.id === id);
  const on = heaterActive(sim);
  const checks: { k: string; v: string; s: Severity; reading: string }[] = [
    { k: 'al.chk.temp', v: has('highTemp') ? 'al.v.high' : has('lowTemp') ? 'al.v.low' : 'al.v.ok', s: has('highTemp') ? 'critical' : has('lowTemp') ? 'warning' : 'normal', reading: `${sim.temp.toFixed(1)}°C` },
    { k: 'al.chk.hum', v: has('highHum') ? 'al.v.high' : has('lowHum') ? 'al.v.low' : 'al.v.ok', s: has('highHum') || has('lowHum') ? 'warning' : 'normal', reading: `${sim.hum.toFixed(1)}%` },
    { k: 'al.chk.power', v: sim.power ? 'al.v.ok' : 'al.v.off', s: sim.power ? 'normal' : 'critical', reading: sim.power ? t('common.on') : t('common.off') },
    { k: 'al.chk.cycle', v: sim.phase === 'idle' ? 'al.v.standby' : sim.phase === 'completed' ? 'al.v.done' : on ? 'al.v.running' : 'al.v.off', s: sim.phase === 'idle' ? 'info' : sim.phase === 'completed' ? 'normal' : on ? 'info' : 'warning', reading: '' },
  ];
  const hist = [...events].filter((e) => e.alert).reverse();
  return (
    <div className="space-y-4">
      <PageTitle title={t('al.title')} />
      <Card title={t('al.active')}>
        {w.length === 0 && <p className="mb-3 flex items-center gap-2 font-semibold text-ok"><CheckCircle2 size={18} />{t('al.allGood')}</p>}
        <WarningStack compact />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {checks.map((c) => (
            <div key={c.k} className={`rounded-xl border p-3 ${sevSoft[c.s]}`}>
              <p className="flex items-center gap-1.5 text-xs font-semibold"><SevIcon s={c.s} size={14} />{t(c.k as never)}</p>
              <p className="mt-1 font-bold text-ink">{t(c.v as never)}</p>
              {c.reading && <p className="num text-sm text-mute">{c.reading}</p>}
            </div>
          ))}
        </div>
      </Card>
      <Card title={t('al.history')}>
        {hist.length === 0 ? <p className="py-10 text-center text-sm text-mute">{t('al.empty')}</p> : (
          <ul className="max-h-[60vh] space-y-2 overflow-auto scroll-thin">
            {hist.map((e) => { const x = eventText(e, t, lang); const r = readingOf(e); return (
              <li key={e.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${sevSoft[e.severity]}`}>
                <SevIcon s={e.severity} size={20} />
                <div className="min-w-0 flex-1"><p className="font-bold text-ink">{x.title}</p><p className="text-sm text-ink/70">{x.desc}</p><p className="num mt-0.5 text-xs text-mute">{fmtDateTime(e.ts, lang)}</p></div>
                {r !== 'none' && <span className="num rounded-lg bg-surface px-2 py-1 text-sm font-bold text-ink">{r === 'temp' ? `${e.temp.toFixed(1)}°C` : `${e.hum.toFixed(1)}%`}</span>}
                <SevBadge s={e.severity} />
              </li>); })}
          </ul>
        )}
      </Card>
    </div>
  );
}

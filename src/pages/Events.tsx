import { Download, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { store } from '../simulation/store';
import type { Severity } from '../types';
import { Card, ConfirmDialog, PageTitle, SevBadge } from '../components/ui';
import { eventText, readingOf } from '../utils/eventText';
import { fmtDateTime } from '../utils/format';

export default function Events() {
  const { t, lang } = useApp();
  const { events } = useSim();
  const [f, setF] = useState<Severity | 'all'>('all');
  const [ask, setAsk] = useState(false);
  const list = useMemo(() => [...events].reverse().filter((e) => f === 'all' || e.severity === f), [events, f]);
  const exportCsv = () => {
    const rows = [['time', 'type', 'severity', 'title', 'description', 'temp_c', 'humidity_pct'], ...events.map((e) => { const x = eventText(e, t, lang); return [new Date(e.ts).toISOString(), e.type, e.severity, x.title, x.desc, e.temp, e.hum]; })];
    const csv = '\ufeff' + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'smart-incubator-events.csv'; a.click();
  };
  return (
    <div>
      <PageTitle title={t('ev.title')} />
      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {(['all', 'critical', 'warning', 'normal', 'info'] as const).map((s) => (
            <button key={s} onClick={() => setF(s)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${f === s ? 'border-brand bg-brand text-white dark:text-bg' : 'border-edge bg-surface hover:bg-raised'}`}>{t(`sev.${s}`)}</button>
          ))}
          <span className="ms-auto flex gap-2">
            <button className="btn btn-ghost !py-1.5" onClick={exportCsv} disabled={!events.length}><Download size={15} />{t('btn.export')}</button>
            <button className="btn btn-ghost !py-1.5" onClick={() => setAsk(true)} disabled={!events.length}><Trash2 size={15} />{t('btn.clear')}</button>
          </span>
        </div>
        {list.length === 0 ? <p className="py-12 text-center text-sm text-mute">{t('ev.empty')}</p> : (
          <ul className="max-h-[68vh] space-y-2 overflow-auto scroll-thin">
            {list.map((e) => { const x = eventText(e, t, lang); const r = readingOf(e); return (
              <li key={e.id} className="grid gap-1 rounded-xl border border-edge bg-raised/40 p-3 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-4">
                <span className="num text-xs text-mute">{fmtDateTime(e.ts, lang)}</span>
                <div><p className="font-semibold">{x.title}</p><p className="text-sm text-mute">{x.desc}</p></div>
                <div className="flex items-center gap-3 sm:justify-end">
                  {r !== 'none' && <span className="num rounded-lg bg-surface px-2 py-1 text-sm font-bold">{r === 'temp' ? `${e.temp.toFixed(1)}°C` : `${e.hum.toFixed(1)}%`}</span>}
                  <SevBadge s={e.severity} />
                </div>
              </li>); })}
          </ul>
        )}
      </Card>
      <ConfirmDialog open={ask} danger title={t('ev.clearTitle')} body={t('ev.clearBody')} onCancel={() => setAsk(false)} onConfirm={() => { store.clearEvents(); setAsk(false); }} />
    </div>
  );
}

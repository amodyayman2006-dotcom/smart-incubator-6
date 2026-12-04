import { Cpu, FlaskConical, Moon, RotateCcw, Sun, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { store } from '../simulation/store';
import { getEgg } from '../data/eggs';
import { Card, PageTitle } from '../components/ui';
import { ResetButton } from '../components/Controls';

function NumField({ label, value, min, max, step, onCommit }: { label: string; value: number; min: number; max: number; step: number; onCommit: (v: number) => void }) {
  const [d, setD] = useState(String(value));
  useEffect(() => setD(String(value)), [value]);
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-mute">{label}</span>
      <input className="input num" type="number" inputMode="decimal" min={min} max={max} step={step} value={d}
        onChange={(e) => { setD(e.target.value); const v = parseFloat(e.target.value); if (!Number.isNaN(v) && v >= min && v <= max) onCommit(v); }}
        onBlur={() => setD(String(value))} />
    </label>
  );
}

function Seg({ value, options, onChange }: { value: string; options: [string, string, React.ReactNode?][]; onChange: (v: string) => void }) {
  return (
    <div className="inline-flex rounded-xl border border-edge bg-raised p-1">
      {options.map(([v, l, icon]) => (
        <button key={v} onClick={() => onChange(v)} className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold ${value === v ? 'bg-surface text-brand shadow' : 'text-mute'}`}>{icon}{l}</button>
      ))}
    </div>
  );
}

export default function SettingsPage() {
  const { t, lang, theme, setLang, setTheme } = useApp();
  const { sim, params: p, settings } = useSim();
  const egg = getEgg(sim.eggId);
  const o = settings.custom[sim.eggId] ?? {};
  const set = (patch: object) => store.setOverride(sim.eggId, { ...o, ...patch });
  return (
    <div className="space-y-4">
      <PageTitle title={t('set.title')} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('set.general')}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{t('set.language')}</span>
              <Seg value={lang} onChange={(v) => setLang(v as 'ar' | 'en')} options={[['ar', 'العربية'], ['en', 'English']]} /></div>
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{t('set.theme')}</span>
              <Seg value={theme} onChange={(v) => setTheme(v as 'light' | 'dark')} options={[['light', t('set.light'), <Sun size={15} key="s" />], ['dark', t('set.dark'), <Moon size={15} key="m" />]]} /></div>
            <div className="flex items-center justify-between gap-2">
              <div><p className="flex items-center gap-2 font-semibold"><Volume2 size={16} />{t('set.sound')}</p><p className="text-xs text-mute">{t('set.soundNote')}</p></div>
              <button role="switch" aria-checked={settings.sound} onClick={() => store.setSettings({ sound: !settings.sound })} className={`relative h-7 w-12 rounded-full ${settings.sound ? 'bg-brand' : 'bg-edge'}`}>
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${settings.sound ? 'start-6' : 'start-1'}`} />
              </button>
            </div>
          </div>
        </Card>

        <Card title={t('set.ambient')} icon={<FlaskConical size={16} />}>
          <div className="grid grid-cols-2 gap-3">
            <NumField label={t('set.ambTemp')} value={settings.ambientTemp} min={10} max={35} step={0.5} onCommit={(v) => store.setSettings({ ambientTemp: v })} />
            <NumField label={t('set.ambHum')} value={settings.ambientHum} min={10} max={90} step={1} onCommit={(v) => store.setSettings({ ambientHum: v })} />
          </div>
        </Card>

        <Card title={`${t('set.thresholds')} — ${t('set.forEgg', { egg: lang === 'ar' ? egg.ar : egg.en })}`} className="lg:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <NumField label={t('set.targetTemp')} value={p.temp} min={30} max={42} step={0.1} onCommit={(v) => set({ temp: v })} />
            <NumField label={t('set.tempTol')} value={p.tempTol} min={0.1} max={3} step={0.1} onCommit={(v) => set({ tempTol: v })} />
            <NumField label={t('set.targetHum')} value={p.hum} min={20} max={90} step={0.5} onCommit={(v) => set({ humTarget: v })} />
            <NumField label={t('set.humTol')} value={p.humTol} min={1} max={20} step={0.5} onCommit={(v) => set({ humTol: v })} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-mute">
            <span className="num">{t('set.safeTemp')}: <b className="text-ink">{p.tempMin.toFixed(1)} – {p.tempMax.toFixed(1)} °C</b></span>
            <span className="num">{t('set.safeHum')}: <b className="text-ink">{p.humMin.toFixed(1)} – {p.humMax.toFixed(1)} %</b></span>
            <button className="btn btn-ghost ms-auto !py-1.5" onClick={() => store.setOverride(sim.eggId, null)}><RotateCcw size={15} />{t('set.restoreDef')}</button>
          </div>
        </Card>

        <Card title={t('set.data')}><ResetButton /></Card>
        <Card title={t('set.hw')} icon={<Cpu size={16} />}><p className="text-sm leading-relaxed text-mute">{t('set.hwBody')}</p></Card>
      </div>
    </div>
  );
}

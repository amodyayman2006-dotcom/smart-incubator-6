import { Flame, Hand, HandMetal, Play, Power, PowerOff, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { store } from '../simulation/store';
import { ConfirmDialog } from './ui';

export function StartButton({ big }: { big?: boolean }) {
  const { t } = useApp();
  const { sim } = useSim();
  if (sim.phase === 'running') return null;
  return (
    <button className={`btn btn-primary ${big ? 'px-8 py-4 text-lg' : ''}`} onClick={() => store.startIncubation()}>
      <Play size={big ? 22 : 18} fill="currentColor" />{sim.phase === 'completed' ? t('btn.restart') : t('btn.start')}
    </button>
  );
}

export function PowerButton() {
  const { t } = useApp();
  const { sim } = useSim();
  const [ask, setAsk] = useState(false);
  return (
    <>
      <button className={`btn ${sim.power ? 'btn-outline' : 'btn-primary'}`} onClick={() => (sim.power ? setAsk(true) : store.togglePower())}>
        {sim.power ? <PowerOff size={18} /> : <Power size={18} />}{sim.power ? t('btn.powerOff') : t('btn.powerOn')}
      </button>
      <ConfirmDialog open={ask} danger title={t('confirm.powerTitle')} body={t('confirm.powerBody')} onCancel={() => setAsk(false)} onConfirm={() => { setAsk(false); store.togglePower(); }} />
    </>
  );
}

export function TouchButtons() {
  const { t } = useApp();
  return (
    <>
      <button className="btn btn-outline" onClick={() => store.touch()}><Flame size={18} className="text-crit" />{t('btn.touch')}<kbd className="rounded bg-raised px-1.5 text-xs text-mute">V</kbd></button>
      <button className="btn btn-outline" onClick={() => store.release()}><HandMetal size={18} className="text-ok" />{t('btn.release')}<kbd className="rounded bg-raised px-1.5 text-xs text-mute">B</kbd></button>
    </>
  );
}

export function SkipButton() {
  const { t } = useApp();
  const { sim } = useSim();
  if (sim.phase !== 'running') return null;
  return <button className="btn btn-ghost" onClick={() => store.skipToEnd()}><Hand size={16} />{t('btn.skip')}</button>;
}

export function ResetButton({ className = '' }: { className?: string }) {
  const { t } = useApp();
  const [ask, setAsk] = useState(false);
  return (
    <>
      <button className={`btn btn-ghost ${className}`} onClick={() => setAsk(true)}><RotateCcw size={16} />{t('btn.reset')}</button>
      <ConfirmDialog open={ask} danger title={t('set.resetTitle')} body={t('set.resetBody')} onCancel={() => setAsk(false)} onConfirm={() => { setAsk(false); store.resetDemo(); }} />
    </>
  );
}

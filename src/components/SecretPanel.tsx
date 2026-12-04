import { FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { store } from '../simulation/store';
import { KeyCap } from './KeyCap';
import { Modal, CloseBtn } from './ui';
import { Countdown } from './Countdown';
import { ResetButton, SkipButton, StartButton } from './Controls';

/** Hidden operator panel. Only reachable by clicking a member name on the Team page. */
export function SecretPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useApp();
  const { sim } = useSim();
  return (
    <Modal open={open} onClose={onClose} size="xl">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">{t('ctl.title')}</h2>
          <p className="mt-1 text-sm text-mute">{t('ctl.sub')}</p>
        </div>
        <CloseBtn onClick={onClose} />
      </div>
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm">
        <FlaskConical size={16} className="mt-0.5 shrink-0 text-warn" />
        <p><b className="text-warn">{t('sim.mode')}</b> — {t('sim.note')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <KeyCap k="A" code="KeyA" title={t('ctl.A')} desc={t('ctl.layoutNote')} onPress={() => store.togglePower()} tone="ok"
          state={<span className={sim.power ? 'text-ok' : 'text-crit'}>{t('dash.power')}: {sim.power ? t('common.on') : t('common.off')}</span>} />
        <KeyCap k="V" code="KeyV" title={t('ctl.V')} desc={`${t('dash.temp')}: ${sim.temp.toFixed(1)}°C`} onPress={() => store.touch()} tone="crit"
          state={<span className={sim.touch ? 'text-crit' : 'text-mute'}>{sim.touch ? t('ctl.touchActive') : t('ctl.touchIdle')}</span>} />
        <KeyCap k="B" code="KeyB" title={t('ctl.B')} desc={`${t('dash.temp')}: ${sim.temp.toFixed(1)}°C`} onPress={() => store.release()}
          state={<span>{sim.touch ? t('ctl.touchActive') : t('ctl.touchIdle')}</span>} />
      </div>
      <div className="mt-5 rounded-2xl border border-edge p-4">
        <Countdown sim={sim} />
        <div className="mt-4 flex flex-wrap justify-center gap-2"><StartButton /><SkipButton /><ResetButton /></div>
      </div>
      <ol className="mt-5 list-decimal space-y-1.5 ps-5 text-sm leading-relaxed">
        {(['ctl.step1', 'ctl.step2', 'ctl.step3', 'ctl.step4'] as const).map((k) => <li key={k}>{t(k)}</li>)}
      </ol>
    </Modal>
  );
}

import type { StatusId } from '../simulation/alerts';
import { useApp } from '../context/AppContext';
import type { Severity } from '../types';
import { sevBg, sevSoft } from './ui';

const sevOf: Record<StatusId, Severity | 'muted'> = {
  offline: 'critical', ready: 'muted', running: 'info', heating: 'warning', stable: 'normal', warning: 'critical', completed: 'normal',
};

export function StatusBadge({ status, large }: { status: StatusId; large?: boolean }) {
  const { t } = useApp();
  const s = sevOf[status];
  const cls = s === 'muted' ? 'bg-raised border-edge text-mute' : sevSoft[s];
  const dot = s === 'muted' ? 'bg-mute' : sevBg[s];
  const pulse = status !== 'ready' && status !== 'offline';
  return (
    <span role="status" className={`inline-flex items-center gap-2.5 rounded-full border font-bold ${cls} ${large ? 'px-5 py-2.5 text-lg' : 'px-3 py-1 text-sm'}`}>
      <span className="relative flex h-2.5 w-2.5">
        {pulse && <span className={`absolute inset-0 rounded-full ${dot} animate-pulseRing`} />}
        <span className={`relative h-2.5 w-2.5 rounded-full ${dot}`} />
      </span>
      {t(`status.${status}`)}
    </span>
  );
}

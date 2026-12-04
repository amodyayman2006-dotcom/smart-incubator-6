import { AnimatePresence, motion } from 'framer-motion';
import { AlertOctagon, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Severity } from '../types';
import { useApp } from '../context/AppContext';

export const sevText: Record<Severity, string> = { critical: 'text-crit', warning: 'text-warn', normal: 'text-ok', info: 'text-info' };
export const sevSoft: Record<Severity, string> = {
  critical: 'bg-crit/10 border-crit/40 text-crit', warning: 'bg-warn/10 border-warn/40 text-warn',
  normal: 'bg-ok/10 border-ok/40 text-ok', info: 'bg-info/10 border-info/40 text-info',
};
export const sevBg: Record<Severity, string> = { critical: 'bg-crit', warning: 'bg-warn', normal: 'bg-ok', info: 'bg-info' };

export function SevIcon({ s, size = 18 }: { s: Severity; size?: number }) {
  const P = s === 'critical' ? AlertOctagon : s === 'warning' ? AlertTriangle : s === 'normal' ? CheckCircle2 : Info;
  return <P size={size} className="shrink-0" />;
}

export function SevBadge({ s }: { s: Severity }) {
  const { t } = useApp();
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${sevSoft[s]}`}>
      <SevIcon s={s} size={13} />{t(`sev.${s}`)}
    </span>
  );
}

export function Card({ children, className = '', title, icon, action }: { children: ReactNode; className?: string; title?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <section className={`card p-4 sm:p-5 ${className}`}>
      {title && (
        <header className="mb-3 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-mute">{icon}{title}</h3>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      {sub && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-mute">{sub}</p>}
    </div>
  );
}

export function Modal({ open, onClose, children, wide, size }: { open: boolean; onClose: () => void; children: ReactNode; wide?: boolean; size?: 'xl' }) {
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} initial={{ scale: 0.94, y: 12, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
            className={`card w-full ${size === 'xl' ? 'max-w-3xl' : wide ? 'max-w-lg' : 'max-w-md'} max-h-[90vh] overflow-auto p-6`}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function ConfirmDialog({ open, title, body, danger, onConfirm, onCancel }: { open: boolean; title: string; body: string; danger?: boolean; onConfirm: () => void; onCancel: () => void }) {
  const { t } = useApp();
  return (
    <Modal open={open} onClose={onCancel}>
      <h2 className="mb-2 text-lg font-bold">{title}</h2>
      <p className="mb-5 text-sm leading-relaxed text-mute">{body}</p>
      <div className="flex justify-end gap-2">
        <button className="btn btn-ghost" onClick={onCancel}>{t('common.cancel')}</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} autoFocus>{t('common.confirm')}</button>
      </div>
    </Modal>
  );
}

export function CloseBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="rounded-lg p-1 text-mute hover:bg-raised" aria-label="close"><X size={16} /></button>;
}

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { store, type Toast } from '../simulation/store';
import { eventText } from '../utils/eventText';
import { CloseBtn, SevIcon, sevSoft } from './ui';
import type { Key } from '../data/i18n';

function ToastItem({ toast }: { toast: Toast }) {
  const { t, lang } = useApp();
  const { events } = useSim();
  useEffect(() => { const id = setTimeout(() => store.dismissToast(toast.id), 6500); return () => clearTimeout(id); }, [toast.id]);
  const ev = toast.eventId ? events.find((e) => e.id === toast.eventId) : undefined;
  const txt = ev ? eventText(ev, t, lang) : { title: t(`msg.${toast.msg}` as Key), desc: '' };
  return (
    <motion.div layout initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      className={`glass pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border-2 p-3.5 shadow-xl ${sevSoft[toast.severity]}`}>
      <SevIcon s={toast.severity} size={20} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{txt.title}</p>
        {txt.desc && <p className="mt-0.5 text-xs text-ink/75">{txt.desc}</p>}
      </div>
      <CloseBtn onClick={() => store.dismissToast(toast.id)} />
    </motion.div>
  );
}

export function Toasts() {
  const { toasts } = useSim();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[80] flex flex-col items-center gap-2 px-3">
      <AnimatePresence>{toasts.map((x) => <ToastItem key={x.id} toast={x} />)}</AnimatePresence>
    </div>
  );
}

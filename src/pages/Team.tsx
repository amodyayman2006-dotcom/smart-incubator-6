import { motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { TEAM } from '../data/team';
import { PageTitle } from '../components/ui';
import { SecretPanel } from '../components/SecretPanel';

export default function Team() {
  const { t } = useApp();
  const [secret, setSecret] = useState(false);
  const last = useRef(0);
  // Double click / double tap (two taps within 450 ms) opens the operator panel.
  const tap = () => { const n = Date.now(); if (n - last.current < 450) { last.current = 0; setSecret(true); } else last.current = n; };
  return (
    <div>
      <PageTitle title={t('team.title')} sub={t('team.sub')} />
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {TEAM.map((m, i) => (
          <motion.article key={m.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} whileHover={{ y: -6 }} className="card flex flex-col items-center p-6 text-center">
            <motion.div whileHover={{ scale: 1.05 }} className="relative mb-4">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-brand via-cyan to-brand opacity-80 blur-[3px]" />
              <div className="relative h-40 w-40 overflow-hidden rounded-full border-4 border-surface bg-raised">
                <img src={m.photo} alt={m.name} className="h-full w-full object-cover" draggable={false} />
              </div>
            </motion.div>
            {/* Looks like any other name. On the first member it silently opens (double click) the operator panel. */}
            <h3 className="select-none cursor-default text-lg font-bold" onClick={m.id === 'ayman' ? tap : undefined}>{m.name}</h3>
          </motion.article>
        ))}
      </div>
      <SecretPanel open={secret} onClose={() => setSecret(false)} />
    </div>
  );
}

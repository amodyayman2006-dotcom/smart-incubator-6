import { motion } from 'framer-motion';
import { Check, Clock, Droplets, Thermometer } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { EGGS } from '../data/eggs';
import { getParams } from '../simulation/params';
import { store } from '../simulation/store';
import type { EggId } from '../types';
import { AnimalImage } from '../components/AnimalImage';
import { ConfirmDialog, PageTitle } from '../components/ui';

export default function Eggs() {
  const { t, lang } = useApp();
  const { sim, settings } = useSim();
  const [pending, setPending] = useState<EggId | null>(null);
  const choose = (id: EggId) => { if (sim.phase === 'running') setPending(id); else store.selectEgg(id); };
  const ap = (b: boolean) => (b ? <span className="me-1.5 font-normal text-mute">{t('common.approx')}</span> : null);
  return (
    <div>
      <PageTitle title={t('eggs.title')} sub={t('eggs.sub')} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {EGGS.map((e, i) => {
          const sel = sim.eggId === e.id;
          const p = getParams(settings, e.id);
          return (
            <motion.article key={e.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }}
              className={`card overflow-hidden ${sel ? 'ring-2 ring-brand' : ''}`}>
              <div className="relative h-44">
                <AnimalImage id={e.id} alt={lang === 'ar' ? e.ar : e.en} className="h-full w-full" />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-3 pb-8 text-white">
                  <h3 className="text-xl font-bold leading-tight">{lang === 'ar' ? e.ar : e.en}</h3>
                  <p className="text-xs opacity-85">{lang === 'ar' ? e.en : e.ar}</p>
                </div>
                {sel && <span className="absolute bottom-3 end-3 flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white"><Check size={13} />{t('btn.selected')}</span>}
              </div>
              <div className="space-y-2 p-4 text-sm">
                <div className="flex items-center gap-2"><Clock size={16} className="text-brand" /><span className="text-mute">{t('eggs.duration')}</span><b className="ms-auto num">{ap(e.approxDays)}{e.days} {t('unit.day')}</b></div>
                <div className="flex items-center gap-2"><Thermometer size={16} className="text-warn" /><span className="text-mute">{t('eggs.temp')}</span><b className="ms-auto num">{ap(e.approxTemp)}{p.temp.toFixed(1)}°C</b></div>
                <div className="flex items-center gap-2"><Droplets size={16} className="text-cyan" /><span className="text-mute">{t('eggs.hum')}</span><b className="ms-auto num">{p.humMin}–{p.humMax}%</b></div>
                <button className={`btn mt-2 w-full ${sel ? 'btn-ghost' : 'btn-primary'}`} onClick={() => choose(e.id)} disabled={sel}>{sel ? t('btn.selected') : t('btn.select')}</button>
              </div>
            </motion.article>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-mute">{t('eggs.photoNote')}</p>
      <ConfirmDialog open={!!pending} danger title={t('eggs.confirmTitle')} body={t('eggs.confirmBody')} onCancel={() => setPending(null)} onConfirm={() => { if (pending) store.selectEgg(pending); setPending(null); }} />
    </div>
  );
}

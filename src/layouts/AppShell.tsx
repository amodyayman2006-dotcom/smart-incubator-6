import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Bell, BellRing, Egg, LayoutDashboard, Languages, Menu, Monitor, Moon, Settings, Sun, Users, Volume2, VolumeX, X, ClipboardList } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import { useSim } from '../hooks/useSim';
import { useKeyboard } from '../hooks/useKeyboard';
import { PAGES } from '../hooks/usePage';
import type { PageId } from '../types';
import { store } from '../simulation/store';
import { deriveStatus } from '../simulation/alerts';
import { StatusBadge } from '../components/StatusBadge';
import { Toasts } from '../components/Toasts';
import { CompletionOverlay, StartupSequence } from '../components/Overlays';
import { Presentation } from '../components/Presentation';
import { WarningStack } from '../components/WarningStack';

const ICONS: Record<PageId, ReactNode> = {
  dashboard: <LayoutDashboard size={19} />, eggs: <Egg size={19} />, management: <ClipboardList size={19} />, analytics: <Activity size={19} />,
  events: <BellRing size={19} />, alerts: <Bell size={19} />, team: <Users size={19} />, settings: <Settings size={19} />,
};

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-brand to-cyan text-white shadow-lg" style={{ width: size, height: size }}>
      <Egg size={size * 0.58} strokeWidth={2.2} />
      <span className="absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-surface bg-ok" />
    </div>
  );
}

function Nav({ page, go, onDone }: { page: PageId; go: (p: PageId) => void; onDone?: () => void }) {
  const { t } = useApp();
  const { events } = useSim();
  const alertCount = events.filter((e) => e.alert && (e.severity === 'critical' || e.severity === 'warning')).length;
  return (
    <nav className="flex flex-col gap-1 p-3" aria-label="main">
      {PAGES.map((p) => (
        <button key={p} onClick={() => { go(p); onDone?.(); }} aria-current={page === p ? 'page' : undefined}
          className={`focus-ring relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-medium ${page === p ? 'bg-brand/12 text-brand' : 'text-mute hover:bg-raised hover:text-ink'}`}>
          {page === p && <motion.span layoutId="navbar" className="absolute inset-y-1.5 start-0 w-1 rounded-full bg-brand" />}
          {ICONS[p]}<span className="flex-1">{t(`nav.${p}` as never)}</span>
          {p === 'alerts' && alertCount > 0 && <span className="num rounded-full bg-warn/20 px-1.5 text-xs font-bold text-warn">{alertCount > 99 ? '99+' : alertCount}</span>}
        </button>
      ))}
    </nav>
  );
}

function Brand() {
  const { t } = useApp();
  return (
    <div className="flex items-center gap-3 px-4 py-4">
      <Logo />
      <div className="leading-tight">
        <p className="text-base font-bold">{t('app.name')}</p>
        <p className="text-[11px] text-mute">{t('app.sub')}</p>
      </div>
    </div>
  );
}

const noop = () => undefined;

export function AppShell({ page, go, children }: { page: PageId; go: (p: PageId) => void; children: ReactNode }) {
  const { t, lang, theme, toggleTheme, toggleLang } = useApp();
  const { sim, params, settings } = useSim();
  const [drawer, setDrawer] = useState(false);
  const [present, setPresent] = useState(false);
  const exitPresent = useCallback(() => setPresent(false), []);

  useEffect(() => { store.run(); return () => store.stop(); }, []);
  useKeyboard(noop);

  const status = deriveStatus(sim, params);
  const IconBtn = ({ onClick, label, children: c, active }: { onClick: () => void; label: string; children: ReactNode; active?: boolean }) => (
    <button onClick={onClick} aria-label={label} title={label} className={`focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-edge ${active ? 'bg-brand/15 text-brand' : 'bg-surface text-ink hover:bg-raised'}`}>{c}</button>
  );

  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-e border-edge bg-surface lg:flex scroll-thin">
        <Brand /><Nav page={page} go={go} />
      </aside>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside className="fixed inset-y-0 start-0 z-50 w-72 overflow-y-auto bg-surface shadow-2xl lg:hidden" initial={{ x: document.dir === 'rtl' ? 300 : -300 }} animate={{ x: 0 }} exit={{ x: document.dir === 'rtl' ? 300 : -300 }}>
              <div className="flex items-center justify-between pe-3"><Brand /><button onClick={() => setDrawer(false)} aria-label="close"><X size={20} /></button></div>
              <Nav page={page} go={go} onDone={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass sticky top-0 z-30 flex items-center gap-2 border-b border-edge px-3 py-2.5 sm:gap-3 sm:px-6">
          <button className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-edge lg:hidden" onClick={() => setDrawer(true)} aria-label={t('hdr.menu')}><Menu size={20} /></button>
          <h2 className="hidden truncate text-lg font-bold sm:block">{t(`nav.${page}` as never)}</h2>
          <div className="ms-auto flex items-center gap-2">
            <span className="hidden md:block"><StatusBadge status={status} /></span>
            <IconBtn onClick={() => store.setSettings({ sound: !settings.sound })} label={t('hdr.sound')} active={settings.sound}>{settings.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</IconBtn>
            <span className="hidden sm:block"><IconBtn onClick={() => setPresent(true)} label={t('hdr.present')}><Monitor size={18} /></IconBtn></span>
            <button onClick={toggleLang} className="focus-ring flex h-10 items-center gap-1.5 rounded-xl border border-edge bg-surface px-3 text-sm font-semibold hover:bg-raised" aria-label="language"><Languages size={16} /><span className="hidden sm:inline">{t('hdr.lang')}</span><span className="sm:hidden">{lang === 'ar' ? 'EN' : 'ع'}</span></button>
            <IconBtn onClick={toggleTheme} label={t('hdr.theme')}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </motion.span>
              </AnimatePresence>
            </IconBtn>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-3 sm:p-6">
          {page !== 'dashboard' && <WarningStack />}
          <AnimatePresence mode="wait">
            <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>{children}</motion.div>
          </AnimatePresence>
        </main>
        <footer className="px-6 pb-5 text-center text-xs text-mute">{t('app.nameEn')}</footer>
      </div>

      <Toasts /><StartupSequence /><CompletionOverlay />
      {present && <Presentation onExit={exitPresent} />}
    </div>
  );
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang, Theme } from '../types';
import { makeT, type TFn } from '../data/i18n';
import { loadRaw, saveRaw } from '../services/storage';

interface Ctx { lang: Lang; theme: Theme; t: TFn; rtl: boolean; setLang: (l: Lang) => void; setTheme: (t: Theme) => void; toggleLang: () => void; toggleTheme: () => void }
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: ReactNode }) {
  // First visit => Arabic + Light.
  const [lang, setLangS] = useState<Lang>(() => (loadRaw('lang') === 'en' ? 'en' : 'ar'));
  const [theme, setThemeS] = useState<Theme>(() => (loadRaw('theme') === 'dark' ? 'dark' : 'light'));

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang; el.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'الحاضنة الذكية | Smart Incubator' : 'Smart Incubator | الحاضنة الذكية';
    saveRaw('lang', lang);
  }, [lang]);
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); saveRaw('theme', theme); }, [theme]);

  const setLang = useCallback((l: Lang) => setLangS(l), []);
  const setTheme = useCallback((t: Theme) => setThemeS(t), []);
  const value = useMemo<Ctx>(() => ({
    lang, theme, rtl: lang === 'ar', t: makeT(lang), setLang, setTheme,
    toggleLang: () => setLangS((l) => (l === 'ar' ? 'en' : 'ar')),
    toggleTheme: () => setThemeS((x) => (x === 'light' ? 'dark' : 'light')),
  }), [lang, theme, setLang, setTheme]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

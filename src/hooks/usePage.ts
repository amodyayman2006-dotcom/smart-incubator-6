import { useCallback, useEffect, useState } from 'react';
import type { PageId } from '../types';

export const PAGES: PageId[] = ['dashboard', 'eggs', 'management', 'analytics', 'events', 'alerts', 'team', 'settings'];
const read = (): PageId => {
  const h = window.location.hash.replace(/^#\/?/, '') as PageId;
  return PAGES.includes(h) ? h : 'dashboard';
};
export function usePage(): [PageId, (p: PageId) => void] {
  const [page, setPage] = useState<PageId>(read);
  useEffect(() => { const f = () => setPage(read()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const go = useCallback((p: PageId) => { window.location.hash = `/${p}`; window.scrollTo({ top: 0 }); }, []);
  return [page, go];
}

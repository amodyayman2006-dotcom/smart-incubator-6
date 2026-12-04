import { useEffect } from 'react';
import { store } from '../simulation/store';

/** Global shortcuts (silent: no on-screen echo). A = power connect/disconnect, V = heat influence, B = release.
 *  Uses physical key codes (works on Arabic layouts) with a `key` fallback. Ignored while typing in inputs. */
export function useKeyboard(onPressed: (k: 'A' | 'V' | 'B') => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      const k = e.code === 'KeyA' || e.key === 'a' || e.key === 'A' || e.key === 'ش' ? 'A'
        : e.code === 'KeyV' || e.key === 'v' || e.key === 'V' || e.key === 'ر' ? 'V'
        : e.code === 'KeyB' || e.key === 'b' || e.key === 'B' || e.key === 'لا' ? 'B' : null;
      if (!k) return;
      e.preventDefault();
      if (k === 'A') store.togglePower(); else if (k === 'V') store.touch(); else store.release();
      onPressed(k);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onPressed]);
}

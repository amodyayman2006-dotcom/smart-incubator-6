const P = 'smartIncubator.';
export function load<T>(key: string, fallback: T): T {
  try { const r = localStorage.getItem(P + key); return r ? (JSON.parse(r) as T) : fallback; } catch { return fallback; }
}
export function save(key: string, value: unknown) {
  try { localStorage.setItem(P + key, JSON.stringify(value)); } catch { /* quota / private mode */ }
}
export function remove(key: string) { try { localStorage.removeItem(P + key); } catch { /* ignore */ } }
export const loadRaw = (key: string) => { try { return localStorage.getItem(P + key); } catch { return null; } };
export const saveRaw = (key: string, v: string) => { try { localStorage.setItem(P + key, v); } catch { /* ignore */ } };

import type { Lang } from '../types';
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const round2 = (v: number) => Math.round(v * 100) / 100;
export const loc = (l: Lang) => (l === 'ar' ? 'ar-u-nu-latn' : 'en-GB');
export const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

export function splitDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}
export const fmtDateTime = (ts: number, l: Lang) =>
  new Intl.DateTimeFormat(loc(l), { dateStyle: 'medium', timeStyle: 'medium' }).format(ts);
export const fmtDate = (ts: number, l: Lang) => new Intl.DateTimeFormat(loc(l), { dateStyle: 'full' }).format(ts);
export const fmtTime = (ts: number, l: Lang) =>
  new Intl.DateTimeFormat(loc(l), { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(ts);
export const fmtHM = (ts: number, l: Lang) =>
  new Intl.DateTimeFormat(loc(l), { hour: '2-digit', minute: '2-digit', hour12: false }).format(ts);
export const jitter = (a: number) => (Math.random() + Math.random() - 1) * a;

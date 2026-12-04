import type { Lang } from '../types';
import { ar } from './ar';
import { en } from './en';

export type Key = keyof typeof ar;
const dict: Record<Lang, Record<Key, string>> = { ar, en };
export type TFn = (key: Key, params?: Record<string, string | number>) => string;
export const makeT = (lang: Lang): TFn => (key, params) => {
  let s = dict[lang][key] ?? key;
  if (params) for (const [k, v] of Object.entries(params)) s = s.replace(`{${k}}`, String(v));
  return s;
};

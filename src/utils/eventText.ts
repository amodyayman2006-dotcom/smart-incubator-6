import type { SimEvent } from '../types';
import type { Key, TFn } from '../data/i18n';
import { getEgg } from '../data/eggs';
import type { Lang } from '../types';

export function eventText(e: SimEvent, t: TFn, lang: Lang) {
  const egg = e.params?.egg ? (lang === 'ar' ? getEgg(String(e.params.egg)).ar : getEgg(String(e.params.egg)).en) : '';
  const dKey = `e.${e.type}.d` as Key;
  return { title: t(`e.${e.type}.t` as Key), desc: t(dKey, { egg }) };
}
export const readingOf = (e: SimEvent): 'temp' | 'hum' | 'none' =>
  (['lowHum', 'highHum', 'humOk'] as const).includes(e.type as never) ? 'hum'
    : (['powerOff', 'powerOn', 'completed', 'eggChanged', 'reset', 'skip'] as const).includes(e.type as never) ? 'none' : 'temp';

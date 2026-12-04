import type { EggId } from '../types';
import { load, save } from './storage';

/**
 * Real animal photographs, in priority order:
 *  1. A file you place in  src/assets/animals/<eggId>.(jpg|jpeg|png|webp)   (permanent, bundled)
 *  2. The lead photograph of the species' Wikipedia article (free public API, cached locally)
 *  3. A built-in local illustration (always available, works offline)
 */
const local = import.meta.glob('../assets/animals/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' }) as Record<string, string>;
export const localPhoto = (id: EggId): string | undefined =>
  Object.entries(local).find(([p]) => p.includes(`/${id}.`))?.[1];

const TITLES: Record<EggId, string> = {
  chicken: 'Chicken', duck: 'Domestic_duck', turkey: 'Domestic_turkey', goose: 'Domestic_goose',
  quail: 'Japanese_quail', lovebird: 'Agapornis', cockatiel: 'Cockatiel',
};

export async function remotePhoto(id: EggId): Promise<string | null> {
  const cache = load<Record<string, string>>('animalPhotos', {});
  if (cache[id]) return cache[id];
  try {
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${TITLES[id]}`);
    if (!r.ok) return null;
    const j = await r.json();
    const url: string | undefined = j?.thumbnail?.source;
    if (!url) return null;
    save('animalPhotos', { ...cache, [id]: url });
    return url;
  } catch { return null; }
}

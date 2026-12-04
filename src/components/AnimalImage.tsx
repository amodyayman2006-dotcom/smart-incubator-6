import { useEffect, useState } from 'react';
import type { EggId } from '../types';
import { localPhoto, remotePhoto } from '../services/animalImages';

type Art = { bg: [string, string]; shell: string; speck?: string; eggs: [number, number, number, number, number][] };
const E3: Art['eggs'] = [[70, 118, 17, 23, -14], [100, 126, 17, 23, 0], [130, 118, 17, 23, 14]];
const ART: Record<EggId, Art> = {
  chicken:   { bg: ['#F7E3C4', '#E9B97A'], shell: '#B97B45', eggs: E3 },
  duck:      { bg: ['#CFE9E3', '#8CC5BC'], shell: '#CFE8DB', eggs: E3 },
  turkey:    { bg: ['#EBD9C2', '#C79A6B'], shell: '#F1E2C8', speck: '#9B6B3D', eggs: E3 },
  goose:     { bg: ['#DCE8F2', '#A9C3DA'], shell: '#FBFAF5', eggs: [[82, 120, 24, 32, -8], [120, 122, 24, 32, 8]] },
  quail:     { bg: ['#E8DCC8', '#BFA67F'], shell: '#D8C29A', speck: '#5C4327', eggs: [[62, 128, 11, 15, -20], [84, 133, 11, 15, -6], [106, 133, 11, 15, 6], [128, 128, 11, 15, 20], [95, 114, 11, 15, 0]] },
  lovebird:  { bg: ['#D9EEC9', '#8FC47A'], shell: '#FFFFFF', eggs: [[68, 126, 13, 18, -14], [92, 130, 13, 18, -4], [116, 130, 13, 18, 4], [138, 126, 13, 18, 14]] },
  cockatiel: { bg: ['#FBF0B8', '#EBC95A'], shell: '#FBF7EC', eggs: E3 },
};

export function EggArt({ id, className = '' }: { id: EggId; className?: string }) {
  const a = ART[id];
  return (
    <svg viewBox="0 0 200 160" className={className} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs><linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a.bg[0]} /><stop offset="1" stopColor={a.bg[1]} /></linearGradient></defs>
      <rect width="200" height="160" fill={`url(#bg-${id})`} />
      <ellipse cx="100" cy="146" rx="78" ry="16" fill="#8A6A3C" opacity=".35" />
      <ellipse cx="100" cy="140" rx="70" ry="24" fill="#B58A4C" />
      {[...Array(14)].map((_, i) => <path key={i} d={`M${40 + i * 9} ${132 + (i % 3) * 4} q 10 -6 22 2`} stroke="#8A6A3C" strokeWidth="2" fill="none" opacity=".7" />)}
      {a.eggs.map(([x, y, rx, ry, rot], i) => (
        <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={a.shell} stroke="rgba(0,0,0,.12)" />
          {a.speck && [...Array(7)].map((_, k) => <circle key={k} cx={x + ((k * 7) % 11) - 5} cy={y + ((k * 11) % 17) - 8} r="1.3" fill={a.speck} />)}
          <ellipse cx={x - rx * 0.35} cy={y - ry * 0.35} rx={rx * 0.22} ry={ry * 0.3} fill="#fff" opacity=".45" />
        </g>
      ))}
    </svg>
  );
}

/** Local illustration is always rendered; a real photograph fades in on top when available. */
export function AnimalImage({ id, alt, className = '' }: { id: EggId; alt: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(localPhoto(id) ?? null);
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let alive = true;
    if (!localPhoto(id)) void remotePhoto(id).then((u) => { if (alive && u) setSrc(u); });
    return () => { alive = false; };
  }, [id]);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <EggArt id={id} className="absolute inset-0 h-full w-full" />
      {src && (
        <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onLoad={() => setOk(true)} onError={() => { setOk(false); setSrc(null); }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ok ? 'opacity-100' : 'opacity-0'}`} />
      )}
    </div>
  );
}

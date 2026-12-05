import { useMemo } from 'react';
import { emblemShape, type IslandEmblem } from '../../lib/world-visuals';

/**
 * Ostrov světa z Moře světů jako znak spisu (dávka B, 2026-12-05): stejné pobřeží jako na mapě (ze semínka id),
 * linky hloubky = paměť světa, tečkovaná linka = mýtický čas. Kreslí se tuší, pevnina v barvě archetypu.
 */
export default function IslandMark({ emblem, className = '' }: { emblem: IslandEmblem; className?: string }) {
  const shape = useMemo(() => emblemShape(emblem), [emblem]);
  const [x, y, w, h] = shape.box.map((v) => Math.round(v * 10) / 10);
  const n = shape.depths.length;
  return (
    <svg className={`island-mark ${className}`} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true">
      {shape.myth ? <path className="island-mark__myth" d={shape.myth} /> : null}
      {shape.depths
        .map((d, k) => ({ d, k }))
        .reverse()
        .map(({ d, k }) => (
          <path key={k} className="island-mark__depth" d={d} style={{ opacity: 0.85 - (0.6 * k) / Math.max(1, n) }} />
        ))}
      <path className="island-mark__land" d={shape.coast} />
    </svg>
  );
}

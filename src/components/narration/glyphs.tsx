/** Malý znak kruhu v hlavičce oddílu: šest půlkruhů, tento kruh vyplněný. */
export function RingGlyph({ active, own, className = 'nv-glyph' }: { active: number; own: number; className?: string }) {
  const cx = 40;
  const cy = 38;
  return (
    <svg className={className} viewBox="0 0 80 42" aria-hidden="true">
      {Array.from({ length: 6 }, (_, k) => {
        const r = 7 + k * 5.6;
        return (
          <path
            key={k}
            className={`${k === active ? 'is-active' : ''}${k === own ? ' is-own-start' : ''}`}
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          />
        );
      })}
      <line x1={2} y1={cy} x2={78} y2={cy} />
    </svg>
  );
}

/** Vypravěčský podpis světa: šest půlkruhů, kruhy s nástroji v barvě archetypu, tloušťka podle počtu. */
export function SignatureGlyph({ counts, own, className = 'nv-sig' }: { counts: number[]; own: number; className?: string }) {
  const cx = 30;
  const cy = 27;
  return (
    <svg className={className} viewBox="0 0 60 30" aria-hidden="true">
      {counts.map((n, k) => {
        const r = 4.5 + k * 4.2;
        return (
          <path
            key={k}
            className={n > 0 ? 'is-on' : k >= own ? 'is-own-off' : undefined}
            style={n > 0 ? { strokeWidth: Math.min(1.4 + n * 0.9, 3.6) } : undefined}
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          />
        );
      })}
    </svg>
  );
}

/**
 * Poetika archetypu: šest půlkruhů jako podpis, tloušťka oblouku podle podílu nástrojů archetypu v kruhu
 * (druhé kolo rozboru Poetiky, 2026-12-11). Prázdný kruh jen tečkovaně.
 */
export function ShareGlyph({
  counts,
  own,
  titles,
  atlas,
  className = 'nv-share',
}: {
  counts: number[];
  own: number;
  titles?: string[];
  /**
   * Podíly celého atlasu po kruzích (2026-12-13, majitel: půlkruhy vycházely u všech archetypů skoro stejně).
   * S nimi znak kreslí rozdíl proti atlasu: kruh, kde má archetyp víc nástrojů než atlas, silně a tím silněji,
   * čím víc; kruh jako v atlasu tence; kruh pod atlasem jen bledě.
   */
  atlas?: number[];
  className?: string;
}) {
  const cx = 60;
  const cy = 58;
  const total = counts.reduce((n, c) => n + c, 0) || 1;
  const relative = (share: number, k: number) => {
    const d = share - (atlas?.[k] ?? 0);
    if (d >= 0.05) return { cls: ' is-over', width: Math.min(2 + d * 26, 7.4) };
    if (d <= -0.05) return { cls: ' is-under', width: 1.2 };
    return { cls: ' is-near', width: 1.6 };
  };
  return (
    <svg className={`${className}${atlas ? ' is-relative' : ''}`} viewBox="0 0 120 62" aria-hidden="true">
      {counts.map((n, k) => {
        const r = 9 + k * 8.4;
        const share = n / total;
        const rel = atlas && n > 0 ? relative(share, k) : null;
        return (
          <path
            key={k}
            className={`${n > 0 ? 'is-on' : 'is-off'}${k >= own ? ' is-own' : ''}${rel ? rel.cls : ''}`}
            style={n > 0 ? { strokeWidth: rel ? rel.width : Math.min(1 + share * 13, 7.4) } : undefined}
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          >
            {titles ? <title>{titles[k]}</title> : null}
          </path>
        );
      })}
      <line x1={2} y1={cy} x2={118} y2={cy} />
    </svg>
  );
}

import { OWN_FROM } from '../../lib/narrative-taxonomy';

/** Šest půlkruhů od slova k hráči: podpis světa (tloušťka podle počtu nástrojů), nebo s `mark` jediný kruh způsobu. */
export default function RingsGlyph({ counts, mark = false }: { counts: number[]; mark?: boolean }) {
  const cx = 30;
  const cy = 27;
  return (
    <svg className={mark ? 'wc-rings wc-rings--mark' : 'wc-rings'} viewBox="0 0 60 30" aria-hidden="true">
      {counts.map((n, k) => {
        const r = 4.5 + k * 4.2;
        return (
          <path
            key={k}
            className={n > 0 ? 'is-on' : k >= OWN_FROM ? 'is-own-off' : undefined}
            style={n > 0 && !mark ? { strokeWidth: Math.min(1.4 + n * 0.9, 3.6) } : undefined}
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          />
        );
      })}
    </svg>
  );
}


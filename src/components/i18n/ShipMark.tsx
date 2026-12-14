/**
 * Loď ze znaku atlasu bez kruhu (2026-12-15, majitel): tuší s vlnou ve zlatě. Stojí u výzev k plavbě po Moři
 * světů (místo šipky), u Putování dne a jako koncová značka (finis) za dlouhými texty. Barvu trupu bere
 * z `currentColor`, vlna je `--color-gold-ink` (na noci `--mark-glow`, viz `.ship-mark` v layout.css).
 */
import { BOAT_TRANSFORM, FEATHER, HULL, SAIL_VIEWBOX, WAVE, WAVE_TRANSFORM } from '../../lib/brand-mark';

export function ShipMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`ship-mark${className ? ` ${className}` : ''}`} viewBox={SAIL_VIEWBOX} aria-hidden="true" focusable="false">
      <g transform={BOAT_TRANSFORM}>
        <path d={FEATHER} fillRule="evenodd" />
        <path d={HULL} fillRule="evenodd" />
        <g transform={WAVE_TRANSFORM}>
          <path className="ship-mark__wave" d={WAVE} fillRule="evenodd" />
        </g>
      </g>
    </svg>
  );
}

/** Koncová značka za dlouhým textem jako v tištěné knize: loď mezi dvěma vlasovými linkami. */
export function Finis() {
  return (
    <p className="finis" aria-hidden="true">
      <ShipMark />
    </p>
  );
}

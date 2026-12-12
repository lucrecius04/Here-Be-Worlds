import { meetKind, meetSize } from '../../lib/themes';

/**
 * Značka setkání dvou témat (2026-12-12, rozbor Témat R4 a T5): plný kruh v akcentu = potkávají se častěji,
 * než by odpovídalo velikosti obou témat, prázdný kruh = vzácněji, malá tečka = jako náhodou. Velikost = jak moc.
 * „Nikdy“ kreslí mřížka šrafou, sama značka nic.
 */
export default function MeetMark({ n, score, size = 22 }: { n: number; score: number; size?: number }) {
  const kind = meetKind(n, score);
  if (kind === 'never') return null;
  const r = kind === 'even' ? size * 0.09 : size * (0.14 + 0.32 * meetSize(score));
  return (
    <svg className={`th-meet is-${kind}`} viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} />
    </svg>
  );
}

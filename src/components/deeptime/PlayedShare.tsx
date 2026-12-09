import { type CSSProperties } from 'react';
import { joinList } from '../../lib/list-join';
import { t, uiT, type Locale } from '../../lib/i18n';
import { formatDuration, summarize, type GamePart, type LaterPart } from '../../lib/deep-time';
import type { DeepTimeWorld } from '../../lib/deep-time-pages';

/**
 * Kolik dějin si zahraješ (2026-12-10, dávka E): u každého světa délka období her (plná tečka)
 * a paměti světa (prázdná tečka) na jedné logaritmické stupnici, spojené linkou. Řazeno podle podílu:
 * nahoře světy, kde hraješ všechno, dole ty, kde vidíš jen špičku. Podíl slovy, ne v procentech.
 */

type Item = DeepTimeWorld & { sum: ReturnType<typeof summarize>; parts: GamePart[]; later: LaterPart[] };

const hue = (accent: { light: string; dark: string }) =>
  ({ '--dt-hue-l': accent.light, '--dt-hue-d': accent.dark }) as CSSProperties;

const SHARES: Array<[number, string]> = [
  [1, 'deepTime.shareAll'],
  [3 / 4, 'deepTime.share34'],
  [1 / 2, 'deepTime.share12'],
  [1 / 3, 'deepTime.share13'],
  [1 / 4, 'deepTime.share14'],
  [1 / 6, 'deepTime.share16'],
  [1 / 10, 'deepTime.share110'],
];

/** Podíl slovy: nejbližší zlomek na logaritmické stupnici, pod 6 % „zlomek“. */
export function shareKey(share: number): string {
  if (share >= 0.97) return 'deepTime.shareAll';
  if (share < 0.06) return 'deepTime.shareBit';
  let best = SHARES[0];
  for (const s of SHARES) if (Math.abs(Math.log(share / s[0])) < Math.abs(Math.log(share / best[0]))) best = s;
  return best[1];
}

const MIN = -2;
const MAX = 9.3;

export default function PlayedShare({
  items,
  locale,
  compact,
  picked,
  hover,
  onPick,
  onHover,
}: {
  items: Item[];
  locale: Locale;
  compact: boolean;
  picked: string | null;
  hover: string | null;
  onPick: (id: string | null) => void;
  onHover: (id: string | null) => void;
}) {
  const rows = items
    .filter((w) => w.sum.deepest > 0 && w.sum.played > 0)
    .map((w) => ({ w, share: Math.min(1, w.sum.played / w.sum.deepest) }))
    .sort((a, b) => b.share - a.share || b.w.sum.played - a.w.sum.played);
  const groups: Array<{ key: string; start: number; end: number }> = [];
  rows.forEach(({ share }, i) => {
    const key = shareKey(share);
    if (groups.length && groups[groups.length - 1].key === key) groups[groups.length - 1].end = i;
    else groups.push({ key, start: i, end: i });
  });
  const moments = items.filter((w) => w.sum.deepest > 0 && w.sum.played <= 0);
  const g = compact
    ? { width: 360, gutter: 6, right: 6, top: 30, row: 40, label: 12, dot: 4 }
    : { width: 1000, gutter: 176, right: 168, top: 34, row: 25, label: 12.5, dot: 4.4 };
  const plot = g.width - g.gutter - g.right;
  const X = (years: number) => g.gutter + ((Math.log10(Math.max(years, 10 ** MIN)) - MIN) / (MAX - MIN)) * plot;
  const height = g.top + rows.length * g.row + 8;
  const ticks = compact ? [0, 3, 6, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const tickLabel = (d: number) =>
    d === 0
      ? uiT('deepTime.d0', locale)
      : d === 9
        ? uiT('deepTime.d9s', locale)
        : d === 6
          ? uiT('deepTime.d6s', locale)
          : d >= 7
            ? `${10 ** (d - 6)} mil.`
            : (10 ** d).toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB');
  const focus = picked ?? hover;
  return (
    <section className="dt-share" aria-labelledby="dt-share-h">
      <h2 className="dt-ours__title" id="dt-share-h">
        {uiT('deepTime.shareTitle', locale)}
      </h2>
      <p className="dt-share__key" aria-hidden="true">
        <span className="dt-share__glyph is-played" /> {uiT('deepTime.shareKeyPlayed', locale)}
        <span className="dt-share__glyph is-memory" /> {uiT('deepTime.shareKeyMemory', locale)}
      </p>
      <figure className="dt-share__chart">
        <svg
          viewBox={`0 0 ${g.width} ${height}`}
          className={focus && rows.some((r) => r.w.id === focus) ? 'has-focus' : undefined}
          role="group"
          aria-label={uiT('deepTime.shareLabel', locale)}
        >
          {ticks.map((d) => (
            <g key={d} className="dt-share__tick">
              <line x1={X(10 ** d)} x2={X(10 ** d)} y1={g.top - 8} y2={height - 4} />
              <text x={X(10 ** d)} y={g.top - 14} textAnchor="middle" fontSize={g.label - 2.5}>
                {tickLabel(d)}
              </text>
            </g>
          ))}
          {/* skupiny podle podílu: slovo jen jednou a svislá závorka přes řádky skupiny */}
          {!compact
            ? groups.map((gr) => (
                <g key={gr.start} className="dt-share__group">
                  <line
                    x1={g.width - g.right + 8}
                    x2={g.width - g.right + 8}
                    y1={g.top + gr.start * g.row + 5}
                    y2={g.top + (gr.end + 1) * g.row - 5}
                  />
                  <text x={g.width - g.right + 18} y={g.top + gr.start * g.row + g.row / 2 + g.label * 0.35} fontSize={g.label - 0.5}>
                    {uiT(gr.key, locale)}
                  </text>
                </g>
              ))
            : null}
          {rows.map(({ w, share }, i) => {
            const y = g.top + i * g.row + (compact ? g.row - 12 : g.row / 2);
            const xp = X(w.sum.played);
            const xm = X(w.sum.deepest);
            const all = share >= 0.97;
            const label = `${t(w.title, locale)}: ${formatDuration(w.sum.played, locale)} / ${formatDuration(w.sum.deepest, locale)}`;
            return (
              <g
                key={w.id}
                className={`dt-share__row${focus === w.id ? ' is-focus' : ''}`}
                style={hue(w.accent)}
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={picked === w.id}
                onMouseEnter={() => onHover(w.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(w.id)}
                onBlur={() => onHover(null)}
                onClick={() => onPick(picked === w.id ? null : w.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onPick(picked === w.id ? null : w.id);
                  }
                }}
              >
                <rect className="dt-hit" x={0} y={g.top + i * g.row} width={g.width} height={g.row} />
                <text
                  className="dt-share__name"
                  x={compact ? g.gutter : g.gutter - 14}
                  y={compact ? y - 11 : y + g.label * 0.35}
                  textAnchor={compact ? 'start' : 'end'}
                  fontSize={g.label}
                >
                  {t(w.title, locale)}
                </text>
                <line className="dt-share__span" x1={xp} x2={xm} y1={y} y2={y} />
                {all ? <circle className="dt-share__memory" cx={xm} cy={y} r={g.dot + 2.6} /> : null}
                {!all ? <circle className="dt-share__memory" cx={xm} cy={y} r={g.dot} /> : null}
                <circle className="dt-share__played" cx={xp} cy={y} r={g.dot} />
                {compact ? (
                  <text className="dt-share__word" x={g.width - g.right} y={y - 11} textAnchor="end" fontSize={g.label - 0.5}>
                    {uiT(shareKey(share), locale)}
                  </text>
                ) : null}
                {focus === w.id && !compact ? (
                  <text
                    className="dt-share__len"
                    x={Math.min(xm, xp) - g.gutter > 150 ? Math.min(xm, xp) - g.dot - 8 : Math.max(xm, xp) + g.dot + 10}
                    textAnchor={Math.min(xm, xp) - g.gutter > 150 ? 'end' : 'start'}
                    y={y + 3.8}
                    fontSize={10.5}
                  >
                    {formatDuration(w.sum.played, locale)} / {formatDuration(w.sum.deepest, locale)}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </figure>
      {moments.length ? (
        <p className="dt-share__moments">
          <span>{uiT('deepTime.shareMoment', locale)}</span> {joinList(moments.map((w) => t(w.title, locale)), locale)}
        </p>
      ) : null}
    </section>
  );
}

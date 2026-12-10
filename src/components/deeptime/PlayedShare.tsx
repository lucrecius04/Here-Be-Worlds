import { useState, type CSSProperties } from 'react';
import { t, uiT, type Locale } from '../../lib/i18n';
import { formatDuration } from '../../lib/deep-time';
import { Strip, stripScale, type Item } from './DeepIndex';

/**
 * Kolik dějin si zahraješ (2026-12-10, dávka E; druhé kolo téhož dne podle majitele): každý svět jako sloupec
 * naležato ve stejné podobě jako na naší časové ose, v Rejstříku hlubin a na stránce světa (bledé dějiny, plné
 * období her, přítomnost vpravo, mýtický čas jako kroužek na niti vlevo). Řazení podle podílu (po skupinách
 * slovy) nebo podle délky období her. Jsou tu všechny světy, i ty, kde se všechny hry odehrávají v jednom okamžiku.
 */

type Sort = 'share' | 'length';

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

/** Skupina světa: podíl slovy, jediný okamžik, nebo dějiny jen v mýtu. */
function groupOf(w: Item): string {
  if (w.sum.deepest <= 0) return 'deepTime.shareMyth';
  if (w.sum.played <= 0) return 'deepTime.shareMoment';
  return shareKey(Math.min(1, w.sum.played / w.sum.deepest));
}

const W = 640;
const TICKS = [0, 1, 2, 3, 4, 6, 9];

export default function PlayedShare({
  items,
  locale,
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
  const [sort, setSort] = useState<Sort>('share');
  const share = (w: Item) => (w.sum.deepest > 0 ? Math.min(1, w.sum.played / w.sum.deepest) : -1);
  const rows = [...items].sort((a, b) =>
    sort === 'share'
      ? share(b) - share(a) || b.sum.played - a.sum.played || b.sum.deepest - a.sum.deepest
      : b.sum.played - a.sum.played || share(b) - share(a) || b.sum.deepest - a.sum.deepest,
  );
  const { X, R } = stripScale(W);
  const tick = (d: number) => uiT(`deepTime.d${d}s`, locale);
  const focus = picked ?? hover;
  const cs = locale === 'cs';
  const len = (w: Item) =>
    w.sum.deepest <= 0
      ? ''
      : w.sum.played <= 0
        ? `${cs ? 'paměť' : 'memory'} ${formatDuration(w.sum.deepest, locale)}`
        : `${formatDuration(w.sum.played, locale)} ${cs ? 'z' : 'of'} ${formatDuration(w.sum.deepest, locale)}`;
  return (
    <section className="dt-share" aria-labelledby="dt-share-h">
      <h2 className="dt-ours__title" id="dt-share-h">
        {uiT('deepTime.shareTitle', locale)}
      </h2>
      <div className="dt-share__bar">
        <p className="dt-share__key" aria-hidden="true">
          <span className="dt-share__k">
            <span className="dt-share__glyph is-played" /> {uiT('deepTime.shareKeyPlayed', locale)}
          </span>
          <span className="dt-share__k">
            <span className="dt-share__glyph is-layers" /> {uiT('deepTime.keyLayers', locale)}
          </span>
          <span className="dt-share__k">
            <span className="dt-share__glyph is-myth" /> {uiT('deepTime.shareKeyMyth', locale)}
          </span>
        </p>
        <div className="dt-share__sort" role="group" aria-label={uiT('deepTime.sort', locale)}>
          {(['share', 'length'] as const).map((key) => (
            <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
              {uiT(key === 'share' ? 'deepTime.shareByShare' : 'deepTime.shareByLength', locale)}
            </button>
          ))}
        </div>
      </div>
      <div className={`dt-share__list${sort === 'share' ? ' is-grouped' : ''}${focus && rows.some((w) => w.id === focus) ? ' has-focus' : ''}`}>
        <div className="dt-share__scale" aria-hidden="true">
          <span />
          <svg viewBox={`0 0 ${W} 18`}>
            {TICKS.map((d) => (
              <text key={d} className={d === 0 ? 'is-year' : d === 3 || d === 6 || d === 9 ? 'is-main' : undefined} x={X(10 ** d)} y={13} textAnchor="middle">
                {tick(d)}
              </text>
            ))}
            <text x={R + 4} y={13} textAnchor="end" className="dt-share__now">
              {uiT('deepTime.now', locale)}
            </text>
          </svg>
          <span />
        </div>
        {rows.map((w, i) => {
          const g = groupOf(w);
          const head = sort === 'share' && (i === 0 || groupOf(rows[i - 1]) !== g);
          return (
            <div key={w.id} className={`dt-share__item${head ? ' is-head' : ''}`}>
              {head ? <p className="dt-share__group">{uiT(g, locale)}</p> : null}
              <button
                type="button"
                className={`dt-share__row${focus === w.id ? ' is-focus' : ''}`}
                style={hue(w.accent)}
                aria-pressed={picked === w.id}
                onClick={() => onPick(picked === w.id ? null : w.id)}
                onMouseEnter={() => onHover(w.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(w.id)}
                onBlur={() => onHover(null)}
              >
                <span className="dt-share__name">
                  {t(w.title, locale)}
                  <span className="dt-share__len">{len(w)}</span>
                </span>
                <Strip w={w} width={W} />
                <span className="dt-share__word">{sort === 'length' ? uiT(g, locale) : ''}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

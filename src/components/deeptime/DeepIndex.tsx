import { useState, type CSSProperties } from 'react';
import { t, type Locale } from '../../lib/i18n';
import { SCALE, agoMid, depthY, formatAgo, formatDuration, isRange, measuredHeight, summarize, type GamePart, type LaterPart } from '../../lib/deep-time';
import type { DeepTimeWorld } from '../../lib/deep-time-pages';
import type { ThemeChapter } from '../../lib/theme-pages';
import { PartH } from './marks';

/**
 * Rejstřík hlubin (2026-12-10, dávka D): textová podoba grafu. Řádek na svět: jméno, sloupec položený
 * naležato (přítomnost vpravo jako na stránce světa a na naší časové ose), nejhlubší vzpomínka větou
 * a hloubka slovy. Na telefonu výchozí pohled, na počítači druhá volba vedle grafu.
 */

export type Item = DeepTimeWorld & { sum: ReturnType<typeof summarize>; parts: GamePart[]; later: LaterPart[] };

const hue = (accent: { light: string; dark: string }) =>
  ({ '--dt-hue-l': accent.light, '--dt-hue-d': accent.dark }) as CSSProperties;

/** Sloupec světa naležato (přítomnost vpravo), sdílí ho Rejstřík hlubin a Kolik dějin si zahraješ. */
export function stripScale(W: number) {
  const R = W - 7;
  const X0 = 15;
  const K = (R - X0) / measuredHeight();
  return { R, X0, X: (years: number) => R - depthY(years) * K };
}

export function Strip({ w, width = 240 }: { w: Item; width?: number }) {
  const W = width;
  const H = 18;
  const { R, X0, X } = stripScale(W);
  const cy = H / 2;
  const bh = 8;
  const de = w.sum.deepestEvent;
  const range = de && isRange(de.ago) ? de.ago : null;
  const solid = range ? X(range[0]) : w.sum.deepest > 0 ? X(w.sum.deepest) : R;
  const end = w.sum.deepest > 0 ? X(w.sum.deepest) : R;
  const seams = w.deep.events.filter((e) => e.kind === 'catastrophe' && (agoMid(e.ago) ?? 0) > 0).map((e) => X(agoMid(e.ago)!));
  const [b0, b1] = [X(10 ** SCALE.detailLog), X(10 ** SCALE.abyssLog)];
  return (
    <svg className="dt-ix__strip" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <line className="dt-ix__axis" x1={X0} x2={R} y1={cy} y2={cy} />
      {/* mýtický čas: dějiny sahají ještě hlouběji, bez letopočtu (tečkovaná nit ke kroužku) */}
      {w.sum.hasMyth ? (
        <>
          <line className="dt-thread dt-ix__thread" x1={9} x2={Math.max(end - 2, 10)} y1={cy} y2={cy} />
          <circle className="dt-myth" cx={5} cy={cy} r={3.2} />
        </>
      ) : null}
      {solid < R ? <rect className="dt-layer" x={solid} y={cy - bh / 2} width={R - solid} height={bh} /> : null}
      {range ? <rect x={end} y={cy - bh / 2} width={Math.max(solid - end, 1)} height={bh} fill={`url(#dt-ix-fade-${w.id}-${W})`} /> : null}
      {w.sum.played > 0 ? <rect className="dt-played" x={X(w.sum.played)} y={cy - bh / 2} width={R - X(w.sum.played)} height={bh} /> : null}
      {w.parts.map((p, i) => (p.ago > 0 ? <PartH key={i} x={X(p.ago)} y={cy - bh / 2} band={bh} ear={2} /> : null))}
      {seams.map((x, i) => (
        <rect key={i} className="dt-seam" x={Math.max(x, end) - 1} y={cy - bh / 2 - 2} width={2} height={bh + 4} />
      ))}
      {w.sum.deepest > 10 ** SCALE.detailLog ? (
        <g className="dt-ix__break">
          <rect x={b1} y={0} width={b0 - b1} height={H} />
          <line x1={b1} x2={b1} y1={2} y2={H - 2} />
          <line x1={b0} x2={b0} y1={2} y2={H - 2} />
        </g>
      ) : null}
      <rect className="dt-ix__now" x={R - 3.5} y={cy - 3.5} width={7} height={7} transform={`rotate(45 ${R} ${cy})`} />
      <defs>
        <linearGradient id={`dt-ix-fade-${w.id}-${W}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="dt-fade-1" />
          <stop offset="1" className="dt-fade-0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const PHONE_FIRST = 12;

export default function DeepIndex({
  items,
  chapters,
  locale,
  picked,
  hover,
  onPick,
  onHover,
  mythLabel,
  noDatesLabel,
}: {
  items: Item[];
  chapters: ThemeChapter[];
  locale: Locale;
  picked: string | null;
  hover: string | null;
  onPick: (id: string | null) => void;
  onHover: (id: string | null) => void;
  mythLabel: string;
  noDatesLabel: string;
}) {
  const chapterOf = new Map(chapters.map((c) => [c.id, c]));
  const cs = locale === 'cs';
  // telefon: napoprvé dvanáct světů, ostatní pod „Ukázat všech N světů“ (2026-12-16, rozbor jednotnosti F)
  const [all, setAll] = useState(false);
  const pickedAt = picked ? items.findIndex((w) => w.id === picked) : -1;
  const open = all || pickedAt >= PHONE_FIRST;
  return (
    <>
    {/* záhlaví sloupců (2026-12-10, majitel: jinak není jasné, co „60 milionů let“ znamená) */}
    <div className="dt-ix__head" aria-hidden="true">
      <span>{cs ? 'Svět' : 'World'}</span>
      <span className="dt-ix__head-strip">
        <span>{cs ? '← minulost' : '← past'}</span>
        <span>{cs ? 'teď' : 'now'}</span>
      </span>
      <span>{cs ? 'Paměť světa' : 'Memory of the world'}</span>
      <span className="dt-ix__head-text">{cs ? 'Nejstarší vzpomínka světa' : "The world's oldest memory"}</span>
    </div>
    <ol className={`dt-ix${open ? ' is-all' : ''}`} aria-label={cs ? 'Rejstřík hlubin' : 'Index of depths'}>
      {items.map((w, i) => {
        const c = chapterOf.get(w.chapterId);
        const first = i === 0 || items[i - 1].chapterId !== w.chapterId;
        const de = w.sum.deepestEvent ?? w.deep.events.find((e) => e.ago === 'myth') ?? null;
        const depth = w.sum.deepestEvent
          ? formatAgo(w.sum.deepestEvent, locale, true)
          : w.sum.deepest > 0
            ? formatDuration(w.sum.deepest, locale)
            : w.sum.hasMyth
              ? mythLabel
              : noDatesLabel;
        return (
          <li
            key={w.id}
            className={`dt-ix__row${picked === w.id ? ' is-picked' : ''}${hover === w.id ? ' is-hover' : ''}${first ? ' is-first' : ''}`}
            style={hue(w.accent)}
          >
            <button
              type="button"
              aria-pressed={picked === w.id}
              onClick={() => onPick(picked === w.id ? null : w.id)}
              onMouseEnter={() => onHover(w.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(w.id)}
              onBlur={() => onHover(null)}
            >
              <span className="dt-ix__name">
                {t(w.title, locale)}
                <span className="dt-ix__arch">{c ? t(c.short, locale) : ''}</span>
              </span>
              <Strip w={w} />
              <span className="dt-ix__depth">{depth}</span>
              <span className="dt-ix__text">{de ? de.text : ''}</span>
            </button>
          </li>
        );
      })}
    </ol>
    {!open && items.length > PHONE_FIRST ? (
      <button type="button" className="dt-ix__more" onClick={() => setAll(true)}>
        {cs ? `Ukázat všech ${items.length} světů` : `Show all ${items.length} worlds`}
      </button>
    ) : null}
    </>
  );
}

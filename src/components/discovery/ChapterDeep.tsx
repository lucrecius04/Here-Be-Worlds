/**
 * Paměť kraje na stránce archetypu (2026-12-12, rozbor stránky archetypu, N2 bod 4): sloupce Hlubiny času všech
 * světů archetypu položené naležato, od nejhlubšího po nejmělčí, na společné stupnici. Přítomnost vpravo jako
 * v Rejstříku hlubin a na stránce světa; stejné značky (bledé dějiny, období her s ryskami dílů, tušové zlomy,
 * šrafovaný odhad do ztracena, mýtický čas jako kroužek na tečkované niti). Stupnice končí na řádu nad nejhlubším
 * světem kraje, aby se dystopie s pamětí kolem sta let nemačkaly u hladiny; zlom 100 000 let – milion se kreslí
 * jen u krajů, které sahají hlouběji. Čárkovaná linka = medián paměti celého atlasu.
 */
import type { CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { SCALE, agoMid, depthY, formatAgo, formatDuration, gameParts, isRange, summarize, type DeepWorld } from '../../lib/deep-time';
import { PartH } from '../deeptime/marks';

type Props = {
  worlds: Array<{ id: string; title: LocalizedString; deep: DeepWorld }>;
  accent: { light: string; dark: string };
  /** medián paměti světa v celém atlasu (roky) */
  atlasMedian: number;
  /** medián paměti světů archetypu (2026-12-13, druhé kolo rozboru O3), plnou linkou v barvě archetypu */
  ownMedian?: number;
  base: string;
  locale: Locale;
};

const W = 640;
const H = 24;
const R = W - 9;
const X0 = 18;
const BAND = 10;

function scaleTop(deepest: number) {
  return 10 ** Math.max(1, Math.ceil(Math.log10(Math.max(deepest, 2)) - 1e-9));
}

function tickLabel(years: number, locale: Locale): string {
  const cs = locale === 'cs';
  if (years === 1) return cs ? '1 rok' : '1 year';
  if (years < 1e6) return `${years.toLocaleString(cs ? 'cs-CZ' : 'en-GB')}${years === 10 ? (cs ? ' let' : ' years') : ''}`;
  if (years < 1e9) return cs ? `${years / 1e6} mil.` : `${years / 1e6} m`;
  return cs ? `${years / 1e9} mld. let` : `${years / 1e9} bn years`;
}

export default function ChapterDeep({ worlds, accent, atlasMedian, ownMedian, base, locale }: Props) {
  const items = worlds
    .map((w) => ({ ...w, sum: summarize(w.deep), parts: gameParts(w.deep) }))
    // řadí se podle paměti světa = nejhlubší událost, u odhadu horní mez; stejně jako Hlubina času, atlas a Archetypy světů (majitel 2026-12-13)
    .sort((a, b) => b.sum.deepest - a.sum.deepest || b.sum.deepestMid - a.sum.deepestMid || Number(b.sum.hasMyth) - Number(a.sum.hasMyth));
  const deepest = Math.max(...items.map((w) => Math.max(w.sum.deepest, w.sum.deepestMid)), 1);
  const top = scaleTop(deepest);
  const span = depthY(top);
  const raw = (years: number) => R - (depthY(Math.min(years, top)) / span) * (R - X0);
  // zlom stupnice 100 000 let – milion zúžený na úzkou mezeru (majitel 2026-12-13: díra klidně užší);
  // část za zlomem se roztáhne tak, aby stupnice dál začínala u levého okraje
  const hasBreak = top > 10 ** SCALE.abyssLog;
  const rawA = raw(10 ** SCALE.abyssLog);
  const rawB = raw(10 ** SCALE.detailLog);
  const GAP = 9;
  const X = (years: number) => {
    const x = raw(years);
    if (!hasBreak || x >= rawB) return x;
    if (x >= rawA) return rawB - GAP + ((x - rawA) / Math.max(rawB - rawA, 1e-6)) * GAP;
    return X0 + ((x - X0) / Math.max(rawA - X0, 1e-6)) * (rawB - GAP - X0);
  };
  const brk = hasBreak ? [X(10 ** SCALE.abyssLog), X(10 ** SCALE.detailLog)] : null;
  const ticks: number[] = [];
  for (let y = 1; y <= top; y *= 10) {
    if (y > 10 ** SCALE.abyssLog && y !== top && Math.log10(y) % 3 !== 0) continue;
    ticks.push(y);
  }
  const median = atlasMedian <= top ? X(atlasMedian) : null;
  const own = ownMedian && ownMedian > 0 && ownMedian <= top ? X(ownMedian) : null;
  const hue = { '--dt-hue-l': accent.light, '--dt-hue-d': accent.dark } as CSSProperties;

  // klikatá linka zlomu stupnice jako v Hlubině času, ať se neplete s mediány (majitel 2026-12-13: čtyři svislé čáry)
  // pravidelné zuby: stejná výška i hloubka, začíná a končí na ose linky
  const zig = (x: number) => {
    const n = 6;
    const step = H / n;
    let d = `M${x} 0`;
    for (let k = 0; k < n; k++) d += ` L${x + (k % 2 ? -1.7 : 1.7)} ${(k + 0.5) * step}`;
    return `${d} L${x} ${H}`;
  };
  const medians = (
    <>
      {median !== null ? <line className="ch-deep__median" x1={median} x2={median} y1={0} y2={H} /> : null}
      {own !== null ? <line className="ch-deep__own" x1={own} x2={own} y1={0} y2={H} /> : null}
    </>
  );
  const breakMark = brk ? (
    <g className="dt-ix__break ch-deep__break">
      <rect x={brk[0]} y={0} width={brk[1] - brk[0]} height={H} />
      <path d={zig(brk[0])} />
      <path d={zig(brk[1])} />
    </g>
  ) : null;

  return (
    <div className="ch-deep" style={hue}>
      <div className="ch-deep__row ch-deep__row--head" aria-hidden="true">
        <span />
        <div className="ch-deep__scale">
          {/* popisky stupnice v HTML, ať drží velikost písma i na telefonu (dávka 9) */}
          <div className="ch-deep__labels">
            {ticks.map((y) => {
              const atA = brk && y === 10 ** SCALE.abyssLog;
              const atB = brk && y === 10 ** SCALE.detailLog;
              const x = atA ? X(y) - 4 : atB ? X(y) + 4 : X(y);
              return (
                <span
                  key={y}
                  className={`ch-deep__ticklabel${atA ? ' is-end' : atB ? ' is-start' : ''}`}
                  style={{ left: `${(x / W) * 100}%` }}
                >
                  {tickLabel(y, locale)}
                </span>
              );
            })}
            <span className="ch-deep__ticklabel is-now" style={{ left: `${(R / W) * 100}%` }}>
              {locale === 'cs' ? 'teď' : 'now'}
            </span>
          </div>
          <svg className="ch-deep__strip ch-deep__strip--ticks" viewBox={`0 0 ${W} 8`} preserveAspectRatio="none">
            {ticks.map((y) =>
              brk && (y === 10 ** SCALE.abyssLog || y === 10 ** SCALE.detailLog) ? null : (
                <line key={y} className="ch-deep__tick" x1={X(y)} x2={X(y)} y1={2} y2={8} vectorEffect="non-scaling-stroke" />
              ),
            )}
          </svg>
        </div>
        <span />
      </div>
      {items.map((w) => {
        const cy = H / 2;
        const de = w.sum.deepestEvent;
        const range = de && isRange(de.ago) ? de.ago : null;
        const end = w.sum.deepest > 0 ? X(w.sum.deepest) : R;
        const solid = range ? X(range[0]) : end;
        const seams = w.deep.events.filter((e) => e.kind === 'catastrophe' && (agoMid(e.ago) ?? 0) > 0).map((e) => X(agoMid(e.ago)!));
        // u odhadu rozpětí („100–10 milionů let“) jako v Hlubině času; pruh i řazení sahají k horní mezi
        const words = w.sum.deepest > 0 ? (range && de ? formatAgo(de, locale, true) : formatDuration(w.sum.deepest, locale)) : locale === 'cs' ? 'jen mýtický čas' : 'only mythic time';
        return (
          <div key={w.id} className="ch-deep__row">
            <a className="ch-deep__name" href={withBase(base, `/hlubina-casu/?svet=${w.id}`)}>
              {t(w.title, locale)}
            </a>
            <svg className="ch-deep__strip" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t(w.title, locale)}: ${words}`}>
              {medians}
              <line className="dt-ix__axis" x1={X0} x2={R} y1={cy} y2={cy} />
              {w.sum.hasMyth ? (
                <>
                  <line className="dt-thread dt-ix__thread" x1={10} x2={Math.max(end - 2, 11)} y1={cy} y2={cy} />
                  <circle className="dt-myth" cx={6} cy={cy} r={3.6} />
                </>
              ) : null}
              {solid < R ? <rect className="dt-layer" x={solid} y={cy - BAND / 2} width={R - solid} height={BAND} /> : null}
              {range ? <rect x={end} y={cy - BAND / 2} width={Math.max(solid - end, 1)} height={BAND} fill={`url(#ch-deep-fade-${w.id})`} /> : null}
              {w.sum.played > 0 ? <rect className="dt-played" x={X(w.sum.played)} y={cy - BAND / 2} width={R - X(w.sum.played)} height={BAND} /> : null}
              {w.parts.map((p, i) => (p.ago > 0 ? <PartH key={i} x={X(p.ago)} y={cy - BAND / 2} band={BAND} ear={2.4} /> : null))}
              {seams.map((x, i) => (
                <rect key={i} className="dt-seam" x={Math.max(x, end) - 1} y={cy - BAND / 2 - 2} width={2} height={BAND + 4} />
              ))}
              {breakMark}
              <rect className="dt-ix__now" x={R - 4} y={cy - 4} width={8} height={8} transform={`rotate(45 ${R} ${cy})`} />
              <defs>
                <linearGradient id={`ch-deep-fade-${w.id}`} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" className="dt-fade-1" />
                  <stop offset="1" className="dt-fade-0" />
                </linearGradient>
              </defs>
            </svg>
            <span className="ch-deep__len">{words}</span>
          </div>
        );
      })}
      {own !== null || median !== null || brk ? (
        <p className="ch-deep__key">
          {own !== null && ownMedian ? (
            <span>
              <i className="is-own" aria-hidden="true" />
              {locale === 'cs' ? 'medián archetypu' : 'archetype median'}: <b>{formatDuration(ownMedian, locale)}</b>
            </span>
          ) : null}
          {median !== null ? (
            <span>
              <i aria-hidden="true" />
              {locale === 'cs' ? 'medián atlasu' : 'atlas median'}: <b>{formatDuration(atlasMedian, locale)}</b>
            </span>
          ) : null}
          {brk ? (
            <span>
              <svg className="ch-deep__zig" viewBox="0 0 12 16" aria-hidden="true">
                <path d="M3 0 L4.6 2.2 L1.4 4.9 L4.6 7.6 L1.4 10.4 L4.6 13 L3 16 M9 0 L10.6 2.2 L7.4 4.9 L10.6 7.6 L7.4 10.4 L10.6 13 L9 16" />
              </svg>
              {locale === 'cs' ? 'zlom stupnice: úsek od 100 000 let do milionu je vynechaný' : 'scale break: 100,000 years to a million left out'}
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

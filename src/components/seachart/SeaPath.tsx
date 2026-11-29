/**
 * Cesta mezi dvěma světy (Moře světů, 2026-11-29): panel vlevo a vlákna na mapě.
 *
 * Cestu počítá `src/lib/kin-path.ts` jen z indexu příbuznosti (`compare.ts`): řetěz nejbližších příbuzných
 * od jednoho světa k druhému. Na mapě je každý krok **vlákno** stejné řeči jako na Srovnání: přechází z barvy
 * archetypu jednoho světa do barvy druhého a sílu příbuznosti nese tvarem (Sourozenci silná plná linka,
 * Blízcí příbuzní tenká plná, Spříznění čárkovaná, Vzdálení příbuzní tečkovaná). V panelu je cesta jako
 * seznam zastávek a mezi nimi pouto slovy (co světy sdílejí).
 */
import type { CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { stepsLabel } from '../../lib/kin-path';
import type { VoyageLeg } from '../../lib/sea-chart';

export type PathBond = { label: LocalizedString; text: LocalizedString };
type PathIsland = { id: string; title: LocalizedString; chapterId: string };

type PanelProps = {
  locale: Locale;
  base: (path: string) => string;
  /** Všechny ostrovy pro výběr konců (seřazené podle jména). */
  options: PathIsland[];
  byId: Map<string, PathIsland>;
  hueOf: (chapterId: string) => CSSProperties;
  chapterTitle: (chapterId: string) => string;
  from: string | null;
  to: string | null;
  /** Který konec se vybírá klepnutím na mapu. */
  picking: 'from' | 'to' | null;
  route: string[] | null;
  /** Stupeň příbuznosti a pouto pro každý krok cesty. */
  steps: Array<{ level: number; bond: PathBond | null }>;
  onEnd: (which: 'from' | 'to', id: string | null) => void;
  onPicking: (which: 'from' | 'to') => void;
  onSwap: () => void;
  onRandom: () => void;
  onFocus: (id: string) => void;
  onClose: () => void;
};

export function PathPanel(p: PanelProps) {
  const { locale, route } = p;
  const cs = locale === 'cs';
  const name = (id: string | null) => (id ? t(p.byId.get(id)!.title, locale) : '');
  const hops = route ? route.length - 1 : 0;
  const select = (which: 'from' | 'to', value: string | null) => (
    <label className={`sc-path__end${p.picking === which ? ' is-picking' : ''}`}>
      <span className="sc-path__end-k">{which === 'from' ? (cs ? 'Odkud' : 'From') : cs ? 'Kam' : 'To'}</span>
      <select
        value={value ?? ''}
        onChange={(e) => p.onEnd(which, e.target.value || null)}
        onFocus={() => p.onPicking(which)}
        aria-label={which === 'from' ? (cs ? 'Výchozí svět' : 'Starting world') : cs ? 'Cílový svět' : 'Destination world'}
      >
        <option value="">{cs ? 'klepni na ostrov nebo vyber' : 'tap an island or choose'}</option>
        {p.options.map((o) => (
          <option key={o.id} value={o.id} disabled={o.id === (which === 'from' ? p.to : p.from)}>
            {t(o.title, locale)}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <aside className="sc-path" aria-live="polite" aria-label={cs ? 'Cesta mezi světy' : 'A path between worlds'}>
      <div className="sc-path__head">
        <p className="sc-path__kicker">{cs ? 'Cesta mezi světy' : 'A path between worlds'}</p>
        <button type="button" className="sc-path__close" onClick={p.onClose} aria-label={cs ? 'Zavřít cestu' : 'Close the path'}>
          ×
        </button>
      </div>
      <div className="sc-path__body">
        <div className="sc-path__ends">
          {select('from', p.from)}
          <button type="button" className="sc-path__swap" onClick={p.onSwap} disabled={!p.from && !p.to} aria-label={cs ? 'Prohodit odkud a kam' : 'Swap'}>
            <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
              <path d="M5 2v11M2 10l3 3 3-3M11 14V3M8 6l3-3 3 3" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
          {select('to', p.to)}
        </div>

        {!route ? (
          <p className="sc-path__hint">
            {p.picking === 'from'
              ? cs
                ? 'Klepni na ostrov, odkud cesta vyjde.'
                : 'Tap the island where the path begins.'
              : cs
                ? 'Teď klepni na ostrov, kam má cesta vést. Povede přes nejbližší příbuzné.'
                : 'Now tap the island the path should reach. It runs through the closest kin.'}
          </p>
        ) : (
          <>
            <h2 className="sc-path__title">
              {name(route[0])} <span aria-hidden="true">→</span> {name(route[route.length - 1])}
            </h2>
            <p className="sc-path__meta">
              {hops === 1
                ? cs
                  ? 'přímí příbuzní'
                  : 'direct kin'
                : `${stepsLabel(hops, locale)} · ${cs ? 'přes' : 'via'} ${route
                    .slice(1, -1)
                    .map((id) => name(id))
                    .join(', ')}`}
            </p>
            <ol className="sc-path__steps">
              {route.map((id, k) => {
                const isl = p.byId.get(id)!;
                const step = p.steps[k];
                return (
                  <li key={id} className="sc-path__stop" style={p.hueOf(isl.chapterId)}>
                    <button type="button" className="sc-path__isl" onClick={() => p.onFocus(id)}>
                      <span className="sc-path__dot" aria-hidden="true" />
                      <span className="sc-path__name">{t(isl.title, locale)}</span>
                      <span className="sc-path__arch">{p.chapterTitle(isl.chapterId)}</span>
                    </button>
                    {k < route.length - 1 && step ? (
                      <div className={`sc-path__link is-l${step.level}`} style={{ ...nextHue(p.hueOf(p.byId.get(route[k + 1])!.chapterId)) }}>
                        <span className="sc-path__thread" aria-hidden="true" />
                        <span className="sc-path__level">{uiT(`compare.kinLevel${step.level}`, locale)}</span>
                        {step.bond ? (
                          <span className="sc-path__bond">
                            <span className="sc-path__bond-k">{t(step.bond.label, locale)}</span> {t(step.bond.text, locale)}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <a className="sc-path__go" href={p.base(`/compare/?w=${route[0]},${route[route.length - 1]}`)}>
              {cs ? 'Srovnat oba konce' : 'Compare both ends'} <span aria-hidden="true">→</span>
            </a>
          </>
        )}
      </div>
      <div className="sc-path__foot">
        <button type="button" className="sc-path__random" onClick={p.onRandom}>
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
            <path d="M2 4h3l6 8h3M2 12h3l2-2.6M10 6.6 11 4h3M12.5 2.5 14 4l-1.5 1.5M12.5 10.5 14 12l-1.5 1.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          {cs ? 'Náhodná cesta' : 'Random path'}
        </button>
      </div>
    </aside>
  );
}

/** Barva dalšího světa jako --next-l / --next-d (vlákno v panelu přechází do ní). */
function nextHue(style: CSSProperties): CSSProperties {
  const s = style as Record<string, string>;
  return { ['--next-l' as string]: s['--hue-l'], ['--next-d' as string]: s['--hue-d'] } as CSSProperties;
}

/* ---------- vlákna na mapě ---------- */

/** Bod v polovině délky lomené čáry (popisek stupně patří doprostřed kroku, ne doprostřed seznamu bodů). */
function midAlong(pts: Array<[number, number]>): [number, number] {
  let total = 0;
  for (let k = 1; k < pts.length; k += 1) total += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  let half = total / 2;
  for (let k = 1; k < pts.length; k += 1) {
    const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (d >= half && d > 0) {
      const f = half / d;
      return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f];
    }
    half -= d;
  }
  return pts[Math.floor(pts.length / 2)];
}

type RouteProps = {
  legs: VoyageLeg[];
  steps: Array<{ level: number }>;
  /** Barvy archetypů konců každého kroku. */
  hues: Array<[CSSProperties, CSSProperties]>;
  upp: number;
  locale: Locale;
  /** Mění se s každou novou cestou (vlákna se natáhnou znovu). */
  run: string;
};

export function PathRoute({ legs, steps, hues, upp, locale, run }: RouteProps) {
  return (
    <g className="sc-kinpath" key={run}>
      <defs>
        {legs.map((leg, k) => {
          const a = leg.pts[0];
          const b = leg.pts[leg.pts.length - 1];
          return (
            <linearGradient key={k} id={`sc-kinpath-g${k}`} gradientUnits="userSpaceOnUse" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}>
              <stop offset="0.12" className="sc-kinpath__stop" style={hues[k][0]} />
              <stop offset="0.88" className="sc-kinpath__stop" style={hues[k][1]} />
            </linearGradient>
          );
        })}
      </defs>
      {legs.map((leg, k) => (
        <g key={k} className={`sc-kinpath__leg is-l${steps[k]?.level ?? 3}`} style={{ animationDelay: `${0.25 + k * 0.55}s` }}>
          <path d={leg.d} className="sc-kinpath__halo" vectorEffect="non-scaling-stroke" />
          <path d={leg.d} className="sc-kinpath__line" stroke={`url(#sc-kinpath-g${k})`} vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      {legs.map((leg, k) => {
        const mid = midAlong(leg.pts);
        return (
          <text
            key={`t${k}`}
            className="sc-kinpath__label"
            x={mid[0]}
            y={mid[1] - 7 * upp}
            textAnchor="middle"
            style={{ fontSize: 10 * upp, strokeWidth: 6 * upp, animationDelay: `${0.55 + k * 0.55}s` }}
          >
            {uiT(`compare.kinLevel${steps[k]?.level ?? 3}`, locale)}
          </text>
        );
      })}
      {legs.map((leg, k) => {
        const ends = k === 0 ? [leg.pts[0], leg.pts[leg.pts.length - 1]] : [leg.pts[leg.pts.length - 1]];
        return ends.map((pt, e) => (
          <circle
            key={`c${k}-${e}`}
            className={`sc-kinpath__knot${(k === 0 && e === 0) || k === legs.length - 1 ? ' is-end' : ''}`}
            cx={pt[0]}
            cy={pt[1]}
            r={4 * upp}
            style={{ ...(e === 0 && k === 0 ? hues[0][0] : hues[k][1]), animationDelay: `${0.15 + k * 0.55 + (e ? 0.4 : 0)}s` }}
          />
        ));
      })}
    </g>
  );
}

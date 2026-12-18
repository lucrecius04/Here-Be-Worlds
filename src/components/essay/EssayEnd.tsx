/**
 * Konec eseje putování „Kam dál“ (rozbor Putování, dávka A, 2026-12-09), sourozenec závěru kroniky:
 * tónovaný pás s otázkou „Kam dál po putování …?“. Vlevo dvě putování, která mají k tomuto nejblíž
 * (společné světy a témata), každé s kresbou a s tím, které světy sdílí; vpravo kroniky světů putování
 * jako hřbety knih na polici. Dole noční proužek s plavbou: výřez Moře světů, ostrovy putování
 * a zlatá trasa v pořadí scénáře plavby. Celý proužek vede na plavbu.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { joinList } from '../../lib/list-join';
import { depthReach, islandShape, type IslandShape } from '../../lib/sea-chart';
import type { TrailNeighbour, TrailShelfBook, TrailVoyageChart } from '../../lib/trail-end';
import { ShipMark } from '../i18n/ShipMark';
import { worldPath } from '../../lib/paths';
import { fitFont, useSvgScale } from '../../lib/use-svg-scale';

type Props = {
  base: string;
  name: string;
  neighbours: TrailNeighbour[];
  shelf: TrailShelfBook[];
  voyage: TrailVoyageChart | null;
  seaHref: string;
};

const fx = (v: number) => Math.round(v * 10) / 10;
const hueVars = (a: { light: string; dark: string }) => ({ '--ee-hue-l': a.light, '--ee-hue-d': a.dark }) as CSSProperties;

function NeighbourImage({ image }: { image: NonNullable<TrailNeighbour['image']> }) {
  return (
    <span className="ee__img" aria-hidden="true">
      <img
        src={image.src}
        alt=""
        loading="lazy"
        decoding="async"
        className={image.ink ? 'has-ink' : undefined}
        style={
          {
            '--pv-mask': `url("${image.mask}")`,
            ...(image.ink
              ? {
                  '--pv-mask-ink': `url("${image.ink}")`,
                  '--pv-mask-ink-light': `url("${image.inkLight ?? image.ink.replace(/\.png$/, '-light.png')}")`,
                }
              : {}),
          } as CSSProperties
        }
      />
    </span>
  );
}

/** Výřez Moře s ostrovy putování a zlatou trasou plavby. Pobřeží se počítá až v prohlížeči. */
function VoyageChart({ chart, label }: { chart: TrailVoyageChart; label: string }) {
  const locale = useLocale();
  const [vx, vy, vw, vh] = chart.view;
  // jednotky mapy na pixel při běžné šířce výřezu (~520 px)
  const u = vw / 620;
  // písmo jmen aspoň 11 px na obrazovce (dávka 9; při 1024 px mělo 8 px, víc se do mapky nevejde)
  const [svgRef, k] = useSvgScale<SVGSVGElement>(vw);
  const nameSize = fitFont(14 * u, k, 11);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const shapes = useMemo(
    () =>
      mounted
        ? new Map(
            chart.islands.map((i) => [
              i.id,
              islandShape(i.id, i.x, i.y, i.r, i.arch, i.lit ? { depth: i.depth, myth: i.myth, harbours: i.harbours } : { harbours: i.harbours }),
            ]),
          )
        : new Map<string, IslandShape>(),
    [chart.islands, mounted],
  );
  const lit = chart.islands.filter((i) => i.lit);
  // jména pod ostrovem, když se tam srazí, nad ním nebo vedle (jako na stránce tématu)
  const names = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }>();
    if (!mounted) return out;
    const size = nameSize;
    const boxes: Array<[number, number, number, number]> = [];
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      chart.islands.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      }) ||
      b[0] < vx + 4 || b[2] > vx + vw - 4 || b[1] < vy + 4 || b[3] > vy + vh - 4;
    [...lit]
      .sort((a, b) => b.r - a.r)
      .forEach((i) => {
        const text = t(i.title, locale);
        const w = text.length * size * 0.52;
        const reachOut = depthReach(i.depth, i.myth) * 0.7;
        const foot = shapes.get(i.id)!.foot + reachOut;
        const top = i.y - i.r * (i.arch ? 1.32 : 1.04) - reachOut;
        // jméno nesmí ležet na linkách hloubky (ty sahají za pobřeží)
        const rr = i.r * (i.arch ? 1.3 : 1) + depthReach(i.depth, i.myth) * 0.7;
        const tries: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; b: [number, number, number, number] }> = [
          { x: i.x, y: foot + size * 1.15, anchor: 'middle', b: [i.x - w / 2, foot + size * 0.15, i.x + w / 2, foot + size * 1.4] },
          { x: i.x, y: top - size * 0.4, anchor: 'middle', b: [i.x - w / 2, top - size * 1.4, i.x + w / 2, top - size * 0.1] },
          { x: i.x + rr + 6 * u, y: i.y + size * 0.35, anchor: 'start', b: [i.x + rr + 6 * u, i.y - size * 0.7, i.x + rr + 6 * u + w, i.y + size * 0.5] },
          { x: i.x - rr - 6 * u, y: i.y + size * 0.35, anchor: 'end', b: [i.x - rr - 6 * u - w, i.y - size * 0.7, i.x - rr - 6 * u, i.y + size * 0.5] },
        ];
        const pick = tries.find((o) => !hit(o.b)) ?? tries[0];
        boxes.push(pick.b);
        out.set(i.id, { x: fx(pick.x), y: fx(pick.y), anchor: pick.anchor });
      });
    return out;
  }, [mounted, lit, chart.islands, shapes, u, nameSize, locale, vx, vy, vw, vh]);

  return (
    <svg ref={svgRef} className="ee-sea" viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-label={label} style={{ '--u': u } as CSSProperties}>
      {mounted ? (
        <>
          <g className="ee-sea__others" aria-hidden="true">
            {chart.islands
              .filter((i) => !i.lit)
              .map((i) => (
                <path key={i.id} d={shapes.get(i.id)!.coast} />
              ))}
          </g>
          <g className="ee-sea__route" aria-hidden="true">
            {chart.route.map((d, k) => (
              <path key={k} d={d} style={{ '--k': k } as CSSProperties} />
            ))}
          </g>
          {lit.map((i) => {
            const sh = shapes.get(i.id)!;
            return (
              <g key={i.id} className="ee-sea__isle" style={hueVars(i.accent)}>
                {sh.myth ? <path d={sh.myth} className="ee-sea__water ee-sea__water--myth" /> : null}
                {sh.depths
                  .map((d, k) => <path key={k} d={d} className="ee-sea__water" style={{ '--k': k } as CSSProperties} />)
                  .reverse()}
                <path d={sh.coast} className="ee-sea__land" />
              </g>
            );
          })}
          <g className="ee-sea__names" aria-hidden="true">
            {lit.map((i) => (
              <text
                key={i.id}
                x={names.get(i.id)?.x ?? i.x}
                y={names.get(i.id)?.y ?? i.y}
                style={{ fontSize: `${nameSize}px`, strokeWidth: `${(3.6 * nameSize) / 14}px`, textAnchor: names.get(i.id)?.anchor ?? 'middle' }}
              >
                {t(i.title, locale)}
              </text>
            ))}
          </g>
        </>
      ) : null}
    </svg>
  );
}

export default function EssayEnd({ base, name, neighbours, shelf, voyage, seaHref }: Props) {
  const locale = useLocale();
  return (
    <section className="ee" aria-labelledby="ee-title">
      <header className="ee__head">
        <h2 id="ee-title" className="ee__title display">
          {uiT('essay.endTitle', locale).replace('{name}', name)}
        </h2>
      </header>

      <div className="ee__grid">
        {neighbours.length ? (
          <div className="ee__journeys">
            <p className="ee__label">{uiT('essay.endJourneys', locale)}</p>
            {/* tónová křivka jako u Putování dne: papír kresby do bílé, aby po multiply splynul s pásem */}
            <svg className="ee__tone" focusable="false" aria-hidden="true">
              <filter id="ee-journey-tone" colorInterpolationFilters="sRGB">
                <feComponentTransfer>
                  <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
                  <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
                  <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
                </feComponentTransfer>
              </filter>
            </svg>
            <div className="ee__pair">
              {neighbours.map((n) => (
                <a key={n.slug} className="ee__journey" href={withBase(base, `/putovani/${n.slug}/`)}>
                  {n.image ? <NeighbourImage image={n.image} /> : null}
                  <span className="ee__name">{uiT(n.nameKey, locale)}</span>
                  <span className="ee__question">{locale === 'cs' && n.tagline ? n.tagline : uiT(n.descKey, locale)}</span>
                  {n.shared.length ? (
                    <span className="ee__shared">
                      {uiT('essay.endShared', locale).replace('{worlds}', joinList(n.shared.map((x) => x.replace(/(\d) (\d)/g, '$1\u00a0$2')), locale))}
                    </span>
                  ) : null}
                </a>
              ))}
            </div>
          </div>
        ) : null}

        {shelf.length ? (
          <div className="ee__shelf">
            <p className="ee__label">{uiT('essay.endShelf', locale)}</p>
            <ol className="ee__books">
              {shelf.map((b) => (
                <li key={b.id} style={hueVars(b.accent)}>
                  <a className="ee__book" href={withBase(base, worldPath(b.id, 'chronicle'))}>
                    <span className="ee__book-name">{t(b.chronicle, locale)}</span>
                    <span className="ee__book-game">{t(b.title, locale).replace(/(\d) (\d)/g, '$1\u00a0$2')}</span>
                    <span className="ee__book-min">{uiT('essay.endMinutes', locale).replace('{n}', String(b.minutes))}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>

      {voyage ? (
        <a className="ee__night" href={withBase(base, seaHref)}>
          <span className="ee__night-text">
            <span className="ee__night-label">{uiT('essay.endSeaLabel', locale)}</span>
            <span className="ee__night-name">
              <ShipMark />
              {uiT('trails.sailOnSea', locale)}
            </span>
            <span className="ee__night-desc">{uiT(voyage.stops.length <= 4 ? 'essay.endSeaDescFew' : 'essay.endSeaDesc', locale).replace('{n}', String(voyage.stops.length))}</span>
            {/* na telefonu jsou jména v mapce moc malá: zastávky vypsané slovy (dávka 9) */}
            <span className="ee__night-stops">
              {joinList(
                [...new Set(voyage.stops)].map((id) => {
                  const i = voyage.islands.find((x) => x.id === id);
                  return i ? t(i.title, locale) : null;
                }),
                locale,
              )}
            </span>
          </span>
          <VoyageChart chart={voyage} label={uiT('essay.endSeaAria', locale).replace('{name}', name)} />
        </a>
      ) : null}
    </section>
  );
}

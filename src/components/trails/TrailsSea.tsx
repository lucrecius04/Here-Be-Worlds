/**
 * Mapa plaveb v rejstříku putování (2026-12-09). Druhé kolo podle majitele: mapa přes celou šířku,
 * pod ní putování v pěti sloupcích po okruzích (stránka už neskáče), a ostrovy reagují:
 * - najetí na putování rozsvítí jeho trasu zlatě a jména ostrovů;
 * - najetí na ostrov ukáže všechny plavby, které jím vedou, a v seznamu je zvýrazní (ostatní ztlumí);
 *   výběr ostrova zůstane, dokud čtenář nenajede na jiný ostrov nebo ho nezruší (×, klik na moře);
 * - klik na ostrov otevře stránku světa, klik na putování vypluje na Moři (?plavba=).
 * Na dotyku první klepnutí ukáže, druhé otevře. Pobřeží se počítá až v prohlížeči.
 * Ve světlém motivu rytina tuší na tónu pásu, v tmavém noc.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { depthReach, islandShape, type IslandShape } from '../../lib/sea-chart';
import type { VoyagesChart } from '../../lib/trail-end';

type Props = {
  base: string;
  chart: VoyagesChart;
  groups: Array<{ key: string; trails: Array<{ id: string; slug: string; nameKey: string }> }>;
  initial?: string;
};

const W = 1600;
const H = 1000;
const fx = (v: number) => Math.round(v * 10) / 10;
const hueVars = (a: { light: string; dark: string }) => ({ '--ts-hue-l': a.light, '--ts-hue-d': a.dark }) as CSSProperties;

/** „vede 1 plavba“, „vedou 3 plavby“, „vede 5 plaveb“ */
function voyagesThrough(isle: string, n: number, locale: string): string {
  if (locale === 'en') return `${n} ${n === 1 ? 'voyage passes' : 'voyages pass'} through ${isle}`;
  if (n === 1) return `Ostrovem ${isle} vede jediná plavba`;
  if (n < 5) return `Ostrovem ${isle} vedou ${n} plavby`;
  return `Ostrovem ${isle} vede ${n} plaveb`;
}

export default function TrailsSea({ base, chart, groups, initial }: Props) {
  const locale = useLocale();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // poslední putování, na které čtenář najel (zůstává), putování právě pod kurzorem a vybraný ostrov
  const [trail, setTrail] = useState(initial ?? chart.routes[0]?.id ?? '');
  const [hoverTrail, setHoverTrail] = useState<string | null>(null);
  const [isle, setIsle] = useState<string | null>(null);
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia('(hover: none)').matches), []);
  // ostrov se vybere až po chvilce nad ním, aby cesta myší přes mapu k seznamu výběr nepřepsala
  const dwell = useRef<number | undefined>(undefined);
  const aimIsle = (id: string) => {
    window.clearTimeout(dwell.current);
    dwell.current = window.setTimeout(() => setIsle(id), 180);
  };
  const leaveIsle = () => window.clearTimeout(dwell.current);
  useEffect(() => () => window.clearTimeout(dwell.current), []);

  const names = useMemo(() => {
    const m = new Map<string, string>();
    groups.forEach((g) => g.trails.forEach((tr) => m.set(tr.id, uiT(tr.nameKey, locale))));
    return m;
  }, [groups, locale]);

  // výřez jen kolem ostrovů (mapa 1600 × 1000 má po okrajích prázdné moře)
  const view = useMemo(() => {
    const pad = 60;
    const x0 = Math.max(0, Math.min(...chart.islands.map((i) => i.x - i.r * 1.4)) - pad);
    const x1 = Math.min(W, Math.max(...chart.islands.map((i) => i.x + i.r * 1.4)) + pad);
    const y0 = Math.max(0, Math.min(...chart.islands.map((i) => i.y - i.r * 1.4)) - pad);
    const y1 = Math.min(H, Math.max(...chart.islands.map((i) => i.y + i.r * 1.4)) + pad);
    return [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)] as const;
  }, [chart.islands]);
  const u = view[2] / 900;

  // co mapa právě ukazuje: putování pod kurzorem > plavby vybraného ostrova > poslední putování
  const mode: 'trail' | 'isle' = hoverTrail || !isle ? 'trail' : 'isle';
  const shownTrail = hoverTrail ?? trail;
  const isleRoutes = useMemo(() => (isle ? chart.routes.filter((r) => r.stops.includes(isle)) : []), [chart.routes, isle]);
  const isleSet = useMemo(() => new Set(isleRoutes.map((r) => r.id)), [isleRoutes]);
  const routes = mode === 'isle' ? isleRoutes : chart.routes.filter((r) => r.id === shownTrail);
  const lit = useMemo(() => new Set(routes.flatMap((r) => r.stops)), [routes]);
  // jména: u jedné trasy všechny její ostrovy, u ostrova jen on sám
  const named = useMemo(() => (mode === 'isle' && isle ? new Set([isle]) : lit), [mode, isle, lit]);

  const shapes = useMemo(() => {
    if (!mounted) return new Map<string, { plain: IslandShape; full: IslandShape }>();
    return new Map(
      chart.islands.map((i) => [
        i.id,
        {
          plain: islandShape(i.id, i.x, i.y, i.r, i.arch, { harbours: i.harbours }),
          full: islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours }),
        },
      ]),
    );
  }, [chart.islands, mounted]);

  // jména ostrovů: pod ostrovem, když se tam srazí, nad ním nebo vedle
  const labels = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }>();
    if (!mounted) return out;
    const size = 14 * u;
    const boxes: Array<[number, number, number, number]> = [];
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      chart.islands.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      });
    chart.islands
      .filter((i) => named.has(i.id))
      .sort((a, b) => b.r - a.r)
      .forEach((i) => {
        const text = t(i.title, locale);
        const w = text.length * size * 0.52;
        const reach = depthReach(i.depth, i.myth) * 0.7;
        const sh = shapes.get(i.id)?.full;
        const foot = (sh?.foot ?? i.y + i.r) + reach;
        const top = i.y - i.r * (i.arch ? 1.32 : 1.04) - reach;
        const rr = i.r * (i.arch ? 1.3 : 1) + reach;
        const tries: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; b: [number, number, number, number] }> = [
          { x: i.x, y: foot + size * 1.1, anchor: 'middle', b: [i.x - w / 2, foot + size * 0.15, i.x + w / 2, foot + size * 1.35] },
          { x: i.x, y: top - size * 0.4, anchor: 'middle', b: [i.x - w / 2, top - size * 1.4, i.x + w / 2, top - size * 0.1] },
          { x: i.x + rr + 6, y: i.y + size * 0.35, anchor: 'start', b: [i.x + rr + 6, i.y - size * 0.7, i.x + rr + 6 + w, i.y + size * 0.5] },
          { x: i.x - rr - 6, y: i.y + size * 0.35, anchor: 'end', b: [i.x - rr - 6 - w, i.y - size * 0.7, i.x - rr - 6, i.y + size * 0.5] },
        ];
        const pick = tries.find((o) => !hit(o.b)) ?? tries[0];
        boxes.push(pick.b);
        out.set(i.id, { x: fx(pick.x), y: fx(pick.y), anchor: pick.anchor });
      });
    return out;
  }, [mounted, chart.islands, named, shapes, u, locale]);

  const href = (slug: string) => withBase(base, `/more-svetu/?plavba=${slug}`);
  const onTrailClick = (id: string) => (e: MouseEvent) => {
    if (touch && id !== trail) {
      e.preventDefault();
      setTrail(id);
      setHoverTrail(null);
    }
  };
  const onIsleClick = (id: string) => (e: MouseEvent) => {
    if (touch && id !== isle) {
      e.preventDefault();
      setIsle(id);
    }
  };
  const isleTitle = isle ? t(chart.islands.find((i) => i.id === isle)?.title ?? { en: isle }, locale) : '';
  const current = chart.routes.find((r) => r.id === shownTrail);

  return (
    <section className="tsea" aria-labelledby="plavby-po-mori">
      <h2 id="plavby-po-mori" className="tsea__title">
        {uiT('trailsPage.seaTitle', locale)}
      </h2>
      <figure className={`tsea__map is-${mode}`}>
        <svg viewBox={view.join(' ')} role="img" aria-label={uiT('trailsPage.seaAria', locale)} style={{ '--u': u } as CSSProperties}>
          {/* klik na volné moře zruší výběr ostrova */}
          <rect x={view[0]} y={view[1]} width={view[2]} height={view[3]} className="tsea__sea" onClick={() => setIsle(null)} />
          {mounted ? (
            <>
              <g className="tsea__wakes" aria-hidden="true">
                {chart.routes.map((r) => (
                  <g key={r.id}>
                    {r.d.map((d, k) => (
                      <path key={k} d={d} />
                    ))}
                  </g>
                ))}
              </g>
              <g className={`tsea__route${mode === 'isle' ? ' is-many' : ''}`} aria-hidden="true">
                {routes.map((r) =>
                  r.d.map((d, k) => <path key={`${r.id}-${k}`} d={d} style={{ '--k': k } as CSSProperties} />),
                )}
              </g>
              {chart.islands.map((i) => {
                const sh = shapes.get(i.id);
                if (!sh) return null;
                const on = lit.has(i.id);
                const s = on ? sh.full : sh.plain;
                return (
                  <a
                    key={i.id}
                    href={withBase(base, `/worlds/${i.id}/`)}
                    className={`tsea__isle${on ? ' is-lit' : ''}${i.id === isle ? ' is-picked' : ''}`}
                    style={hueVars(i.accent)}
                    onMouseEnter={() => aimIsle(i.id)}
                    onMouseLeave={leaveIsle}
                    onFocus={() => setIsle(i.id)}
                    onClick={onIsleClick(i.id)}
                  >
                    <title>{t(i.title, locale)}</title>
                    <circle cx={i.x} cy={i.y} r={Math.max(i.r * (i.arch ? 1.35 : 1.1), 16 * u)} className="tsea__hit" />
                    {on && s.myth ? <path d={s.myth} className="tsea__water tsea__water--myth" /> : null}
                    {on
                      ? s.depths.map((d, k) => <path key={k} d={d} className="tsea__water" style={{ '--k': k } as CSSProperties} />).reverse()
                      : null}
                    <path d={s.coast} className="tsea__land" />
                  </a>
                );
              })}
              <g className="tsea__names" aria-hidden="true">
                {chart.islands
                  .filter((i) => named.has(i.id))
                  .map((i) => (
                    <text
                      key={i.id}
                      x={labels.get(i.id)?.x ?? i.x}
                      y={labels.get(i.id)?.y ?? i.y}
                      style={{ fontSize: `${14 * u}px`, strokeWidth: `${4 * u}px`, textAnchor: labels.get(i.id)?.anchor ?? 'middle' }}
                    >
                      {t(i.title, locale)}
                    </text>
                  ))}
              </g>
            </>
          ) : null}
        </svg>
        {/* řádek pod mapou má pevnou výšku, aby se stránka při najetí nehýbala */}
        <figcaption className="tsea__caption" aria-live="polite">
          {mode === 'isle' && isle ? (
            <>
              <span className="tsea__caption-text">
                {voyagesThrough(isleTitle, isleRoutes.length, locale)}
                {isleRoutes.length ? ': ' : ''}
                {isleRoutes.map((r, k) => {
                  const list = isleRoutes.map((x) => names.get(x.id) ?? x.id);
                  const and = locale === 'en' ? ' and ' : ' a ';
                  const sep = k === 0 ? '' : k === list.length - 1 && !list.some((n) => n.includes(and)) ? and : ', ';
                  return (
                    <span key={r.id}>
                      {sep}
                      <a
                        href={href(r.slug)}
                        className={r.id === hoverTrail ? 'is-on' : undefined}
                        onMouseEnter={() => setHoverTrail(r.id)}
                        onMouseLeave={() => setHoverTrail(null)}
                        onFocus={() => setHoverTrail(r.id)}
                        onBlur={() => setHoverTrail(null)}
                      >
                        {names.get(r.id)}
                      </a>
                    </span>
                  );
                })}
              </span>
              <button type="button" className="tsea__clear" onClick={() => setIsle(null)} aria-label={uiT('trailsPage.seaClear', locale)}>
                ×
              </button>
            </>
          ) : current ? (
            <>
              <span className="tsea__caption-text">
                <em>{names.get(current.id)}</em>
                {isle ? null : <span className="tsea__caption-hint">{uiT(touch ? 'trailsPage.seaHintTouch' : 'trailsPage.seaHint', locale)}</span>}
              </span>
              <a className="tsea__go" href={href(current.slug)}>
                {uiT('trailsPage.sailTitle', locale)} <span aria-hidden="true">→</span>
              </a>
            </>
          ) : null}
        </figcaption>
      </figure>
      <nav className={`tsea__list${isle ? ' is-filtered' : ''}`} aria-label={uiT('trailsPage.seaTitle', locale)} onMouseLeave={() => setHoverTrail(null)}>
        {groups.map((g) => (
          <div key={g.key} className="tsea__group">
            <p className="tsea__group-name">{uiT(`trailsPage.group${g.key[0].toUpperCase()}${g.key.slice(1)}`, locale)}</p>
            <ul>
              {g.trails.map((tr) => (
                <li key={tr.id}>
                  <a
                    className={`tsea__trail${tr.id === shownTrail && mode === 'trail' ? ' is-on' : ''}${isleSet.has(tr.id) ? ' is-through' : ''}`}
                    href={href(tr.slug)}
                    onMouseEnter={() => {
                      setHoverTrail(tr.id);
                      setTrail(tr.id);
                    }}
                    onFocus={() => {
                      setHoverTrail(tr.id);
                      setTrail(tr.id);
                    }}
                    onBlur={() => setHoverTrail(null)}
                    onClick={onTrailClick(tr.id)}
                  >
                    {uiT(tr.nameKey, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </section>
  );
}

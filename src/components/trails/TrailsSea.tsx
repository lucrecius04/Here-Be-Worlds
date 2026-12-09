/**
 * Mapa plaveb v rejstříku putování (2026-12-09, majitel: „zkus ji vytvořit nějak hezky“): celé Moře světů
 * se všemi 22 plavbami. Vlevo putování po okruzích, vpravo mapa; najetí na putování nebo na jeho trasu
 * ji rozsvítí zlatě a ukáže jména jeho ostrovů, ostatní trasy zůstanou jen jako tenké stopy. Výchozí je
 * první Putování dne. Klik na putování vypluje na Moři (?plavba=). Pobřeží se počítá až v prohlížeči.
 * Ve světlém motivu rytina tuší na papíře, v tmavém noc.
 */
import { useEffect, useMemo, useState, type CSSProperties, type MouseEvent } from 'react';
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

export default function TrailsSea({ base, chart, groups, initial }: Props) {
  const locale = useLocale();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [active, setActive] = useState(initial ?? chart.routes[0]?.id ?? '');
  // na dotyku první klepnutí trasu ukáže, druhé vypluje
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia('(hover: none)').matches), []);

  // výřez jen kolem ostrovů (mapa 1600 × 1000 má po okrajích prázdné moře)
  const view = useMemo(() => {
    const pad = 70;
    const x0 = Math.max(0, Math.min(...chart.islands.map((i) => i.x - i.r * 1.4)) - pad);
    const x1 = Math.min(W, Math.max(...chart.islands.map((i) => i.x + i.r * 1.4)) + pad);
    const y0 = Math.max(0, Math.min(...chart.islands.map((i) => i.y - i.r * 1.4)) - pad);
    const y1 = Math.min(H, Math.max(...chart.islands.map((i) => i.y + i.r * 1.4)) + pad + 20);
    return [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)] as const;
  }, [chart.islands]);
  const route = chart.routes.find((r) => r.id === active);
  const lit = useMemo(() => new Set(route?.stops ?? []), [route]);
  const u = view[2] / 900;

  const plain = useMemo(
    () => (mounted ? new Map(chart.islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, { harbours: i.harbours })])) : new Map<string, IslandShape>()),
    [chart.islands, mounted],
  );
  const detailed = useMemo(() => {
    if (!mounted) return new Map<string, IslandShape>();
    return new Map(
      chart.islands.filter((i) => lit.has(i.id)).map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours })]),
    );
  }, [chart.islands, lit, mounted]);

  // jména ostrovů trasy: pod ostrovem, když se tam srazí, nad ním nebo vedle
  const names = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }>();
    if (!mounted) return out;
    const size = 14 * u;
    const boxes: Array<[number, number, number, number]> = [];
    const isl = chart.islands.filter((i) => lit.has(i.id));
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      chart.islands.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      });
    [...isl]
      .sort((a, b) => b.r - a.r)
      .forEach((i) => {
        const text = t(i.title, locale);
        const w = text.length * size * 0.52;
        const reach = depthReach(i.depth, i.myth) * 0.7;
        const sh = detailed.get(i.id);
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
  }, [mounted, chart.islands, lit, detailed, u, locale]);

  const href = (slug: string) => withBase(base, `/more-svetu/?plavba=${slug}`);
  const onPick = (id: string) => (e: MouseEvent) => {
    if (touch && id !== active) {
      e.preventDefault();
      setActive(id);
    }
  };

  return (
    <section className="tsea" aria-labelledby="plavby-po-mori">
      <h2 id="plavby-po-mori" className="tsea__title">
        {uiT('trailsPage.seaTitle', locale)}
      </h2>
      <div className="tsea__grid">
        <nav className="tsea__list" aria-label={uiT('trailsPage.seaTitle', locale)}>
          {groups.map((g) => (
            <div key={g.key} className="tsea__group">
              <p className="tsea__group-name">{uiT(`trailsPage.group${g.key[0].toUpperCase()}${g.key.slice(1)}`, locale)}</p>
              <ul>
                {g.trails.map((tr) => (
                  <li key={tr.id}>
                    <a
                      className={`tsea__trail${tr.id === active ? ' is-on' : ''}`}
                      href={href(tr.slug)}
                      onMouseEnter={() => setActive(tr.id)}
                      onFocus={() => setActive(tr.id)}
                      onClick={onPick(tr.id)}
                    >
                      {uiT(tr.nameKey, locale)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <figure className="tsea__map">
          <svg viewBox={view.join(' ')} role="img" aria-label={uiT('trailsPage.seaAria', locale)} style={{ '--u': u } as CSSProperties}>
            {mounted ? (
              <>
                <g className="tsea__isles" aria-hidden="true">
                  {chart.islands
                    .filter((i) => !lit.has(i.id))
                    .map((i) => (
                      <path key={i.id} d={plain.get(i.id)!.coast} style={hueVars(i.accent)} />
                    ))}
                </g>
                {/* všechny plavby jako tenké stopy; najetí na stopu přepne putování */}
                <g className="tsea__wakes">
                  {chart.routes.map((r) =>
                    r.id === active ? null : (
                      <g key={r.id} className="tsea__wake" onMouseEnter={() => setActive(r.id)}>
                        {r.d.map((d, k) => (
                          <path key={k} d={d} />
                        ))}
                        {r.d.map((d, k) => (
                          <path key={`h${k}`} d={d} className="tsea__hit" />
                        ))}
                      </g>
                    ),
                  )}
                </g>
                {route ? (
                  <g className="tsea__route" key={route.id} aria-hidden="true">
                    {route.d.map((d, k) => (
                      <path key={k} d={d} style={{ '--k': k } as CSSProperties} />
                    ))}
                  </g>
                ) : null}
                {chart.islands
                  .filter((i) => lit.has(i.id))
                  .map((i) => {
                    const sh = detailed.get(i.id);
                    if (!sh) return null;
                    return (
                      <a key={i.id} href={withBase(base, `/worlds/${i.id}/`)} className="tsea__isle" style={hueVars(i.accent)}>
                        <title>{t(i.title, locale)}</title>
                        {sh.myth ? <path d={sh.myth} className="tsea__water tsea__water--myth" /> : null}
                        {sh.depths
                          .map((d, k) => <path key={k} d={d} className="tsea__water" style={{ '--k': k } as CSSProperties} />)
                          .reverse()}
                        <path d={sh.coast} className="tsea__land" />
                      </a>
                    );
                  })}
                <g className="tsea__names" aria-hidden="true">
                  {chart.islands
                    .filter((i) => lit.has(i.id))
                    .map((i) => (
                      <text
                        key={i.id}
                        x={names.get(i.id)?.x ?? i.x}
                        y={names.get(i.id)?.y ?? i.y}
                        style={{ fontSize: `${14 * u}px`, strokeWidth: `${4 * u}px`, textAnchor: names.get(i.id)?.anchor ?? 'middle' }}
                      >
                        {t(i.title, locale)}
                      </text>
                    ))}
                </g>
              </>
            ) : null}
          </svg>
          {route ? (
            <figcaption className="tsea__caption">
              <a href={href(route.slug)}>
                {uiT('trailsPage.sailTitle', locale)} <span aria-hidden="true">→</span>
              </a>
            </figcaption>
          ) : null}
        </figure>
      </div>
    </section>
  );
}

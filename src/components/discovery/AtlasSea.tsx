/**
 * Pohled Na Moři v katalogu atlasu (2026-12-10, rozbor Atlasu bod C2; majitel: zkusit, rozhodnutí otevřené).
 *
 * Výběr katalogu na Moři světů: ostrovy, které výběru odpovídají, svítí v barvě archetypu s linkami hloubky,
 * ostatní jsou jen tlumený obrys. Výřez se přizpůsobí výběru (blízké ostrovy zblízka, rozptýlené celá mapa)
 * a plynule dojede. Polohy, velikosti a pobřeží jsou stejné jako na Moři, na titulní straně a na stránkách témat;
 * pobřeží se počítá až v prohlížeči (`islandShape` ze semínka id).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { CHART_H, CHART_W, depthReach, islandShape, type IslandShape } from '../../lib/sea-chart';
import type { AtlasIsland, AtlasRegion } from '../../lib/atlas-facts';
import { worldPath } from '../../lib/paths';

export type SeaWorldInfo = { title: LocalizedString; tag: string; core: LocalizedString };

type Props = {
  islands: AtlasIsland[];
  regions: AtlasRegion[];
  lit: Set<string>;
  info: Record<string, SeaWorldInfo>;
  base: string;
  locale: Locale;
  seaHref: string;
};

const fx = (v: number) => Math.round(v * 10) / 10;
const hue = (accent: { light: string; dark: string }) => ({ '--as-hue': accent.dark }) as CSSProperties;
type View = [number, number, number, number];

/** Výřez kolem svítících ostrovů v poměru stran okna mapy. */
function fitView(lit: AtlasIsland[], aspect: number): View {
  if (!lit.length) return [0, 0, CHART_W, CHART_H];
  const reach = (i: AtlasIsland) => (i.arch ? i.r * 1.32 : i.r) + depthReach(i.depth, i.myth) + 12;
  let x0 = Math.min(...lit.map((i) => i.x - reach(i))) - 40;
  let x1 = Math.max(...lit.map((i) => i.x + reach(i))) + 40;
  let y0 = Math.min(...lit.map((i) => i.y - reach(i))) - 30;
  let y1 = Math.max(...lit.map((i) => i.y + reach(i))) + 46;
  let w = Math.max(x1 - x0, 560);
  let h = Math.max(y1 - y0, w / aspect);
  w = Math.max(w, h * aspect);
  if (w > CHART_W) {
    w = CHART_W;
    h = w / aspect;
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  x0 = Math.min(Math.max(0, cx - w / 2), CHART_W - w);
  y0 = h > CHART_H ? (CHART_H - h) / 2 : Math.min(Math.max(0, cy - h / 2), CHART_H - h);
  return [x0, y0, w, h];
}

export default function AtlasSea({ islands, regions, lit, info, base, locale, seaHref }: Props) {
  const [mounted, setMounted] = useState(false);
  const [aspect, setAspect] = useState(1.75);
  const [hover, setHover] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const narrow = window.matchMedia('(max-width: 720px)');
    const sync = () => setAspect(narrow.matches ? 1.1 : 1.75);
    sync();
    narrow.addEventListener('change', sync);
    return () => narrow.removeEventListener('change', sync);
  }, []);

  const shapes = useMemo(
    () =>
      mounted
        ? new Map(islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours })]))
        : new Map<string, IslandShape>(),
    [islands, mounted],
  );
  const litIslands = useMemo(() => islands.filter((i) => lit.has(i.id)), [islands, lit]);
  const target = useMemo(() => fitView(litIslands, aspect), [litIslands, aspect]);

  // výřez dojede plynule (bez pohybu při prefers-reduced-motion)
  const [view, setView] = useState<View>(target);
  const viewRef = useRef<View>(target);
  useEffect(() => {
    const from = viewRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !mounted) {
      viewRef.current = target;
      setView(target);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 650);
      const e = 1 - (1 - k) ** 3;
      const v = from.map((a, n) => a + (target[n] - a) * e) as View;
      viewRef.current = v;
      setView(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, mounted]);

  const [vx, vy, vw, vh] = view;
  // jednotky mapy na pixel při běžné šířce okna mapy: písmo a tloušťky drží stejnou velikost u blízkého i celého výřezu
  const u = target[2] / (aspect < 1.5 ? 560 : 1180);

  // jména svítících ostrovů: pod ostrovem, nad ním nebo vedle; kde by se srazila, jméno se ukáže jen při najetí
  const names = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }>();
    if (!mounted) return out;
    const [tx, ty, tw, th] = target;
    const size = 13 * u;
    const boxes: Array<[number, number, number, number]> = [];
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      islands.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      }) ||
      b[0] < tx + 2 || b[2] > tx + tw - 2 || b[1] < ty + 2 || b[3] > ty + th - 2;
    [...litIslands]
      .sort((a, b) => b.r - a.r)
      .forEach((i) => {
        const text = t(info[i.id]?.title ?? { en: i.id }, locale);
        const w = text.length * size * 0.5;
        const foot = shapes.get(i.id)!.foot;
        const top = i.y - i.r * (i.arch ? 1.32 : 1.04);
        const rr = i.r * (i.arch ? 1.3 : 1);
        const tries: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; b: [number, number, number, number] }> = [
          { x: i.x, y: foot + size * 1.15, anchor: 'middle', b: [i.x - w / 2, foot + size * 0.15, i.x + w / 2, foot + size * 1.4] },
          { x: i.x, y: top - size * 0.4, anchor: 'middle', b: [i.x - w / 2, top - size * 1.4, i.x + w / 2, top - size * 0.1] },
          { x: i.x + rr + 5 * u, y: i.y + size * 0.35, anchor: 'start', b: [i.x + rr + 5 * u, i.y - size * 0.7, i.x + rr + 5 * u + w, i.y + size * 0.5] },
          { x: i.x - rr - 5 * u, y: i.y + size * 0.35, anchor: 'end', b: [i.x - rr - 5 * u - w, i.y - size * 0.7, i.x - rr - 5 * u, i.y + size * 0.5] },
        ];
        const pick = tries.find((o) => !hit(o.b));
        if (!pick) return;
        boxes.push(pick.b);
        out.set(i.id, { x: fx(pick.x), y: fx(pick.y), anchor: pick.anchor });
      });
    return out;
  }, [mounted, litIslands, islands, shapes, u, locale, info, target]);

  const shown = hover ? info[hover] : null;
  const hoverIsle = hover ? islands.find((i) => i.id === hover) : null;

  return (
    <figure className="atlas-sea" style={{ '--u': u } as CSSProperties} ref={boxRef}>
      <svg
        viewBox={`${fx(vx)} ${fx(vy)} ${fx(vw)} ${fx(vh)}`}
        role="group"
        aria-label={uiT('atlasPage.seaLabel', locale)}
        className={hover ? 'has-focus' : undefined}
        style={{ aspectRatio: String(aspect) }}
      >
        {mounted ? (
          <>
            <g className="atlas-sea__regions" aria-hidden="true">
              {regions.map((r) => {
                const lines = locale === 'cs' ? r.cs : r.en;
                const size = Math.min(26, 15 * u);
                const on = litIslands.some((i) => i.accent.dark === r.accent.dark);
                return (
                  <text key={r.id} className={on ? 'is-lit' : undefined} style={{ ...hue(r.accent), fontSize: `${size}px` }} x={r.x} y={r.y - ((lines.length - 1) * size * 1.25) / 2 + size * 0.36}>
                    {lines.map((l, k) => (
                      <tspan key={k} x={r.x} dy={k === 0 ? 0 : size * 1.25}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                );
              })}
            </g>
            <g className="atlas-sea__others" aria-hidden="true">
              {islands
                .filter((i) => !lit.has(i.id))
                .map((i) => (
                  <path key={i.id} d={shapes.get(i.id)!.coast} style={hue(i.accent)} />
                ))}
            </g>
            {litIslands.map((i) => {
              const sh = shapes.get(i.id)!;
              const title = t(info[i.id]?.title ?? { en: i.id }, locale);
              return (
                <a
                  key={i.id}
                  href={withBase(base, worldPath(i.id))}
                  className={`atlas-sea__isle${hover === i.id ? ' is-hover' : ''}`}
                  style={hue(i.accent)}
                  aria-label={title}
                  onMouseEnter={() => setHover(i.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i.id)}
                  onBlur={() => setHover(null)}
                >
                  {sh.myth ? <path d={sh.myth} className="atlas-sea__water atlas-sea__water--myth" /> : null}
                  {sh.depths
                    .map((d, k) => <path key={k} d={d} className="atlas-sea__water" style={{ '--k': k } as CSSProperties} />)
                    .reverse()}
                  <path d={sh.coast} className="atlas-sea__glow" />
                  <path d={sh.coast} className="atlas-sea__land" />
                </a>
              );
            })}
            <g className="atlas-sea__names" aria-hidden="true">
              {litIslands.map((i) => {
                const n = names.get(i.id);
                if (!n && hover !== i.id) return null;
                const sh = shapes.get(i.id)!;
                return (
                  <text
                    key={i.id}
                    x={n?.x ?? i.x}
                    y={n?.y ?? fx(sh.foot + 13 * u * 1.15)}
                    className={hover === i.id ? 'is-strong' : undefined}
                    style={{ fontSize: `${13 * u}px`, strokeWidth: `${3.6 * u}px`, textAnchor: n?.anchor ?? 'middle' }}
                  >
                    {t(info[i.id]?.title ?? { en: i.id }, locale)}
                  </text>
                );
              })}
            </g>
          </>
        ) : null}
      </svg>
      <figcaption className="atlas-sea__caption" aria-live="polite">
        {shown && hoverIsle ? (
          <span className="atlas-sea__card" style={hue(hoverIsle.accent)}>
            <span className="atlas-sea__card-tag">{shown.tag}</span>
            <span className="atlas-sea__card-title">{t(shown.title, locale)}</span>
            <span className="atlas-sea__card-core">{t(shown.core, locale)}</span>
          </span>
        ) : (
          <span className="atlas-sea__hint">{uiT('atlasPage.seaHint', locale)}</span>
        )}
        <a className="atlas-sea__go" href={seaHref}>
          {uiT('atlasPage.seaGo', locale)}
        </a>
      </figcaption>
    </figure>
  );
}

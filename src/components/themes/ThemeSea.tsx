/**
 * Výřez Moře světů v hlavičce stránky tématu (2026-12-09, místo oblohy; majitel: jeden jazyk, svět je všude ostrov).
 *
 * Ostrovy s tématem svítí v barvě archetypu i s linkami hloubky, ostatní ostrovy ve výřezu jsou jen tlumený obrys.
 * Spojuje je mořský proud tématu, stejný jako v pohledu Proudy na Moři: nejkratší trasa mezi ostrovy (úseky plavby
 * obtékají břehy), svazek tří proudnic ve stejné mořské barvě a po nich plují světlé čárky. Podél nejdelšího úseku
 * je napsané jméno tématu. Výřez se přizpůsobí: téma ve třech sousedních ostrovech ukáže zblízka, téma po celém
 * moři celou mapu. Pobřeží se počítá až v prohlížeči (`islandShape` ze semínka id), stránka nese jen čísla.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { t, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { islandShape, type IslandShape } from '../../lib/sea-chart';
import type { ThemeSeaData } from '../../lib/theme-pages';

type Props = {
  sea: ThemeSeaData;
  base: string;
  locale: Locale;
  label: string;
  /** jméno tématu (píše se podél proudu) a jeho slug pro odkaz na Moře */
  theme: { slug: string; name: string };
  highlight: Set<string>;
  onHover: (id: string | null) => void;
};

const fx = (v: number) => Math.round(v * 10) / 10;
const hue = (accent: { light: string; dark: string }) => ({ '--th-hue-d': accent.dark }) as CSSProperties;

/** Hladká křivka bodů (Catmull-Rom jako kubické Bézierovy úseky). */
function smoothD(pts: Array<[number, number]>): string {
  if (pts.length < 2) return '';
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${fx(c1[0])} ${fx(c1[1])} ${fx(c2[0])} ${fx(c2[1])} ${fx(p2[0])} ${fx(p2[1])}`;
  }
  return d;
}

/** Proudnice vedle osy proudu: posun po normále, u konců (u ostrovů) se proudnice sbíhají. */
function offsetLine(pts: Array<[number, number]>, off: number): Array<[number, number]> {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const along = i / (pts.length - 1);
    const taper = Math.sin(Math.PI * along) ** 0.6;
    return [p[0] - (dy / len) * off * taper, p[1] + (dx / len) * off * taper];
  });
}

export default function ThemeSea({ sea, base, locale, label, theme, highlight, onHover }: Props) {
  const [vx, vy, vw, vh] = sea.view;
  // jednotky mapy na pixel při běžné šířce (~700 px): drží tloušťky a písmo stejně velké u blízkého i celého výřezu
  const u = vw / 700;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const inView = useMemo(
    () => sea.islands.filter((i) => i.x + i.r * 1.4 > vx && i.x - i.r * 1.4 < vx + vw && i.y + i.r * 1.4 > vy && i.y - i.r * 1.4 < vy + vh),
    [sea.islands, vx, vy, vw, vh],
  );
  const shapes = useMemo(
    () =>
      mounted
        ? new Map(inView.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, i.lit ? { depth: i.depth, myth: i.myth, harbours: i.harbours } : { harbours: i.harbours })]))
        : new Map<string, IslandShape>(),
    [inView, mounted],
  );
  const lit = useMemo(() => inView.filter((i) => i.lit), [inView]);
  const dim = (id: string) => highlight.size > 0 && !highlight.has(id);

  const strands = useMemo(
    () =>
      sea.current.map((leg) => ({
        axis: smoothD(leg),
        sides: [-5.5 * u, 0, 5.5 * u].map((o) => smoothD(offsetLine(leg, o))),
      })),
    [sea.current, u],
  );
  // jméno proudu podél nejdelšího úseku, vždy zleva doprava
  const labelD = useMemo(() => {
    const leg = sea.current[sea.labelLeg];
    if (!leg) return '';
    const pts = leg[0][0] <= leg[leg.length - 1][0] ? leg : [...leg].reverse();
    return smoothD(offsetLine(pts, -13 * u));
  }, [sea.current, sea.labelLeg, u]);

  const one = highlight.size === 1 ? [...highlight][0] : null;

  // jména ostrovů s tématem: pod ostrovem, a když se tam srazí s jiným jménem nebo ostrovem, nad ním nebo vedle
  const names = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }>();
    if (!mounted) return out;
    const size = 13 * u;
    const boxes: Array<[number, number, number, number]> = [];
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      inView.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      }) ||
      b[0] < vx + 2 || b[2] > vx + vw - 2 || b[1] < vy + 2 || b[3] > vy + vh - 2;
    [...lit]
      .sort((a, b) => b.r - a.r)
      .forEach((i) => {
        const text = t(i.title, locale);
        const w = text.length * size * 0.5;
        const foot = shapes.get(i.id)!.foot;
        const top = i.y - i.r * (i.arch ? 1.32 : 1.04);
        const rr = i.r * (i.arch ? 1.3 : 1);
        const tries: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; b: [number, number, number, number] }> = [
          { x: i.x, y: foot + size * 1.15, anchor: 'middle', b: [i.x - w / 2, foot + size * 0.15, i.x + w / 2, foot + size * 1.4] },
          { x: i.x, y: top - size * 0.4, anchor: 'middle', b: [i.x - w / 2, top - size * 1.4, i.x + w / 2, top - size * 0.1] },
          { x: i.x + rr + 5 * u, y: i.y + size * 0.35, anchor: 'start', b: [i.x + rr + 5 * u, i.y - size * 0.7, i.x + rr + 5 * u + w, i.y + size * 0.5] },
          { x: i.x - rr - 5 * u, y: i.y + size * 0.35, anchor: 'end', b: [i.x - rr - 5 * u - w, i.y - size * 0.7, i.x - rr - 5 * u, i.y + size * 0.5] },
          { x: i.x, y: foot + size * 2.1, anchor: 'middle', b: [i.x - w / 2, foot + size * 1.1, i.x + w / 2, foot + size * 2.35] },
        ];
        const pick = tries.find((o) => !hit(o.b)) ?? tries[0];
        boxes.push(pick.b);
        out.set(i.id, { x: fx(pick.x), y: fx(pick.y), anchor: pick.anchor });
      });
    return out;
  }, [mounted, lit, inView, shapes, u, locale, vx, vy, vw, vh]);
  const seaHref = withBase(base, `/more-svetu/?pohled=proudy&jen=${theme.slug}`);

  return (
    <figure className="th-sky th-sea" style={{ '--u': u } as CSSProperties}>
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="group" aria-label={label} className={highlight.size ? 'has-focus' : undefined}>
        {mounted ? (
          <>
            {/* kraje jen tlumeně, pro orientaci */}
            <g className="th-sea__regions" aria-hidden="true">
              {sea.regions
                .filter((r) => {
                  // jen kraje, jejichž jméno se do výřezu vejde celé
                  const lines = locale === 'cs' ? r.cs : r.en;
                  const size = Math.min(25, 15 * u);
                  const half = (Math.max(...lines.map((l) => l.length)) * size * 0.9) / 2;
                  return r.x - half > vx + 6 && r.x + half < vx + vw - 6 && r.y - size > vy && r.y + size * lines.length < vy + vh;
                })
                .map((r) => {
                  const lines = locale === 'cs' ? r.cs : r.en;
                  const size = Math.min(25, 15 * u);
                  return (
                    <text key={r.id} className={r.lit ? 'is-lit' : undefined} style={{ ...hue(r.accent), fontSize: `${size}px` }} x={r.x} y={r.y - ((lines.length - 1) * size * 1.25) / 2 + size * 0.36}>
                      {lines.map((l, k) => (
                        <tspan key={k} x={r.x} dy={k === 0 ? 0 : size * 1.25}>
                          {l}
                        </tspan>
                      ))}
                    </text>
                  );
                })}
            </g>

            {/* ostatní ostrovy: jen obrys */}
            <g className="th-sea__others" aria-hidden="true">
              {inView
                .filter((i) => !i.lit)
                .map((i) => (
                  <path key={i.id} d={shapes.get(i.id)!.coast} style={hue(i.accent)} />
                ))}
            </g>

            {/* proud tématu */}
            <g className="th-sea__current" aria-hidden="true">
              {strands.map((s, k) => (
                <g key={k}>
                  <path className="th-sea__band" d={s.axis} />
                  {s.sides.map((d, j) => (
                    <path key={j} className="th-sea__strand" d={d} />
                  ))}
                  {s.sides.map((d, j) => (
                    <path key={`f${j}`} className={`th-sea__flow th-sea__flow--${j}`} d={d} />
                  ))}
                </g>
              ))}
              {labelD ? (
                <>
                  <path id={`th-sea-label-${theme.slug}`} d={labelD} fill="none" />
                  <text className="th-sea__label">
                    <textPath href={`#th-sea-label-${theme.slug}`} startOffset="50%">
                      {theme.name}
                    </textPath>
                  </text>
                </>
              ) : null}
            </g>

            {/* ostrovy s tématem: linky hloubky, pobřeží, jméno; odkaz na stránku světa */}
            {lit.map((i) => {
              const sh = shapes.get(i.id)!;
              return (
                <a
                  key={i.id}
                  href={withBase(base, `/worlds/${i.id}/`)}
                  className={`th-sea__isle${highlight.has(i.id) ? ' is-hover' : ''}${dim(i.id) ? ' is-dim' : ''}`}
                  style={hue(i.accent)}
                  onMouseEnter={() => onHover(i.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(i.id)}
                  onBlur={() => onHover(null)}
                >
                  <title>{t(i.title, locale)}</title>
                  {sh.myth ? <path d={sh.myth} className="th-sea__water th-sea__water--myth" /> : null}
                  {sh.depths
                    .map((d, k) => <path key={k} d={d} className="th-sea__water" style={{ '--k': k } as CSSProperties} />)
                    .reverse()}
                  <path d={sh.coast} className="th-sea__glow" />
                  <path d={sh.coast} className="th-sea__land" />
                </a>
              );
            })}
            <g className="th-sea__names" aria-hidden="true">
              {lit.map((i) => (
                <text
                  key={i.id}
                  x={names.get(i.id)?.x ?? i.x}
                  y={names.get(i.id)?.y ?? i.y}
                  className={`${one === i.id ? 'is-strong' : ''}${dim(i.id) ? ' is-dim' : ''}`}
                  style={{ fontSize: `${13 * u}px`, strokeWidth: `${3.6 * u}px`, textAnchor: names.get(i.id)?.anchor ?? 'middle' }}
                >
                  {t(i.title, locale)}
                </text>
              ))}
            </g>
          </>
        ) : null}
      </svg>
      <p className="th-sea__go">
        <a href={seaHref}>
          {locale === 'cs' ? 'Proud na Moři světů' : 'This current on the Sea of Worlds'} <span aria-hidden="true">→</span>
        </a>
      </p>
    </figure>
  );
}

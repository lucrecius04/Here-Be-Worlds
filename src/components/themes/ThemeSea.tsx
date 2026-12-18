/**
 * Výřez Moře světů v hlavičce stránky tématu (2026-12-09, místo oblohy; majitel: jeden jazyk, svět je všude ostrov).
 *
 * Ostrovy s tématem svítí v barvě archetypu i s linkami hloubky, ostatní ostrovy ve výřezu jsou jen tlumený obrys.
 * Spojuje je mořský proud tématu, stejný jako v pohledu Proudy na Moři: nejkratší trasa mezi ostrovy (úseky plavby
 * obtékají břehy), svazek tří proudnic ve stejné mořské barvě a po nich plují světlé čárky. Podél nejdelšího úseku
 * je napsané jméno tématu. Výřez se přizpůsobí: téma ve třech sousedních ostrovech ukáže zblízka, téma po celém
 * moři celou mapu. Pobřeží se počítá až v prohlížeči (`islandShape` ze semínka id), stránka nese jen čísla.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { t, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { depthReach, islandShape, type IslandShape } from '../../lib/sea-chart';
import type { ThemeSeaData } from '../../lib/theme-pages';
import { worldPath } from '../../lib/paths';
import { useSvgScale } from '../../lib/use-svg-scale';

type Props = {
  sea: ThemeSeaData;
  base: string;
  locale: Locale;
  label: string;
  /** jméno tématu (píše se podél proudu) a jeho slug pro odkaz na Moře */
  theme: { slug: string; name: string };
  highlight: Set<string>;
  onHover: (id: string | null) => void;
  /**
   * Stránka archetypu (2026-12-12): kraj na Moři bez proudu. `region` = kraj, jehož jméno se píše vždy a větší,
   * `overlap` = ostrovy jiných archetypů s přesahem sem (čárkovaný obrys v barvě jejich archetypu, jméno při najetí),
   * `go` = odkaz pod mapou místo Proudu na Moři.
   */
  region?: string;
  overlap?: Set<string>;
  go?: { href: string; label: string };
};

const fx = (v: number) => Math.round(v * 10) / 10;

/** Skutečná šířka textu v jednotkách mapy (canvas měří stejným písmem jako SVG), odhad jen bez canvasu. */
let measureCtx: CanvasRenderingContext2D | null | undefined;
function textWidth(text: string, size: number, font: string, spacing = 0): number {
  if (measureCtx === undefined) measureCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
  if (!measureCtx) return text.length * size * 0.55 + text.length * spacing;
  measureCtx.font = font.replace('{px}', '100px');
  return (measureCtx.measureText(text).width / 100) * size + text.length * spacing;
}
const depthPad = (i: { depth: number; myth: boolean }) => depthReach(i.depth, i.myth) * 0.5;
const NAME_FONT = "italic 400 {px} 'Brygada 1918', Georgia, serif";
const REGION_FONT = "400 {px} 'Cinzel Decorative', 'Brygada 1918', serif";
const LABEL_FONT = "italic 400 {px} 'Source Serif 4', Georgia, serif";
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

export default function ThemeSea({ sea, base, locale, label, theme, highlight, onHover, region, overlap, go }: Props) {
  const [vx, vy, vw, vh] = sea.view;
  // jednotky mapy na pixel při běžné šířce (~700 px): drží tloušťky a písmo stejně velké u blízkého i celého výřezu
  const u = vw / 700;
  // písmo: na užší ploše (počítač kolem 1024 px) se jména zmenšovala na 9 px; ut drží jména ostrovů aspoň na 12 px
  // na obrazovce, tloušťky linek dál podle u (dávka 9, 2026-12-18)
  const [svgRef, k] = useSvgScale<SVGSVGElement>(vw);
  const ut = k ? Math.max(u, 12 / 13 / k) : u;
  const [mounted, setMounted] = useState(false);
  // po načtení písem se jména rozmístí znovu podle skutečné šířky
  const [fontsReady, setFontsReady] = useState(0);
  useEffect(() => {
    setMounted(true);
    document.fonts?.ready.then(() => setFontsReady((n) => n + 1));
  }, []);
  // telefon: první klepnutí na ostrov ukáže jméno, druhé otevře svět (2026-12-12, rozbor Témat)
  const [tapped, setTapped] = useState<string | null>(null);
  const touchRef = useRef(false);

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
  const over = useMemo(() => inView.filter((i) => !i.lit && overlap?.has(i.id)), [inView, overlap]);
  /** jméno domovského kraje (stránka archetypu): větší, vždy vidět, překážka pro jména ostrovů */
  const home = useMemo(() => {
    const r = region ? sea.regions.find((x) => x.id === region) : undefined;
    if (!r || !mounted) return null;
    const lines = locale === 'cs' ? r.cs : r.en;
    const size = Math.min(34, 21 * u) * (ut / u);
    const w = Math.max(...lines.map((l) => textWidth(l, size, REGION_FONT, size * 0.2)));
    const top = r.y - ((lines.length - 1) * size * 1.25) / 2 - size * 0.64;
    return { r, lines, size, box: [r.x - w / 2, top, r.x + w / 2, top + size * 1.25 * lines.length] as [number, number, number, number] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, sea.regions, mounted, fontsReady, locale, u, ut]);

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
    return smoothD(offsetLine(pts, -13 * ut));
  }, [sea.current, sea.labelLeg, u, ut]);

  // kam jméno proudu dosáhne: body podél úseku (překážky pro jména) a zda se vejde celé; nevejde-li se, nekreslí se
  const labelGeo = useMemo(() => {
    const boxes: Array<[number, number, number, number]> = [];
    const leg = sea.current[sea.labelLeg];
    if (!leg || !mounted) return { boxes, fits: false };
    const pts = offsetLine(leg[0][0] <= leg[leg.length - 1][0] ? leg : [...leg].reverse(), -13 * ut);
    const ls = 14 * ut;
    const lw = textWidth(theme.name, ls, LABEL_FONT, 0.56 * ut);
    const acc = [0];
    for (let k = 1; k < pts.length; k += 1) acc.push(acc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const total = acc[acc.length - 1];
    // s rezervou: vyhlazená křivka je kratší než lomená čára a písmo se v canvasu může měřit užší
    if (lw > total * 0.92) return { boxes, fits: false };
    for (let d = total / 2 - lw / 2; d <= total / 2 + lw / 2; d += ls * 0.5) {
      let k = 1;
      while (k < acc.length - 1 && acc[k] < d) k += 1;
      const f = acc[k] === acc[k - 1] ? 0 : (d - acc[k - 1]) / (acc[k] - acc[k - 1]);
      const x = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f;
      const y = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f;
      boxes.push([x - ls * 0.45, y - ls * 0.8, x + ls * 0.45, y + ls * 0.3]);
    }
    return { boxes, fits: true };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sea.current, sea.labelLeg, u, ut, theme.name, mounted, fontsReady]);

  const one = highlight.size === 1 ? [...highlight][0] : null;

  // jména ostrovů s tématem: pod ostrovem, a když se tam srazí s jiným jménem nebo ostrovem, nad ním nebo vedle;
  // kde se jméno nevejde nikam, zůstane skryté a ukáže se při najetí (2026-12-12, rozbor Témat T6: dřív se jména překrývala)
  const names = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end'; hidden: boolean }>();
    const boxes: Array<[number, number, number, number]> = [];
    if (!mounted) return { names: out, boxes };
    const size = 13 * ut;
    const pad = 2.5 * u;
    // jméno proudu je překážka pro jména ostrovů (2026-12-12, revize Témat: u Objevování se křížilo s Outer Wilds)
    boxes.push(...labelGeo.boxes);
    if (home) boxes.push(home.box);
    const overlaps = (b: [number, number, number, number], o: [number, number, number, number]) =>
      b[0] < o[2] + pad && b[2] > o[0] - pad && b[1] < o[3] + pad && b[3] > o[1] - pad;
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => overlaps(b, o)) ||
      // tlumené obrysy ostatních ostrovů jméno smí přejít (má lem barvy noci), ostrovy s tématem ne
      lit.some((i) => {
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
        const w = textWidth(text, size, NAME_FONT);
        const foot = shapes.get(i.id)!.foot;
        const top = i.y - i.r * (i.arch ? 1.32 : 1.04);
        const rr = i.r * (i.arch ? 1.3 : 1);
        const tries: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; b: [number, number, number, number] }> = [
          { x: i.x, y: foot + size * 1.15, anchor: 'middle', b: [i.x - w / 2, foot + size * 0.15, i.x + w / 2, foot + size * 1.4] },
          { x: i.x, y: top - size * 0.4, anchor: 'middle', b: [i.x - w / 2, top - size * 1.4, i.x + w / 2, top - size * 0.1] },
          { x: i.x + rr + 5 * u, y: i.y + size * 0.35, anchor: 'start', b: [i.x + rr + 5 * u, i.y - size * 0.7, i.x + rr + 5 * u + w, i.y + size * 0.5] },
          { x: i.x - rr - 5 * u, y: i.y + size * 0.35, anchor: 'end', b: [i.x - rr - 5 * u - w, i.y - size * 0.7, i.x - rr - 5 * u, i.y + size * 0.5] },
          { x: i.x, y: foot + size * 2.1, anchor: 'middle', b: [i.x - w / 2, foot + size * 1.1, i.x + w / 2, foot + size * 2.35] },
          { x: i.x, y: top - size * 1.4, anchor: 'middle', b: [i.x - w / 2, top - size * 2.4, i.x + w / 2, top - size * 1.1] },
          // šikmo pod a nad ostrovem
          { x: i.x + rr * 0.6, y: foot + size * 1.0, anchor: 'start', b: [i.x + rr * 0.6, foot, i.x + rr * 0.6 + w, foot + size * 1.25] },
          { x: i.x - rr * 0.6, y: foot + size * 1.0, anchor: 'end', b: [i.x - rr * 0.6 - w, foot, i.x - rr * 0.6, foot + size * 1.25] },
          { x: i.x + rr * 0.6, y: top - size * 0.2, anchor: 'start', b: [i.x + rr * 0.6, top - size * 1.2, i.x + rr * 0.6 + w, top + size * 0.05] },
          { x: i.x - rr * 0.6, y: top - size * 0.2, anchor: 'end', b: [i.x - rr * 0.6 - w, top - size * 1.2, i.x - rr * 0.6, top + size * 0.05] },
        ];
        const pick = tries.find((o) => !hit(o.b));
        if (pick) boxes.push(pick.b);
        const at = pick ?? tries[0];
        out.set(i.id, { x: fx(at.x), y: fx(at.y), anchor: at.anchor, hidden: !pick });
      });
    // ostrovy s přesahem: jméno pod ostrovem jen při najetí
    over.forEach((i) => {
      const foot = shapes.get(i.id)!.foot;
      out.set(i.id, { x: fx(i.x), y: fx(foot + size * 1.15), anchor: 'middle', hidden: true });
    });
    return { names: out, boxes };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, fontsReady, lit, over, shapes, u, ut, locale, vx, vy, vw, vh, labelGeo, home]);

  // jména krajů jen tlumeně a jen tam, kde se vejdou celá a nepřekryjí ostrov s tématem ani jméno ostrova
  const regionsShown = useMemo(() => {
    if (!mounted) return [];
    const placed = names.boxes;
    return sea.regions.filter((r) => {
      if (r.id === region) return false;
      const lines = locale === 'cs' ? r.cs : r.en;
      const size = Math.min(25, 15 * u) * (ut / u);
      const w = Math.max(...lines.map((l) => textWidth(l, size, REGION_FONT, size * 0.2)));
      const top = r.y - ((lines.length - 1) * size * 1.25) / 2 - size * 0.64;
      const b: [number, number, number, number] = [r.x - w / 2, top, r.x + w / 2, top + size * 1.25 * lines.length];
      if (b[0] < vx + 6 || b[2] > vx + vw - 6 || b[1] < vy || b[3] > vy + vh) return false;
      if (placed.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false;
      if (home && b[0] < home.box[2] && b[2] > home.box[0] && b[1] < home.box[3] && b[3] > home.box[1]) return false;
      return !lit.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1) + depthPad(i);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      });
    });
  }, [mounted, names, sea.regions, lit, locale, u, ut, vx, vy, vw, vh, home, region]);
  const nameAt = (id: string) => names.names.get(id);

  const seaHref = go ? go.href : withBase(base, `/more-svetu/?pohled=proudy&jen=${theme.slug}`);

  return (
    <figure className="th-sky th-sea" style={{ '--u': u, '--ut': ut } as CSSProperties}>
      <svg
        ref={svgRef}
        viewBox={`${vx} ${vy} ${vw} ${vh}`}
        role="group"
        aria-label={label}
        className={highlight.size ? 'has-focus' : undefined}
        onClick={(e) => {
          if (tapped && !(e.target as Element).closest('.th-sea__isle')) {
            setTapped(null);
            onHover(null);
          }
        }}
      >
        {mounted ? (
          <>
            {/* kraje jen tlumeně, pro orientaci */}
            <g className="th-sea__regions" aria-hidden="true">
              {regionsShown
                .map((r) => {
                  const lines = locale === 'cs' ? r.cs : r.en;
                  const size = Math.min(25, 15 * u) * (ut / u);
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
              {home ? (
                <text className="is-home" style={{ ...hue(home.r.accent), fontSize: `${home.size}px` }} x={home.r.x} y={home.r.y - ((home.lines.length - 1) * home.size * 1.25) / 2 + home.size * 0.36}>
                  {home.lines.map((l, k) => (
                    <tspan key={k} x={home.r.x} dy={k === 0 ? 0 : home.size * 1.25}>
                      {l}
                    </tspan>
                  ))}
                </text>
              ) : null}
            </g>

            {/* ostrovy jiných archetypů s přesahem sem: čárkovaný obrys v barvě jejich archetypu, odkaz na svět */}
            {over.map((i) => (
              <a
                key={i.id}
                href={withBase(base, worldPath(i.id))}
                className={`th-sea__isle th-sea__isle--over${highlight.has(i.id) ? ' is-hover' : ''}`}
                style={hue(i.accent)}
                onMouseEnter={() => onHover(i.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(i.id)}
                onBlur={() => onHover(null)}
              >
                <title>{t(i.title, locale)}</title>
                <path d={shapes.get(i.id)!.coast} className="th-sea__overland" />
              </a>
            ))}

            {/* ostatní ostrovy: jen obrys */}
            <g className="th-sea__others" aria-hidden="true">
              {inView
                .filter((i) => !i.lit && !overlap?.has(i.id))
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
            </g>

            {/* ostrovy s tématem: linky hloubky, pobřeží, jméno; odkaz na stránku světa */}
            {lit.map((i) => {
              const sh = shapes.get(i.id)!;
              return (
                <a
                  key={i.id}
                  href={withBase(base, worldPath(i.id))}
                  className={`th-sea__isle${highlight.has(i.id) ? ' is-hover' : ''}`}
                  style={hue(i.accent)}
                  onPointerDown={(e) => {
                    touchRef.current = e.pointerType !== 'mouse';
                  }}
                  onClick={(e) => {
                    if (!touchRef.current || tapped === i.id) return;
                    e.preventDefault();
                    setTapped(i.id);
                    onHover(i.id);
                  }}
                  onMouseEnter={() => onHover(i.id)}
                  onMouseLeave={() => {
                    if (!touchRef.current) onHover(null);
                  }}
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
            {/* jméno proudu nad ostrovy, aby ho jejich linky hloubky nepřekryly (revize Témat 2026-12-12) */}
            <g className="th-sea__current th-sea__current--label" aria-hidden="true">
            {labelD && labelGeo.fits ? (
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

            <g className="th-sea__names" aria-hidden="true">
              {[...lit, ...over].map((i) => {
                const at = nameAt(i.id);
                const shown = one === i.id || tapped === i.id;
                return (
                  <text
                    key={i.id}
                    x={at?.x ?? i.x}
                    y={at?.y ?? i.y}
                    className={[shown ? 'is-strong' : '', at?.hidden ? 'is-hidden' : ''].filter(Boolean).join(' ') || undefined}
                    style={{ fontSize: `${13 * ut}px`, strokeWidth: `${3.6 * ut}px`, textAnchor: at?.anchor ?? 'middle' }}
                  >
                    {t(i.title, locale)}
                  </text>
                );
              })}
            </g>
          </>
        ) : null}
      </svg>
      <p className="th-sea__go">
        <a href={seaHref}>
          {go ? go.label : locale === 'cs' ? 'Proud na Moři světů' : 'This current on the Sea of Worlds'}
        </a>
      </p>
    </figure>
  );
}

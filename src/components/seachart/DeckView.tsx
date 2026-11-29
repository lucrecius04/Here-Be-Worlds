/**
 * Pohled z paluby (2026-11-28): profil pobřeží, jak ho kreslili navigátoři do lodních deníků.
 * Skládá se jen z dat ostrova, každý prvek nese jeden údaj jako na mapě:
 * tvar a výška = semínko ostrova (souostroví = víc kopců), dominanta na vrcholu = původ moci,
 * obloha = podnebí (nálada), mlha na západním konci = Poznatelnost a druh tajemství (kdo ho drží: pečeť,
 * praporek, víc obrysů), voda před břehem = Morálka (pět kreseb jako pohled Vody), růžice v rohu = Realita.
 * Od 2026-11-29 sjednoceno s pohledy Moře: skály zmizely (Vody kreslí stav hladiny) a obloha, dominanta, voda,
 * kompas i mlha mají barvu své hodnoty (`LENS_HUES`), ostrov sám dál barvu archetypu.
 */
import { memo, useId, useMemo } from 'react';
import { seededRandom } from '../../lib/sea-chart';
import type { FogHolder, FogSpec } from '../../lib/sea-chart';
import type { Climate, Landmark } from '../../lib/sea-signs';
import { LENS_HUES } from '../../lib/sea-signs';
import type { CSSProperties } from 'react';
import { ClimateGlyph, Compass, LandmarkGlyph, MysteryGlyph, Seal, SurveyFlag } from './glyphs';
import type { MysteryKind } from './glyphs';

const VW = 360;
const VH = 116;
const HORIZON = 86;
const N = 140;

type Props = {
  id: string;
  r: number;
  arch: boolean;
  landmark: Landmark | null;
  climate: Climate | null;
  fog: FogSpec | null;
  mystery: string | null;
  moral: number;
  real: number;
  deviation: number;
  caption: string;
};

type Pt = [number, number];

/** Obrys ostrova z boku: kopce ze semínka, u souostroví tři ostrovy oddělené vodou. */
function silhouette(id: string, r: number, arch: boolean, seed = '') {
  const rand = seededRandom(`${id}:paluba${seed}`);
  const width = Math.max(180, Math.min(286, 150 + r * 3.6));
  const height = Math.min(48, 24 + r * 0.7);
  const x0 = (VW - width) / 2 + 6;
  const harm = [1, 2, 3].map((k) => ({ f: (k === 1 ? 1.1 : k === 2 ? 2.6 : 5.8) + rand() * 0.8, a: k === 1 ? 0.24 : k === 2 ? 0.14 : 0.06, p: rand() * Math.PI * 2 }));
  const segs: Array<{ a: number; b: number; s: number }> = arch
    ? [
        { a: 0, b: 0.24, s: 0.55 },
        { a: 0.3, b: 0.78, s: 1 },
        { a: 0.84, b: 1, s: 0.4 },
      ]
    : [{ a: 0, b: 1, s: 1 }];
  const humps = segs.map((seg) => {
    const pts: Pt[] = [];
    const n = Math.max(12, Math.round(N * (seg.b - seg.a)));
    for (let i = 0; i <= n; i += 1) {
      const u = i / n;
      const t = seg.a + (seg.b - seg.a) * u;
      const env = Math.sin(Math.PI * u) ** 0.62;
      let h = 1;
      for (const w of harm) h += w.a * Math.sin(2 * Math.PI * w.f * t + w.p);
      pts.push([x0 + width * t, HORIZON - height * seg.s * env * Math.min(1.15, Math.max(0.35, h))]);
    }
    return pts;
  });
  // vrchol hlavního ostrova (pata dominanty)
  const main = humps[arch ? 1 : 0];
  let top = main[0];
  for (const p of main) if (p[1] < top[1]) top = p;
  return { humps, top, x0, width };
}

const f1 = (v: number) => Math.round(v * 10) / 10;

/** Barva hodnoty (stejná tabulka jako pohledy Moře). */
const tone = (value: string | null): CSSProperties | undefined => {
  const h = value ? LENS_HUES[value] : null;
  return h ? ({ '--hue-l': h.light, '--hue-d': h.dark } as CSSProperties) : undefined;
};

/** Tři řady hladiny před ostrovem, kresba podle stupně Morálky (0 klidná hladina … 4 víry). */
function waterRows(level: number): string[] {
  const rows = [HORIZON + 7, HORIZON + 15, HORIZON + 24];
  const spans: Array<[number, number]> = [
    [10, 350],
    [24, 336],
    [6, 330],
  ];
  return rows.map((y, r) => {
    const [a, b] = spans[r];
    const pts: string[] = [];
    switch (level) {
      case 1: {
        // zčeřená voda: jemné vlnky
        for (let x = a; x <= b; x += 2) pts.push(`${x === a ? 'M' : 'L'}${x} ${f1(y + Math.sin((x + r * 7) / 4.2) * 1.1)}`);
        return pts.join('');
      }
      case 3: {
        // příboj: ostré hřebeny
        let up = true;
        for (let x = a; x <= b; x += 6, up = !up) pts.push(`${x === a ? 'M' : 'L'}${x} ${f1(y + (up ? -1.9 : 0.8))}`);
        return pts.join('');
      }
      case 4: {
        // víry: přetržené oblouky a spirála uprostřed řady
        const out: string[] = [];
        for (let x = a; x < b - 30; x += 46) out.push(`M${x} ${y}q11 -3.4 22 0`);
        const cx = 90 + r * 95;
        let d = `M${cx} ${y}`;
        for (let k = 1; k <= 14; k += 1) {
          const ang = k * 0.8;
          const rad = k * 0.34;
          d += `L${f1(cx + Math.cos(ang) * rad)} ${f1(y + Math.sin(ang) * rad * 0.7)}`;
        }
        out.push(d);
        return out.join('');
      }
      default:
        // 0 klidná hladina (souvislá linka), 2 mělčiny (tečky dává styl)
        return `M${a} ${y}H${b}`;
    }
  });
}
const pathOf = (pts: Pt[], close = true) =>
  `M${pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L')}${close ? 'Z' : ''}`;

export const DeckView = memo(function DeckView(p: Props) {
  const uid = useId().replace(/:/g, '');
  const geo = useMemo(() => silhouette(p.id, p.r, p.arch), [p.id, p.r, p.arch]);
  const alts = useMemo(
    () => (p.fog?.holder === 'otevreno-vykladu' ? [silhouette(p.id, p.r, p.arch, 'a'), silhouette(p.id, p.r, p.arch, 'b')] : []),
    [p.id, p.r, p.arch, p.fog?.holder],
  );
  // voda před břehem (Morálka): tři řady hladiny, pět kreseb jako v pohledu Vody
  const water = useMemo(() => waterRows(p.moral), [p.moral]);

  // mlha na západním konci: čím blíž záhadě, tím větší kus ostrova se ztrácí
  const fogW = p.fog ? geo.width * Math.min(0.52, (p.fog.half / Math.PI) * 1.65) : 0;
  const fogEnd = geo.x0 + fogW;
  const fogTop = geo.humps.flat().filter((q) => Math.abs(q[0] - fogEnd) < 3).sort((a, b) => a[1] - b[1])[0] ?? [fogEnd, HORIZON];
  const holder = (p.fog?.holder ?? null) as FogHolder | null;
  const land = geo.humps.map((h) => pathOf([[h[0][0], HORIZON], ...h, [h[h.length - 1][0], HORIZON]])).join('');
  const ridge = geo.humps.map((h) => pathOf(h, false)).join('');

  return (
    <figure className="sc-deck" aria-hidden="true">
      <svg viewBox={`0 0 ${VW} ${VH}`} className={`sc-deck__svg sc-deck--${p.climate ?? 'none'}`}>
        <defs>
          <clipPath id={`dk-land-${uid}`}>
            <path d={land} />
          </clipPath>
          <clipPath id={`dk-east-${uid}`}>
            <rect x={geo.top[0]} y={0} width={VW} height={HORIZON} />
          </clipPath>
          <clipPath id={`dk-clear-${uid}`}>
            <rect x={fogEnd} y={0} width={VW} height={VH} />
          </clipPath>
          <clipPath id={`dk-fog-${uid}`}>
            <rect x={0} y={0} width={fogEnd} height={VH} />
          </clipPath>
          <linearGradient id={`dk-veil-${uid}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" className="sc-deck__veil-stop" stopOpacity="0.96" />
            <stop offset={(fogW / (fogW + 26)).toFixed(3)} className="sc-deck__veil-stop" stopOpacity="0.82" />
            <stop offset="1" className="sc-deck__veil-stop" stopOpacity="0" />
          </linearGradient>
          <pattern id={`dk-hatch-${uid}`} width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
            <path d="M0 0V2.4" className="sc-deck__hatch" />
          </pattern>
        </defs>

        {/* obloha: podnebí (v barvě podnebí) */}
        <g className="sc-tone" style={tone(p.climate)}>
        {p.climate === 'jasno' ? (
          <g className="sc-deck__sky">
            <path className="sc-deck__ray" d={`M282 30L${geo.top[0] + 30} ${HORIZON - 4}M290 32L${geo.top[0] + 70} ${HORIZON}M298 32L318 ${HORIZON}`} />
            <ClimateGlyph kind="jasno" x={292} y={20} size={40} />
          </g>
        ) : null}
        {p.climate === 'boure' ? (
          <g className="sc-deck__sky">
            <path
              className="sc-deck__rain"
              d={Array.from({ length: 34 }, (_, k) => `M${30 + k * 9.4} 30l-7 ${HORIZON - 34}`).join('')}
            />
            <ClimateGlyph kind="boure" x={geo.top[0] + 34} y={16} size={44} />
            <ClimateGlyph kind="boure" x={74} y={22} size={30} />
          </g>
        ) : null}
        {p.climate === 'dusno' ? (
          <g className="sc-deck__sky">
            <path className="sc-deck__heavy" d="M0 0H360V15C330 22 300 13 270 19C240 25 210 14 180 20C150 26 120 15 90 21C60 26 30 16 0 22Z" />
            <path className="sc-deck__heavy-line" d="M0 22C30 16 60 26 90 21C120 15 150 26 180 20C210 14 240 25 270 19C300 13 330 22 360 15" />
            <path className="sc-deck__haze" d="M0 31H360M0 37H360" />
          </g>
        ) : null}
        {p.climate === 'vitr' ? (
          <g className="sc-deck__sky">
            <ClimateGlyph kind="vitr" x={70} y={26} size={38} />
            <g transform="translate(290 34) scale(-1 1)">
              <ClimateGlyph kind="vitr" x={0} y={0} size={30} />
            </g>
          </g>
        ) : null}
        </g>

        {/* moře: hladina podle Morálky (v barvě vod) */}
        <path className="sc-deck__horizon" d={`M0 ${HORIZON}H${VW}`} />
        <g className="sc-tone sc-deck__water" style={tone(`m${p.moral}`)} data-level={p.moral}>
          {water.map((d, k) => (
            <path key={k} d={d} className={`sc-deck__wave sc-deck__wave--${p.moral}`} />
          ))}
        </g>

        {/* ostrov: země, šrafy na východním svahu, obrys (v mlze tečkovaně) */}
        <path d={land} className="sc-deck__land" />
        <g clipPath={`url(#dk-land-${uid})`}>
          <rect x={0} y={0} width={VW} height={HORIZON} fill={`url(#dk-hatch-${uid})`} clipPath={`url(#dk-east-${uid})`} />
        </g>
        <path d={ridge} className="sc-deck__ridge" clipPath={p.fog ? `url(#dk-clear-${uid})` : undefined} />
        {p.landmark ? (
          <g className="sc-tone" style={tone(p.landmark)}>
            <LandmarkGlyph kind={p.landmark} x={geo.top[0]} y={geo.top[1] + 1.4} size={27} />
          </g>
        ) : null}

        {/* mlha (hlavní tajemství) */}
        {p.fog ? (
          <g className="sc-deck__fog sc-tone" style={tone(holder)}>
            <rect x={0} y={10} width={fogEnd + 26} height={HORIZON - 6} fill={`url(#dk-veil-${uid})`} />
            {alts.map((a, k) => (
              <path key={k} d={a.humps.map((h) => pathOf(h, false)).join('')} className="sc-deck__alt" clipPath={`url(#dk-fog-${uid})`} />
            ))}
            <path d={ridge} className="sc-deck__ridge is-unknown" clipPath={`url(#dk-fog-${uid})`} />
            {p.mystery ? (
              <MysteryGlyph kind={p.mystery as MysteryKind} x={Math.max(26, geo.x0 + fogW * 0.42)} y={HORIZON - 34} size={17} />
            ) : null}
            {holder === 'zamceno-tvurci' ? <Seal x={Math.max(20, geo.x0 + fogW * 0.42) + 15} y={HORIZON - 20} size={9} /> : null}
            {holder === 'ceka-na-pokracovani' ? <SurveyFlag x={fogEnd} y={fogTop[1] + 0.6} size={13} /> : null}
          </g>
        ) : null}

        {p.climate === 'mlha' ? (
          <g className="sc-deck__sky sc-tone" style={tone('mlha')}>
            <path className="sc-deck__bank" d={`M0 ${HORIZON - 14}H${VW}M0 ${HORIZON - 6}H${VW}`} />
            <ClimateGlyph kind="mlha" x={300} y={30} size={34} />
          </g>
        ) : null}

        {/* bludný kompas (Realita, v barvě stupně) */}
        <g className="sc-tone" style={tone(`r${p.real}`)}>
          <Compass x={VW - 16} y={VH - 14} size={18} deviation={p.deviation} level={p.real} />
        </g>
      </svg>
      <figcaption>{p.caption}</figcaption>
    </figure>
  );
});

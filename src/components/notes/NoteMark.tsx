/**
 * Značky hesel Vysvětlivek (2026-12-14): malé kresby tak, jak je čtenář potká jinde na webu, aby legenda
 * učila skutečné značky. Kreslí se tuší a dvěma barvami archetypů (`--nm-a`, `--nm-b`, nastavuje stránka);
 * zlato je barva „tebe“ a plaveb jako na Mapě souřadnic a Moři. Plátno 96 × 48.
 */
import type { NoteMarkId } from '../../../data/meta/notes';
import { RingGlyph, SignatureGlyph } from '../narration/glyphs';
import { CreatureGlyph, WreckGlyph } from '../seachart/glyphs';

/** Obrys ostrova kolem (cx, cy): jemně nepravidelný, ať nepůsobí jako kruh. */
function shore(cx: number, cy: number, r: number, seed = 0) {
  const pts: string[] = [];
  const n = 14;
  for (let k = 0; k < n; k += 1) {
    const a = (k / n) * Math.PI * 2;
    const wob = 1 + 0.16 * Math.sin(a * 3 + seed) + 0.08 * Math.cos(a * 5 + seed * 2);
    pts.push(`${(cx + Math.cos(a) * r * wob * 1.25).toFixed(1)},${(cy + Math.sin(a) * r * wob).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

const SVG = (props: { children: React.ReactNode; view?: string }) => (
  <svg className="nm" viewBox={props.view ?? '0 0 96 48'} aria-hidden="true" focusable="false">
    {props.children}
  </svg>
);

/** Část sloupce Hlubiny: svislý pruh od `y0` do `y1` na x 40–56. */
const COL = { x: 40, w: 16 };

function Teeth({ y }: { y: number }) {
  const { x, w } = COL;
  return (
    <g className="nm-part">
      <polygon points={`${x - 4},${y - 2.6} ${x + 0.6},${y} ${x - 4},${y + 2.6}`} />
      <polygon points={`${x + w + 4},${y - 2.6} ${x + w - 0.6},${y} ${x + w + 4},${y + 2.6}`} />
      <line className="nm-paper" x1={x} x2={x + w} y1={y} y2={y} />
    </g>
  );
}

export function NoteMark({ id }: { id: NoteMarkId }) {
  const { x, w } = COL;
  switch (id) {
    case 'archetypes':
      return (
        <SVG>
          {Array.from({ length: 7 }, (_, k) => (
            <rect key={k} className="nm-chip" style={{ fill: `var(--nm-c${k})` }} x={6 + k * 12.4} y={19} width={10} height={10} />
          ))}
        </SVG>
      );
    case 'prumer':
      return (
        <SVG>
          <line className="nm-axis" x1={8} x2={88} y1={30} y2={30} />
          {[0, 1, 2, 3, 4].map((k) => (
            <line key={k} className="nm-axis" x1={8 + k * 20} x2={8 + k * 20} y1={27} y2={33} />
          ))}
          <rect className="nm-band" x={28} y={27} width={40} height={6} />
          <path className="nm-hollow" d="M46 21l5 5-5 5-5-5z" />
          <path className="nm-solid" d="M57 21l5 5-5 5-5-5z" />
        </SVG>
      );
    case 'souvislost':
      return (
        <SVG>
          {Array.from({ length: 5 }, (_, r) =>
            Array.from({ length: 5 }, (_, c) => <rect key={`${r}-${c}`} className="nm-cell" x={24 + c * 9.6} y={2 + r * 8.8} width={9.6} height={8.8} />),
          )}
          {[
            [0, 4, 'a'],
            [1, 3, 'b'],
            [1, 4, 'a'],
            [2, 2, 'b'],
            [3, 1, 'a'],
            [3, 2, 'b'],
            [4, 0, 'a'],
          ].map(([c, r, h], k) => (
            <rect key={k} style={{ fill: `var(--nm-${h})` }} x={24 + Number(c) * 9.6 + 2.3} y={2 + Number(r) * 8.8 + 2} width={5} height={5} />
          ))}
        </SVG>
      );
    case 'kompas':
      return (
        <SVG>
          {[10, 24, 38].map((y, row) => (
            <g key={row}>
              {[0, 1, 2, 3, 4].map((k) => (
                <rect key={k} className="nm-cell nm-cell--bar" x={16 + k * 13} y={y - 2} width={11} height={4} />
              ))}
            </g>
          ))}
          <polyline className="nm-you-line" points={`${16 + 3 * 13 + 5.5},10 ${16 + 1 * 13 + 5.5},24 ${16 + 2 * 13 + 5.5},38`} />
          {[
            [3, 10],
            [1, 24],
            [2, 38],
          ].map(([k, y]) => (
            <circle key={y} className="nm-you" cx={16 + k * 13 + 5.5} cy={y} r={4.2} />
          ))}
        </SVG>
      );
    case 'sin':
    case 'dilemma':
    case 'mystery':
      return (
        <svg className="nm nm--glyph" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          {id === 'sin' && (
            <>
              <circle cx="16" cy="16" r="10.5" />
              <path d="M14.6 5.6 17.6 11.4 13.4 15.6 18.4 20.2 15.8 26.4" />
            </>
          )}
          {id === 'dilemma' && (
            <>
              <path d="M16 27.5V17.5M16 17.5 8 6M16 17.5 24 6" />
              <path d="M5.6 8.6 8 6l.9 3.4M26.4 8.6 24 6l-.9 3.4" />
            </>
          )}
          {id === 'mystery' && (
            <>
              <circle cx="16" cy="11.6" r="5" />
              <path d="M13.4 15.9 11.6 26.5h8.8L18.6 15.9" />
            </>
          )}
        </svg>
      );
    case 'memory':
      return (
        <SVG>
          <rect className="nm-pale" x={8} y={18} width={80} height={12} />
          <rect className="nm-full" x={70} y={18} width={18} height={12} />
          <polygon className="nm-crackh" points="30,18 31,25.5 32,18" />
          <line className="nm-now" x1={88} x2={88} y1={12} y2={36} />
          <path className="nm-solid" d="M88 13l3.4 3.4-3.4 3.4-3.4-3.4z" />
          <line className="nm-axis" x1={8} x2={88} y1={38} y2={38} />
          <line className="nm-axis" x1={8} x2={8} y1={35} y2={41} />
        </SVG>
      );
    case 'deep-column':
      return (
        <SVG>
          <line className="nm-surface" x1={24} x2={72} y1={12} y2={12} />
          <path className="nm-later" d={`M${x + w / 2} 12V4`} />
          <circle className="nm-later-ring" cx={x + w / 2} cy={3.5} r={2.4} />
          <rect className="nm-full" x={x} y={12} width={w} height={10} />
          <rect className="nm-pale" x={x} y={22} width={w} height={24} />
        </SVG>
      );
    case 'deep-part':
      return (
        <SVG>
          <line className="nm-surface" x1={24} x2={72} y1={6} y2={6} />
          <rect className="nm-full" x={x} y={6} width={w} height={26} />
          <rect className="nm-pale" x={x} y={32} width={w} height={14} />
          <Teeth y={15} />
          <Teeth y={25} />
        </SVG>
      );
    case 'deep-event':
      return (
        <SVG>
          <rect className="nm-pale" x={x} y={2} width={w} height={44} />
          <polygon className="nm-crack" points={`${x},14 ${x + 10},15 ${x},16`} />
          <line className="nm-seam" x1={x - 4} x2={x + w + 4} y1={31} y2={31} />
        </SVG>
      );
    case 'deep-estimate':
      return (
        <SVG>
          <defs>
            <pattern id="nm-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line className="nm-hatch" x1="0" y1="0" x2="0" y2="4" />
            </pattern>
            <linearGradient id="nm-fade" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
            </linearGradient>
            <mask id="nm-fade-mask">
              <rect x={x} y={18} width={w} height={28} fill="url(#nm-fade)" />
            </mask>
          </defs>
          <rect className="nm-pale" x={x} y={2} width={w} height={16} />
          <g mask="url(#nm-fade-mask)">
            <rect className="nm-pale" x={x} y={18} width={w} height={28} />
            <rect x={x} y={18} width={w} height={28} fill="url(#nm-hatch)" />
          </g>
        </SVG>
      );
    case 'deep-myth':
      return (
        <SVG>
          <rect className="nm-pale" x={x} y={2} width={w} height={14} />
          <line className="nm-thread" x1={x + w / 2} x2={x + w / 2} y1={18} y2={44} />
          {[24, 32, 40].map((y) => (
            <circle key={y} className="nm-myth" cx={x + w / 2} cy={y} r={2.6} />
          ))}
          <path className="nm-cycle" d="M74 26a6 6 0 1 0 6-6m0 0l-2.6-2.4M80 20l-2.6 2.4" />
        </SVG>
      );
    case 'deep-scale':
      return (
        <SVG>
          <line className="nm-axis" x1={44} x2={44} y1={4} y2={44} />
          {[
            [6, '1'],
            [14, '10'],
            [22, '100'],
            [30, '1 000'],
          ].map(([y, label]) => (
            <g key={label}>
              <line className="nm-axis" x1={40} x2={48} y1={Number(y)} y2={Number(y)} />
              <text className="nm-num" x={52} y={Number(y) + 2.4}>
                {label}
              </text>
            </g>
          ))}
          <path className="nm-break" d="M38 36l3-2 3 2 3-2 3 2M38 40l3-2 3 2 3-2 3 2" />
        </SVG>
      );
    case 'deep-ours':
      return (
        <SVG>
          <line className="nm-axis" x1={6} x2={90} y1={36} y2={36} />
          <line className="nm-now" x1={56} x2={56} y1={6} y2={40} />
          <rect className="nm-pale" x={14} y={14} width={30} height={10} />
          <rect className="nm-full" x={44} y={14} width={12} height={10} />
          <path className="nm-solid" d="M56 15l4 4-4 4-4-4z" />
          <path className="nm-later" d="M60 19h16" />
          <circle className="nm-later-ring nm-later-ring--full" cx={79} cy={19} r={2.6} />
        </SVG>
      );
    case 'ring':
      return <RingGlyph active={2} own={3} className="nm nm--ring" />;
    case 'signature':
      return <SignatureGlyph counts={[3, 1, 2, 0, 2, 1]} own={3} className="nm nm--sig" />;
    case 'emergent':
      return (
        <svg className="nm nm--glyph" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <path className="nm-emergent" d="M24 16a8 8 0 1 1-2.4-5.7M22 6v4.8h-4.8" />
        </svg>
      );
    case 'modes':
      return (
        <SVG>
          {[
            ['V', 6],
            ['I', 38],
            ['E', 70],
          ].map(([m, xx]) => (
            <rect key={m} className={`nm-mode nm-mode--${m}`} x={Number(xx)} y={19} width={20} height={10} />
          ))}
        </SVG>
      );
    case 'halves':
      return (
        <SVG>
          {[
            [6, 'nm-thread-solid'],
            [14, 'nm-thread-dash'],
            [22, 'nm-thread-dot'],
            [30, 'nm-thread-solid nm-thread-thick'],
            [38, 'nm-thread-dash'],
            [46, 'nm-thread-dot'],
          ].map(([y, cls], k) => (
            <g key={k} transform={`translate(0 ${k >= 3 ? -2 : 0})`}>
              <line className={`nm-thr ${cls}`} x1={18} x2={78} y1={Number(y)} y2={Number(y)} />
              <circle className="nm-end nm-end--a" cx={16} cy={Number(y)} r={2.6} />
              <circle className="nm-end nm-end--b" cx={80} cy={Number(y)} r={2.6} />
            </g>
          ))}
          <line className="nm-gold" x1={8} x2={88} y1={26} y2={26} />
        </SVG>
      );
    case 'island':
      return (
        <SVG>
          <path className="nm-land" d={shore(48, 24, 13, 1)} />
        </SVG>
      );
    case 'archipelago':
      return (
        <SVG>
          <path className="nm-land" d={shore(30, 20, 7, 2)} />
          <path className="nm-land" d={shore(52, 30, 8, 4)} />
          <path className="nm-land" d={shore(70, 16, 5, 6)} />
          <path className="nm-land" d={shore(42, 38, 3.6, 8)} />
        </SVG>
      );
    case 'depth':
      return (
        <SVG>
          <path className="nm-myth-line" d={shore(48, 24, 21, 1)} />
          <path className="nm-depth" d={shore(48, 24, 17, 1)} />
          <path className="nm-depth" d={shore(48, 24, 13.6, 1)} />
          <path className="nm-land" d={shore(48, 24, 10, 1)} />
        </SVG>
      );
    case 'region':
      return (
        <SVG>
          <text className="nm-region" x={48} y={30} textAnchor="middle">
            Fantasy
          </text>
        </SVG>
      );
    case 'journey':
      return (
        <SVG>
          <polyline className="nm-route" points="10,32 34,18 60,28 86,14" />
          {[
            [10, 32, 'a'],
            [34, 18, 'b'],
            [60, 28, 'a'],
            [86, 14, 'b'],
          ].map(([cx, cy, h]) => (
            <circle key={String(cx)} className="nm-stop" style={{ fill: `var(--nm-${h})` }} cx={Number(cx)} cy={Number(cy)} r={3.6} />
          ))}
        </SVG>
      );
    case 'voyage':
      return (
        <SVG>
          <path className="nm-land nm-land--soft" d={shore(18, 30, 7, 3)} />
          <path className="nm-land nm-land--soft" d={shore(78, 18, 7, 5)} />
          <path className="nm-voyage" d="M27 27C42 18 54 30 69 21" />
          <g className="nm-anchor" transform="translate(18 14)">
            <circle cx="0" cy="-5" r="1.6" />
            <path d="M0-3.4V5M-3 -1h6M-4.6 2.4Q-3.6 5.4 0 5.6Q3.6 5.4 4.6 2.4" />
          </g>
        </SVG>
      );
    case 'current':
      return (
        <SVG>
          {[16, 24, 32].map((y) => (
            <path key={y} className="nm-current" d={`M6 ${y}q11-6 22 0t22 0t22 0t20 0`} />
          ))}
        </SVG>
      );
    case 'wreck':
      return (
        <SVG>
          <g className="nm-sg">
            <WreckGlyph x={48} y={30} size={52} />
          </g>
        </SVG>
      );
    case 'monster':
      return (
        <SVG>
          <g className="nm-sg">
            <CreatureGlyph kind="kraken" x={48} y={28} size={64} />
          </g>
        </SVG>
      );
    default:
      return null;
  }
}

/** Znak příbuznosti (dva kruhy, překryv podle stupně) a pětidílný pruh, jako ve Srovnání. */
const EMBLEM_GAP: Record<number, number> = { 5: 0.45, 4: 0.8, 3: 1.15, 2: 1.55, 1: 2.3 };
export function KinMark({ level }: { level: number }) {
  const r = 14;
  const shift = (EMBLEM_GAP[level] * r) / 2;
  return (
    <svg className="nm nm--kin" viewBox="0 0 96 48" aria-hidden="true" focusable="false">
      <circle className="nm-kin nm-kin--a" cx={48 - shift} cy={18} r={r} />
      <circle className="nm-kin nm-kin--b" cx={48 + shift} cy={18} r={r} />
      {[0, 1, 2, 3, 4].map((k) => (
        <rect key={k} className={`nm-cell nm-cell--bar${k < level ? ' is-on' : ''}`} x={22 + k * 10.8} y={38} width={9} height={4} />
      ))}
    </svg>
  );
}

/**
 * Znak oddílu v pásu nadpisu (2026-12-14, majitel: „ať to není jednolité, zmet textu“): větší kresba, která oddíl
 * pojmenuje obrazem, ze stejného jazyka jako značky hesel. Plátno 120 × 72.
 */
export function SectionMark({ id }: { id: string }) {
  const S = (children: React.ReactNode) => (
    <svg className="nm nm--section" viewBox="0 0 120 72" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
  switch (id) {
    case 'svet':
      // otevřená kniha kroniky se záložkou v barvě archetypu
      return S(
        <>
          <path className="nm-book" d="M60 18C48 12 30 12 16 16v40c14-4 32-4 44 2 12-6 30-6 44-2V16C90 12 72 12 60 18Z" />
          <path className="nm-book-spine" d="M60 18v40" />
          {[24, 30, 36, 42].map((y) => (
            <g key={y}>
              <path className="nm-book-line" d={`M24 ${y + 0.5}c9-2 20-2 30 1`} />
              <path className="nm-book-line" d={`M66 ${y + 1.5}c10-3 21-3 30-1`} />
            </g>
          ))}
          <path className="nm-book-mark" d="M84 12v22l4-4 4 4V12z" />
        </>,
      );
    case 'stupnice':
      // pět pětidílných pruhů, v každém svítí jeden dílek
      return S(
        <>
          {[2, 4, 1, 3, 5].map((on, row) => (
            <g key={row}>
              {[1, 2, 3, 4, 5].map((k) => (
                <rect key={k} className={`nm-cell nm-cell--bar${k === on ? ' is-on' : ''}`} x={22 + (k - 1) * 16} y={10 + row * 12} width={14} height={5} />
              ))}
            </g>
          ))}
        </>,
      );
    case 'triada':
      // tři vrcholy triády: hřích vlevo dole, dilema vpravo dole, tajemství nahoře
      return S(
        <>
          <path className="nm-tri" d="M60 10 98 62H22Z" />
          <circle className="nm-vertex" cx={60} cy={10} r={6} />
          <circle className="nm-vertex" cx={22} cy={62} r={6} />
          <circle className="nm-vertex nm-vertex--on" cx={98} cy={62} r={6} />
        </>,
      );
    case 'charakter':
      return S(
        <>
          {Array.from({ length: 7 }, (_, k) => (
            <rect key={k} className="nm-chip" style={{ fill: `var(--nm-c${k})` }} x={10 + k * 14.5} y={30} width={11} height={11} />
          ))}
          <line className="nm-axis" x1={8} x2={112} y1={50} y2={50} />
        </>,
      );
    case 'hlubina':
      return S(
        <>
          <line className="nm-surface" x1={30} x2={90} y1={10} y2={10} />
          {[38, 54, 70].map((x, k) => (
            <g key={x}>
              <rect className="nm-full" x={x} y={10} width={12} height={8 + k * 4} />
              <rect className="nm-pale" x={x} y={18 + k * 4} width={12} height={[22, 36, 48][k]} />
            </g>
          ))}
          <line className="nm-seam" x1={50} x2={70} y1={40} y2={40} />
        </>,
      );
    case 'poetika':
      return <SignatureGlyph counts={[2, 1, 3, 1, 2, 2]} own={3} className="nm nm--section nm--sig" />;
    case 'pribuznost':
      return S(
        <>
          <circle className="nm-kin nm-kin--a" cx={50} cy={36} r={22} />
          <circle className="nm-kin nm-kin--b" cx={70} cy={36} r={22} />
        </>,
      );
    case 'more':
      return S(
        <>
          <path className="nm-myth-line" d={shore(52, 36, 30, 2)} />
          <path className="nm-depth" d={shore(52, 36, 24, 2)} />
          <path className="nm-depth" d={shore(52, 36, 19, 2)} />
          <path className="nm-land" d={shore(52, 36, 14, 2)} />
          <path className="nm-voyage" d="M92 60C102 50 104 40 100 28" />
        </>,
      );
    default:
      return null;
  }
}

import { useId, useMemo } from 'react';
import { emblemShape, type IslandEmblem } from '../../lib/world-visuals';
import { ClimateGlyph, LandmarkGlyph } from '../seachart/glyphs';

export type EmblemVariant = 'plosny' | 'pecet' | 'vineta' | 'vyrez';

const f = (v: number) => Math.round(v * 10) / 10;

/**
 * Ostrov světa z Moře světů jako znak spisu (dávka B, 2026-12-05): stejné pobřeží jako na mapě (ze semínka id).
 * Zkouška podob (majitel 2026-12-05: plochý ostrov působil jako skvrna): pečeť Moře světů, rytá vineta
 * v nadhledu s dominantou a počasím, výřez námořní mapy. Dominanta = původ moci, počasí = Vyhlídka,
 * linky hloubky = paměť světa, tečkovaně mýtický čas.
 */
export default function IslandMark({
  emblem,
  className = '',
  variant = 'plosny',
}: {
  emblem: IslandEmblem;
  className?: string;
  variant?: EmblemVariant;
}) {
  const shape = useMemo(() => emblemShape(emblem), [emblem]);
  const uid = useId().replace(/:/g, '');
  const R = shape.reach;
  const n = shape.depths.length;

  if (variant === 'plosny') {
    const [x, y, w, h] = shape.box.map(f);
    return (
      <svg className={`island-mark ${className}`} viewBox={`${x} ${y} ${w} ${h}`} aria-hidden="true">
        {shape.myth ? <path className="island-mark__myth" d={shape.myth} /> : null}
        {shape.depths
          .map((d, k) => ({ d, k }))
          .reverse()
          .map(({ d, k }) => (
            <path key={k} className="island-mark__depth" d={d} style={{ opacity: 0.85 - (0.6 * k) / Math.max(1, n) }} />
          ))}
        <path className="island-mark__land" d={shape.coast} />
      </svg>
    );
  }

  /* ---- ostrov v nadhledu: horní plocha zploštělá, pod ní šrafovaný útes, stín na hladině ---- */
  const tilt = 0.56;
  const cliff = Math.max(3.2, emblem.r * 0.2);
  const lm = Math.max(12, Math.min(22, emblem.r * 0.72));
  const relief = (cx: number, cy: number, k: number) => (
    <g transform={`translate(${f(cx)} ${f(cy)}) scale(${k})`}>
      <path className="island-mark__shadow" d={shape.coast} transform={`translate(${f(emblem.r * 0.18)} ${f(cliff + 3)}) scale(1 ${tilt})`} />
      <g transform={`scale(1 ${tilt})`}>
        {/* útes: stejné pobřeží posunuté dolů, svislé šrafy */}
        {/* plná stěna z několika kopií bez obrysu, spodní hrana s obrysem a svislými šrafami */}
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} className="island-mark__wall" d={shape.coast} transform={`translate(0 ${f(((i + 1) * cliff) / 6 / tilt)})`} />
        ))}
        <path className="island-mark__cliff" d={shape.coast} transform={`translate(0 ${f(cliff / tilt)})`} />
        <path className="island-mark__cliff-hatch" d={shape.coast} transform={`translate(0 ${f(cliff / tilt)})`} fill={`url(#${uid}-h)`} />
        <path className="island-mark__land" d={shape.coast} />
        {shape.depths.slice(0, 2).map((d, k) => (
          <path key={k} className="island-mark__depth" d={d} style={{ opacity: 0.55 - k * 0.2 }} />
        ))}
      </g>
      {emblem.landmark ? (
        <LandmarkGlyph kind={emblem.landmark} x={shape.crest[0]} y={shape.crest[1] * tilt + 1.5} size={lm} />
      ) : null}
    </g>
  );
  const defs = (
    <defs>
      <pattern id={`${uid}-h`} width="1.6" height="4" patternUnits="userSpaceOnUse">
        <path d="M0.8 0V4" className="island-mark__hatch" />
      </pattern>
      <clipPath id={`${uid}-c`}>
        <circle cx="0" cy="0" r={f(R * 1.02)} />
      </clipPath>
    </defs>
  );
  /* rytá hladina: vodorovné tahy různé délky */
  const water = (top: number, bottom: number, width: number, step: number) =>
    Array.from({ length: Math.max(1, Math.floor((bottom - top) / step)) }, (_, i) => {
      const yy = top + i * step;
      const seed = Math.sin((i + 1) * 12.9898 + emblem.r) * 43758.5453;
      const rnd = seed - Math.floor(seed);
      const half = width * (0.25 + rnd * 0.3);
      const off = (rnd - 0.5) * width * 0.5;
      return <path key={i} className="island-mark__water" d={`M${f(off - half)} ${f(yy)}H${f(off + half)}`} />;
    });

  if (variant === 'vineta') {
    const w = R * 2.3;
    const top = -R * 1.05;
    const h = R * 1.85;
    return (
      <svg className={`island-mark island-mark--vineta ${className}`} viewBox={`${f(-w / 2)} ${f(top)} ${f(w)} ${f(h)}`} aria-hidden="true">
        {defs}
        {water(R * 0.12, R * 0.8, w * 0.9, R * 0.11)}
        {emblem.climate ? <ClimateGlyph kind={emblem.climate} x={-R * 0.72} y={-R * 0.62} size={R * 0.55} /> : null}
        {relief(0, -R * 0.05, 1)}
      </svg>
    );
  }

  if (variant === 'pecet') {
    const ring = R * 1.02;
    const ticks = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      const len = i % 12 === 0 ? 5 : i % 4 === 0 ? 3 : 1.6;
      return (
        <path
          key={i}
          className="island-mark__tick"
          d={`M${f(Math.cos(a) * ring)} ${f(Math.sin(a) * ring)}L${f(Math.cos(a) * (ring - len))} ${f(Math.sin(a) * (ring - len))}`}
        />
      );
    });
    const outer = ring + R * 0.26;
    const rt = ring + R * 0.06;
    const arc = `M${f(-rt)} 0A${f(rt)} ${f(rt)} 0 0 1 ${f(rt)} 0`;
    return (
      <svg className={`island-mark island-mark--pecet ${className}`} viewBox={`${f(-outer - 1)} ${f(-outer - 1)} ${f(outer * 2 + 2)} ${f(outer * 2 + 2)}`} aria-hidden="true">
        {defs}
        <path id={`${uid}-arc`} d={arc} fill="none" />
        <circle className="island-mark__disc" cx="0" cy="0" r={f(ring)} />
        <g clipPath={`url(#${uid}-c)`}>
          {water(R * 0.05, R * 0.95, R * 2.1, R * 0.14)}
          {emblem.climate ? <ClimateGlyph kind={emblem.climate} x={-R * 0.48} y={-R * 0.5} size={R * 0.42} /> : null}
          {relief(R * 0.06, R * 0.02, 0.92)}
        </g>
        {ticks}
        <circle className="island-mark__ring" cx="0" cy="0" r={f(ring)} />
        <circle className="island-mark__ring is-outer" cx="0" cy="0" r={f(outer)} />
        <text className="island-mark__legend" style={{ fontSize: f(R * 0.15) }}>
          <textPath href={`#${uid}-arc`} startOffset="50%" textAnchor="middle">
            Moře světů
          </textPath>
        </text>
      </svg>
    );
  }

  /* výřez námořní mapy: rám s dělenou stupnicí, plochý ostrov s linkami hloubky, dominanta, růžice */
  const w = R * 2.4;
  const h = R * 1.9;
  const x0 = -w / 2;
  const y0 = -h / 2;
  const seg = 8;
  const border = [];
  for (let i = 0; i < 12; i += 1) {
    const sw = w / 12;
    if (i % 2 === 0) border.push(<rect key={`t${i}`} className="island-mark__grad" x={f(x0 + i * sw)} y={f(y0)} width={f(sw)} height="2.4" />);
    if (i % 2 === 1) border.push(<rect key={`b${i}`} className="island-mark__grad" x={f(x0 + i * sw)} y={f(y0 + h - 2.4)} width={f(sw)} height="2.4" />);
  }
  for (let i = 0; i < seg; i += 1) {
    const sh = h / seg;
    if (i % 2 === 0) border.push(<rect key={`l${i}`} className="island-mark__grad" x={f(x0)} y={f(y0 + i * sh)} width="2.4" height={f(sh)} />);
    if (i % 2 === 1) border.push(<rect key={`r${i}`} className="island-mark__grad" x={f(x0 + w - 2.4)} y={f(y0 + i * sh)} width="2.4" height={f(sh)} />);
  }
  const k = 0.82;
  return (
    <svg className={`island-mark island-mark--vyrez ${className}`} viewBox={`${f(x0 - 1)} ${f(y0 - 1)} ${f(w + 2)} ${f(h + 2)}`} aria-hidden="true">
      {defs}
      <rect className="island-mark__sheet" x={f(x0)} y={f(y0)} width={f(w)} height={f(h)} />
      <g transform={`translate(${f(-R * 0.12)} ${f(-R * 0.02)}) scale(${k})`}>
        {shape.myth ? <path className="island-mark__myth" d={shape.myth} /> : null}
        {shape.depths
          .map((d, kk) => ({ d, kk }))
          .reverse()
          .map(({ d, kk }) => (
            <path key={kk} className="island-mark__depth" d={d} style={{ opacity: 0.85 - (0.6 * kk) / Math.max(1, n) }} />
          ))}
        <path className="island-mark__land" d={shape.coast} />
        {emblem.landmark ? <LandmarkGlyph kind={emblem.landmark} x={shape.crest[0]} y={shape.crest[1] + 1} size={lm * 0.9} /> : null}
      </g>
      {/* severka v rohu */}
      <g transform={`translate(${f(x0 + w - R * 0.32)} ${f(y0 + R * 0.38)})`}>
        <path className="island-mark__north" d={`M0 ${f(-R * 0.2)}L${f(R * 0.06)} ${f(R * 0.06)}L0 0L${f(-R * 0.06)} ${f(R * 0.06)}Z`} />
        <text className="island-mark__n" y={f(-R * 0.24)} textAnchor="middle" style={{ fontSize: f(R * 0.14) }}>
          N
        </text>
      </g>
      <text className="island-mark__legend is-corner" x={f(x0 + 5)} y={f(y0 + h - 5.5)} style={{ fontSize: f(R * 0.13) }}>
        Moře světů
      </text>
      <rect className="island-mark__frame" x={f(x0)} y={f(y0)} width={f(w)} height={f(h)} />
      <rect className="island-mark__frame is-inner" x={f(x0 + 2.4)} y={f(y0 + 2.4)} width={f(w - 4.8)} height={f(h - 4.8)} />
      {border}
    </svg>
  );
}

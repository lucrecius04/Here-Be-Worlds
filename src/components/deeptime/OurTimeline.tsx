import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import { t, uiT, type Locale } from '../../lib/i18n';
import { SCALE, YARDSTICKS, eventYear, formatYear, isRange, nf, summarize, type GamePart, type LaterPart } from '../../lib/deep-time';
import type { DeepTimeWorld } from '../../lib/deep-time-pages';
import { CrackH, PartH } from './marks';
import PartTip, { markOf, tipFor, type PartMark, type TipState } from './PartTip';

type Item = DeepTimeWorld & { sum: ReturnType<typeof summarize>; parts: GamePart[]; later: LaterPart[] };
type Props = {
  worlds: Item[];
  now: number;
  locale: Locale;
  compact: boolean;
  picked: string | null;
  onPick: (id: string | null) => void;
  /** Sdílené najetí s horním grafem: řádek rozsvítí sloupec téhož světa a naopak. */
  hover: string | null;
  onHover: (id: string | null) => void;
  /** Při řazení podle archetypu: pořadí archetypů. */
  chapterOrder?: Map<string, number>;
};

const hue = (accent: { light: string; dark: string }) =>
  ({ '--dt-hue-l': accent.light, '--dt-hue-d': accent.dark }) as CSSProperties;

/** Řády minulosti (do 10^9,8 let, kvůli vzniku Země) a budoucnosti (do 10^4,7 ≈ 50 000 let). */
const PAST = 9.8;
const FUTURE = 4.7;
/**
 * Minulost má stejný zlom jako vrty nahoře: do 100 000 let od dneška podrobně po řádech,
 * pak přetržená linka a stlačená propast od milionu let (vzdálené světy a éry našeho světa).
 */
/** Propast je tu užší než nahoře: sahá do ní jen pět světů (2026-12-10). */
const ABYSS = 0.17;
const PAST_UNITS =
  SCALE.detailLog + SCALE.breakShare + (PAST - SCALE.abyssLog) * ABYSS;
/** Kulaté roky na stupnici (na telefonu jen čtyři) a v propasti vzdálenost slovy. */
const TICK_YEARS = [-8000, 1000, 1900, 2000, 2050, 2100, 3000, 12000];
const TICK_YEARS_COMPACT = [-8000, 1900, 2100, 12000];
const DEEP_TICKS = [9];

/** Rok na stupnici: „1900“, „12 000“, „−8 000“. */
function yearLabel(year: number, locale: Locale): string {
  if (year < 0) return `−${nf(-year, locale)}`;
  return year >= 10000 ? nf(year, locale) : String(year);
}
/** Vzdálenost od dneška (řády) jako vodorovný posun v jednotkách řádu. */
function pastUnits(log: number): number {
  const l = Math.min(log, PAST);
  if (l <= SCALE.detailLog) return l;
  if (l < SCALE.abyssLog) return SCALE.detailLog + ((l - SCALE.detailLog) / (SCALE.abyssLog - SCALE.detailLog)) * SCALE.breakShare;
  return SCALE.detailLog + SCALE.breakShare + (l - SCALE.abyssLog) * ABYSS;
}

/** Krátký popisek roku na stupnici: zaokrouhlený na dvě platné číslice u let před n. l. */
function tickLabel(year: number, locale: Locale): string {
  if (year >= 1) return year >= 10000 ? nf(Math.round(year), locale) : String(Math.round(year));
  const bc = 1 - year;
  const r = Number(bc.toPrecision(2));
  if (r < 1e6) return locale === 'cs' ? `${nf(r, locale)} př. n. l.` : `${nf(r, locale)} BC`;
  if (r < 1e9) return locale === 'cs' ? `${nf(r / 1e6, locale)} mil. let` : `${nf(r / 1e6, locale)} Myr`;
  return locale === 'cs' ? `${nf(r / 1e9, locale)} mld. let` : `${nf(r / 1e9, locale)} Gyr`;
}

/**
 * Naše časová osa: světy, které počítají roky jako my, kolem dnešního dne.
 * Vlevo minulost, vpravo budoucnost, obojí logaritmicky podle vzdálenosti od dneška;
 * každý svět je vodorovný vrt od nejstarší datované události po svou přítomnost.
 */
/** Telefon: šířka grafu v CSS px / šířka kresby (880 / 1000), drží `.dt-ours__scroll svg` v deep-time.css. */
const PHONE_K = 0.88;

export default function OurTimeline({ worlds, now, locale, compact: phone, picked, onPick, hover, onHover: setHover, chapterOrder }: Props) {
  const [tip, setTip] = useState<TipState | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const figRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // `ear` = přesah rysky dílu nad a pod vrt (jako u vrtů nahoře), `ring` = kroužek pozdějšího dílu.
  // Telefon (2026-12-10, majitel): stejná kresba jako na počítači ve větším písmu, graf je širší než displej
  // a posouvá se do stran jako hlavní graf; drobná miniatura na šířku displeje se nedala přečíst.
  const compact = false;
  const g = phone
    ? { width: 1000, gutter: 150, top: 170, row: 30, bar: 7, label: 14, zone: 12, bottom: 52, ear: 3, ring: 3 }
    : { width: 1000, gutter: 156, top: 132, row: 24, bar: 6, label: 11, zone: 10, bottom: 44, ear: 3, ring: 3 };
  const plot = g.width - g.gutter - 12;
  const decade = (plot - 2 * g.zone) / (PAST_UNITS + FUTURE);
  const center = g.gutter + g.zone + PAST_UNITS * decade;
  // telefon: graf začíná posunutý tak, aby byl vidět dnešek a staletí před ním (hluboká minulost je vlevo)
  useEffect(() => {
    const el = scrollRef.current;
    if (!phone || !el) return;
    el.scrollLeft = Math.max(0, center * PHONE_K - el.clientWidth * 0.84);
  }, [phone, center]);
  const X = (year: number) => {
    const d = year - now;
    const a = Math.abs(d);
    if (a < 1) return center + Math.sign(d) * g.zone * a;
    const log = Math.log10(a);
    const off = g.zone + (d < 0 ? pastUnits(log) : Math.min(log, FUTURE)) * decade;
    return d < 0 ? center - off : center + off;
  };

  const rows = useMemo(
    () =>
      worlds
        .filter((w) => typeof w.deep.presentYear === 'number')
        .sort(
          (a, b) =>
            (chapterOrder ? (chapterOrder.get(a.chapterId) ?? 0) - (chapterOrder.get(b.chapterId) ?? 0) : 0) ||
            (a.deep.presentYear ?? 0) - (b.deep.presentYear ?? 0),
        ),
    [worlds, chapterOrder],
  );
  const height = g.top + rows.length * g.row + g.bottom;
  // Od nejstaršího (zleva) k nejmladšímu.
  // Značky pod grafem: éry z našeho světa a zlom stupnice (éra člověka rozumného leží uvnitř zlomu,
  // proto ji nahrazuje popisek zlomu). Zleva doprava.
  const marks = [
    ...YARDSTICKS.filter((ys) => ys.year < -(10 ** SCALE.abyssLog) || ys.year > -(10 ** SCALE.detailLog)).map((ys) => ({
      key: ys.key,
      when: ys.when,
      x: X(ys.year),
      isBreak: false,
    })),
    {
      key: 'deepTime.yardBreak',
      when: 'deepTime.yardBreakWhen',
      x: (X(now - 10 ** SCALE.detailLog) + X(now - 10 ** SCALE.abyssLog)) / 2,
      isBreak: true,
    },
  ].sort((a, b) => a.x - b.x);
  // Ztlumit ostatní jen tehdy, když vybraný svět na této ose leží.
  const focusRaw = picked ?? hover;
  const focus = focusRaw && rows.some((w) => w.id === focusRaw) ? focusRaw : hover;


  return (
    <section className="dt-ours" aria-labelledby="dt-ours-h">
      <NightChapter
        titleId="dt-ours-h"
        title={uiT('deepTime.oursTitle', locale)}
      />
      <p className="dt-ours__lead">{uiT('deepTime.oursLead', locale)}</p>
      {phone ? <p className="dt-ours__hint">{uiT('deepTime.oursSwipe', locale)}</p> : null}
      <figure
        className="dt-ours__chart"
        ref={figRef}
        onMouseLeave={() => {
          setHover(null);
          setTip(null);
        }}
      >
        <div className={phone ? 'dt-ours__scroll' : 'dt-ours__plain'} ref={scrollRef}>
          {/* telefon: jména světů zůstávají vlevo, i když se graf posune do stran */}
          {phone ? (
            <div className="dt-ours__names" style={{ width: g.gutter * PHONE_K, height: height * PHONE_K, marginRight: -g.gutter * PHONE_K }} aria-hidden="true">
              {rows.map((w, i) => (
                <span key={w.id} className={w.id === focus ? 'is-focus' : undefined} style={{ top: (g.top + i * g.row + g.row / 2) * PHONE_K, ...hue(w.accent) }}>
                  {t(w.title, locale)}
                </span>
              ))}
            </div>
          ) : null}
        <svg ref={svgRef} viewBox={`0 0 ${g.width} ${height}`} className={focus ? 'has-focus' : undefined} role="group" aria-label={uiT('deepTime.oursTitle', locale)}>
          <defs>
            {rows.map((w) => (
              <linearGradient key={w.id} id={`dt-ours-fade-${w.id}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" className="dt-fade-1" style={hue(w.accent)} />
                <stop offset="1" className="dt-fade-0" style={hue(w.accent)} />
              </linearGradient>
            ))}
          </defs>

          {/* minulost a budoucnost */}
          <rect className="dt-ours__past" x={g.gutter} y={g.top - 8} width={center - g.gutter} height={rows.length * g.row + 16} />
          <text className="dt-ours__side" x={compact ? g.gutter : center - 58} y={compact ? 30 : g.top - 34} textAnchor={compact ? 'start' : 'end'} fontSize={g.label}>
            ← {uiT('deepTime.past', locale)}
          </text>
          <text className="dt-ours__side" x={compact ? g.width - 12 : center + 58} y={compact ? 30 : g.top - 34} textAnchor={compact ? 'end' : 'start'} fontSize={g.label}>
            {uiT('deepTime.future', locale)} →
          </text>

          {/* stupnice: roky našeho letopočtu */}
          {(compact ? TICK_YEARS_COMPACT : TICK_YEARS)
            .map((year) => ({ x: X(year), label: yearLabel(year, locale) }))
            .concat(compact ? [] : DEEP_TICKS.map((p) => ({ x: X(now - 10 ** p), label: tickLabel(now - 10 ** p, locale) })))
            .map((tk, i) => (
              <g key={i} className="dt-ours__tick">
                <line x1={tk.x} x2={tk.x} y1={g.top - 8} y2={g.top + rows.length * g.row + 8} />
                <text x={tk.x} y={g.top - 14} textAnchor="middle" fontSize={g.label - 1.5}>
                  {tk.label}
                </text>
                {/* stupnice i pod posledním řádkem (2026-12-10): u spodních světů je horní stupnice daleko */}
                <text x={tk.x} y={g.top + rows.length * g.row + 8 + g.label + 2} textAnchor="middle" fontSize={g.label - 1.5}>
                  {tk.label}
                </text>
              </g>
            ))}

          {/* délky z našeho světa: tady opravdu leží na ose */}
          {marks.map((m, i) => {
            const x = m.x;
            const base = g.top + rows.length * g.row;
            if (compact) {
              // Na telefonu jen číslo, popisky jsou v seznamu pod grafem.
              const y = base + 14 + (i % 2) * 14;
              return (
                <g key={m.key} className={`dt-ours__yard${m.isBreak ? ' is-break' : ''}`}>
                  {m.isBreak ? null : <line x1={x} x2={x} y1={g.top - 8} y2={y - 6} />}
                  <circle className="dt-ours__yard-dot" cx={x} cy={y} r={5.5} />
                  <text className="dt-ours__yard-num" x={x} y={y + 2.6} textAnchor="middle" fontSize={7}>
                    {i + 1}
                  </text>
                </g>
              );
            }
            // Na počítači nad grafem (2026-12-10): éry našeho světa se čtou dřív než světy.
            const y = phone ? 34 + (i % 3) * 36 : 38 + (i % 3) * 28;
            return (
              <g key={m.key} className={`dt-ours__yard${m.isBreak ? ' is-break' : ''}`}>
                {m.isBreak ? null : <line x1={x} x2={x} y1={y + g.label + 5} y2={base + 8} />}
                <text x={x} y={y} textAnchor="middle" fontSize={g.label - 1}>
                  {uiT(m.key, locale)}
                </text>
                <text className="dt-ours__yard-when" x={x} y={y + g.label + 1} textAnchor="middle" fontSize={g.label - 1.5}>
                  {uiT(m.when, locale)}
                </text>
              </g>
            );
          })}

          {rows.map((w, i) => {
            const py = w.deep.presentYear!;
            const y = g.top + i * g.row + g.row / 2;
            // Události jako roky našeho letopočtu: přesné datum, nebo odhad [od, do] jako dva roky.
            const placed = w.deep.events
              .filter((e) => e.after === undefined && (typeof e.ago === 'number' || isRange(e.ago)))
              .map((e) => ({
                e,
                mid: eventYear(e, py)!,
                from: isRange(e.ago) ? py - e.ago[1] : py - (e.ago as number),
                to: isRange(e.ago) ? py - e.ago[0] : py - (e.ago as number),
              }));
            const later = w.later.map((l) => ({ ...l, year: py + l.after }));
            // Nejhlubší událost jako u vrtu nahoře (u odhadu podle středu), její starší mez = začátek pruhu.
            const deepest = placed.reduce<(typeof placed)[number] | null>((m, d) => (!m || d.mid < m.mid ? d : m), null);
            const oldest = deepest ? deepest.from : py;
            const solidFrom = deepest ? deepest.to : py;
            const deepRange = deepest && isRange(deepest.e.ago);
            // Hranice vrstev: středy událostí od přítomnosti do minulosti (stejně jako praskliny ve vrtu).
            const bounds = [...new Set(placed.map((d) => d.mid).filter((v) => v < py))]
              .sort((p, q) => q - p)
              .map((v) => Math.max(v, solidFrom));
            const layers: Array<[number, number]> = [];
            let edge = py;
            for (const bnd of bounds) {
              if (edge - bnd > 0) layers.push([bnd, edge]);
              edge = bnd;
            }
            if (edge - solidFrom > 0) layers.push([solidFrom, edge]);
            // Období her: od nejstaršího datovaného dílu po přítomnost; praskliny (události) jen v bledých dějinách před ním.
            const playedFrom = py - w.sum.played;
            const cracks = bounds.filter((bnd) => bnd < playedFrom - 1e-6);
            const marks: PartMark[] = [
              ...w.parts.map((p, k) => markOf(`p${k}`, X(py - p.ago), p.e, false)),
              ...later.map((d, k) => markOf(`l${k}`, X(d.year), d.e, true)),
            ];
            const tipKeys = tip?.id === w.id ? tip.keys : [];
            const isFocus = focus === w.id;
            const label = `${t(w.title, locale)}: ${formatYear(oldest, locale)} – ${formatYear(py, locale)}`;
            const hb = g.bar + 2;
            return (
              <g
                key={w.id}
                className={`dt-ours__row${isFocus ? ' is-focus' : ''}`}
                style={hue(w.accent)}
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={picked === w.id}
                onMouseEnter={() => setHover(w.id)}
                onFocus={() => setHover(w.id)}
                onBlur={() => setHover(null)}
                onPointerMove={(ev) => {
                  if (ev.pointerType !== 'mouse' || !svgRef.current || !figRef.current) return;
                  const next = tipFor(w.id, marks, ev.clientX, svgRef.current, figRef.current, 'h', { y: y - hb / 2 - g.ear - 5 });
                  setTip((prev) => (prev && next && prev.id === next.id && prev.keys.join() === next.keys.join() ? prev : next));
                }}
                onPointerLeave={() => setTip(null)}
                onClick={() => onPick(picked === w.id ? null : w.id)}
                onKeyDown={(ev) => {
                  if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    onPick(picked === w.id ? null : w.id);
                  }
                }}
              >
                <rect className="dt-hit" x={0} y={y - g.row / 2} width={g.width} height={g.row} />
                <text className="dt-ours__name" x={g.gutter - 10} y={y + g.label * 0.35} textAnchor="end" fontSize={g.label}>
                  {t(w.title, locale)}
                </text>
                {/* vrstvy dějin (střídavé tóny), nejhlubší odhad do ztracena */}
                {layers.map(([x0, x1], k) => (
                  <rect key={`l${k}`} className="dt-layer" x={X(x0)} y={y - hb / 2} width={Math.max(X(x1) - X(x0), 0.8)} height={hb} />
                ))}
                {deepRange ? (
                  <rect x={X(oldest)} y={y - hb / 2} width={Math.max(X(solidFrom) - X(oldest), 1)} height={hb} fill={`url(#dt-ours-fade-${w.id})`} />
                ) : null}
                {/* nejisté vrstvy (odhady nad nejhlubší událostí) */}
                {placed
                  .filter((d) => d !== deepest && isRange(d.e.ago))
                  .map((d, k) => (
                    <rect key={`u${k}`} x={X(d.from)} y={y - hb / 2} width={Math.max(X(d.to) - X(d.from), 1)} height={hb} fill="url(#dt-unsure)" />
                  ))}
                {/* období her */}
                {w.sum.played > 0 ? (
                  <rect className="dt-played" x={X(playedFrom)} y={y - hb / 2} width={Math.max(X(py) - X(playedFrom), 1.5)} height={hb} />
                ) : null}
                {/* praskliny mezi vrstvami (jen před obdobím her) */}
                {cracks.map((bnd, k) => (
                  <CrackH key={`c${k}`} x={X(bnd)} y={y - hb / 2} band={hb} />
                ))}
                {/* hrané díly: zuby z obou stran a uvnitř tenká linka (stejně jako ve sloupcích nahoře) */}
                {w.parts.map((p, k) => {
                  if (p.ago <= 0) return null; // přítomnost nese kosočtverec
                  const year = py - p.ago;
                  const ear = g.ear + (tipKeys.includes(`p${k}`) ? 2.5 : 0);
                  return <PartH key={`p${k}`} x={Math.min(X(year), X(py) - 2.6)} y={y - hb / 2} band={hb} ear={ear} />;
                })}
                {/* pozdější díly: čárkovaně od přítomnosti, plný kroužek = hra */}
                {later.length ? <line className="dt-later" x1={X(py)} x2={X(later[later.length - 1].year) - g.ring} y1={y} y2={y} /> : null}
                {later.map((d, k) => (
                  <circle
                    key={`l${k}`}
                    className={`dt-later-end${d.isGame ? ' is-game' : ''}`}
                    cx={X(d.year)}
                    cy={y}
                    r={g.ring + (tipKeys.includes(`l${k}`) ? 1.2 : 0)}
                  />
                ))}
                {/* zlomy */}
                {placed
                  .filter((d) => d.e.kind === 'catastrophe' && d.mid < py)
                  .map((d, k) => (
                    <rect key={k} className="dt-seam" x={X(Math.max(d.mid, solidFrom)) - 1.25} y={y - hb / 2 - 2} width={2.5} height={hb + 4} />
                  ))}
                {/* přítomnost světa */}
                <rect className="dt-ours__now" x={X(py) - 3.5} y={y - 3.5} width={7} height={7} transform={`rotate(45 ${X(py)} ${y})`} />
                {isFocus && !compact && tip?.id !== w.id ? (
                  // U světů vpravo by popisek přetekl z grafu (do průřezu), proto jde nad vrt a končí u přítomnosti.
                  <text
                    className="dt-ours__tip"
                    x={X(py) > g.width - 190 ? X(py) - 4 : X(py) + 9}
                    y={X(py) > g.width - 190 ? y - 7 : y + 4}
                    textAnchor={X(py) > g.width - 190 ? 'end' : 'start'}
                  >
                    {formatYear(oldest, locale)} – {formatYear(py, locale)}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* zlom stupnice: 100 000 let – milion let od dneška */}
          {(() => {
            const xa = X(now - 10 ** SCALE.detailLog) - 2.5;
            const xb = X(now - 10 ** SCALE.abyssLog) + 2.5;
            const y0 = g.top - 8;
            const y1 = g.top + rows.length * g.row + 8;
            const step = compact ? 7 : 8;
            const amp = compact ? 2 : 2.2;
            const zig = (x: number) => {
              const pts: string[] = [];
              for (let y = y0, i = 0; y <= y1 + step; y += step, i++) pts.push(`${x + (i % 2 ? amp : -amp)},${Math.min(y, y1)}`);
              return pts;
            };
            const a = zig(xa);
            const b = zig(xb);
            return (
              <g className="dt-break" aria-hidden="true">
                <polygon className="dt-break__gap" points={`${a.join(' ')} ${b.reverse().join(' ')}`} />
                <polyline className="dt-break__edge is-thin" points={zig(xa).join(' ')} />
                <polyline className="dt-break__edge is-thin" points={zig(xb).join(' ')} />
                {/* události, které padnou do zlomu: zlom jako tušová spára, jiné jako linka v barvě archetypu */}
                {rows.flatMap((w, i) => {
                  const py = w.deep.presentYear!;
                  const y = g.top + i * g.row + g.row / 2;
                  const hb = g.bar + 2;
                  return w.deep.events
                    .filter((e) => e.after === undefined && (typeof e.ago === 'number' || isRange(e.ago)))
                    .map((e) => ({ e, year: eventYear(e, py)! }))
                    .filter(({ year }) => now - year > 10 ** SCALE.detailLog && now - year < 10 ** SCALE.abyssLog)
                    .map(({ e, year }, k) =>
                      e.kind === 'catastrophe' ? (
                        <rect key={`${w.id}-${k}`} className="dt-seam" x={X(year) - 1.25} y={y - hb / 2 - 2} width={2.5} height={hb + 4} />
                      ) : (
                        <line key={`${w.id}-${k}`} className="dt-break__mark" style={hue(w.accent)} x1={X(year)} x2={X(year)} y1={y - hb / 2} y2={y + hb / 2} />
                      ),
                    );
                })}
              </g>
            );
          })()}

          {/* dnes */}
          <line className="dt-ours__today" x1={center} x2={center} y1={compact ? 16 : g.top - 28} y2={g.top + rows.length * g.row + 8} />
          <text className="dt-ours__today-label" x={center} y={compact ? 11 : g.top - 34} textAnchor="middle" fontSize={g.label}>
            {uiT('deepTime.today', locale)} · {now}
          </text>
          <text className="dt-ours__today-label" x={center} y={g.top + rows.length * g.row + 8 + g.label + 2} textAnchor="middle" fontSize={g.label - 1.5}>
            {uiT('deepTime.today', locale)} · {now}
          </text>
        </svg>
        </div>
        {tip ? <PartTip tip={tip} locale={locale} accent={rows.find((w) => w.id === tip.id)?.accent} /> : null}
        {compact ? (
          <ol className="dt-ours__yards">
            {marks.map((m) => (
              <li key={m.key}>
                {uiT(m.key, locale)} <span>{uiT(m.when, locale)}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </figure>
    </section>
  );
}

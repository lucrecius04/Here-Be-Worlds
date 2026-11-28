/**
 * Mapa známých světů (náhled, etapa 2): každý svět je ostrov, kraje jsou archetypy.
 * Kolem ostrova: linky hloubky = paměť světa, tečkovaná linka = mýtický čas, bílé místo s tečkovaným
 * pobřežím na severu = hlavní tajemství,
 * kotvy = putování. Putování se dá proplout jako plavba (zlatá trasa mezi přístavy, `?plavba=<slug>`).
 * Kresba je jedno SVG v jednotkách mapy (1600 × 1000); přibližuje se a posouvá změnou viewBox.
 * Jména ostrovů mají stálou velikost na obrazovce a ukazují se jen ta, která se nepřekrývají
 * (přednost má vybraný ostrov, jeho příbuzní, nejznámější světy a velké ostrovy).
 * Ovládání: tah myší nebo prstem, kolečko / dva prsty, tlačítka + − ⤢, šipky, + − 0, Esc.
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { CHART_W, CHART_H, harbourPlan, islandShape, REGION_FONT, REGION_TRACK, voyageLegs } from '../../lib/sea-chart';
import type { FogLevel, Harbour, IslandShape } from '../../lib/sea-chart';
import '../../styles/sea-chart.css';
import { BOAT_TRANSFORM, FEATHER, HULL, OPEN_RING, WAVE, WAVE_TRANSFORM } from '../../lib/brand-mark';
import type { VoyageLog } from '../../lib/voyage-log';
import type { TrailImage } from '../../lib/trail-images';

type Island = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  genre: LocalizedString;
  core: LocalizedString;
  x: number;
  y: number;
  r: number;
  arch: boolean;
  iconic: boolean;
  kin: Array<{ id: string; level: number }>;
  /** Počet linek hloubky (číslic paměti světa v letech). */
  depth: number;
  myth: boolean;
  memory: LocalizedString | null;
  fog: FogLevel | null;
  mystery: {
    kind: LocalizedString | null;
    holder: LocalizedString | null;
  } | null;
  /** Putování, která světem procházejí. */
  trails: string[];
};

type Trail = {
  id: string;
  slug: string;
  title: LocalizedString;
  question: LocalizedString;
  minutes: number | null;
  /** Světy v pořadí plavby. */
  stops: string[];
  /** Lodní deník (citace z eseje a kronik), jen u schválené eseje. */
  log: VoyageLog | null;
  /** Kresby putování (vinětky v deníku). */
  images: TrailImage[];
};

/** Stránka lodního deníku: vyplutí, ostrov, volné moře mezi ostrovy k a k+1, přistání. */
type LogStep = { kind: 'prolog' } | { kind: 'stop'; k: number } | { kind: 'sea'; k: number } | { kind: 'epilog' };

function logSteps(tr: Trail): LogStep[] {
  const out: LogStep[] = [{ kind: 'prolog' }];
  tr.stops.forEach((_, k) => {
    out.push({ kind: 'stop', k });
    if (k < tr.stops.length - 1) out.push({ kind: 'sea', k });
  });
  out.push({ kind: 'epilog' });
  return out;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

type Region = {
  id: string;
  title: LocalizedString;
  short?: LocalizedString;
  linesCs: string[];
  linesEn: string[];
  x: number;
  y: number;
  light: string;
  dark: string;
  count: number;
};

type Props = {
  base: string;
  islands: Island[];
  regions: Region[];
  trails: Trail[];
  rose: [number, number];
  empty: [number, number];
  /** Drobné vlnky na volném moři. */
  waves: Array<[number, number]>;
  stamp: string;
};

type View = { x: number; y: number; w: number };

/** Šířka pohledu (jednotky mapy) na zastávce plavby. */
const STOP_W = 560;
/** Kotva přístavu, kreslená kolem počátku (výška zhruba 9 jednotek). */
const ANCHOR = 'M0 -4.6a1.3 1.3 0 1 0 0 2.6a1.3 1.3 0 1 0 0 -2.6M0 -2V4.4M-2.5 -0.6H2.5M-3.9 1.3C-3.6 3.4 -1.9 4.4 0 4.4C1.9 4.4 3.6 3.4 3.9 1.3';

const MIN_W = 240;
const NAME_PX = 12.5;
const EASE = (k: number) => 1 - (1 - k) ** 3;

const fold = (s: string) => s.toLocaleLowerCase('cs').normalize('NFD').replace(/[̀-ͯ]/g, '');

function hueStyle(light: string, dark: string): CSSProperties {
  return { '--hue-l': light, '--hue-d': dark } as CSSProperties;
}

/* ---------- Ozdoby mapy (neměnné, kreslí se jednou) ---------- */

/** Rám mapy: dvojitá linka a mezi ní střídavé dílky jako na ryté námořní mapě. */
const Neatline = memo(function Neatline() {
  const o = 22;
  const i = 32;
  const step = 50;
  const bars: string[] = [];
  for (let x = i, k = 0; x < CHART_W - i; x += step, k += 1) {
    if (k % 2 === 0) {
      const x2 = Math.min(x + step, CHART_W - i);
      bars.push(`M${x} ${o}H${x2}V${i}H${x}Z`, `M${x} ${CHART_H - i}H${x2}V${CHART_H - o}H${x}Z`);
    }
  }
  for (let y = i, k = 0; y < CHART_H - i; y += step, k += 1) {
    if (k % 2 === 0) {
      const y2 = Math.min(y + step, CHART_H - i);
      bars.push(`M${o} ${y}V${y2}H${i}V${y}Z`, `M${CHART_W - i} ${y}V${y2}H${CHART_W - o}V${y}Z`);
    }
  }
  return (
    <g className="sc-neat" aria-hidden="true">
      <rect x={o} y={o} width={CHART_W - 2 * o} height={CHART_H - 2 * o} />
      <rect x={i} y={i} width={CHART_W - 2 * i} height={CHART_H - 2 * i} />
      <path className="sc-neat__bars" d={bars.join('')} />
      <rect className="sc-neat__inner" x={i + 6} y={i + 6} width={CHART_W - 2 * i - 12} height={CHART_H - 2 * i - 12} />
    </g>
  );
});

/** Loxodromy z růžice přes celé moře (typický znak portolánů). */
const Rhumbs = memo(function Rhumbs({ rose }: { rose: [number, number] }) {
  const len = 2400;
  const lines: string[] = [];
  for (let k = 0; k < 32; k += 1) {
    const a = (k / 32) * Math.PI * 2;
    lines.push(`M${rose[0]} ${rose[1]}L${(rose[0] + Math.cos(a) * len).toFixed(1)} ${(rose[1] + Math.sin(a) * len).toFixed(1)}`);
  }
  return (
    <g className="sc-rhumbs" clipPath="url(#sc-sea)" aria-hidden="true">
      <path d={lines.filter((_, k) => k % 2 === 0).join('')} />
      <path className="sc-rhumbs__minor" d={lines.filter((_, k) => k % 2 === 1).join('')} />
    </g>
  );
});

/** Růžice: šestnáct cípů kolem medailonu se znakem atlasu. */
const Rose = memo(function Rose({ at }: { at: [number, number] }) {
  const [cx, cy] = at;
  const point = (a: number, len: number, wide: number) => {
    const tip = [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
    const l = [cx + Math.cos(a - Math.PI / 2) * wide, cy + Math.sin(a - Math.PI / 2) * wide];
    const r = [cx + Math.cos(a + Math.PI / 2) * wide, cy + Math.sin(a + Math.PI / 2) * wide];
    const f = (p: number[]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return {
      dark: `M${cx} ${cy}L${f(l)}L${f(tip)}Z`,
      light: `M${cx} ${cy}L${f(r)}L${f(tip)}Z`,
    };
  };
  const pts = [];
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2 - Math.PI / 2;
    const len = k % 4 === 0 ? 96 : k % 2 === 0 ? 70 : 50;
    const wide = k % 4 === 0 ? 11 : k % 2 === 0 ? 8 : 5.5;
    pts.push({ k, ...point(a, len, wide) });
  }
  // menší cípy pod většími
  pts.sort((a, b) => (b.k % 4 === 0 ? 0 : b.k % 2 === 0 ? 1 : 2) - (a.k % 4 === 0 ? 0 : a.k % 2 === 0 ? 1 : 2));
  const s = 44 / 18.6;
  return (
    <g className="sc-rose" aria-hidden="true">
      <circle cx={cx} cy={cy} r={82} className="sc-rose__ring" />
      <circle cx={cx} cy={cy} r={76} className="sc-rose__ring sc-rose__ring--thin" />
      {pts.map((p) => (
        <g key={p.k}>
          <path d={p.dark} className="sc-rose__dark" />
          <path d={p.light} className="sc-rose__light" />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={27} className="sc-rose__medal" />
      <g transform={`translate(${cx - 22 + 0.8 * s} ${cy - 22 + 0.9 * s}) scale(${s})`}>
        <path d={OPEN_RING} fill="none" stroke="var(--mark-shade)" strokeWidth="0.75" strokeLinecap="round" />
        <g transform={BOAT_TRANSFORM}>
          <path d={FEATHER} fill="none" stroke="var(--color-night)" strokeWidth="1.4" strokeLinejoin="round" />
          <path d={HULL} fill="none" stroke="var(--color-night)" strokeWidth="1.4" strokeLinejoin="round" />
          <path d={FEATHER} fill="var(--mark-light)" fillRule="evenodd" />
          <path d={HULL} fill="var(--mark-light)" fillRule="evenodd" />
          <g transform={WAVE_TRANSFORM}>
            <path d={WAVE} fill="var(--mark-glow)" fillRule="evenodd" stroke="var(--color-night)" strokeWidth={1.4 / 1.3} paintOrder="stroke" strokeLinejoin="round" />
          </g>
        </g>
      </g>
      <text x={cx} y={cy - 104} className="sc-rose__n">
        N
      </text>
    </g>
  );
});

/* ---------- Ostrovy ---------- */

type IslandsProps = {
  islands: Island[];
  shapes: Map<string, IslandShape>;
  styles: Map<string, CSSProperties>;
  focusIds: Set<string> | null;
  selected: string | null;
  hovered: string | null;
  labels: Record<string, string>;
  onPick: (id: string) => void;
  onHover: (id: string | null) => void;
};

const Islands = memo(function Islands({ islands, shapes, styles, focusIds, selected, hovered, labels, onPick, onHover }: IslandsProps) {
  const dimmed = (id: string) => (focusIds ? !focusIds.has(id) : false);
  // Moře mělčích ostrovů se kreslí přes moře hlubších, takže se linky sousedů nekříží.
  const seaOrder = useMemo(() => [...islands].sort((a, b) => b.depth - a.depth || (b.myth ? 1 : 0) - (a.myth ? 1 : 0)), [islands]);
  return (
    <>
      <g className="sc-seas" aria-hidden="true">
        {seaOrder.map((i) => {
          const sh = shapes.get(i.id)!;
          if (!sh.depths.length && !sh.myth) return null;
          return (
            <g key={i.id} className={`sc-sea-of${dimmed(i.id) ? ' is-dim' : ''}`} style={styles.get(i.id)}>
              {/* od nejvzdálenější linky k pobřeží: výplň v barvě papíru spojí linky souostroví do jednoho obrysu */}
              {sh.myth ? <path d={sh.myth} className="sc-water sc-water--myth" /> : null}
              {sh.depths.map((d, k) => <path key={k} d={d} className="sc-water" style={{ strokeOpacity: Math.max(0.14, 0.6 - 0.047 * k) }} />).reverse()}
            </g>
          );
        })}
      </g>
      <g className="sc-islands">
        {islands.map((i) => {
          const sh = shapes.get(i.id)!;
          const cls = ['sc-island', dimmed(i.id) ? 'is-dim' : '', selected === i.id ? 'is-selected' : '', hovered === i.id ? 'is-hover' : ''].join(' ');
          return (
            <g
              key={i.id}
              className={cls}
              style={styles.get(i.id)}
              tabIndex={0}
              role="button"
              aria-label={labels[i.id]}
              aria-pressed={selected === i.id}
              data-island={i.id}
              onPointerEnter={() => onHover(i.id)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(i.id)}
              onBlur={() => onHover(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  onPick(i.id);
                }
              }}
            >
              <path d={sh.coast} className="sc-shade" transform="translate(0.9 1.1)" />
              <path d={sh.coast} className="sc-land" />
              {sh.fog ? (
                <g className={`sc-fog sc-fog--${i.fog}`}>
                  <ellipse cx={sh.fog.cx} cy={sh.fog.cy} rx={sh.fog.rx} ry={sh.fog.ry} className="sc-fog__veil" />
                  <path d={sh.fog.shore} className="sc-fog__shore" />
                </g>
              ) : null}
              <circle cx={i.x} cy={i.y} r={i.r * (i.arch ? 1.35 : 1.05) + 8} className="sc-hit" />
            </g>
          );
        })}
      </g>
    </>
  );
});

/* ---------- Přístavy: jedna kotva za každé putování, které světem prochází ---------- */

type HarboursProps = {
  plan: Record<string, Harbour[]>;
  styles: Map<string, CSSProperties>;
  focusIds: Set<string> | null;
  voyage: string | null;
  detail: boolean;
  titles: Record<string, string>;
};

const Harbours = memo(function Harbours({ plan, styles, focusIds, voyage, detail, titles }: HarboursProps) {
  return (
    <g className={`sc-harbours${detail ? ' is-detail' : ''}`}>
      {Object.entries(plan).map(([islandId, list]) => {
        const dim = focusIds ? !focusIds.has(islandId) : false;
        return (
          <g key={islandId} className={dim ? 'is-dim' : undefined} style={styles.get(islandId)}>
            {list.filter((h) => !voyage || h.trail === voyage).map((h) => (
              <g
                key={h.trail}
                className={`sc-harbour${voyage === h.trail ? ' is-on' : ''}`}
                transform={`translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})`}
                data-voyage={h.trail}
                data-at={islandId}
              >
                <title>{titles[h.trail]}</title>
                <circle r={6} className="sc-harbour__hit" />
                {detail ? (
                  <>
                    <path d={ANCHOR} className="sc-harbour__halo" />
                    <path d={ANCHOR} className="sc-harbour__anchor" />
                  </>
                ) : (
                  <circle r={1.7} className="sc-harbour__dot" />
                )}
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
});

/* ---------- Hlavní komponenta ---------- */

/** Drobné vlnky na volném moři: rytecké obloučky, které se pomalu pohupují (při omezeném pohybu stojí). */
const SeaWaves = memo(function SeaWaves({ waves }: { waves: Array<[number, number]> }) {
  return (
    <g className="sc-waves" aria-hidden="true">
      {waves.map(([x, y], k) => (
        <path
          key={k}
          d={`M${x - 9} ${y}q2.25 -2.6 4.5 0t4.5 0t4.5 0t4.5 0`}
          style={{ animationDelay: `${-((k * 0.73) % 7).toFixed(2)}s` }}
        />
      ))}
    </g>
  );
});

/** Mořská příšera ze starých map (tam, kde mapy kreslily draky, má atlas hádanku). Kresba v poli asi 30 × 20. */
function SeaSerpent() {
  return (
    <g className="sc-seamark__art">
      <path className="sc-seamark__fill" d="M-13 3c1.6-5.4 4.4-6.6 6.2-1.1M-4.6 3.2c1.4-6.4 5-7.4 6.6-.8M4.4 3c1-4.6 2.4-7.4 4.6-8.6 1.3-.7 2.9-.4 3.8.6l1.6 1.9-2.4.4c-.9.1-1.6.7-1.9 1.6L9.2 3" />
      <path className="sc-seamark__line" d="M8.6-4.6l-1.4-2.7M10.7-6l.1-2.9" />
      <circle className="sc-seamark__eye" cx={11.4} cy={-3.9} r={0.75} />
      <path className="sc-seamark__sea" d="M-16 4.6q2.4-1.8 4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0" />
      <path className="sc-seamark__sea is-soft" d="M-11 8.2q2.2-1.5 4.4 0t4.4 0t4.4 0t4.4 0t4.4 0" />
    </g>
  );
}

/** Láhev se vzkazem na vlnách. */
function Bottle() {
  return (
    <g className="sc-seamark__art">
      <g transform="rotate(-22)">
        <rect className="sc-seamark__fill" x={-9} y={-3.6} width={12.5} height={7.2} rx={3.4} />
        <path className="sc-seamark__fill" d="M3.2-2.2h4.6v4.4H3.2" />
        <rect className="sc-seamark__cork" x={7.6} y={-2.6} width={2.4} height={5.2} rx={0.6} />
        <path className="sc-seamark__line" d="M-6.4-1.2h7M-6.4 1.2h5" />
      </g>
      <path className="sc-seamark__sea" d="M-15 5.6q2.4-1.8 4.8 0t4.8 0t4.8 0t4.8 0t4.8 0t4.8 0" />
      <path className="sc-seamark__sea is-soft" d="M-9 9q2.2-1.5 4.4 0t4.4 0t4.4 0t4.4 0" />
    </g>
  );
}

/** Kresba v deníku: vpíjí se do papíru maskou podle tuše jako obrázky putování. Bez kresby jen tečkovaný ovál. */
function Vignette({ img, empty }: { img: TrailImage | null; empty?: string }) {
  if (!img) return empty ? <div className="sc-log__vignette is-empty"><span>{empty}</span></div> : null;
  const vars = {
    '--pv-mask': `url("${img.mask}")`,
    ...(img.ink ? { '--pv-mask-ink': `url("${img.ink}")`, '--pv-mask-ink-light': `url("${img.inkLight ?? img.ink}")` } : {}),
  } as CSSProperties;
  return (
    <figure className="sc-log__vignette">
      <img className={`sc-log__img${img.ink ? ' has-ink' : ''}${img.dark ? ' has-dark' : ''}`} src={img.src} alt="" loading="lazy" style={vars} />
      {img.dark ? <img className="sc-log__img sc-log__img--dark" src={img.dark} alt="" loading="lazy" style={vars} /> : null}
    </figure>
  );
}

const capital = (s: string) => (s ? s[0].toLocaleUpperCase('cs') + s.slice(1) : s);
const islandsWord = (n: number, cs: boolean) => (cs ? (n >= 5 ? `${n} ostrovů` : `${n} ostrovy`) : `${n} islands`);

/** Jedna stránka lodního deníku (citace z eseje a kronik, viz src/lib/voyage-log.ts). */
function LogPage({
  trail,
  step,
  byId,
  regionById,
  base,
  locale,
}: {
  trail: Trail;
  step: LogStep;
  byId: Map<string, Island>;
  regionById: Map<string, Region>;
  base: string;
  locale: 'cs' | 'en';
}) {
  const cs = locale === 'cs';
  const log = trail.log;
  const n = trail.stops.length;
  const essayHref = (anchor?: string | null) => withBase(base, `/putovani/${trail.slug}/${anchor ? `#${anchor}` : ''}`);

  if (step.kind === 'prolog') {
    return (
      <>
        <Vignette img={trail.images[0] ?? null} />
        <p className="sc-log__date">
          {cs ? 'Vyplutí' : 'Setting sail'} · {islandsWord(n, cs)}
          {trail.minutes ? ` · ${cs ? 'esej' : 'essay'} ${trail.minutes} min` : ''}
        </p>
        <h2 className="sc-log__title">{t(trail.title, locale)}</h2>
        <p className="sc-log__question">{t(trail.question, locale)}</p>
        {log?.intro ? (
          <blockquote className="sc-log__quote">
            <p>„{log.intro.quote}“</p>
            <cite>{log.intro.source}</cite>
          </blockquote>
        ) : null}
      </>
    );
  }

  if (step.kind === 'epilog') {
    return (
      <>
        <p className="sc-log__date">{cs ? 'Přistání' : 'Landfall'}</p>
        <h3 className="sc-log__island">{cs ? 'Odpověď putování' : 'The journey’s answer'}</h3>
        <p className="sc-log__question is-small">{t(trail.question, locale)}</p>
        {log?.outro ? <p className="sc-log__text">{log.outro}</p> : null}
        <a className="sc-log__go" href={essayHref()}>
          {uiT('home2.journeyGo', locale)} <span aria-hidden="true">→</span>
        </a>
      </>
    );
  }

  if (step.kind === 'sea') {
    const sea = log?.seas[step.k];
    const from = byId.get(trail.stops[step.k]);
    return (
      <>
        <p className="sc-log__date">
          {cs ? 'Na volném moři' : 'On the open sea'} · {cs ? 'za ostrovem' : 'beyond'} {from ? t(from.title, locale) : ''}
        </p>
        {sea ? (
          <>
            <p className="sc-log__bridge">
              <span>{cs ? sea.bridge.label : 'What they share'}</span>
              {sea.bridge.text}
            </p>
            <div className={`sc-log__event sc-log__event--${sea.event.kind}`}>
              <svg viewBox="-17 -12 34 24" className="sc-log__event-art" aria-hidden="true">
                {sea.event.kind === 'riddle' ? <SeaSerpent /> : <Bottle />}
              </svg>
              <div>
                <p className="sc-log__event-h">
                  {sea.event.kind === 'riddle' ? (cs ? 'Hádanka na vlnách' : 'Riddle on the waves') : cs ? 'Láhev se vzkazem' : 'Message in a bottle'}
                </p>
                {sea.event.kind === 'riddle' ? (
                  <>
                    <p className="sc-log__event-q">{cs ? 'Ke kterému ostrovu plujeme? Jeho prvotní hřích zní:' : 'Which island are we sailing to? Its original sin:'}</p>
                    <p className="sc-log__clue">{sea.event.clue}</p>
                  </>
                ) : (
                  <p className="sc-log__clue">{sea.event.text}</p>
                )}
              </div>
            </div>
          </>
        ) : null}
      </>
    );
  }

  const id = trail.stops[step.k];
  const isl = byId.get(id)!;
  const r = regionById.get(isl.chapterId)!;
  const entry = log?.stops[id];
  const prevSea = step.k > 0 ? log?.seas[step.k - 1] : undefined;
  const img = step.k === Math.floor(n / 2) ? (trail.images[1] ?? null) : null;
  return (
    <div style={hueStyle(r.light, r.dark)}>
      <p className="sc-log__date is-hue">
        {cs ? 'Zápis' : 'Entry'} {ROMAN[step.k] ?? step.k + 1} · {t(r.short ?? r.title, locale)}
      </p>
      <h3 className="sc-log__island">{t(isl.title, locale)}</h3>
      {entry?.heading ? <p className="sc-log__sub">{capital(entry.heading)}</p> : null}
      {prevSea?.event.kind === 'riddle' ? (
        <p className="sc-log__answer">
          {cs ? 'Hádanka z moře: hledaný ostrov je ' : 'The riddle from the sea: the island is '}
          <strong>{t(isl.title, locale)}</strong>.
        </p>
      ) : null}
      <Vignette img={img} empty={cs ? 'zde bude kresba zastávky' : 'a drawing of this stop will go here'} />
      <p className="sc-log__text">{entry ? entry.excerpt : t(isl.core, locale)}</p>
      {entry?.motto ? (
        <blockquote className="sc-log__motto">
          <p>„{entry.motto.text}“</p>
          <cite>
            {cs ? 'Kronika' : 'Chronicle'} · {entry.motto.chapter}
          </cite>
        </blockquote>
      ) : null}
      <p className="sc-log__links">
        <a href={essayHref(entry?.anchor)}>
          {cs ? 'Číst v eseji' : 'Read in the essay'} <span aria-hidden="true">→</span>
        </a>
        <a href={withBase(base, `/worlds/${id}/?view=chronicle${entry?.motto ? `#${entry.motto.anchor}` : ''}`)}>
          {cs ? 'Kronika' : 'Chronicle'} <span aria-hidden="true">→</span>
        </a>
      </p>
    </div>
  );
}

export default function SeaChart({ base, islands, regions, trails, rose, empty, waves, stamp }: Props) {
  const locale = useLocale();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 750 });
  const [view, setView] = useState<View>({ x: 0, y: 0, w: CHART_W });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [coarse, setCoarse] = useState(false);
  useEffect(() => setCoarse(window.matchMedia('(pointer: coarse)').matches), []);
  /* telefon otočený na šířku: nízké okno s dotykem (deník užší, lišta skromná) */
  const [short, setShort] = useState(false);
  /* telefon na výšku při plavbě: jednou nabídnout otočení */
  const [rotateHint, setRotateHint] = useState(false);
  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    const mqShort = window.matchMedia('(max-height: 540px) and (pointer: coarse) and (orientation: landscape)');
    const mqPortrait = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
    const sync = () => {
      setShort(mqShort.matches);
      setPortrait(mqPortrait.matches);
    };
    sync();
    mqShort.addEventListener('change', sync);
    mqPortrait.addEventListener('change', sync);
    return () => {
      mqShort.removeEventListener('change', sync);
      mqPortrait.removeEventListener('change', sync);
    };
  }, []);
  const anim = useRef<number | null>(null);
  const ready = useRef(false);
  /* plavba po putování: vybrané putování, zastávka, loď a běh plavby */
  const [voyage, setVoyage] = useState<string | null>(null);
  const [stop, setStop] = useState(0);
  const [boat, setBoat] = useState<[number, number] | null>(null);
  const [sailing, setSailing] = useState(false);
  const [legend, setLegend] = useState(false);
  /* lodní deník: stránka, brázda za lodí, místa na moři (střed každého úseku) */
  const [page, setPage] = useState(0);
  /* celá obrazovka: mapa s lištou přes celé okno, stránka pod ní se neposouvá (2026-11-28) */
  const [immersive, setImmersive] = useState(false);
  const immersiveRef = useRef(false);
  immersiveRef.current = immersive;
  const nativeFull = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [wake, setWake] = useState<Array<[number, number]>>([]);
  const [seaMarks, setSeaMarks] = useState<Array<[number, number] | null>>([]);
  const sailRun = useRef(0);
  const legRefs = useRef<Array<SVGPathElement | null>>([]);

  const byId = useMemo(() => new Map(islands.map((i) => [i.id, i])), [islands]);
  const regionById = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);
  const shapes = useMemo(
    () =>
      new Map(
        islands.map((i) => [
          i.id,
          islandShape(i.id, i.x, i.y, i.r, i.arch, {
            depth: i.depth,
            myth: i.myth,
            fog: i.fog,
          }),
        ]),
      ),
    [islands],
  );
  const trailById = useMemo(() => new Map(trails.map((tr) => [tr.id, tr])), [trails]);
  const plan = useMemo(() => harbourPlan(islands, trails), [islands, trails]);
  const trailTitles = useMemo(() => Object.fromEntries(trails.map((tr) => [tr.id, t(tr.title, locale)])), [trails, locale]);
  const activeTrail = voyage ? (trailById.get(voyage) ?? null) : null;
  const legs = useMemo(() => (activeTrail ? voyageLegs(activeTrail, islands, plan) : []), [activeTrail, islands, plan]);
  const steps = useMemo(() => (activeTrail ? logSteps(activeTrail) : []), [activeTrail]);
  /* místa na volném moři: střed každého úseku trasy (tam loď mezi ostrovy zastaví) */
  useEffect(() => {
    if (!legs.length) {
      setSeaMarks([]);
      return;
    }
    const id = requestAnimationFrame(() => {
      setSeaMarks(
        legs.map((_, k) => {
          const el = legRefs.current[k];
          if (!el) return null;
          const L = el.getTotalLength();
          const p = el.getPointAtLength(L / 2);
          const q = el.getPointAtLength(Math.min(L, L / 2 + 2));
          const tl = Math.hypot(q.x - p.x, q.y - p.y) || 1;
          const nx = -(q.y - p.y) / tl;
          const ny = (q.x - p.x) / tl;
          /* značka stranou od trasy (loď ji míjí), na tu stranu, kde je dál od ostrovů */
          let best: [number, number] = [p.x, p.y];
          let score = -Infinity;
          for (const off of [17, -17, 24, -24]) {
            const c: [number, number] = [p.x + nx * off, p.y + ny * off];
            const room = Math.min(...islands.map((i) => Math.hypot(c[0] - i.x, c[1] - i.y) - i.r - 6 - i.depth * 2.5));
            if (room > score + 0.5) {
              score = room;
              best = c;
            }
          }
          return best;
        }),
      );
    });
    return () => cancelAnimationFrame(id);
  }, [legs, islands]);
  const styles = useMemo(
    () =>
      new Map(
        islands.map((i) => {
          const r = regionById.get(i.chapterId);
          return [i.id, hueStyle(r?.light ?? 'currentColor', r?.dark ?? 'currentColor')];
        }),
      ),
    [islands, regionById],
  );
  const ariaLabels = useMemo(
    () => Object.fromEntries(islands.map((i) => [i.id, `${t(i.title, locale)}, ${t(regionById.get(i.chapterId)!.title, locale)}`])),
    [islands, regionById, locale],
  );

  const aspect = size.h / size.w;
  const fitAll = useCallback(
    (asp = aspect): View => {
      const w = Math.max(CHART_W, CHART_H / asp);
      return { x: (CHART_W - w) / 2, y: (CHART_H - w * asp) / 2, w };
    },
    [aspect],
  );

  /** Úvodní pohled: na širokém displeji celá mapa, na úzkém výška mapy (do stran se posouvá). */
  const startView = useCallback(
    (asp: number, isNarrow: boolean): View => {
      if (!isNarrow) return fitAll(asp);
      const w = Math.min(fitAll(asp).w, Math.max(CHART_W * 0.5, CHART_H / asp));
      return {
        x: (CHART_W - w) / 2 + CHART_W * 0.02,
        y: (CHART_H - w * asp) / 2,
        w,
      };
    },
    [fitAll],
  );

  const clamp = useCallback(
    (v: View, asp = aspect): View => {
      const maxW = fitAll(asp).w * 1.05;
      const w = Math.min(maxW, Math.max(MIN_W, v.w));
      const h = w * asp;
      // Střed pohledu zůstane nad mapou (ostrovy u okraje jdou dostat do středu i vedle karty).
      const cx = Math.min(CHART_W, Math.max(0, v.x + v.w / 2));
      const cy = Math.min(CHART_H, Math.max(0, v.y + (v.w * asp) / 2));
      const x = w >= CHART_W ? (CHART_W - w) / 2 : cx - w / 2;
      const y = h >= CHART_H ? (CHART_H - h) / 2 : cy - h / 2;
      return { x, y, w };
    },
    [aspect, fitAll],
  );

  const fitAllRef = useRef(fitAll);
  fitAllRef.current = fitAll;

  const stopAnim = () => {
    if (anim.current !== null) cancelAnimationFrame(anim.current);
    anim.current = null;
  };

  const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const flyTo = useCallback(
    (target: View) => {
      stopAnim();
      const to = clamp(target);
      const from = viewRef.current;
      if (reduced()) {
        setView(to);
        return;
      }
      const t0 = performance.now();
      const dur = 650;
      const tick = (now: number) => {
        const k = EASE(Math.min(1, (now - t0) / dur));
        setView({
          x: from.x + (to.x - from.x) * k,
          y: from.y + (to.y - from.y) * k,
          w: from.w + (to.w - from.w) * k,
        });
        anim.current = k < 1 ? requestAnimationFrame(tick) : null;
      };
      anim.current = requestAnimationFrame(tick);
    },
    [clamp],
  );

  /* velikost plochy */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (r.width < 10) return;
      setSize({ w: r.width, h: r.height });
      setNarrow(r.width < 720);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* první pohled + stav z adresy */
  useEffect(() => {
    if (ready.current || size.w === 1200) return;
    ready.current = true;
    const asp = size.h / size.w;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('ostrov');
    const kraj = params.get('kraj');
    const plavba = trails.find((tr) => tr.slug === params.get('plavba'));
    setView(startView(asp, size.w < 720));
    if (plavba) setTimeout(() => startVoyage(plavba.id), 60);
    else if (id && byId.has(id)) setTimeout(() => pick(id), 60);
    else if (kraj && regionById.has(kraj)) setTimeout(() => focusRegion(kraj), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  /* při změně velikosti zachovat střed */
  useEffect(() => {
    if (!ready.current) return;
    setView((v) => clamp(v));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h]);

  const writeUrl = (params: Record<string, string | null>) => {
    const u = new URL(window.location.href);
    for (const [k, v] of Object.entries(params)) {
      if (v) u.searchParams.set(k, v);
      else u.searchParams.delete(k);
    }
    history.replaceState(null, '', u);
  };

  const pick = useCallback(
    (id: string) => {
      const isl = byId.get(id);
      if (!isl) return;
      setSelected(id);
      setLegend(false);
      setRegion(null);
      setTouched(true);
      writeUrl({ ostrov: id, kraj: null });
      const group = [isl, ...isl.kin.map((k) => byId.get(k.id)!).filter(Boolean)];
      const x0 = Math.min(...group.map((g) => g.x - g.r * 1.4));
      const x1 = Math.max(...group.map((g) => g.x + g.r * 1.4));
      const y0 = Math.min(...group.map((g) => g.y - g.r * 1.4));
      const y1 = Math.max(...group.map((g) => g.y + g.r * 1.4 + 24));
      // pohled se počítá s kartou ostrova (viewFor ji zohlední až po vykreslení), proto výpočet zde
      const panelPx = !narrow ? 380 : 0;
      const sheetPx = narrow ? size.h * 0.46 : 0;
      const pad = 60;
      const availW = Math.max(200, size.w - panelPx);
      const availH = Math.max(160, size.h - sheetPx);
      const minW = narrow ? 420 : 620;
      const upp = Math.max((x1 - x0 + 2 * pad) / availW, (y1 - y0 + 2 * pad) / availH, minW / size.w);
      const w = upp * size.w;
      const cx = (x0 + x1) / 2 + (panelPx * upp) / 2;
      const cy = (y0 + y1) / 2 + (sheetPx * upp) / 2;
      flyTo({ x: cx - w / 2, y: cy - (w * aspect) / 2, w });
    },
    [byId, narrow, size, aspect, flyTo],
  );

  const deselect = useCallback(() => {
    setSelected(null);
    writeUrl({ ostrov: null });
  }, []);

  const focusRegion = useCallback(
    (id: string | null) => {
      sailRun.current += 1;
      setSailing(false);
      setVoyage(null);
      setBoat(null);
      setSelected(null);
      setRegion(id);
      setTouched(true);
      writeUrl({ kraj: id, ostrov: null, plavba: null });
      if (!id) {
        flyTo(fitAll());
        return;
      }
      const group = islands.filter((i) => i.chapterId === id);
      const reg = regionById.get(id)!;
      const xs = [...group.map((g) => g.x - g.r * 1.4), ...group.map((g) => g.x + g.r * 1.4), reg.x - 120, reg.x + 120];
      const ys = [...group.map((g) => g.y - g.r * 1.4), ...group.map((g) => g.y + g.r * 1.4 + 24), reg.y - 20, reg.y + 20];
      const panelPx = 0;
      const pad = 50;
      const upp = Math.max((Math.max(...xs) - Math.min(...xs) + 2 * pad) / (size.w - panelPx), (Math.max(...ys) - Math.min(...ys) + 2 * pad) / size.h);
      const w = Math.max(MIN_W, upp * size.w);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      flyTo({ x: cx - w / 2, y: cy - (w * aspect) / 2, w });
    },
    [islands, regionById, size, aspect, flyTo, fitAll],
  );

  /* ---------- plavba po putování ---------- */
  const stopSail = useCallback(() => {
    sailRun.current += 1;
    setSailing(false);
  }, []);

  /** Místo karty plavby v pohledu: na počítači vlevo, na telefonu pruh nahoře. */
  /** Místo lodního deníku v pohledu: na počítači sloupec vlevo, na telefonu list zespodu. */
  const voyagePad = useCallback(
    () => ({ left: narrow ? 0 : short ? 336 : 432, top: 0, bottom: narrow ? Math.round(size.h * 0.5) : 0 }),
    [narrow, short, size.h],
  );

  /** Pohled na jedno místo plavby (ostrov nebo loď), vedle karty plavby. */
  const stopView = useCallback(
    (x: number, y: number): View => {
      const w = Math.min(fitAll().w, narrow ? 430 : STOP_W);
      const u = w / size.w;
      const pad = voyagePad();
      return {
        x: x - w / 2 - (pad.left * u) / 2,
        y: y - (w * aspect) / 2 - (pad.top * u) / 2 + (pad.bottom * u) / 2,
        w,
      };
    },
    [fitAll, narrow, size, aspect, voyagePad],
  );

  /** Pohled na celou trasu plavby. */
  const routeView = useCallback(
    (tr: Trail): View => {
      const group = tr.stops.map((id) => byId.get(id)!).filter(Boolean);
      const x0 = Math.min(...group.map((g) => g.x - g.r * 1.5));
      const x1 = Math.max(...group.map((g) => g.x + g.r * 1.5));
      const y0 = Math.min(...group.map((g) => g.y - g.r * 1.5));
      const y1 = Math.max(...group.map((g) => g.y + g.r * 1.5 + 24));
      const pad = voyagePad();
      const edge = narrow ? 46 : 64;
      const u = Math.max(
        (x1 - x0 + 2 * edge) / Math.max(200, size.w - pad.left),
        (y1 - y0 + 2 * edge) / Math.max(160, size.h - pad.top - pad.bottom),
        (narrow ? 420 : 620) / size.w,
      );
      const w = u * size.w;
      return {
        x: (x0 + x1) / 2 - (pad.left * u) / 2 - w / 2,
        y: (y0 + y1) / 2 - (pad.top * u) / 2 + (pad.bottom * u) / 2 - (w * aspect) / 2,
        w,
      };
    },
    [byId, narrow, size, aspect, voyagePad],
  );

  /** Rejda putování u ostrova: tudy vede trasa a tady kotví loď. */
  const roadstead = useCallback(
    (trailId: string, islandId: string): [number, number] | null => {
      const h = plan[islandId]?.find((item) => item.trail === trailId);
      return h ? [h.ox, h.oy] : null;
    },
    [plan],
  );

  const startVoyage = useCallback(
    (id: string | null) => {
      stopSail();
      const tr = id ? (trailById.get(id) ?? null) : null;
      setVoyage(tr ? tr.id : null);
      setStop(0);
      setPage(0);
      setWake([]);
      setBoat(null);
      setSelected(null);
      setRegion(null);
      setTouched(true);
      writeUrl({ plavba: tr ? tr.slug : null, ostrov: null, kraj: null });
      if (tr && (narrow || short) && !immersiveRef.current) setImmersive(true);
      flyTo(tr ? routeView(tr) : fitAll());
    },
    [stopSail, trailById, flyTo, routeView, fitAll, narrow, short],
  );

  /** Loď propluje kus úseku k (od t0 do t1, 0 = výchozí přístav, 1 = cílový), pohled ji sleduje a za ní zůstává brázda. */
  const sailLeg = useCallback(
    async (k: number, t0: number, t1: number, alive: () => boolean) => {
      const el = legRefs.current[k];
      const len = el ? el.getTotalLength() : 0;
      if (!el || len <= 0) return;
      if (reduced()) {
        const pt = el.getPointAtLength(len * t1);
        setBoat([pt.x, pt.y]);
        setView(clamp(stopView(pt.x, pt.y)));
        return;
      }
      const dur = Math.min(3200, Math.max(1500, len * Math.abs(t1 - t0) * 6));
      await new Promise<void>((resolve) => {
        const start = performance.now();
        const tick = (now: number) => {
          if (!alive()) return resolve();
          const q = Math.min(1, (now - start) / dur);
          const e = q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
          const pt = el.getPointAtLength(len * (t0 + (t1 - t0) * e));
          setBoat([pt.x, pt.y]);
          setWake((w) => [...w.slice(-34), [pt.x, pt.y]]);
          setView(clamp(stopView(pt.x, pt.y)));
          if (q < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    },
    [clamp, stopView],
  );

  /**
   * Přejít na stránku deníku. Krok dopředu z ostrova na moře a z moře na další ostrov loď propluje
   * (zastaví uprostřed úseku), ostatní skoky jsou okamžité.
   */
  const goPage = useCallback(
    (target: number, animate = true) => {
      if (!activeTrail) return;
      const all = logSteps(activeTrail);
      const to = Math.min(all.length - 1, Math.max(0, target));
      const from = page;
      const step = all[to];
      stopAnim();
      const run = (sailRun.current += 1);
      const alive = () => sailRun.current === run;
      const forward = animate && to === from + 1;
      setSelected(null);
      setTouched(true);
      setPage(to);
      setSailing(false);
      if (step.kind === 'prolog' || step.kind === 'epilog') {
        setStop(step.kind === 'prolog' ? 0 : activeTrail.stops.length - 1);
        setBoat(null);
        setWake([]);
        flyTo(routeView(activeTrail));
        return;
      }
      if (step.kind === 'stop') {
        if (forward && all[from]?.kind === 'sea') {
          setSailing(true);
          void (async () => {
            await sailLeg(step.k - 1, 0.5, 1, alive);
            if (!alive()) return;
            setBoat(null);
            setWake([]);
            setStop(step.k);
            setSailing(false);
          })();
          return;
        }
        setStop(step.k);
        setBoat(null);
        setWake([]);
        const at = roadstead(activeTrail.id, activeTrail.stops[step.k]);
        if (at) flyTo(stopView(at[0], at[1]));
        return;
      }
      /* volné moře */
      setStop(step.k);
      if (forward && all[from]?.kind === 'stop') {
        setSailing(true);
        void (async () => {
          await sailLeg(step.k, 0, 0.5, alive);
          if (alive()) setSailing(false);
        })();
        return;
      }
      const el = legRefs.current[step.k];
      const mid = el ? el.getPointAtLength(el.getTotalLength() / 2) : null;
      setWake([]);
      setBoat(mid ? [mid.x, mid.y] : null);
      if (mid) flyTo(stopView(mid.x, mid.y));
    },
    [activeTrail, page, sailLeg, roadstead, flyTo, stopView, routeView],
  );

  const goStop = useCallback((k: number) => goPage(1 + 2 * k, false), [goPage]);

  /* ---------- přiblížení a posun ---------- */
  const zoomAt = useCallback(
    (factor: number, px: number, py: number) => {
      stopAnim();
      setTouched(true);
      setView((v) => {
        const ux = v.x + (px / size.w) * v.w;
        const uy = v.y + (py / size.h) * v.w * aspect;
        const w = Math.min(fitAll().w * 1.05, Math.max(MIN_W, v.w / factor));
        return clamp({
          x: ux - (px / size.w) * w,
          y: uy - (py / size.h) * w * aspect,
          w,
        });
      });
    },
    [size, aspect, clamp, fitAll],
  );

  const panBy = useCallback(
    (dxPx: number, dyPx: number) => {
      stopAnim();
      setView((v) => {
        const upp = v.w / size.w;
        return clamp({ x: v.x - dxPx * upp, y: v.y - dyPx * upp, w: v.w });
      });
    },
    [size, clamp],
  );

  const enterImmersive = useCallback(() => {
    setImmersive(true);
    const el = stageRef.current;
    if (el && el.requestFullscreen && !document.fullscreenElement) {
      nativeFull.current = true;
      el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {
        nativeFull.current = false;
      });
    }
  }, []);
  const exitImmersive = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    nativeFull.current = false;
    setImmersive(false);
  }, []);
  /* nabídka otočit telefon: při první plavbě na výšku, jen jednou (hbw_map_rotate) */
  useEffect(() => {
    if (!voyage || !narrow || !portrait) {
      setRotateHint(false);
      return;
    }
    try {
      if (localStorage.getItem('hbw_map_rotate')) return;
    } catch {
      return;
    }
    setRotateHint(true);
  }, [voyage, narrow, portrait]);
  const dismissRotate = useCallback(() => {
    setRotateHint(false);
    try {
      localStorage.setItem('hbw_map_rotate', '1');
    } catch {
      /* bez úložiště se nabídka ukáže znovu, nevadí */
    }
  }, []);
  /* kdo telefon otočil, nabídku už nepotřebuje */
  useEffect(() => {
    if (short && voyage) dismissRotate();
  }, [short, voyage, dismissRotate]);
  /* stránka pod mapou se neposouvá; když prohlížeč celou obrazovku ukončí sám (Esc), skončí i režim */
  useEffect(() => {
    document.documentElement.classList.toggle('sc-locked', immersive);
    return () => document.documentElement.classList.remove('sc-locked');
  }, [immersive]);
  /* Esc v celé obrazovce funguje, i když není zaměřená mapa (stejné pořadí jako v mapě) */
  const escRef = useRef<() => boolean>(() => false);
  useEffect(() => {
    if (!immersive) return;
    const onKeyDoc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
      if (escRef.current()) e.preventDefault();
    };
    document.addEventListener('keydown', onKeyDoc);
    return () => document.removeEventListener('keydown', onKeyDoc);
  }, [immersive]);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement && nativeFull.current) {
        nativeFull.current = false;
        setImmersive(false);
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const lineScale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dy = e.deltaY * lineScale;
      const dx = e.deltaX * lineScale;
      // Kolečko myši a sevření prstů na touchpadu přibližují, dva prsty na touchpadu posouvají.
      const mouseLike = e.ctrlKey || (dx === 0 && Math.abs(dy) >= 50 && Number.isInteger(e.deltaY));
      // Na celé mapě se kolečkem dolů (a posunem touchpadu) posouvá stránka, ne mapa: mapa není past.
      const atOverview = viewRef.current.w >= fitAllRef.current().w * 0.98;
      if (!immersiveRef.current && atOverview && !e.ctrlKey && (mouseLike ? dy > 0 : Math.abs(dy) > Math.abs(dx))) return;
      e.preventDefault();
      stopSail();
      if (mouseLike) zoomAt(Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), px, py);
      else panBy(-dx, -dy);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt, panBy, stopSail]);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    moved: number;
    pinch: number | null;
    downOn: string | null;
    harbour: [string, string] | null;
  }>({
    moved: 0,
    pinch: null,
    downOn: null,
    harbour: null,
  });
  const lastTap = useRef(0);

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    stopAnim();
    stopSail();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const islandEl = (e.target as Element).closest('[data-island]');
    const harbourEl = (e.target as Element).closest('[data-voyage]');
    const single = pointers.current.size === 1;
    gesture.current = {
      moved: single ? 0 : 99,
      pinch: null,
      downOn: single ? (islandEl?.getAttribute('data-island') ?? null) : null,
      harbour: single && harbourEl ? [harbourEl.getAttribute('data-voyage')!, harbourEl.getAttribute('data-at')!] : null,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    if (pointers.current.size === 1) {
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      gesture.current.moved += Math.abs(dx) + Math.abs(dy);
      if (gesture.current.moved > 5) {
        setTouched(true);
        panBy(dx, dy);
      }
      pointers.current.set(e.pointerId, cur);
    } else if (pointers.current.size === 2) {
      pointers.current.set(e.pointerId, cur);
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = svgRef.current!.getBoundingClientRect();
      const mx = (a.x + b.x) / 2 - r.left;
      const my = (a.y + b.y) / 2 - r.top;
      if (gesture.current.pinch) {
        zoomAt(d / gesture.current.pinch, mx, my);
        // posun středem sevření
        const pm = (prev.x - cur.x) / 2;
        const pn = (prev.y - cur.y) / 2;
        panBy(-pm, -pn);
      }
      gesture.current.pinch = d;
    }
  };

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const was = pointers.current.size;
    pointers.current.delete(e.pointerId);
    if (was === 1 && gesture.current.moved <= 5) {
      const id = gesture.current.downOn;
      const harbour = gesture.current.harbour;
      const now = performance.now();
      if (harbour) {
        // kotva: vyplout po putování, nebo (na jeho trase) doplout k tomuto ostrovu
        if (voyage === harbour[0] && activeTrail) goStop(activeTrail.stops.indexOf(harbour[1]));
        else startVoyage(harbour[0]);
      } else if (id) pick(id);
      else if (now - lastTap.current < 320) {
        const r = svgRef.current!.getBoundingClientRect();
        zoomAt(1.8, e.clientX - r.left, e.clientY - r.top);
      } else if (selected) deselect();
      lastTap.current = now;
    }
    if (pointers.current.size < 2) gesture.current.pinch = null;
  };

  escRef.current = () => {
    if (legend) setLegend(false);
    else if (selected) deselect();
    else if (voyage) startVoyage(null);
    else if (region) focusRegion(null);
    else if (immersive) exitImmersive();
    else return false;
    return true;
  };

  /* po přepnutí celé obrazovky se rám zvětší či zmenší: pohled se znovu zaměří na to, co čtenář sledoval */
  const refocusRef = useRef<() => void>(() => {});
  refocusRef.current = () => {
    if (activeTrail) goPage(page, false);
    else if (selected) pick(selected);
  };
  useEffect(() => {
    const id = setTimeout(() => refocusRef.current(), 140);
    return () => clearTimeout(id);
  }, [immersive]);

  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = 80;
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT') return;
    if (e.key === 'ArrowLeft') panBy(step, 0);
    else if (e.key === 'ArrowRight') panBy(-step, 0);
    else if (e.key === 'ArrowUp') panBy(0, step);
    else if (e.key === 'ArrowDown') panBy(0, -step);
    else if (e.key === '+' || e.key === '=') zoomAt(1.4, size.w / 2, size.h / 2);
    else if (e.key === '-' || e.key === '_') zoomAt(1 / 1.4, size.w / 2, size.h / 2);
    else if (e.key === '0') focusRegion(null);
    else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (immersive) exitImmersive();
      else enterImmersive();
    } else if (e.key === 'Escape') {
      if (legend) setLegend(false);
      else if (selected) deselect();
      else if (voyage) startVoyage(null);
      else if (region) focusRegion(null);
      else if (immersive) exitImmersive();
      else return;
    } else return;
    stopSail();
    e.preventDefault();
  };

  /* ---------- odvozené vrstvy ---------- */
  const sel = selected ? (byId.get(selected) ?? null) : null;
  const focusIds = useMemo(() => {
    if (sel) return new Set([sel.id, ...sel.kin.map((k) => k.id)]);
    if (activeTrail) return new Set(activeTrail.stops);
    if (region) return new Set(islands.filter((i) => i.chapterId === region).map((i) => i.id));
    return null;
  }, [sel, activeTrail, region, islands]);
  const stopId = activeTrail && !sel ? (activeTrail.stops[stop] ?? null) : null;

  const upp = view.w / size.w; // jednotek mapy na pixel
  const nameSize = NAME_PX * upp;

  // Jména bez překryvů: hladový výběr podle priority.
  const names = useMemo(() => {
    const order = [...islands].sort((a, b) => {
      const pr = (i: Island) =>
        (i.id === selected ? 1000 : 0) +
        (i.id === hovered ? 900 : 0) +
        (i.id === stopId ? 800 : 0) +
        (sel?.kin.some((k) => k.id === i.id) ? 500 : 0) +
        (focusIds?.has(i.id) ? 200 : 0) +
        (i.iconic ? 100 : 0) +
        i.r;
      return pr(b) - pr(a);
    });
    const boxes: Array<[number, number, number, number]> = [];
    const regionBoxes = regions.map((r) => {
      const lines = locale === 'cs' ? r.linesCs : r.linesEn;
      const w = Math.max(...lines.map((l) => l.length)) * REGION_FONT * (0.72 + REGION_TRACK);
      const h = lines.length * REGION_FONT * 1.25;
      return [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2] as [number, number, number, number];
    });
    const out: Array<{ i: Island; x: number; y: number; strong: boolean }> = [];
    const visible = (x: number, y: number) => x > view.x - 40 && x < view.x + view.w + 40 && y > view.y - 40 && y < view.y + view.w * aspect + 40;
    for (const i of order) {
      if (!visible(i.x, i.y)) continue;
      const title = t(i.title, locale);
      const w = title.length * nameSize * 0.5;
      const sh = shapes.get(i.id)!;
      const y = sh.foot + nameSize * 1.25;
      const box: [number, number, number, number] = [i.x - w / 2 - 2 * upp, y - nameSize, i.x + w / 2 + 2 * upp, y + nameSize * 0.3];
      const must = i.id === selected || i.id === hovered || i.id === stopId;
      const kinOfSel = Boolean(sel?.kin.some((k) => k.id === i.id));
      const hit = (b: [number, number, number, number]) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1];
      if (!must && (boxes.some(hit) || (!kinOfSel && upp > 0.75 && regionBoxes.some(hit)))) continue;
      // na velmi vzdáleném pohledu (telefon) jen jména, která se dají přečíst kolem velkých ostrovů
      if (!must && i.r / upp < 7) continue;
      boxes.push(box);
      out.push({
        i,
        x: i.x,
        y,
        strong: must || Boolean(sel?.kin.some((k) => k.id === i.id)),
      });
    }
    return out;
  }, [islands, selected, hovered, stopId, sel, focusIds, regions, locale, view, aspect, nameSize, upp, shapes]);

  // Loxodromy k nejbližším příbuzným vybraného ostrova.
  const kinLines = useMemo(() => {
    if (!sel) return [];
    return sel.kin
      .map((k) => {
        const o = byId.get(k.id);
        if (!o) return null;
        const dx = o.x - sel.x;
        const dy = o.y - sel.y;
        const d = Math.hypot(dx, dy) || 1;
        const a = sel.r * (sel.arch ? 1.4 : 1.15) + 10;
        const b = o.r * (o.arch ? 1.4 : 1.15) + 10;
        return {
          id: o.id,
          level: k.level,
          x1: sel.x + (dx / d) * a,
          y1: sel.y + (dy / d) * a,
          x2: o.x - (dx / d) * b,
          y2: o.y - (dy / d) * b,
        };
      })
      .filter((l): l is NonNullable<typeof l> => Boolean(l));
  }, [sel, byId]);

  // Stupeň příbuznosti u linky jen tam, kde se vejde (jinak ho nese karta ostrova).
  const kinLabels = useMemo(() => {
    const placed: Array<[number, number, number, number]> = [];
    const nameBoxes = names.map((n) => {
      const w = t(n.i.title, locale).length * nameSize * 0.5;
      return [n.x - w / 2, n.y - nameSize, n.x + w / 2, n.y + nameSize * 0.3] as [number, number, number, number];
    });
    return kinLines.filter((l) => {
      const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1) / upp;
      const label = uiT(`compare.kinLevel${l.level}`, locale);
      const w = (label.length * 6.6 + 12) * upp;
      if (len < label.length * 6.6 + 40) return false;
      const mx = (l.x1 + l.x2) / 2;
      const my = (l.y1 + l.y2) / 2;
      const box: [number, number, number, number] = [mx - w / 2, my - 7 * upp, mx + w / 2, my + 7 * upp];
      const hit = (b: [number, number, number, number]) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1];
      if (placed.some(hit) || nameBoxes.some(hit)) return false;
      placed.push(box);
      return true;
    });
  }, [kinLines, names, nameSize, upp, locale]);

  const matches = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return [];
    return islands
      .filter((i) => fold(t(i.title, locale)).includes(q) || fold(i.title.en).includes(q))
      .sort((a, b) => fold(t(a.title, locale)).indexOf(q) - fold(t(b.title, locale)).indexOf(q))
      .slice(0, 7);
  }, [query, islands, locale]);

  const choose = (id: string) => {
    setQuery('');
    setSearchOpen(false);
    pick(id);
    svgRef.current?.focus({ preventScroll: true });
  };

  const regionLabelOpacity = upp < 0.45 ? 0.35 : 1;
  /* loď: při plavbě tam, kde právě pluje, jinak kotví na rejdě aktuální zastávky; velikost stálá na obrazovce */
  const boatAt = activeTrail ? (boat ?? roadstead(activeTrail.id, activeTrail.stops[stop])) : null;
  const boatSize = 34 * upp;
  const viewBox = `${view.x.toFixed(2)} ${view.y.toFixed(2)} ${view.w.toFixed(2)} ${(view.w * aspect).toFixed(2)}`;
  const selRegion = sel ? regionById.get(sel.chapterId) : null;
  const total = islands.length;

  return (
    <div className="sc-page">
      <header className="atlas-page__head page-band sc-head">
        <p className="atlas-page__kicker">{locale === 'cs' ? 'Náhled · etapa 2' : 'Preview · stage 2'}</p>
        <h1 className="atlas-page__title display">{locale === 'cs' ? 'Mapa známých světů' : 'Chart of known worlds'}</h1>
        <p className="atlas-page__lead">
          {locale === 'cs'
            ? 'Každý svět je ostrov. Blízcí příbuzní leží u sebe a kraje jsou archetypy. Hloubka moře kolem ostrova je paměť světa, nezmapovaný břeh na jeho severu tajemství a kotvy jsou putování, po kterých se dá vyplout.'
            : 'Every world is an island. Close kin lie together and regions are archetypes. The depth of the sea around an island is the memory of its world, the unsurveyed shore on its north its mystery, and the anchors are journeys you can sail.'}
        </p>
      </header>

      <div className={`sc-stage${immersive ? ' is-immersive' : ''}${short ? ' is-short' : ''}`} ref={stageRef}>
      <div className="sc-bar">
        <div className="sc-tabs" role="toolbar" aria-label={uiT('filter.chapter', locale)}>
          <button type="button" className={`sc-tab${!region ? ' is-active' : ''}`} onClick={() => focusRegion(null)} aria-pressed={!region}>
            {locale === 'cs' ? 'Celá mapa' : 'Whole chart'}
          </button>
          {regions.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`sc-tab${region === r.id ? ' is-active' : ''}`}
              style={hueStyle(r.light, r.dark)}
              onClick={() => focusRegion(region === r.id ? null : r.id)}
              aria-pressed={region === r.id}
            >
              <span className="sc-tab__dot" aria-hidden="true" />
              {t(r.short ?? r.title, locale)}
            </button>
          ))}
        </div>
        <label className="sc-voyage-pick">
          <span className="sc-voyage-pick__label">{locale === 'cs' ? 'Plavba' : 'Voyage'}</span>
          <select value={voyage ?? ''} onChange={(e) => startVoyage(e.target.value || null)}>
            <option value="">{locale === 'cs' ? 'Vyber putování' : 'Choose a journey'}</option>
            {[...trails]
              .sort((a, b) => t(a.title, locale).localeCompare(t(b.title, locale), locale))
              .map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {t(tr.title, locale)}
                </option>
              ))}
          </select>
        </label>
        <button
          type="button"
          className="sc-legend-btn"
          onClick={() => {
            setLegend((v) => !v);
            setSelected(null);
          }}
          aria-expanded={legend}
          aria-controls="sc-legend"
        >
          {locale === 'cs' ? 'Legenda' : 'Legend'}
        </button>
        <button
          type="button"
          className="sc-full-btn"
          onClick={immersive ? exitImmersive : enterImmersive}
          aria-pressed={immersive}
          title={immersive ? (locale === 'cs' ? 'Zavřít celou obrazovku (Esc)' : 'Exit full screen (Esc)') : locale === 'cs' ? 'Celá obrazovka' : 'Full screen'}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            {immersive ? (
              <path d="M6 2v4H2M10 2v4h4M14 10h-4v4M2 10h4v4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            ) : (
              <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            )}
          </svg>
          <span>{immersive ? (locale === 'cs' ? 'Zavřít' : 'Close') : locale === 'cs' ? 'Celá obrazovka' : 'Full screen'}</span>
        </button>
        <div className="sc-search">
          <input
            type="search"
            value={query}
            placeholder={locale === 'cs' ? 'Najít svět' : 'Find a world'}
            aria-label={locale === 'cs' ? 'Najít svět na mapě' : 'Find a world on the chart'}
            role="combobox"
            aria-expanded={searchOpen && matches.length > 0}
            aria-controls="sc-search-list"
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && matches[0]) {
                e.preventDefault();
                choose(matches[0].id);
              } else if (e.key === 'Escape') {
                setQuery('');
                setSearchOpen(false);
              }
            }}
          />
          {searchOpen && matches.length > 0 ? (
            <ul className="sc-search__list" id="sc-search-list" role="listbox">
              {matches.map((m) => {
                const r = regionById.get(m.chapterId)!;
                return (
                  <li key={m.id} role="option" aria-selected="false">
                    <button type="button" style={hueStyle(r.light, r.dark)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(m.id)}>
                      <span className="sc-tab__dot" aria-hidden="true" />
                      <span>{t(m.title, locale)}</span>
                      <span className="sc-search__arch">{t(r.title, locale)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>

      <div className={`sc-frame${narrow ? ' is-narrow' : ''}${short ? ' is-short' : ''}${sel ? ' has-card' : ''}${activeTrail ? ' has-voyage' : ''}`} ref={wrapRef} onKeyDown={onKey}>
        <svg
          ref={svgRef}
          className="sc-svg"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="application"
          aria-label={locale === 'cs' ? `Mapa známých světů: ${total} ostrovů. Šipky posouvají, plus a minus přibližují.` : `Chart of known worlds: ${total} islands.`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={(e) => {
            const r = svgRef.current!.getBoundingClientRect();
            if (!(e.target as Element).closest('[data-island], [data-voyage]')) zoomAt(1.8, e.clientX - r.left, e.clientY - r.top);
          }}
        >
          <defs>
            <clipPath id="sc-sea">
              <rect x={38} y={38} width={CHART_W - 76} height={CHART_H - 76} />
            </clipPath>
            {/* závoj mlhy: papír uprostřed plný, do stran mizí */}
            <radialGradient id="sc-fog-veil">
              <stop offset="0" className="sc-fog__stop" stopOpacity="1" />
              <stop offset="0.55" className="sc-fog__stop" stopOpacity="0.92" />
              <stop offset="1" className="sc-fog__stop" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect className="sc-sea" x={-4000} y={-4000} width={CHART_W + 8000} height={CHART_H + 8000} />
          <rect className="sc-chart" x={0} y={0} width={CHART_W} height={CHART_H} />
          <Rhumbs rose={rose} />
          <SeaWaves waves={waves} />
          <Neatline />

          <g className={`sc-regions${focusIds ? ' is-muted' : ''}`} style={{ opacity: regionLabelOpacity }} aria-hidden="true">
            {regions.map((r) => {
              const lines = locale === 'cs' ? r.linesCs : r.linesEn;
              const active = region === r.id || selRegion?.id === r.id;
              return (
                <text
                  key={r.id}
                  className={`sc-region${active ? ' is-active' : ''}`}
                  style={{
                    ...hueStyle(r.light, r.dark),
                    fontSize: REGION_FONT,
                    letterSpacing: `${REGION_TRACK}em`,
                  }}
                  x={r.x}
                  y={r.y - ((lines.length - 1) * REGION_FONT * 1.25) / 2 + REGION_FONT * 0.36}
                >
                  {lines.map((l, k) => (
                    <tspan key={k} x={r.x} dy={k === 0 ? 0 : REGION_FONT * 1.25}>
                      {l}
                    </tspan>
                  ))}
                </text>
              );
            })}
          </g>

          <Rose at={rose} />

          <text className="sc-empty" x={empty[0]} y={empty[1]} aria-hidden="true">
            {locale === 'cs' ? 'zde budou světy' : 'here be worlds'}
          </text>

          {sel ? (
            <g className="sc-kin" style={styles.get(sel.id)} aria-hidden="true">
              {kinLines.map((l) => (
                <line key={l.id} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
          ) : null}

          <Islands
            islands={islands}
            shapes={shapes}
            styles={styles}
            focusIds={focusIds}
            selected={selected}
            hovered={hovered}
            labels={ariaLabels}
            onPick={pick}
            onHover={setHovered}
          />

          {activeTrail ? (
            <g className="sc-route" aria-hidden="true">
              {legs.map((leg, k) => (
                <path
                  key={`${leg.from}-${leg.to}`}
                  ref={(el) => {
                    legRefs.current[k] = el;
                  }}
                  d={leg.d}
                  className={k < stop ? 'is-done' : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </g>
          ) : null}

          <Harbours plan={plan} styles={styles} focusIds={focusIds} voyage={voyage} detail={upp < 0.8} titles={trailTitles} />

          {/* místa na volném moři: mořská příšera = hádanka, láhev = vzkaz z Hlubiny času */}
          {activeTrail && activeTrail.log ? (
            <g className="sc-seamarks">
              {seaMarks.map((m, k) => {
                if (!m) return null;
                const ev = activeTrail.log!.seas[k]?.event.kind ?? 'riddle';
                const here = steps[page]?.kind === 'sea' && (steps[page] as { k: number }).k === k;
                const past = page > 2 + 2 * k;
                return (
                  <g
                    key={k}
                    className={`sc-seamark sc-seamark--${ev}${here ? ' is-here' : ''}${past ? ' is-past' : ''}`}
                    transform={`translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) scale(${(upp * 1.15).toFixed(4)})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      goPage(2 + 2 * k, false);
                    }}
                    role="button"
                    aria-label={ev === 'riddle' ? (locale === 'cs' ? 'Hádanka na vlnách' : 'Riddle on the waves') : locale === 'cs' ? 'Láhev se vzkazem' : 'Message in a bottle'}
                  >
                    <circle r={15} className="sc-seamark__hit" />
                    {ev === 'riddle' ? <SeaSerpent /> : <Bottle />}
                  </g>
                );
              })}
            </g>
          ) : null}

          {activeTrail && wake.length > 1 ? (
            <path
              className="sc-wake"
              d={`M${wake.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`}
              vectorEffect="non-scaling-stroke"
              aria-hidden="true"
            />
          ) : null}

          {activeTrail && boatAt ? (
            <g
              className="sc-boat"
              aria-hidden="true"
              transform={`translate(${(boatAt[0] - boatSize / 2).toFixed(2)} ${(boatAt[1] - boatSize * 0.62).toFixed(2)}) scale(${(boatSize / 18.6).toFixed(4)})`}
            >
              <g className={`sc-boat__bob${sailing ? ' is-sailing' : ''}`}>
              <g transform={BOAT_TRANSFORM}>
                <path d={FEATHER} className="sc-boat__edge" />
                <path d={HULL} className="sc-boat__edge" />
                <path d={FEATHER} className="sc-boat__body" fillRule="evenodd" />
                <path d={HULL} className="sc-boat__body" fillRule="evenodd" />
                <g transform={WAVE_TRANSFORM}>
                  <path d={WAVE} className="sc-boat__wave" fillRule="evenodd" />
                </g>
              </g>
              </g>
            </g>
          ) : null}

          <g className="sc-names" aria-hidden="true" style={{ fontSize: nameSize }}>
            {names.map((n) => (
              <text
                key={n.i.id}
                x={n.x}
                y={n.y}
                className={`sc-name${n.strong ? ' is-strong' : ''}${focusIds && !focusIds.has(n.i.id) ? ' is-dim' : ''}`}
                style={{ strokeWidth: 3.2 * upp }}
              >
                {t(n.i.title, locale)}
              </text>
            ))}
          </g>

          {sel ? (
            <g className="sc-kin-labels" aria-hidden="true" style={{ fontSize: 10 * upp }}>
              {kinLabels.map((l) => (
                <text key={l.id} x={(l.x1 + l.x2) / 2} y={(l.y1 + l.y2) / 2 + 3.5 * upp} style={{ strokeWidth: 7 * upp }}>
                  {uiT(`compare.kinLevel${l.level}`, locale)}
                </text>
              ))}
            </g>
          ) : null}

          <g className="sc-cartouche" aria-hidden="true">
            <rect x={64} y={812} width={360} height={130} className="sc-cartouche__box" />
            <rect x={70} y={818} width={348} height={118} className="sc-cartouche__box sc-cartouche__box--in" />
            <text x={244} y={862} className="sc-cartouche__title">
              Here{' '}
              <tspan fontStyle="italic" fontWeight="500">
                Be
              </tspan>{' '}
              Worlds
            </text>
            <text x={244} y={890} className="sc-cartouche__sub">
              {locale === 'cs' ? 'Mapa známých světů' : 'Chart of known worlds'}
            </text>
            <text x={244} y={917} className="sc-cartouche__meta">
              {locale === 'cs' ? `${total} SVĚTŮ · STAV K ${stamp}` : `${total} WORLDS · AS OF ${stamp}`}
            </text>
          </g>

          <g className="sc-scale" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((k) => (
              <rect key={k} x={1290 + k * 44} y={904} width={44} height={6} className={k % 2 ? 'sc-scale__light' : 'sc-scale__dark'} />
            ))}
            <text x={1290} y={928} className="sc-scale__lab">
              {locale === 'cs' ? 'BLÍZKO' : 'NEAR'}
            </text>
            <text x={1510} y={928} className="sc-scale__lab" textAnchor="end">
              {locale === 'cs' ? 'DALEKO' : 'FAR'}
            </text>
            <text x={1290} y={892} className="sc-scale__note">
              {locale === 'cs' ? 'Poloha je přibližná, příbuznost ukazují linky.' : 'Positions are approximate; lines show kinship.'}
            </text>
          </g>
        </svg>

        <div className="sc-controls">
        <button
          type="button"
          className={`sc-full-ctl${immersive ? ' is-on' : ''}`}
          onClick={immersive ? exitImmersive : enterImmersive}
          aria-pressed={immersive}
          aria-label={immersive ? (locale === 'cs' ? 'Zavřít celou obrazovku' : 'Exit full screen') : locale === 'cs' ? 'Celá obrazovka' : 'Full screen'}
          title={immersive ? (locale === 'cs' ? 'Zavřít celou obrazovku (Esc)' : 'Exit full screen (Esc)') : locale === 'cs' ? 'Celá obrazovka (F)' : 'Full screen (F)'}
        >
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
            {immersive ? (
              <path d="M6 2v4H2M10 2v4h4M14 10h-4v4M2 10h4v4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            ) : (
              <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            )}
          </svg>
        </button>
        <div className="sc-zoom" role="group" aria-label={locale === 'cs' ? 'Přiblížení' : 'Zoom'}>
          <button type="button" onClick={() => zoomAt(1.5, size.w / 2, size.h / 2)} aria-label={locale === 'cs' ? 'Přiblížit' : 'Zoom in'}>
            +
          </button>
          <button type="button" onClick={() => zoomAt(1 / 1.5, size.w / 2, size.h / 2)} aria-label={locale === 'cs' ? 'Oddálit' : 'Zoom out'}>
            −
          </button>
          <button
            type="button"
            onClick={() => focusRegion(null)}
            aria-label={locale === 'cs' ? 'Celá mapa' : 'Whole chart'}
            title={locale === 'cs' ? 'Celá mapa' : 'Whole chart'}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M8 1v3M8 12v3M1 8h3M12 8h3" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>
        </div>

        {rotateHint ? (
          <div className="sc-rotate" role="status">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <rect x="7" y="3" width="10" height="18" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M3 13a9 9 0 0 0 7 8M21 11a9 9 0 0 0-7-8" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 19.4l0 1.8 1.8-.6M14 4.6l0-1.8-1.8.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span>{locale === 'cs' ? 'Mapa je širší než telefon. Zkus ho otočit na šířku.' : 'The chart is wider than your phone. Try turning it sideways.'}</span>
            <button type="button" onClick={dismissRotate} aria-label={locale === 'cs' ? 'Zavřít' : 'Close'}>
              ×
            </button>
          </div>
        ) : null}

        {!touched ? (
          <p className="sc-hint" aria-hidden="true">
            {coarse
              ? locale === 'cs'
                ? 'Táhni prstem · roztáhni dvěma prsty · klepni na ostrov'
                : 'Drag · pinch to zoom · tap an island'
              : locale === 'cs'
                ? 'Táhni pro posun · kolečkem přibližuj · klikni na ostrov · F celá obrazovka'
                : 'Drag to pan · wheel to zoom · click an island · F full screen'}
          </p>
        ) : null}

        {activeTrail ? (
          <aside className={`sc-log${sel ? ' is-behind' : ''}`} aria-label={locale === 'cs' ? 'Lodní deník' : 'Ship’s log'}>
            <header className="sc-log__head">
              <p className="sc-log__kicker">
                {locale === 'cs' ? 'Lodní deník' : 'Ship’s log'} · {locale === 'cs' ? 'plavba po putování' : 'voyage along a journey'}
              </p>
              <button type="button" className="sc-log__close" onClick={() => startVoyage(null)} aria-label={locale === 'cs' ? 'Ukončit plavbu' : 'End the voyage'}>
                ×
              </button>
            </header>
            <ol className="sc-log__route" aria-label={locale === 'cs' ? 'Zastávky plavby' : 'Stops of the voyage'}>
              {activeTrail.stops.map((id, k) => {
                const isl = byId.get(id);
                if (!isl) return null;
                const r = regionById.get(isl.chapterId)!;
                const cur = steps[page];
                const here = cur?.kind === 'stop' && cur.k === k;
                const done = page > 1 + 2 * k || cur?.kind === 'epilog';
                return (
                  <li key={id} style={hueStyle(r.light, r.dark)} className={`${here ? 'is-here' : ''}${done ? ' is-done' : ''}`}>
                    <button type="button" onClick={() => goStop(k)} aria-current={here ? 'step' : undefined} title={t(isl.title, locale)}>
                      <span className="sc-log__dot" aria-hidden="true" />
                      <span className="sc-visually-hidden">{t(isl.title, locale)}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="sc-log__page" key={`${activeTrail.id}-${page}`} aria-live="polite">
              <LogPage
                trail={activeTrail}
                step={steps[page] ?? { kind: 'prolog' }}
                byId={byId}
                regionById={regionById}
                base={base}
                locale={locale}
              />
            </div>
            <nav className="sc-log__nav">
              <button
                type="button"
                className="sc-log__prev"
                onClick={() => goPage(page - 1, false)}
                disabled={page === 0}
                aria-label={locale === 'cs' ? 'Předchozí zápis' : 'Previous entry'}
              >
                ‹
              </button>
              <span className="sc-log__count">
                {page + 1} / {steps.length}
              </span>
              <button
                type="button"
                className="sc-log__next"
                onClick={() => (page >= steps.length - 1 ? goPage(0, false) : goPage(page + 1))}
                disabled={sailing}
              >
                {(() => {
                  const cur = steps[page];
                  const cs = locale === 'cs';
                  if (!cur || cur.kind === 'prolog') return cs ? 'Vyplout' : 'Set sail';
                  if (cur.kind === 'epilog') return cs ? 'Vyplout znovu' : 'Sail again';
                  if (cur.kind === 'stop' && cur.k === activeTrail.stops.length - 1) return cs ? 'Přistát' : 'Make landfall';
                  return cs ? 'Plout dál' : 'Sail on';
                })()}{' '}
                <span aria-hidden="true">{page >= steps.length - 1 ? '↺' : '→'}</span>
              </button>
            </nav>
          </aside>
        ) : null}

        {legend ? (
          <div className="sc-legend" id="sc-legend">
            <p className="sc-legend__head">
              {locale === 'cs' ? 'Jak mapu číst' : 'How to read the chart'}
              <button type="button" onClick={() => setLegend(false)} aria-label={locale === 'cs' ? 'Zavřít legendu' : 'Close the legend'}>
                ×
              </button>
            </p>
            <dl className="sc-legend__body">
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <ellipse cx="9" cy="10" rx="4" ry="3" className="lg-land" />
                    <ellipse cx="25" cy="10" rx="7.5" ry="6" className="lg-land" />
                  </svg>
                </dt>
                <dd>
                  {locale === 'cs'
                    ? 'Velikost ostrova: prostorový dosah světa, od jediného místa po galaxii. Souostroví je svět o více rovinách.'
                    : 'Island size: the reach of the world, from a single place to a galaxy. An archipelago is a world of many planes.'}
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <ellipse cx="17" cy="10" rx="5" ry="3.4" className="lg-land" />
                    {[0, 1, 2, 3].map((k) => (
                      <ellipse key={k} cx="17" cy="10" rx={7.4 + k * 2.4} ry={5 + k * 1.5} className="lg-depth" style={{ opacity: 0.6 - k * 0.12 }} />
                    ))}
                  </svg>
                </dt>
                <dd>
                  {locale === 'cs'
                    ? 'Linky hloubky: paměť světa. Jedna linka za každý řád let, takže tisíc let má čtyři linky a miliarda deset. '
                    : 'Depth lines: the memory of the world. One line per order of magnitude, so a thousand years has four lines and a billion ten. '}
                  <a href={withBase(base, '/hlubina-casu/')}>{locale === 'cs' ? 'Hlubina času' : 'Deep time'} →</a>
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <ellipse cx="17" cy="10" rx="5" ry="3.4" className="lg-land" />
                    <ellipse cx="17" cy="10" rx="11" ry="7" className="lg-myth" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Tečkovaná linka: mýtický čas, dějiny bez letopočtu.' : 'Dotted line: mythic time, history without dates.'}</dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <path d="M5.5 11.5C5.5 15.5 10.6 17.6 17 17.6S28.5 15.5 28.5 11.5" className="lg-shore" />
                    <path d="M5.5 11.5C5.5 6 10.6 3.4 17 3.4S28.5 6 28.5 11.5" className="lg-myth" />
                  </svg>
                </dt>
                <dd>
                  {locale === 'cs'
                    ? 'Nezmapovaný břeh na severu ostrova: hlavní tajemství. Pobřeží tam mapa jen tečkuje. Největší kus chybí, kde odpověď zamkli tvůrci, menší, kde čeká na pokračování, nejmenší, kde je otevřená výkladu. '
                    : 'The unsurveyed shore on the north of an island: the ultimate mystery. There the chart only dots the coast. The largest piece is missing where the makers locked the answer, a smaller one where it awaits a sequel, the smallest where it is open to interpretation. '}
                  <a href={withBase(base, '/galerie-triad/#hlavni-tajemstvi')}>{uiT('card.ultimateMystery', locale)} →</a>
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="-17 -10 34 20" aria-hidden="true">
                    <path d={ANCHOR} className="lg-anchor" transform="scale(1.5)" />
                  </svg>
                </dt>
                <dd>
                  {locale === 'cs'
                    ? 'Kotva: putování, které světem prochází. Klikni na ni a vypluješ po jeho trase.'
                    : 'Anchor: a journey that passes through the world. Click it to sail its route.'}
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <path d="M2 14C10 2 22 18 32 6" className="lg-route" />
                  </svg>
                </dt>
                <dd>
                  {locale === 'cs' ? 'Zlatá trasa: plavba po putování od přístavu k přístavu.' : 'Golden route: a voyage along a journey, from harbour to harbour.'}
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <path d="M2 10H32" className="lg-kin" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Čárkovaná linka: tři nejbližší příbuzní vybraného ostrova.' : 'Dashed line: the three closest kin of the selected island.'}</dd>
              </div>
            </dl>
          </div>
        ) : null}

        {sel && selRegion ? (
          <aside className="sc-card" style={hueStyle(selRegion.light, selRegion.dark)} aria-live="polite">
            <button type="button" className="sc-card__close" onClick={deselect} aria-label={locale === 'cs' ? 'Zavřít' : 'Close'}>
              ×
            </button>
            <p className="sc-card__kicker">
              {t(selRegion.title, locale)} · {t(sel.genre, locale)}
            </p>
            <h2 className="sc-card__title">{t(sel.title, locale)}</h2>
            <p className="sc-card__core">{t(sel.core, locale)}</p>
            <div className="sc-card__sec sc-card__sec--kin">
              <h3 className="sc-card__h">{locale === 'cs' ? 'Nejbližší příbuzní' : 'Closest kin'}</h3>
              <ul className="sc-card__kin">
                {sel.kin.map((k) => {
                  const o = byId.get(k.id);
                  if (!o) return null;
                  const r = regionById.get(o.chapterId)!;
                  return (
                    <li key={k.id} style={hueStyle(r.light, r.dark)}>
                      <button type="button" onClick={() => pick(k.id)}>
                        <span className="sc-tab__dot" aria-hidden="true" />
                        <span className="sc-card__kin-name">{t(o.title, locale)}</span>
                        <span className="sc-card__kin-level">{uiT(`compare.kinLevel${k.level}`, locale)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <dl className="sc-card__facts">
              <div>
                <dt>{locale === 'cs' ? 'Paměť světa' : 'Memory of the world'}</dt>
                <dd>
                  {[sel.memory ? t(sel.memory, locale) : null, sel.myth ? (locale === 'cs' ? 'mýtický čas' : 'mythic time') : null].filter(Boolean).join(' · ') ||
                    (locale === 'cs' ? 'bez letopočtu' : 'undated')}
                </dd>
              </div>
              {sel.mystery?.kind && sel.mystery.holder ? (
                <div>
                  <dt>{uiT('card.ultimateMystery', locale)}</dt>
                  <dd>
                    {t(sel.mystery.kind, locale)} · {t(sel.mystery.holder, locale).toLocaleLowerCase(locale)}
                  </dd>
                </div>
              ) : null}
            </dl>
            {sel.trails.length ? (
              <div className="sc-card__sec sc-card__sec--trails">
                <h3 className="sc-card__h">{locale === 'cs' ? 'Putování, která tudy vedou' : 'Journeys passing through'}</h3>
                <ul className="sc-card__trails">
                  {sel.trails.map((id) => (
                    <li key={id}>
                      <button type="button" className={voyage === id ? 'is-on' : undefined} onClick={() => startVoyage(id)}>
                        <svg viewBox="-5 -6 10 12" width="11" height="13" aria-hidden="true">
                          <path d={ANCHOR} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
                        </svg>
                        <span>{trailTitles[id]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <a className="sc-card__go" href={withBase(base, `/worlds/${sel.id}/`)}>
              {locale === 'cs' ? 'Prozkoumat svět' : 'Explore the world'} <span aria-hidden="true">→</span>
            </a>
          </aside>
        ) : null}
      </div>
      </div>

      <section className="sc-list" aria-labelledby="sc-list-title">
        <h2 id="sc-list-title" className="sc-list__title">
          {locale === 'cs' ? 'Ostrovy podle krajů' : 'Islands by region'}
        </h2>
        <div className="sc-list__grid">
          {regions.map((r) => (
            <div key={r.id} className="sc-list__group" style={hueStyle(r.light, r.dark)}>
              <h3>
                {t(r.title, locale)} <span>{r.count}</span>
              </h3>
              <ul>
                {islands
                  .filter((i) => i.chapterId === r.id)
                  .sort((a, b) => t(a.title, locale).localeCompare(t(b.title, locale), 'cs'))
                  .map((i) => (
                    <li key={i.id}>
                      <button
                        type="button"
                        onClick={() => {
                          pick(i.id);
                          wrapRef.current?.scrollIntoView({
                            behavior: reduced() ? 'auto' : 'smooth',
                            block: 'center',
                          });
                        }}
                      >
                        {t(i.title, locale)}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

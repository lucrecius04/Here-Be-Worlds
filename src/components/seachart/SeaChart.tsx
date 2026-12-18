/**
 * Moře světů (do 2026-11-29 pracovně Mapa známých světů): každý svět je ostrov, kraje jsou archetypy.
 * Kolem ostrova: linky hloubky = paměť světa, tečkovaná linka = mýtický čas, bílé místo s tečkovaným
 * pobřežím na severu = hlavní tajemství,
 * kotvy = putování. Putování se dá proplout jako plavba (zlatá trasa mezi přístavy, `?plavba=<slug>`).
 * Kresba je SVG v jednotkách mapy (1600 × 1000). Vrstvy se kreslí o kus větší, než je rám, a při posunu a přibližování
 * se jen přesouvají a zvětšují jako hotový obraz (CSS transform); nově se překreslí, až když pohled vyjede z vykreslené
 * plochy, hodně se změní měřítko, nebo se pohyb zastaví. Dřív se měnil viewBox v každém snímku a telefon to nestíhal.
 * Jména ostrovů mají stálou velikost na obrazovce a ukazují se jen ta, která se nepřekrývají
 * (přednost má vybraný ostrov, jeho příbuzní, nejznámější světy a velké ostrovy).
 * Ovládání: tah myší nebo prstem, kolečko / dva prsty, tlačítka + − ⤢, šipky, + − 0, Esc.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState , type ReactNode } from 'react';
import ViewLead from '../i18n/ViewLead';
import { flushSync } from 'react-dom';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { CHART_W, CHART_H, beaconSpot, buoySpot, harbourPlan, islandShape, REGION_FONT, REGION_TRACK, voyageLegs, waterRings } from '../../lib/sea-chart';
import type { FogSpec, Harbour, IslandShape } from '../../lib/sea-chart';
import { CLIMATES, LENSES, LENS_GROUPS, LENS_HUES, ORDERS, isLens } from '../../lib/sea-signs';

import type { Climate, Landmark, LensId, Order } from '../../lib/sea-signs';
import { LensIcon, LensKey, LensMarks, LensNote, lensGroups, lensValues } from './lenses';
import type { Legend, WreckMark } from './lenses';
import { LegendHits, LegendMarks, TalePanel, WreckHits, WreckMarks, WreckNote, WRECK_PX } from './depths';
import { CREATURE_NAMES, CreatureGlyph } from './glyphs';
import { FxLayer } from './fx/FxLayer';
import type { FxFlow, FxFrame, FxIsland, FxLens } from './fx/FxLayer';
import { windingPath } from '../../lib/sky';
import '../../styles/sea-chart.css';
import { BOAT_TRANSFORM, FEATHER, HULL, OPEN_RING, WAVE, WAVE_TRANSFORM } from '../../lib/brand-mark';
import type { ScenePage, VoyageScript } from '../../lib/voyage-scenes';
import { dbg, dbgAnim } from './debug';
import { BEACON_PX, BeaconLight, LANTERN, LighthouseGlyph, SeaReveal } from './Beacon';
import { SeaLife } from './SeaLife';
import { BuoyGlyph, ChartingFog, ChartingMark, ChartingNote, EMERGE_MS, revealDate, type ChartingIsle } from './Charting';
import { featuredWorldIndex } from '../../lib/calendar';
import { DebugPanel } from './DebugPanel';
import VoyagePicker, { GuideRose } from './VoyagePicker';
import LensPicker from './LensPicker';
import { axisPoleLabel } from '../discovery/MiniAxes';
import axesMeta from '../../../data/meta/axes.json';
import type { TrailImage } from '../../lib/trail-images';
import { worldPath } from '../../lib/paths';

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
  /** Mlha: velikost z Poznatelnosti a kdo mezeru drží. */
  fog: FogSpec | null;
  /** Poznatelnost 0–4 (slovo v deníku). */
  known: number;
  mystery: {
    id: string;
    kind: LocalizedString | null;
    holder: LocalizedString | null;
    /** Hlavní tajemství z triády (autorský text, beze změny). */
    question: LocalizedString;
  } | null;
  /** Počasí z Vyhlídky (2026-12-03) a Vyhlídka 0–4; nálady slovy zůstávají v kartě. */
  climate: Climate | null;
  hope: number;
  mood: { main: LocalizedString; second: LocalizedString | null };
  /** Dominanta z původu moci. */
  landmark: Landmark | null;
  power: LocalizedString;
  powerSub?: LocalizedString | null;
  /** Klíčoví aktéři ze spisu světa (oddělení „ · “): kdo moc drží. */
  actors?: LocalizedString;
  /** Řád společnosti (pohled Řád) a jeho upřesnění ze spisu. */
  order: Order | null;
  orderSub?: LocalizedString | null;
  /** Úskalí (Morálka): počet a stupeň 0–4. */
  reefs: number;
  moral: number;
  /** Bludný kompas (Realita): stupeň 0–4 a odchylka střelky ve stupních. */
  real: number;
  deviation: number;
  /** Témata (proudy). */
  themes: string[];
  /** Putování, která světem procházejí. */
  trails: string[];
  /** Vraky a příšery (doplní se z props `wrecks` a `legends`). */
  wrecks: WreckMark[];
  legends: string[];
};

type Trail = {
  id: string;
  slug: string;
  title: LocalizedString;
  question: LocalizedString;
  minutes: number | null;
  /** Světy v pořadí plavby. */
  stops: string[];
  /** Kresby putování (vinětky v deníku). */
  images: TrailImage[];
  /**
   * Adresa scénáře plavby (schválený scénář, src/lib/sea-voyages.ts); bez něj putování na Moři plout nejde.
   * Scénář se stáhne až po vyplutí (2026-12-04) a pak je v `script`.
   */
  scriptUrl: string | null;
  script?: VoyageScript | null;
  /** Neschválený scénář: jen s ?navrh v adrese (náhled pro majitele), loď pak pluje v jeho pořadí. */
  draft?: { stops: string[]; scriptUrl: string } | null;
  /** Úvodní plavba „Jak plout po Moři“: průvodce mapou bez eseje (není v rejstříku plaveb ani v kotvách). */
  intro?: boolean;
};

/**
 * Důkaz v deníku: souřadnice, kterou scéna dokládá, jako stupnice 1–5 s póly a kosočtverci ostrovů scény v barvě
 * archetypu (víc světů = kosočtverce, stejný jazyk jako Srovnání; 2026-12-03, majitel: pruh bez hodnot nezapadal).
 */
function SceneMeasure({
  measure,
  byId,
  regionById,
  locale,
}: {
  measure: NonNullable<ScenePage['measure']>;
  byId: Map<string, Island>;
  regionById: Map<string, Region>;
  locale: 'cs' | 'en';
}) {
  const meta = axesMeta.axes.find((a) => a.id === measure.axis);
  if (!meta) return null;
  const name = uiT(`map.name${measure.axis.charAt(0).toUpperCase()}${measure.axis.slice(1)}`, locale);
  const x = (v: number) => 10 + (v - 1) * 45;
  const stack: Record<number, number> = {};
  const marks = Object.entries(measure.values).map(([id, v]) => {
    const k = (stack[v] = (stack[v] ?? -1) + 1);
    const r = regionById.get(byId.get(id)?.chapterId ?? '');
    return { id, v, k, style: r ? hueStyle(r.light, r.dark) : undefined };
  });
  const tall = Math.max(0, ...marks.map((m) => m.k));
  const base = 16 + tall * 12;
  return (
    <div className="sc-scene__measure">
      <p className="sc-scene__measure-name">{cs(locale) ? `Souřadnice · ${name}` : `Coordinate · ${name}`}</p>
      <div className="sc-scene__measure-row">
        <span>{axisPoleLabel(meta, 'left', locale)}</span>
        <svg viewBox={`0 0 200 ${base + 17}`} role="img" aria-label={`${name}: ${marks.map((m) => `${t(byId.get(m.id)?.title ?? { en: m.id }, locale)} ${m.v}`).join(', ')}`}>
          <line x1={x(1)} x2={x(5)} y1={base} y2={base} className="sc-scene__measure-axis" />
          {[1, 2, 3, 4, 5].map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1={base - 3} y2={base + 3} className="sc-scene__measure-axis" />
              <text x={x(v)} y={base + 15} className="sc-scene__measure-num">
                {v}
              </text>
            </g>
          ))}
          {marks.map((m) => (
            <path key={m.id} style={m.style} className="sc-scene__measure-mark" d={`M${x(m.v)} ${base - 13 - m.k * 12}l6 6l-6 6l-6-6Z`}>
              <title>{t(byId.get(m.id)?.title ?? { en: m.id }, locale)}</title>
            </path>
          ))}
        </svg>
        <span>{axisPoleLabel(meta, 'right', locale)}</span>
      </div>
    </div>
  );
}
const cs = (locale: 'cs' | 'en') => locale === 'cs';

/** Navazující plavby (2026-12-03): putování, která vedou přes přístav, kde plavba skončila; nejdřív ta, která
 *  z něj vyplouvají, pak ta, kde je blíž začátku. Nejvýš tři. */
function onwardTrails(trail: Trail, all: Trail[]): Trail[] {
  const port = trail.stops[trail.stops.length - 1];
  return all
    .filter((tr) => tr.id !== trail.id && tr.scriptUrl && tr.stops.includes(port))
    .sort((a, b) => a.stops.indexOf(port) - b.stops.indexOf(port) || a.stops.length - b.stops.length)
    .slice(0, 3);
}

/** Počasí podle stupně Vyhlídky (barva dílku v důkazu). */
const CLIMATES_BY_OUTLOOK: Record<number, string> = Object.fromEntries(CLIMATES.map((c) => [c.outlook, c.id]));

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

type Region = {
  id: string;
  title: LocalizedString;
  short?: LocalizedString;
  linesCs: string[];
  linesEn: string[];
  /** Jméno kraje po oblouku ve volné vodě (2026-12-03), pro každý jazyk zvlášť. */
  x: number;
  y: number;
  light: string;
  dark: string;
  count: number;
};

type Theme = { slug: string; label: LocalizedString; count: number; /** adresa stránky tématu (`/temata/<page>/`) */ page?: string };

type Props = {
  base: string;
  islands: Array<Omit<Island, 'wrecks' | 'legends'>>;
  regions: Region[];
  trails: Trail[];
  /** Úvodní plavba „Jak plout po Moři“ (průvodce mapou), nebo null. */
  intro: Trail | null;
  /** Témata pro mořské proudy (sdílí je aspoň tři ostrovy). */
  themes: Theme[];
  rose: [number, number];
  empty: [number, number];
  /** Drobné vlnky na volném moři. */
  waves: Array<[number, number]>;
  stamp: string;
  /** Pořadí publikovaných světů jako na titulní straně (z něj se počítá Svět dne = maják). */
  daily: string[];
  /** Vraky u ostrovů (pohled Vraky). */
  wrecks: Record<string, WreckMark[]>;
  /** Příšery (pohled Příšery); neschválené jen s ?navrh v adrese. */
  legends: Legend[];
  /** Ostrov, který právě mapujeme: příští svět k odkrytí (obrys bez jména), nebo null. */
  charting: ChartingIsle | null;
  /** Nově zmapované ostrovy (odkryté v posledních dnech): bóje a vynoření při první návštěvě. */
  fresh: string[];
  /** Náhled obojího pro majitele (?navrh), dokud nic nečeká na odkrytí. */
  preview: { charting: ChartingIsle; fresh: string[] } | null;
};

type View = { x: number; y: number; w: number };
/** Vykreslený výřez vrstev SVG: levý horní roh, jednotek mapy na pixel a pro jaký rám a které „usazení“ vznikl. */
/** Vykreslená vrstva: počátek a měřítko (jednotek mapy na pixel), rozměr v pixelech; `full` = celá dosažitelná mapa. */
type Drawn = { x: number; y: number; u: number; w: number; h: number; sw: number; sh: number; settled: number; full: boolean; over: number; flight?: number };
/** Přelet kamery: obdélník mapy, přes který kamera poletí, a měřítko vrstvy, která ho celý pokryje. */
type Flight = { id: number; x0: number; y0: number; x1: number; y1: number; u: number };
/** O kolik je vykreslená vrstva větší než rám (okraj na každé straně je čtvrtina rámu). */
const OVERSCAN = 1.5;
/** Na dotykovém displeji větší okraj: prst táhne mapu rychleji a dál, překreslení vrstev se tak ozve méně často. */
const OVERSCAN_TOUCH = 1.8;
/** Největší strana vrstvy (CSS px), do které se ještě kreslí celá mapa najednou. */
const FULL_LAYER_MAX = 4096;
/** Rychlé přibližování: aspoň tolik změny měřítka (ln) za `ZOOM_RATE_MS`, zhruba dva zářezy kolečka. */
const ZOOM_FAST_LN = 0.3;
const ZOOM_RATE_MS = 150;
/** Jak dlouho po posledním rychlém kroku se vrstva ještě neobnovuje (mezitím přijde naostření po zastavení). */
const ZOOM_LOOSE_MS = 420;
/** Kolikrát smí být vrstva při rychlém přibližování zvětšená (jinak 2×): hotový obraz se jen zvětšuje a je
 *  neostrý, dokud se po zastavení nenaostří. Zmenšená smí být vždy nejvýš na polovinu (jinak se tenké linky
 *  při zmenšování třpytí). Kreslit vrstvu předem hruběji (pro oddalování) nejde: prohlížeč ji vždy vyrastruje
 *  aspoň v měřítku obrazovky, hrubší vrstva by tedy jen stála víc paměti. */
const ZOOM_LOOSE_UP = 6;

/** Šířka pohledu (jednotky mapy) na zastávce plavby. */
const STOP_W = 560;
/** Kotva přístavu, kreslená kolem počátku (výška zhruba 9 jednotek). */
const ANCHOR = 'M0 -4.6a1.3 1.3 0 1 0 0 2.6a1.3 1.3 0 1 0 0 -2.6M0 -2V4.4M-2.5 -0.6H2.5M-3.9 1.3C-3.6 3.4 -1.9 4.4 0 4.4C1.9 4.4 3.6 3.4 3.9 1.3';

const MIN_W = 240;
/** Kolik stolu smí vykouknout za okrajem archu u přiblížené mapy (jednotky mapy). */
const EDGE = 8;
const NAME_PX = 12.5;
const EASE = (k: number) => 1 - (1 - k) ** 3;
/** Pomalý přelet plavby: plynulý rozjezd i dojezd (kamera na detail najede a oddálí se pomalu). */
const EASE_SLOW = (k: number) => (1 - Math.cos(Math.PI * k)) / 2;
/** Délka pomalého přeletu podle toho, o kolik se mění přiblížení a jak daleko kamera letí. */
const slowFlight = (from: View, to: View) => {
  const zoom = Math.abs(Math.log2(to.w / from.w));
  const dist = Math.hypot(to.x + to.w / 2 - (from.x + from.w / 2), to.y - from.y) / Math.max(from.w, to.w);
  return Math.round(Math.min(3400, 1500 + zoom * 650 + Math.min(dist, 2) * 450));
};

/** Klíče nálad ostrova (hlavní a vedlejší) pro zvýraznění z hledání: anglický název malými písmeny. */
const moodKeys = (i: { mood: { main: LocalizedString; second: LocalizedString | null } }) =>
  moodParts(i).map((m) => m.en.toLowerCase());

/** Hlavní a vedlejší nálady ostrova; vedlejší mohou být dvě („Melancholie, Strach“). */
function moodParts(i: { mood: { main: LocalizedString; second: LocalizedString | null } }): LocalizedString[] {
  const out: LocalizedString[] = [i.mood.main];
  if (i.mood.second) {
    const en = i.mood.second.en.split(',');
    const cs = (i.mood.second.cs ?? i.mood.second.en).split(',');
    en.forEach((e, k) => out.push({ en: e.trim(), cs: (cs[k] ?? e).trim() }));
  }
  return out;
}

const fold = (s: string) => s.toLocaleLowerCase('cs').normalize('NFD').replace(/[̀-ͯ]/g, '');

export function hueStyle(light: string, dark: string): CSSProperties {
  return { '--hue-l': light, '--hue-d': dark } as CSSProperties;
}

/* ---------- Ozdoby mapy (neměnné, kreslí se jednou) ---------- */

/** Rám mapy: dvojitá linka a mezi ní střídavé dílky jako na ryté námořní mapě. */
export const Neatline = memo(function Neatline() {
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
export const Rhumbs = memo(function Rhumbs({ rose }: { rose: [number, number] }) {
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

/** Růžice: šestnáct cípů kolem čepu střelky. */
export const Rose = memo(function Rose({ at }: { at: [number, number] }) {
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
      {/* čep střelky jako na starých růžicích (znak atlasu tu nebyl: nesouměrný v souměrném kruhu, majitel 2026-11-29) */}
      <circle cx={cx} cy={cy} r={17} className="sc-rose__pivot" />
      <circle cx={cx} cy={cy} r={12.5} className="sc-rose__pivot sc-rose__pivot--inner" />
      <circle cx={cx} cy={cy} r={3.2} className="sc-rose__pin" />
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
  /** Pohled obarvil ostrovy barvou hodnoty (místo barvy archetypu). */
  toned?: boolean;
  focusIds: Set<string> | null;
  selected: string | null;
  hovered: string | null;
  labels: Record<string, string>;
  onPick: (id: string) => void;
  onHover: (id: string | null) => void;
  /** Nově zmapované ostrovy, které se teprve vynoří (leží v mlze), a zda už se vynořují. */
  emerging?: Set<string>;
  rising?: boolean;
  /** Pohled Vraky: linky hloubky, na kterých leží vrak (ostrov → linka → barva pásma stáří). */
  wreckLines?: Map<string, Map<number, CSSProperties>> | null;
  /** Nehybná mapa (plakát): ostrovy nejsou ovládací prvky ani zastávky tabulátoru (audit Astra M-103). */
  still?: boolean;
};

/* Základní mapa je čistá: ostrov, linky hloubky a mýtický čas. Všechno ostatní (počasí, dominanta, tajemství,
   vody, kompas) patří pohledům a kreslí se ve vrchní vrstvě (`LensMarks`). */
export const Islands = memo(function Islands({ islands, shapes, styles, toned, focusIds, selected, hovered, labels, onPick, onHover, emerging, rising, wreckLines, still }: IslandsProps) {
  const dimmed = (id: string) => (focusIds ? !focusIds.has(id) : false);
  const em = (id: string) => (emerging?.has(id) ? (rising ? ' is-emerging is-rising' : ' is-emerging') : '');
  // Moře mělčích ostrovů se kreslí přes moře hlubších, takže se linky sousedů nekříží.
  const seaOrder = useMemo(() => [...islands].sort((a, b) => b.depth - a.depth || (b.myth ? 1 : 0) - (a.myth ? 1 : 0)), [islands]);
  return (
    <>
      <g className="sc-seas" aria-hidden="true">
        {seaOrder.map((i) => {
          const sh = shapes.get(i.id)!;
          if (!sh.depths.length && !sh.myth) return null;
          return (
            <g key={i.id} className={`sc-sea-of${dimmed(i.id) ? ' is-dim' : ''}${em(i.id)}`} style={styles.get(i.id)}>
              {/* od nejvzdálenější linky k pobřeží: výplň v barvě papíru spojí linky souostroví do jednoho obrysu */}
              {sh.myth ? (
                <path d={sh.myth} className={`sc-water sc-water--myth${wreckLines?.get(i.id)?.has(-1) ? ' is-wreck' : ''}`} style={wreckLines?.get(i.id)?.get(-1)} />
              ) : null}
              {sh.depths
                .map((d, k) => {
                  const w = wreckLines?.get(i.id)?.get(k);
                  return <path key={k} d={d} className={`sc-water${w ? ' is-wreck' : ''}`} style={{ '--k': k, ...w } as CSSProperties} />;
                })
                .reverse()}
            </g>
          );
        })}
      </g>
      <g className="sc-islands">
        {islands.map((i) => {
          const sh = shapes.get(i.id)!;
          const cls = ['sc-island', toned && styles.has(i.id) ? 'is-toned' : '', dimmed(i.id) ? 'is-dim' : '', selected === i.id ? 'is-selected' : '', hovered === i.id ? 'is-hover' : ''].join(' ') + em(i.id);
          return (
            <g
              key={i.id}
              className={cls}
              style={styles.get(i.id)}
              tabIndex={still ? undefined : 0}
              role={still ? undefined : 'button'}
              aria-label={still ? undefined : labels[i.id]}
              aria-pressed={still ? undefined : selected === i.id}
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
              {/* vržený stín na moře na jihovýchod (tři vrstvy do ztracena); jinak ostrov kreslený jako dřív.
                  Stín a obrys stínu pobřeží jen opakují (<use>) cestu z <defs> (2026-12-16: stránka měla každé pobřeží
                  pětkrát, přes 650 kB HTML); barvu a tah dědí z <use>, cesta v defs žádné nemá */}
              <defs>
                <path id={`sc-coast-${i.id}`} d={sh.coast} />
              </defs>
              <use href={`#sc-coast-${i.id}`} className="sc-cast" transform="translate(8 10.5)" />
              <use href={`#sc-coast-${i.id}`} className="sc-cast" transform="translate(5.2 6.8)" />
              <use href={`#sc-coast-${i.id}`} className="sc-cast" transform="translate(2.6 3.4)" />
              <use href={`#sc-coast-${i.id}`} className="sc-shade" transform="translate(0.9 1.1)" />
              {/* pevnina sama zůstává cestou: má tah stálé tloušťky (vector-effect se do <use> nedědí) */}
              <path d={sh.coast} className="sc-land" />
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

/* ---------- Proudy ---------- */

/** Šipka proudu: poloha a směr (stupně). */
type Flow = { x: number; y: number; a: number };

/** Šipky podél dráhy po `step` jednotkách, volitelně posunuté do strany (`side`). */
function flowAlong(el: SVGPathElement | null, step: number, side = 0, margin = 8): Flow[] {
  if (!el) return [];
  const L = el.getTotalLength();
  const out: Flow[] = [];
  for (let s = margin; s < L - margin; s += step) {
    const p = el.getPointAtLength(s);
    const q = el.getPointAtLength(Math.min(L, s + 1.5));
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const len = Math.hypot(dx, dy) || 1;
    out.push({
      x: Math.round((p.x - (dy / len) * side) * 10) / 10,
      y: Math.round((p.y + (dx / len) * side) * 10) / 10,
      a: Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
    });
  }
  return out;
}

/** Šipky proudu: rytý tvar „⟩“, rozsvěcují se jedna po druhé po směru proudu. */
function FlowMarks({ flows, size, className }: { flows: Flow[]; size: number; className: string }) {
  return (
    <g className={className} aria-hidden="true">
      {flows.map((f, k) => (
        <path
          key={k}
          d="M-2.2-2.4L1.4 0L-2.2 2.4"
          transform={`translate(${f.x} ${f.y}) rotate(${f.a}) scale(${size.toFixed(3)})`}
          style={{ animationDelay: `${((k * 0.22) % 2.2).toFixed(2)}s` }}
        />
      ))}
    </g>
  );
}

/* ---------- Hlavní komponenta ---------- */

/** Drobné vlnky na volném moři: rytecké obloučky, které se pomalu pohupují (při omezeném pohybu stojí).
    Každá ze tří sad je vlastní SVG ve vlastní vrstvě prohlížeče a pohyb dělá jen skladatel (transform a průhlednost
    celé vrstvy), takže vlnky nikdy nepřekreslují mapu pod sebou. Dřív byly uvnitř základní SVG a každý krok
    pohupování překreslil celou vrstvu mapy (na telefonu zadrhnutí asi jednou za sekundu). */
const SeaWaves = memo(function SeaWaves({ waves, viewBox }: { waves: Array<[number, number]>; viewBox: string }) {
  return (
    <>
      {/* sady mají různé tempo (moře je nepravidelné); každá pátá vlnka je delší */}
      {[0, 1, 2].map((set) => (
        <svg
          key={set}
          className="sc-waves__set"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
          style={{ animationDelay: `${-(set * 1.9).toFixed(2)}s`, animationDuration: `${[4.6, 6.4, 8.8][set]}s` }}
        >
          {waves.map(([x, y], k) =>
            k % 3 === set ? (
              <path key={k} d={k % 5 === 0 ? `M${x - 15.75} ${y}q2.25 -2.6 4.5 0t4.5 0t4.5 0t4.5 0t4.5 0t4.5 0t4.5 0` : `M${x - 9} ${y}q2.25 -2.6 4.5 0t4.5 0t4.5 0t4.5 0`} />
            ) : null,
          )}
        </svg>
      ))}
    </>
  );
});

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

/** Hodnota souřadnice jednoho světa v kartě ostrova: slovo a pětidílný pruh se zvýrazněným dílkem (jako na spisu). */
function HubBar({ value, words }: { value: number; words: string[] }) {
  return (
    <span className="sc-hubbar">
      <span className="sc-hubbar__cells" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((k) => (
          <i key={k} className={k === value ? 'is-on' : undefined} />
        ))}
      </span>
      <span>{words[value]}</span>
    </span>
  );
}

const HOPE_WORDS: Record<'cs' | 'en', string[]> = {
  cs: ['naděje', 'spíš naděje', 'na pomezí', 'spíš zoufalství', 'zoufalství'],
  en: ['hope', 'mostly hope', 'in between', 'mostly despair', 'despair'],
};
const MORAL_WORDS: Record<'cs' | 'en', string[]> = {
  cs: ['jednoznačná', 'spíš jednoznačná', 'vyvážená', 'spíš komplexní', 'komplexní'],
  en: ['clear-cut', 'fairly clear-cut', 'balanced', 'fairly complex', 'complex'],
};
const REAL_WORDS: Record<'cs' | 'en', string[]> = {
  cs: ['realismus', 'spíš realismus', 'na pomezí', 'spíš metafyzično', 'metafyzično'],
  en: ['realism', 'mostly realism', 'in between', 'more metaphysical', 'metaphysical'],
};
const islandsWord = (n: number, cs: boolean) => (cs ? (n >= 5 ? `${n} ostrovů` : `${n} ostrovy`) : `${n} islands`);

/**
 * Jedna scéna plavby ve scénách (src/lib/voyage-scenes.ts): výklad a na konci jedna doslovná citace z eseje
 * jako pointa, u scény odkaz na oddíl eseje.
 */
function SceneView({
  trail,
  page,
  byId,
  regionById,
  base,
  locale,
  onward = [],
  onSail,
}: {
  trail: Trail;
  page: ScenePage;
  byId: Map<string, Island>;
  regionById: Map<string, Region>;
  base: string;
  locale: 'cs' | 'en';
  /** Navazující plavby z přístavu, kde loď přistála (jen u přistání). */
  onward?: Trail[];
  onSail?: (id: string) => void;
}) {
  const cs = locale === 'cs';
  const script = trail.script!;
  const guide = Boolean(trail.intro);
  const essayHref = (anchor?: string | null) => withBase(base, `/putovani/${trail.slug}/${anchor ? `#${anchor}` : ''}`);
  const world = page.stop !== null && !page.wide ? byId.get(trail.stops[page.stop]) : page.kind === 'sea' && page.sea !== null ? byId.get(trail.stops[page.sea + 1]) : null;
  const region = world ? regionById.get(world.chapterId) : null;
  const tone = region ? hueStyle(region.light, region.dark) : undefined;
  const img = page.image ? (trail.images[page.image - 1] ?? null) : null;
  const n = trail.stops.length;
  const kicker = (() => {
    switch (page.kind) {
      case 'prolog':
        if (guide) return `${cs ? 'Průvodce mapou' : 'A guide to the chart'} · ${islandsWord(n, cs)}`;
        return `${cs ? 'Vyplutí' : 'Setting sail'} · ${islandsWord(n, cs)}${trail.minutes ? ` · ${cs ? 'esej' : 'essay'} ${trail.minutes} min` : ''}`;
      case 'island':
        return `${cs ? 'Zápis' : 'Entry'} ${ROMAN[page.stop ?? 0] ?? page.stop! + 1} · ${region ? t(region.short ?? region.title, locale) : ''}`;
      case 'sea':
        return cs ? 'Na volném moři' : 'On the open sea';
      case 'epilog':
        return guide ? (cs ? 'Konec výcviku' : 'End of the lesson') : cs ? 'Přistání' : 'Landfall';
      default:
        return cs ? 'Na palubě' : 'On deck';
    }
  })();
  return (
    <div style={tone}>
      <p className={`sc-log__date${page.kind === 'island' ? ' is-hue' : ''}`}>{kicker}</p>
      {page.kind === 'prolog' ? (
        <>
          <h2 className="sc-log__title">{t(trail.title, locale)}</h2>
          <p className="sc-log__question">{t(trail.question, locale)}</p>
        </>
      ) : page.kind === 'island' && world ? (
        <>
          <h3 className="sc-log__island">{t(world.title, locale)}</h3>
          {page.title ? <p className="sc-log__sub">{page.title}</p> : null}
        </>
      ) : (
        <>
          <h3 className="sc-log__island">{page.title}</h3>
          {page.kind === 'epilog' && !guide ? <p className="sc-log__question is-small">{t(trail.question, locale)}</p> : null}
        </>
      )}
      {/* kresba až pod nadpisem: nad ním na telefonu zabrala celý list a deník vypadal prázdný (2026-12-02, majitel) */}
      {img ? <Vignette img={img} /> : null}
      {page.motto ? (
        <blockquote className="sc-log__quote">
          <p>„{page.motto.text}“</p>
          <cite>
            {page.motto.world && byId.get(page.motto.world) ? (
              // zdroj motta vede na kroniku: „Kronika Pláže“ sama o sobě čtenáři nic neřekne
              <a href={withBase(base, worldPath(page.motto.world, 'chronicle'))}>
                {(() => {
                  // „Kronika Xenoblade · Xenoblade“: jméno světa, které už stojí v názvu kroniky, se neopakuje
                  const world = t(byId.get(page.motto.world)!.title, locale);
                  return page.motto.source.toLocaleLowerCase(locale).includes(world.toLocaleLowerCase(locale)) ? page.motto.source : `${page.motto.source} · ${world}`;
                })()}
              </a>
            ) : (
              page.motto.source
            )}
          </cite>
        </blockquote>
      ) : null}
      {page.faces ? (
        <ul className="sc-scene__faces">
          {script.faces.map((f, k) => {
            const h = LENS_HUES[`tvar${k}`];
            return (
              <li key={k} className={page.faces!.includes(k) ? 'is-on' : undefined} style={h ? hueStyle(h.light, h.dark) : undefined}>
                <span className="sc-scene__swatch" aria-hidden="true" />
                {f.label}
              </li>
            );
          })}
        </ul>
      ) : null}
      {page.measure ? <SceneMeasure measure={page.measure} byId={byId} regionById={regionById} locale={locale} /> : null}
      <p className="sc-log__text sc-scene__text">{page.text}</p>
      {page.quote ? (
        <blockquote className={`sc-scene__quote${world ? ' is-hue' : ''}`}>
          <p>{page.quote}</p>
          <cite>{cs ? 'z eseje' : 'from the essay'}</cite>
        </blockquote>
      ) : null}
      {page.kind === 'epilog' ? (
        <>
          {/* úvodní plavba: rejstřík plaveb otevírá tlačítko deníku dole, tady jen první plavby z přístavu */}
          {guide ? null : (
            <a className="sc-log__go" href={essayHref()}>
              {uiT('home2.journeyGo', locale)}
            </a>
          )}
          {onward.length && onSail ? (
            <div className="sc-onward">
              <p className="sc-onward__head">
                {guide ? (cs ? 'První plavba' : 'A first voyage') : cs ? 'Odtud dál' : 'Sail on from here'}
                {byId.get(trail.stops[trail.stops.length - 1]) ? (
                  <span> · {cs ? 'z přístavu' : 'from'} {t(byId.get(trail.stops[trail.stops.length - 1])!.title, locale)}</span>
                ) : null}
              </p>
              <ul>
                {onward.map((tr) => (
                  <li key={tr.id}>
                    <button type="button" onClick={() => onSail(tr.id)}>
                      <span className="sc-onward__title">{t(tr.title, locale)}</span>
                      <span className="sc-onward__q">{t(tr.question, locale)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : (
        <p className="sc-log__links">
          {guide ? null : (
            <a href={essayHref(page.anchor)}>
              {cs ? 'Číst v eseji' : 'Read in the essay'}
            </a>
          )}
          {page.link ? (
            <a href={withBase(base, page.link.href)}>
              {page.link.label}
            </a>
          ) : null}
          {world && page.kind === 'island' ? (
            <a href={withBase(base, worldPath(world.id, 'chronicle'))}>
              {cs ? 'Kronika' : 'Chronicle'}
            </a>
          ) : null}
        </p>
      )}
    </div>
  );
}

export default function SeaChart({ base, islands: allIslands, regions, trails: allTrails, intro: rawGuide, themes, rose, empty, waves, stamp, daily, wrecks, legends: allLegends, charting: realCharting, fresh: realFresh, preview }: Props) {
  const locale = useLocale();
  /* příšery: schválené legendy, s ?navrh v adrese i návrhy (jen prohlížeč toho, kdo ho zapne) */
  const [draftLegends, setDraftLegends] = useState(false);
  useEffect(() => {
    setDraftLegends(new URLSearchParams(window.location.search).has('navrh'));
  }, []);
  const legends = useMemo(() => allLegends.filter((l) => l.approved || draftLegends), [allLegends, draftLegends]);
  /* scénáře plaveb se stahují až po vyplutí (2026-12-04): adresa → scénář */
  const [scripts, setScripts] = useState<Record<string, VoyageScript>>({});
  const scriptLoads = useRef(new Map<string, Promise<VoyageScript | null>>());
  const loadScript = useCallback((url: string) => {
    let p = scriptLoads.current.get(url);
    if (!p) {
      p = fetch(url)
        .then((r) => (r.ok ? (r.json() as Promise<VoyageScript>) : null))
        .catch(() => null)
        .then((sc) => {
          if (sc) setScripts((m) => ({ ...m, [url]: sc }));
          else scriptLoads.current.delete(url);
          return sc;
        });
      scriptLoads.current.set(url, p);
    }
    return p;
  }, []);
  /* plavby ve scénách: s ?navrh i neschválené scénáře (náhled pro majitele před schválením) */
  const trails = useMemo(
    () =>
      (draftLegends ? allTrails.map((tr) => (tr.draft ? { ...tr, scriptUrl: tr.draft.scriptUrl, stops: tr.draft.stops } : tr)) : allTrails)
        .filter((tr) => tr.scriptUrl)
        .map((tr) => ({ ...tr, script: scripts[tr.scriptUrl!] ?? null })),
    [allTrails, draftLegends, scripts],
  );
  const guide = useMemo(
    () => (rawGuide ? { ...rawGuide, script: rawGuide.scriptUrl ? (scripts[rawGuide.scriptUrl] ?? null) : null } : null),
    [rawGuide, scripts],
  );
  /* postupné odkrývání: s ?navrh náhled (předposlední svět atlasu jako mapovaný, poslední jako nově zmapovaný) */
  const charting = realCharting ?? (draftLegends && preview ? preview.charting : null);
  const fresh = realFresh.length || !draftLegends || !preview ? realFresh : preview.fresh;
  const rawIslands = useMemo(() => {
    const hide = !realCharting && draftLegends && preview ? preview.charting.id : null;
    return hide ? allIslands.filter((i) => i.id !== hide).map((i) => ({ ...i, kin: i.kin.filter((k) => k.id !== hide) })) : allIslands;
  }, [allIslands, realCharting, draftLegends, preview]);
  const islands = useMemo(
    () => rawIslands.map((i) => ({ ...i, wrecks: wrecks[i.id] ?? [], legends: legends.filter((l) => l.worlds.includes(i.id)).map((l) => l.id) })),
    [rawIslands, wrecks, legends],
  );
  if (dbg.on) dbg.renders++;
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 750 });
  const sizeRef = useRef(size);
  sizeRef.current = size;
  /* jen překreslí mapu na začátku přeletu (vrstva přes celou dráhu, viz `flightRef`) */
  const [, setFlightTick] = useState(0);
  const [view, setView] = useState<View>({ x: 0, y: 0, w: CHART_W });
  const viewRef = useRef(view);
  viewRef.current = view;
  /* Živý pohled při tažení prstem nebo myší: mapa se posouvá přímo v DOM (transformace vrstev a plátno), bez
     překreslení Reactu v každém snímku; do stavu se pohled zapíše až po puštění (nebo když vyjede z vrstvy). */
  const live = useRef<View | null>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const fxMoved = useRef<(() => void) | null>(null);
  const liveFrame = useRef<number | null>(null);
  const fling = useRef<number | null>(null);
  /* pohled a velikost rámu pro plátno efektů (čte je při každém snímku, mimo React) */
  const frameRef = useRef<FxFrame>({ x: 0, y: 0, w: CHART_W, width: 0, height: 0, du: 1, mark: 26 });
  /* nejmenší velikost dominanty na obrazovce: na telefonu menší, aby se sousední znaky nepřekrývaly */
  const markPx = size.w < 720 ? 20 : 26;
  frameRef.current = { x: (live.current ?? view).x, y: (live.current ?? view).y, w: (live.current ?? view).w, width: size.w, height: size.h, du: frameRef.current.du, mark: markPx };
  const drawnRef = useRef<Drawn | null>(null);
  /* Rychlost přibližování kolečkem nebo dvěma prsty. Každá obnova vrstvy (nový výřez SVG) znamená, že
     prohlížeč mapu znovu rozvrhne, nakreslí a vyrastruje: obraz na okamžik zamrzne a pak přeskočí, a věci se
     stálou velikostí (jména, linky) skokem změní velikost. Při rychlém točení kolečkem se proto vrstva
     neobnovuje (jen se zvětšuje a zmenšuje jako hotový obraz, klidně neostrý) a naostří se až po zastavení. */
  const zoomRate = useRef<{ log: Array<{ t: number; l: number }>; fastAt: number; dir: number; t: number; fx: number; fy: number }>({
    log: [],
    fastAt: -1e9,
    dir: 0,
    t: 0,
    fx: 0.5,
    fy: 0.5,
  });
  /** Rychlé přibližování právě probíhá, nebo skončilo před chvilkou: vrstva čeká na naostření po zastavení
   *  a první krok dalšího švihu kolečkem ji ještě nepřekreslí. */
  const zoomLoose = () => performance.now() - zoomRate.current.fastAt < ZOOM_LOOSE_MS;
  /* Přelet kamery: před prvním snímkem se jednou nakreslí vrstva přes celou dráhu přeletu a snímky ji jen
     posouvají a zvětšují. Dřív se při větší změně měřítka vrstva překreslovala skoro každý snímek a okraj
     mapy chvíli zel prázdnotou: celá obrazovka blikala. */
  const flightRef = useRef<Flight | null>(null);
  const flightSeq = useRef(0);
  /* po zastavení pohybu se vrstvy překreslí načisto (ostře a s plným okrajem kolem pohledu) */
  const [settled, setSettled] = useState(0);
  useEffect(() => {
    const d = drawnRef.current;
    if (!d) return;
    const u = view.w / size.w;
    const sameScale = Math.abs(d.u / u - 1) < 0.003;
    // celá mapa ve vrstvě: po posunu se nic nepřekresluje, jen po změně měřítka
    if (d.full && sameScale) return;
    // stejné měřítko a kolem pohledu zbývá slušný okraj vrstvy (třeba po tahu ve větší vrstvě): není co ostřit
    const left = (view.x - d.x) / u;
    const top = (view.y - d.y) / u;
    if (sameScale && Math.min(left, d.w - left - size.w) >= size.w * 0.15 && Math.min(top, d.h - top - size.h) >= size.h * 0.15) return;
    // během tažení se nepřekresluje (ozve se po puštění, kdy se pohled zapíše)
    // až v dalším snímku: kroky kolečka nebo tah, které čekají ve frontě za zdrženým vláknem, mají přednost
    let raf = 0;
    // hodně zvětšená (neostrá) vrstva po rychlém přiblížení se naostří dřív
    const blurry = d.u / u > 2;
    const id = setTimeout(() => {
      raf = requestAnimationFrame(() => {
        if (!live.current) setSettled((n) => n + 1);
      });
    }, blurry ? 50 : 170);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(raf);
    };
  }, [view, size.w, size.h]);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  /* Při tahu a kolečku ostrovy projíždějí pod stojícím kurzorem: každé najetí by překreslilo celou mapu.
     Najetí se během pohybu jen pamatuje a zapíše se, až se pohled zastaví (pohled jde do stavu). */
  const hoverHeld = useRef<string | null | undefined>(undefined);
  const hoverIsland = useCallback((id: string | null) => {
    if (live.current) hoverHeld.current = id;
    else setHovered(id);
  }, []);
  useEffect(() => {
    if (live.current || hoverHeld.current === undefined) return;
    setHovered(hoverHeld.current);
    hoverHeld.current = undefined;
  }, [view]);
  const [region, setRegion] = useState<string | null>(null);
  /* nálada z hledání (2026-12-04, majitel): bez vlastního pohledu, jen zvýrazní ostrovy s náladou (hlavní i vedlejší) */
  const [mood, setMood] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  /* nápověda k ovládání jen při první návštěvě v relaci: po prvním tahu nebo kliknutí už se neukáže (2026-12-04) */
  useEffect(() => {
    try {
      if (sessionStorage.getItem('hbw_sea_hint')) setTouched(true);
    } catch {
      /* úložiště nemusí být dostupné */
    }
  }, []);
  useEffect(() => {
    if (!touched) return;
    try {
      sessionStorage.setItem('hbw_sea_hint', '1');
    } catch {
      /* úložiště nemusí být dostupné */
    }
  }, [touched]);
  const [query, setQuery] = useState('');
  /* Sdílení ostrova: vlastní adresa /more-svetu/ostrov/<id>/ s kartou pro sdílení (SharePage). */
  const [shared, setShared] = useState<string | null>(null);
  /* kompaktní karta ostrova (2026-12-04): údaje pohledů sbalené pod řádkem ikon; rozbalení platí i pro další ostrovy */
  const [hubOpen, setHubOpen] = useState(false);
  const shareIsland = async (id: string, name: string) => {
    const url = new URL(withBase(base, `/more-svetu/ostrov/${id}/`), window.location.origin).href;
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof navigator.share === 'function') {
      try {
        await navigator.share({ url, title: `${name} · Moře světů` });
      } catch {
        /* čtenář sdílení zavřel */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(id);
      window.setTimeout(() => setShared((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      window.prompt(locale === 'cs' ? 'Odkaz na ostrov' : 'Island link', url);
    }
  };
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
  /** rejstřík plaveb v liště (2026-12-03) */
  const [voyagesOpen, setVoyagesOpen] = useState(false);
  /* lodní deník: stránka, brázda za lodí, místa na moři (střed každého úseku) */
  const [page, setPage] = useState(0);
  /* celá obrazovka: mapa s lištou přes celé okno, stránka pod ní se neposouvá (2026-11-28) */
  const [immersive, setImmersive] = useState(false);
  const immersiveRef = useRef(false);
  immersiveRef.current = immersive;
  const nativeFull = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [wake, setWake] = useState<Array<[number, number]>>([]);
  const sailRun = useRef(0);
  /** Čtenář během plavby stiskl tlačítko deníku: loď dopluje hned (`sailLeg` skočí na konec úseku). */
  const hurry = useRef(false);
  const legRefs = useRef<Array<SVGPathElement | null>>([]);
  /* mořský proud (téma): vybrané téma, úseky proudu a šipky podél nich */
  const [current, setCurrent] = useState<string | null>(null);
  /* pohledy: zapnutý je vždy jen jeden; `only` = filtr z legendy, `note` = ostrov s otevřenou odpovědí pohledu */
  const [lens, setLens] = useState<LensId>('mapa');
  const [only, setOnly] = useState<string | null>(null);
  const [keyHover, setKeyHover] = useState<string | null>(null);
  /* Legenda začíná sbalená i na počítači, aby nezakrývala mapu (2026-12-04, majitel); hlavička je výrazná a jednou
     zabliká. Rozbalí se sama s prvním jiným pohledem než Ostrovy (je to jeho filtr), dokud ji čtenář sám neovládl. */
  const [keyOpen, setKeyOpenRaw] = useState(false);
  const keyTouched = useRef(false);
  const setKeyOpen = useCallback((v: boolean | ((x: boolean) => boolean)) => {
    keyTouched.current = true;
    setKeyOpenRaw(v);
  }, []);
  /* při plavbě je místa málo (deník, zastávka): výklad značek plavby začíná sbalený */
  const [voyageKeyOpen, setVoyageKeyOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  /* pod hladinou: otevřený vrak (pohled Vraky) a otevřená legenda příšery (pohled Příšery) */
  const [wreckOpen, setWreckOpen] = useState<{ island: string; key: string } | null>(null);
  const [tale, setTale] = useState<string | null>(null);
  const [taleHover, setTaleHover] = useState<string | null>(null);
  /* loď je kreslená přídí doleva; když pluje doprava, otočí se */
  const [boatRight, setBoatRight] = useState(false);
  /** kam míří příď (zrcadlí `boatRight`, aby plavba nevolala React v každém snímku) */
  const facingRef = useRef(false);
  /* plavba: loď a brázda se během plutí posouvají přímo v DOM (bez překreslení celé mapy každý snímek) */
  const boatRef = useRef<SVGGElement | null>(null);
  const wakeRef = useRef<SVGPathElement | null>(null);
  const boatSizeRef = useRef(34);
  /* plynulý přelet kamery: transformace vrstev jako při tažení (applyLive), stav až na konci */
  const applyLiveRef = useRef<(v: View) => void>(() => {});
  const [legFlows, setLegFlows] = useState<Flow[][]>([]);
  /* úsek, po kterém loď právě pluje: šipky po směru plavby (u každé plavby, dřív jen tam, kde nese proud) */
  const [sailFlowLeg, setSailFlowLeg] = useState<number | null>(null);

  const byId = useMemo(() => new Map(islands.map((i) => [i.id, i])), [islands]);
  const islandPoints = useMemo(() => islands.map((i) => ({ id: i.id, x: i.x, y: i.y })), [islands]);
  const regionById = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);
  const regionHues = useMemo(() => new Map(regions.map((r) => [r.id, hueStyle(r.light, r.dark)])), [regions]);
  const trailById = useMemo(() => new Map([...trails, ...(guide ? [guide] : [])].map((tr) => [tr.id, tr])), [trails, guide]);
  const plan = useMemo(() => harbourPlan(islands, trails), [islands, trails]);
  /* úvodní plavba má vlastní rejdy: v plánu putování by posunula jejich kotvy */
  const introPlan = useMemo(() => (guide ? harbourPlan(islands, [guide]) : {}), [islands, guide]);

  /* ---------- maják Světa dne a vynoření mapy ---------- */
  const [beaconId, setBeaconId] = useState<string | null>(null);
  useEffect(() => {
    // datum zná jen prohlížeč: stejný výpočet jako Svět dne na titulní straně
    const id = daily.length ? daily[featuredWorldIndex(daily.length, new Date())] : null;
    setBeaconId(id && islands.some((i) => i.id === id) ? id : null);
  }, [daily, islands]);
  const beacon = useMemo(() => {
    const isl = beaconId ? islands.find((i) => i.id === beaconId) : undefined;
    return isl ? beaconSpot(isl, islands, plan[isl.id] ?? []) : null;
  }, [beaconId, islands, plan]);
  const beaconGlow = useMemo(() => islands.map((i) => ({ x: i.x, y: i.y, r: i.arch ? i.r * 0.9 : i.r })), [islands]);
  /** Vynoření: počátek (px v rámu) a kdy se má rozsvítit maják. */
  const [intro, setIntro] = useState(false);
  const [lightFrom, setLightFrom] = useState(0);
  const introSkip = useRef<(() => void) | null>(null);
  const beaconHRef = useRef(0);
  const beaconRef = useRef(beacon);
  beaconRef.current = beacon;
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('sc-intro')) {
      setLightFrom(performance.now());
      return;
    }
    try {
      sessionStorage.setItem('hbw_sea_intro', '1');
    } catch {
      /* bez úložiště se vynoření ukáže při každé návštěvě */
    }
    // snímek počkat, ať se rám změří; mapu do té doby skrývá třída sc-intro
    const raf = requestAnimationFrame(() => setIntro(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  /** Odkud se mapa vynořuje: lucerna majáku v aktuálním pohledu (mimo rám u jeho okraje). */
  const introOrigin = useCallback((): [number, number] => {
    const f = frameRef.current;
    const w = f.width || 800;
    const h = f.height || 500;
    const u = f.w / w;
    const b = beaconRef.current;
    if (!b) return [w * 0.62, h * 0.4];
    const ox = (b.x - f.x) / u;
    const oy = (b.y - LANTERN * beaconHRef.current - f.y) / u;
    return [Math.min(w - 36, Math.max(36, ox)), Math.min(h - 36, Math.max(36, oy))];
  }, []);
  const endIntro = useCallback(() => {
    setIntro(false);
    setLightFrom(performance.now());
  }, []);
  // klepnutí, tah, kolečko nebo klávesa vynoření dokončí hned
  useEffect(() => {
    if (!intro) return;
    const el = wrapRef.current;
    if (!el) return;
    const skip = () => introSkip.current?.();
    el.addEventListener('pointerdown', skip, true);
    el.addEventListener('wheel', skip, { capture: true, passive: true });
    window.addEventListener('keydown', skip, true);
    return () => {
      el.removeEventListener('pointerdown', skip, true);
      el.removeEventListener('wheel', skip, true);
      window.removeEventListener('keydown', skip, true);
    };
  }, [intro]);
  /* ---------- postupné odkrývání: ostrov, který právě mapujeme, a nově zmapované (Charting.tsx) ---------- */
  const [chartingOpen, setChartingOpen] = useState(false);
  /** Nově zmapované ostrovy, které se tomuto čtenáři ještě nevynořily (hbw_sea_seen); s ?navrh vždy. */
  const [emergingIds, setEmergingIds] = useState<string[]>([]);
  const [emergeFrom, setEmergeFrom] = useState(0);
  const freshKey = fresh.join(',');
  useEffect(() => {
    if (!fresh.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const previewing = !realFresh.length;
    let seen: string[] = [];
    try {
      seen = JSON.parse(localStorage.getItem('hbw_sea_seen') ?? '[]');
    } catch {
      /* bez úložiště se ostrov vynoří při každé návštěvě */
    }
    const ids = fresh.filter((id) => previewing || !seen.includes(id));
    if (!ids.length) return;
    setEmergingIds(ids);
    if (!previewing) {
      try {
        localStorage.setItem('hbw_sea_seen', JSON.stringify([...new Set([...seen, ...ids])].slice(-60)));
      } catch {
        /* nic */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [freshKey]);
  // vynořit až po úvodním vynoření mapy (rozsvícení majáku)
  useEffect(() => {
    if (!emergingIds.length || !lightFrom || emergeFrom) return;
    const id = window.setTimeout(() => setEmergeFrom(performance.now()), 500);
    return () => window.clearTimeout(id);
  }, [emergingIds, lightFrom, emergeFrom]);
  useEffect(() => {
    if (!emergeFrom) return;
    const id = window.setTimeout(() => setEmergingIds([]), EMERGE_MS + 300);
    return () => window.clearTimeout(id);
  }, [emergeFrom]);
  const emergingSet = useMemo(() => new Set(emergingIds), [emergingIds]);

  const shapes = useMemo(
    () =>
      new Map(
        islands.map((i) => [
          i.id,
          islandShape(i.id, i.x, i.y, i.r, i.arch, {
            depth: i.depth,
            myth: i.myth,
            fog: i.fog,
            reefs: i.reefs,
            harbours: (plan[i.id] ?? []).map((h) => h.angle),
          }),
        ]),
      ),
    [islands, plan],
  );
  const trailTitles = useMemo(() => Object.fromEntries(trails.map((tr) => [tr.id, t(tr.title, locale)])), [trails, locale]);
  const activeTrail = voyage ? (trailById.get(voyage) ?? null) : null;
  const voyagePlan = activeTrail?.intro ? introPlan : plan;
  const legs = useMemo(() => (activeTrail ? voyageLegs(activeTrail, islands, voyagePlan) : []), [activeTrail, islands, voyagePlan]);
  /* plavba ve scénách: stránky scénáře */
  const script = activeTrail?.script ?? null;
  const scene: ScenePage | null = script ? (script.pages[page] ?? null) : null;
  const pageCount = script ? script.pages.length : 0;
  const sceneSet = useMemo(() => (scene && (scene.lens || scene.faces?.length) ? new Set(scene.lensWorlds) : null), [scene]);
  const currentTheme = current ? (themes.find((th) => th.slug === current) ?? null) : null;
  /* témata pro první proud: čtyři až devět ostrovů, aby byl proud čitelný (ne přes celou mapu, ne jediný úsek) */
  const starterThemes = useMemo(
    () =>
      themes
        .map((th) => th.slug)
        .filter((slug) => {
          const n = islands.filter((i) => i.themes.includes(slug)).length;
          return n >= 4 && n <= 9;
        }),
    [themes, islands],
  );
  const currentStops = useMemo(() => {
    if (!current) return [] as string[];
    const members = islands.filter((i) => i.themes.includes(current));
    return windingPath(members.map((i) => [i.x, i.y] as [number, number])).map((k) => members[k].id);
  }, [current, islands]);
  const currentLegs = useMemo(() => {
    if (currentStops.length < 2) return [];
    const pseudo = { id: `proud:${current}`, stops: currentStops };
    return voyageLegs(pseudo, islands, harbourPlan(islands, [pseudo]));
  }, [currentStops, current, islands]);
  /* šipky proudu podél úseků trasy (proud nese loď) */
  useEffect(() => {
    if (!legs.length) {
      setLegFlows([]);
      return;
    }
    const id = requestAnimationFrame(() => {
      setLegFlows(legs.map((_, k) => [...flowAlong(legRefs.current[k], 16, 5.5, 14), ...flowAlong(legRefs.current[k], 16, -5.5, 22)]));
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

  /* lodní deník zakrývá levou část rámu: při plavbě smí mapa ustoupit doprava a oddálit se víc,
     aby se celá trasa vešla vedle deníku (plavby ve scénách vedou i na okraj mapy) */
  const padLeftRef = useRef(0);
  /* stejně ustoupí velké nápovědě Jak mapě rozumět: pás vlevo přes celou výšku jako deník (2026-12-04, majitel);
     při plavbě leží nápověda vpravo a místo vlevo patří deníku */
  padLeftRef.current = (voyage || legend) && !narrow ? (short ? 336 : 432) : 0;
  /* Karta ostrova zakrývá pravou část rámu (2026-12-02, majitel: jako deník při plavbě, jen vpravo): při
     oddálení se celá mapa vejde vlevo vedle karty. Šířka = karta a její okraj od rámu (`.sc-card`). */
  const padRightRef = useRef(0);
  padRightRef.current = (selected || tale) && !voyage && !narrow ? (short ? 312 : 400) : 0;
  /* na telefonu leží deník jako list přes spodní polovinu rámu, karta ostrova přes spodních 46 % (`.sc-card`);
     kamera s nimi počítá, aby list nezakryl ostrov, na který čtenář klepl (2026-12-04, majitel) */
  const padBottomRef = useRef(0);
  padBottomRef.current = narrow ? Math.round(size.h * (voyage ? 0.5 : selected || tale ? 0.46 : 0)) : 0;
  /** Podíl rámu, který nezakrývá deník ani karta. */
  const freeFrac = () => Math.max(0.45, 1 - (padLeftRef.current + padRightRef.current) / Math.max(1, size.w));
  /** Nejširší pohled: celá mapa se právě vejde do volné části rámu (na šířku nebo na výšku, podle toho,
   *  co dojde dřív), s malým okrajem. Dřív se šířka celé mapy jen dělila volným podílem a vedle panelu šlo
   *  oddálit zbytečně daleko (majitel 2026-12-02: mapa má volné místo vyplnit). */
  const maxViewW = (asp = aspect) => {
    const free = freeFrac();
    const freeY = Math.max(0.4, 1 - padBottomRef.current / Math.max(1, size.h));
    const panel = free < 0.999 || freeY < 0.999;
    return Math.max(CHART_W / free, CHART_H / (asp * freeY)) * (panel ? 1.02 : 1.05);
  };
  const clamp = useCallback(
    (v: View, asp = aspect, loose = false): View => {
      const free = freeFrac();
      const maxW = maxViewW(asp);
      const w = Math.min(maxW, Math.max(MIN_W, v.w));
      const h = w * asp;
      const cx = v.x + v.w / 2;
      const cy = v.y + (v.w * asp) / 2;
      // celá šířka mapy ve volné části rámu: mapa na střed vedle deníku (vlevo) nebo karty (vpravo)
      const left = padLeftRef.current / Math.max(1, size.w);
      const freeY = Math.max(0.4, 1 - padBottomRef.current / Math.max(1, size.h));
      /* Přiblížená mapa vyplní volnou část rámu: za okraj archu smí vykouknout jen proužek stolu (EDGE), dřív
         mohl střed pohledu stát až na okraji a půlku obrazovky zabral stůl (2026-12-04, majitel). Volně (`loose`)
         smí pohled za okraj jako dřív, aby se nad ostrovem u horního okraje vešlo okno pohledu. */
      const room = (lo: number, hi: number, c: number, span: number) => {
        if (loose) return Math.min(hi + span / 2, Math.max(lo - span / 2, c));
        return Math.min(hi, Math.max(lo, c));
      };
      const x =
        w * free >= CHART_W
          ? -w * left - (w * free - CHART_W) / 2
          : room(-w * left - EDGE, CHART_W - w * (left + free) + EDGE, cx - w / 2, w);
      const y = h * freeY >= CHART_H ? (CHART_H - h * freeY) / 2 : room(-EDGE, CHART_H - h * freeY + EDGE, cy - h / 2, h);
      return { x, y, w };
    },
    [aspect, fitAll, size.w, size.h],
  );

  const fitAllRef = useRef(fitAll);
  fitAllRef.current = fitAll;

  /* Karta ostrova se otevřela nebo zavřela, když je vidět celá mapa: mapa plynule odjede vedle karty
     a po zavření zpět na střed. Když už kamera letí (výběr ostrova najíždí na ostrov), nic se neděje. */
  const padRight = padRightRef.current;
  const padLeft = padLeftRef.current;
  const lastPads = useRef([padLeft, padRight]);
  useEffect(() => {
    const [prevL, prevR] = lastPads.current;
    lastPads.current = [padLeft, padRight];
    if ((prevL === padLeft && prevR === padRight) || !ready.current || anim.current !== null || live.current) return;
    const v = viewRef.current;
    const prevFree = Math.max(0.45, 1 - (prevL + prevR) / Math.max(1, size.w));
    if (v.w * prevFree < CHART_W * 0.98) return; // přiblíženo: karta ani nápověda mapě nevadí
    // byla vidět celá mapa: celá mapa do volné části rámu vedle panelu, po zavření zpět přes celý rám
    if (legend && !voyage && padLeft > 0) {
      /* velká nápověda: mapa vedle ní na celou výšku rámu (2026-12-16, rozbor Moře světů: dřív se zmenšila
         na šířku volné části a nad ní i pod ní zůstal prázdný stůl); do stran ji jde posunout */
      const w = Math.min(maxViewW(), (CHART_H / aspect) * 1.02);
      const free = freeFrac();
      flyTo(clamp({ x: CHART_W / 2 - w * (padLeft / Math.max(1, size.w) + free / 2), y: 0, w }));
      return;
    }
    flyTo(padLeft + padRight > 0 ? clamp({ x: 0, y: 0, w: maxViewW() }) : clamp(fitAll()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [padLeft, padRight]);

  const stopAnim = () => {
    if (anim.current !== null) {
      cancelAnimationFrame(anim.current);
      anim.current = null;
      flightRef.current = null;
      // přerušený přelet: zapsat, kde mapa stojí; viewRef hned, ne až po vykreslení, aby další přelet
      // navázal tam, kde kamera zrovna je (dřív skočil zpátky na začátek přerušeného přeletu)
      if (live.current) {
        const v = live.current;
        live.current = null;
        viewRef.current = v;
        setView(v);
      }
    }
    if (fling.current !== null) {
      cancelAnimationFrame(fling.current);
      fling.current = null;
      // setrvačnost přerušená jiným pohybem: zapsat, kde mapa stojí
      if (live.current) {
        const v = live.current;
        live.current = null;
        viewRef.current = v;
        setView(v);
      }
    }
  };

  const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const flyTo = useCallback(
    (target: View, opts: { slow?: boolean; dur?: number; loose?: boolean } = {}) => {
      stopAnim();
      const to = clamp(target, undefined, opts.loose);
      const from = live.current ?? viewRef.current;
      if (reduced()) {
        live.current = null;
        setView(to);
        return;
      }
      if (Math.abs(to.x - from.x) < 0.5 && Math.abs(to.y - from.y) < 0.5 && Math.abs(to.w - from.w) < 0.5) return;
      dbgAnim('přelet', true);
      {
        const sw = sizeRef.current.w;
        const asp = sizeRef.current.h / sw;
        const x0 = Math.min(from.x, to.x);
        const y0 = Math.min(from.y, to.y);
        const x1 = Math.max(from.x + from.w, to.x + to.w);
        const y1 = Math.max(from.y + from.w * asp, to.y + to.w * asp);
        // měřítko jemnějšího z obou pohledů: vrstva se pak během přeletu jen zmenšuje, nikdy nezvětšuje.
        // Zvětšená vrstva (oddalování s měřítkem cíle) nutila prohlížeč rastrovat ji v mnohonásobném rozlišení,
        // dlaždice nestíhaly a celá obrazovka problikávala. Vrstva nejvýš FULL_LAYER_MAX pixelů.
        const u = Math.max(Math.min(from.w, to.w) / sw, (x1 - x0) / FULL_LAYER_MAX, (y1 - y0) / FULL_LAYER_MAX);
        flightRef.current = { id: (flightSeq.current += 1), x0, y0, x1, y1, u };
        live.current = from;
        // vrstvu přes celou dráhu nakreslit hned, ještě před prvním snímkem
        flushSync(() => setFlightTick((n) => n + 1));
      }
      const t0 = performance.now();
      const dur = opts.dur ?? (opts.slow ? slowFlight(from, to) : 650);
      const ease = opts.slow ? EASE_SLOW : EASE;
      // mezisnímky jen posouvají a škálují nakreslené vrstvy (bez Reactu); nový výřez nakreslí až konec
      const tick = (now: number) => {
        const k = ease(Math.min(1, (now - t0) / dur));
        if (k < 1) {
          applyLiveRef.current({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, w: from.w + (to.w - from.w) * k });
          anim.current = requestAnimationFrame(tick);
        } else {
          anim.current = null;
          live.current = null;
          flightRef.current = null;
          setView(to);
          dbgAnim('přelet', false);
        }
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
    const plavba = [...trails, ...(guide ? [guide] : [])].find((tr) => tr.slug === params.get('plavba'));
    setView(startView(asp, size.w < 720));
    const pohled = params.get('pohled');
    const jen = params.get('jen');
    // staré odkazy ?proud=<téma> vedou do pohledu Proudy
    const proud = params.get('proud') ?? (pohled === 'proudy' ? jen : null);
    // na telefonu (na výšku i na šířku) začíná legenda sbalená do jednoho řádku
    if (size.w < 720 || window.innerHeight <= 540) setKeyOpenRaw(false);
    if (plavba) setTimeout(() => startVoyage(plavba.id), 60);
    else if (proud && themes.some((th) => th.slug === proud)) setTimeout(() => startCurrent(proud), 60);
    else if (isLens(pohled) && pohled !== 'mapa') {
      if (size.w >= 720 && window.innerHeight > 540) setKeyOpenRaw(true);
      if (pohled === 'proudy') chooseLens('proudy');
      else if (pohled === 'prisery') {
        setLens(pohled);
        if (jen) setTimeout(() => openTale(jen), 60);
      } else {
        setLens(pohled);
        if (jen) setOnly(jen);
      }
    } else if (id && byId.has(id)) setTimeout(() => pick(id), 60);
    else if (kraj && regionById.has(kraj)) setTimeout(() => focusRegion(kraj), 60);
    /* odkaz na konkrétní místo mapy (ostrov, kraj, plavba, pohled): stránka sjede k mapě, aby ostrov nebyl
       pod okrajem obrazovky (dávka 1 Gemini, 2026-12-16) */
    if ((id || kraj || plavba || (isLens(pohled) && pohled !== 'mapa')) && window.scrollY < 40) {
      const el = wrapRef.current;
      if (el) {
        const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--site-header-height')) || 64;
        const top = el.getBoundingClientRect().top + window.scrollY - head - 16;
        window.scrollTo({ top: Math.max(0, top) });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  /* Při změně velikosti rámu (celá obrazovka, okno) zachovat střed pohledu; celá mapa zůstane celou mapou.
     Střed se počítá ze starého poměru stran: s novým se pohled po přepnutí do celé obrazovky posunul a mapa
     byla dole uříznutá. */
  const lastSize = useRef(size);
  useEffect(() => {
    const prev = lastSize.current;
    lastSize.current = size;
    if (!ready.current) return;
    const prevAsp = prev.h / prev.w;
    setView((v) => {
      // plavbu a vybraný ostrov si o chvilku později zaměří `refocusRef`
      if (!activeTrail && !selected && v.w >= fitAll(prevAsp).w * 0.98) return clamp(startView(aspect, size.w < 720));
      const cy = v.y + (v.w * prevAsp) / 2;
      return clamp({ x: v.x, y: cy - (v.w * aspect) / 2, w: v.w });
    });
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
      setChartingOpen(false);
      setLegend(false);
      setRegion(null);
      setLens('mapa');
      setOnly(null);
      setNote(null);
      setCurrent(null);
      setTouched(true);
      writeUrl({ ostrov: id, kraj: null, pohled: null, jen: null, proud: null });
      const group = [isl, ...isl.kin.map((k) => byId.get(k.id)!).filter(Boolean)];
      const x0 = Math.min(...group.map((g) => g.x - g.r * 1.4));
      const x1 = Math.max(...group.map((g) => g.x + g.r * 1.4));
      const y0 = Math.min(...group.map((g) => g.y - g.r * 1.4));
      const y1 = Math.max(...group.map((g) => g.y + g.r * 1.4 + 24));
      // pohled se počítá s kartou ostrova (viewFor ji zohlední až po vykreslení), proto výpočet zde
      const panelPx = !narrow ? 380 : 0;
      const sheetPx = narrow ? size.h * 0.46 : 0;
      // kamera hlídá okraj archu s kartou už teď, ne až po vykreslení karty
      padRightRef.current = narrow ? 0 : short ? 312 : 400;
      padBottomRef.current = Math.round(sheetPx);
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
    [byId, narrow, short, size, aspect, flyTo],
  );

  /* výška záhlaví karty ostrova (archetyp, jméno, jádro) pro podbarvení; na telefonu leží mezi jménem a jádrem
     tlačítka, takže se měří spodek jádra, ať je v pořadí kdekoli */
  const coreRef = useRef<HTMLParagraphElement | null>(null);
  /* karta, která pokračuje pod okrajem, dole vybledne (2026-12-04) */
  const cardRef = useRef<HTMLElement | null>(null);
  const [moreBelow, setMoreBelow] = useState(false);
  const cardMore = useCallback(() => {
    const el = cardRef.current;
    setMoreBelow(Boolean(el && el.scrollHeight - el.scrollTop - el.clientHeight > 6));
  }, []);
  const [cardHead, setCardHead] = useState(0);
  useLayoutEffect(() => {
    const el = coreRef.current;
    if (!el) return setCardHead(0);
    const measure = () => {
      const mb = parseFloat(getComputedStyle(el).marginBottom) || 0;
      setCardHead(Math.round(el.offsetTop + el.offsetHeight + mb * 0.6));
    };
    measure();
    cardMore();
    const ro = new ResizeObserver(() => {
      measure();
      cardMore();
    });
    ro.observe(el);
    if (cardRef.current) ro.observe(cardRef.current);
    return () => ro.disconnect();
  }, [selected, locale, cardMore]);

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
      setMood(null);
      setCurrent(null);
      setLens('mapa');
      setOnly(null);
      setNote(null);
      setTouched(true);
      writeUrl({ kraj: id, ostrov: null, plavba: null, proud: null, pohled: null, jen: null });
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
      const h = (trailId === guide?.id ? introPlan : plan)[islandId]?.find((item) => item.trail === trailId);
      return h ? [h.ox, h.oy] : null;
    },
    [plan, introPlan, guide],
  );

  /** Mořský proud: ostrovy s tématem a proud mezi nimi (trasa jako plavba, jen bez lodi). */
  const startCurrent = useCallback(
    (slug: string | null) => {
      stopSail();
      sailRun.current += 1;
      setVoyage(null);
      setBoat(null);
      setWake([]);
      setSelected(null);
      setRegion(null);
      setCurrent(slug);
      setMood(null);
      setLens('proudy');
      setOnly(null);
      setTouched(true);
      writeUrl({ pohled: 'proudy', jen: slug, proud: null, plavba: null, ostrov: null, kraj: null });
      const members = slug ? islands.filter((i) => i.themes.includes(slug)) : [];
      if (!members.length) {
        flyTo(fitAll());
        return;
      }
      const x0 = Math.min(...members.map((g) => g.x - g.r * 1.4));
      const x1 = Math.max(...members.map((g) => g.x + g.r * 1.4));
      const y0 = Math.min(...members.map((g) => g.y - g.r * 1.4));
      const y1 = Math.max(...members.map((g) => g.y + g.r * 1.4 + 24));
      const pad = 50;
      const upp = Math.max((x1 - x0 + 2 * pad) / size.w, (y1 - y0 + 2 * pad) / size.h, (narrow ? 420 : 620) / size.w);
      const w = upp * size.w;
      flyTo({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - (w * aspect) / 2, w });
    },
    [stopSail, islands, flyTo, fitAll, size, narrow, aspect],
  );

  /* témata ve výběru proudu podle abecedy; šipky Předchozí / Další proud jdou po tomto pořadí dokola */
  const sortedThemes = useMemo(() => [...themes].sort((a, b) => t(a.label, locale).localeCompare(t(b.label, locale), locale)), [themes, locale]);
  const stepCurrent = useCallback(
    (dir: number) => {
      const n = sortedThemes.length;
      if (!n) return;
      const k = current ? sortedThemes.findIndex((th) => th.slug === current) : -1;
      const next = k < 0 ? (dir > 0 ? 0 : n - 1) : (k + dir + n) % n;
      startCurrent(sortedThemes[next].slug);
    },
    [sortedThemes, current, startCurrent],
  );

  /** Plavba, která čeká na stažení scénáře. */
  const wantVoyage = useRef<string | null>(null);
  const [voyageLoading, setVoyageLoading] = useState(false);
  const startVoyage = useCallback(
    (id: string | null) => {
      stopSail();
      setMood(null);
      const tr = id ? (trailById.get(id) ?? null) : null;
      // scénář ještě není stažený: stáhnout a vyplout, až dorazí (efekt níž zavolá tuto funkci znovu)
      if (tr && !tr.script && tr.scriptUrl) {
        wantVoyage.current = tr.id;
        setVoyageLoading(true);
        loadScript(tr.scriptUrl).then((sc) => {
          if (!sc && wantVoyage.current === tr.id) wantVoyage.current = null;
          setVoyageLoading(false);
        });
        return;
      }
      wantVoyage.current = null;
      const wasScript = voyage ? Boolean(trailById.get(voyage)?.scriptUrl) : false;
      setVoyage(tr ? tr.id : null);
      if (tr || wasScript) {
        // plavba je opačný řez než pohled: začíná na čisté mapě (plavba ve scénách pak zapíná pohled scény)
        setCurrent(null);
        setLens('mapa');
        setOnly(null);
        setWreckOpen(null);
      }
      setSailFlowLeg(null);
      setNote(null);
      facingRef.current = false;
      setBoatRight(false);
      setStop(0);
      setPage(0);
      setWake([]);
      setBoat(null);
      setSelected(null);
      setRegion(null);
      setTouched(true);
      writeUrl({ plavba: tr ? tr.slug : null, ostrov: null, kraj: null, ...(tr ? { proud: null, pohled: null, jen: null } : {}) });
      if (tr && (narrow || short) && !immersiveRef.current) setImmersive(true);
      // deník se vykreslí až po tomto kliknutí: odstupy pro let kamery nastavit hned (jinak mapa zůstala pod deníkem)
      padLeftRef.current = tr && !narrow ? (short ? 336 : 432) : 0;
      padRightRef.current = 0;
      padBottomRef.current = tr && narrow ? Math.round(size.h * 0.5) : 0;
      flyTo(tr ? routeView(tr.intro ? { ...tr, stops: islands.map((i) => i.id) } : tr) : fitAll());
    },
    [stopSail, trailById, flyTo, routeView, fitAll, narrow, short, voyage, islands, size.h, loadScript],
  );
  /* vyplout, jakmile dorazí scénář plavby, o kterou si čtenář řekl */
  useEffect(() => {
    const id = wantVoyage.current;
    if (id && trailById.get(id)?.script) startVoyage(id);
  }, [trailById, startVoyage]);
  /** Stáhnout scénář dopředu (najetí na plavbu v rejstříku), aby vyplutí nečekalo. */
  const prefetchVoyage = useCallback(
    (id: string) => {
      const url = trailById.get(id)?.scriptUrl;
      if (url) loadScript(url);
    },
    [trailById, loadScript],
  );

  /** Zapnout pohled: plavba, karta, kraj i filtr skončí, místo na mapě zůstává. */
  const chooseLens = useCallback(
    (id: LensId) => {
      if (id !== 'mapa' && !keyTouched.current && window.innerWidth >= 720 && window.innerHeight > 540) setKeyOpenRaw(true);
      stopSail();
      setVoyage(null);
      setBoat(null);
      setWake([]);
      setSelected(null);
      setRegion(null);
      // pohled má odpověď ukázat hned (A2.3): Proudy začnou jedním proudem, téma se dá v legendě změnit
      const flow = id === 'proudy' && starterThemes.length ? starterThemes[Math.floor(Math.random() * starterThemes.length)] : null;
      setCurrent(flow);
      setOnly(null);
      setKeyHover(null);
      setNote(null);
      setWreckOpen(null);
      setTale(null);
      setTaleHover(null);
      setLegend(false);
      setLens(id);
      setMood(null);
      setTouched(true);
      writeUrl({ pohled: id === 'mapa' ? null : id, jen: flow, plavba: null, ostrov: null, kraj: null, proud: null });
    },
    [stopSail, starterThemes],
  );

  /** Řádek legendy: první klik nechá pracovat jen ostrovy s hodnotou, druhý filtr zruší. */
  const toggleOnly = useCallback(
    (value: string) => {
      if (lens === 'mapa') {
        focusRegion(region === value ? null : value);
        return;
      }
      if (lens === 'prisery') {
        if (tale === value) closeTale();
        else openTale(value);
        return;
      }
      if (lens === 'vraky') setWreckOpen(null);
      const next = only === value ? null : value;
      setOnly(next);
      setNote(null);
      writeUrl({ jen: next });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lens, only, region, focusRegion, tale],
  );

  /**
   * Klik na ostrov: v pohledu Ostrovy plná karta, v ostatních malé okno s odpovědí pohledu. V plavbě ve scénách
   * vždy karta ostrova: pohled patří scéně (kreslí se jen u jejích ostrovů a její okno se otevře samo), ne mapě,
   * takže klik nedává u každé scény jinou nabídku (rozhodnutí majitele 2026-12-02).
   */
  /** Jak vysoko nad ostrovem sahá kresba pohledu: koule tajemství a mraky počasí přesahují sever ostrova. */
  const noteReach = useCallback(
    (isl: Island, l: LensId = lens) => isl.r * (l === 'tajemstvi' ? 1.95 : l === 'pocasi' ? 1.55 : isl.arch ? 1.35 : 1.05),
    [lens],
  );

  /**
   * Místo pro okno nad ostrovem (2026-12-04, majitel): okno pohledu leží nad ostrovem a překrývalo kouli tajemství
   * nebo se zmenšilo s posuvníkem. Když nad ostrovem není dost místa, posune pohled tak, aby ostrov sjel níž
   * (spodek ostrova i jeho jméno zůstanou na obrazovce). Na telefonu se okna samy neotvírají, pohled zůstane.
   */
  const roomForNote = useCallback(
    (isl: Island, from?: View, l: LensId = lens): View => {
      const v = from ?? live.current ?? viewRef.current;
      if (narrow) return v;
      const { w: sw, h } = sizeRef.current;
      const u = v.w / sw;
      const pad = voyagePad();
      const topPx = (isl.y - noteReach(isl, l) - v.y) / u;
      const bottomPx = (isl.y + isl.r * (isl.arch ? 1.35 : 1.05) - v.y) / u + 34;
      const need = Math.min(h * 0.5, 400);
      const shift = Math.min(need - topPx, h - pad.bottom - 16 - bottomPx);
      if (shift <= 4) return v;
      return { ...v, y: v.y - shift * u };
    },
    [lens, narrow, noteReach, voyagePad],
  );

  const pickIsland = useCallback(
    (id: string, fly = false) => {
      if (activeTrail?.scriptUrl) {
        // plavba ve scénách: jen karta ostrova; pohled scény, kamera ani plavba se nemění
        if (!byId.has(id)) return;
        setSelected(id);
        setNote(null);
        setWreckOpen(null);
        setTale(null);
        setTouched(true);
        return;
      }
      if (lens === 'mapa') {
        pick(id);
        return;
      }
      const isl = byId.get(id);
      if (!isl) return;
      setNote(id);
      setWreckOpen(null);
      setTale(null);
      setTouched(true);
      if (fly) {
        const w = Math.min(viewRef.current.w, narrow ? 520 : 760);
        flyTo(roomForNote(isl, { x: isl.x - w / 2, y: isl.y - (w * aspect) / 2, w }), { loose: true });
      } else {
        const v = roomForNote(isl);
        if (v !== (live.current ?? viewRef.current)) flyTo(v, { loose: true });
      }
    },
    [lens, activeTrail, pick, byId, narrow, aspect, flyTo, roomForNote],
  );

  /** Vrak: okno u něj (výňatek z kroniky); šipky v okně projdou vraky ostrova po řadě. */
  const openWreck = useCallback((island: string, key: string) => {
    setNote(null);
    setTale(null);
    setWreckOpen({ island, key });
    setTouched(true);
  }, []);

  /** Příšera: list s legendou vlevo a pohled, ve kterém je vidět příšera i její tři ostrovy. */
  const openTale = useCallback(
    (id: string) => {
      const l = allLegends.find((x) => x.id === id);
      if (!l) return;
      setNote(null);
      setWreckOpen(null);
      setTale(id);
      setTouched(true);
      writeUrl({ jen: id });
      const pts = [[l.x, l.y], ...l.worlds.map((w) => byId.get(w)).filter(Boolean).map((i) => [i!.x, i!.y])];
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const span = Math.max(Math.max(...xs) - Math.min(...xs) + 220, (Math.max(...ys) - Math.min(...ys) + 200) / aspect);
      // list legendy leží vpravo jako karta ostrova (na telefonu dole): obsah na střed volné části rámu vedle listu
      const w = Math.min(CHART_W, Math.max(narrow ? 420 : 620, span * (narrow ? 1.05 : 1.7)));
      const u = w / Math.max(1, size.w);
      const shiftX = narrow ? 0 : ((short ? 312 : 400) * u) / 2;
      const shiftY = narrow ? (size.h * 0.46 * u) / 2 : 0;
      padRightRef.current = narrow ? 0 : short ? 312 : 400;
      padBottomRef.current = narrow ? Math.round(size.h * 0.46) : 0;
      flyTo({ x: cx - w / 2 + shiftX, y: cy - (w * aspect) / 2 + shiftY, w });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allLegends, byId, aspect, narrow, short, size, flyTo],
  );
  const closeTale = useCallback(() => {
    setTale(null);
    writeUrl({ jen: null });
  }, []);

  /** Rozcestník v kartě ostrova: přepne mapu do pohledu a u ostrova otevře jeho okno (u příšery list legendy). */
  const viewIn = useCallback(
    (id: LensId, islandId: string) => {
      const isl = byId.get(islandId);
      if (!isl) return;
      if (id === 'prisery' && isl.legends.length) {
        chooseLens(id);
        openTale(isl.legends[0]);
        return;
      }
      if (id === 'proudy') {
        const own = themes.filter((th) => isl.themes.includes(th.slug));
        startCurrent(own[0]?.slug ?? null);
      } else chooseLens(id);
      setNote(islandId);
      if (id !== 'proudy' && id !== 'vraky') {
        const v = roomForNote(isl, undefined, id);
        if (v !== (live.current ?? viewRef.current)) flyTo(v, { loose: true });
      }
    },
    [byId, chooseLens, openTale, startCurrent, themes, roomForNote, flyTo],
  );

  /** Ostrov, který právě mapujeme: malé okno s datem; z legendy (`fly`) k němu mapa i dopluje. */
  const openCharting = useCallback(
    (fly = false) => {
      if (!charting) return;
      setNote(null);
      setWreckOpen(null);
      setTale(null);
      setSelected(null);
      writeUrl({ ostrov: null });
      setChartingOpen(true);
      setTouched(true);
      if (fly) {
        const w = Math.min(viewRef.current.w, narrow ? 460 : 680);
        flyTo({ x: charting.x - w / 2, y: charting.y - (w * aspect) / 2, w });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [charting, narrow, aspect, flyTo],
  );

  /** Loď propluje kus úseku k (od t0 do t1, 0 = výchozí přístav, 1 = cílový), pohled ji sleduje a za ní zůstává brázda. */
  /** Pohled na obdélník mapy vedle deníku (aspoň tak široký jako pohled na zastávku). */
  const boxView = useCallback(
    (x0: number, y0: number, x1: number, y1: number): View => {
      const pad = voyagePad();
      const edge = narrow ? 46 : 70;
      const u = Math.max(
        (x1 - x0 + 2 * edge) / Math.max(200, size.w - pad.left),
        (y1 - y0 + 2 * edge) / Math.max(160, size.h - pad.top - pad.bottom),
        Math.min(fitAll().w, narrow ? 430 : STOP_W) / size.w,
      );
      const w = u * size.w;
      return {
        x: (x0 + x1) / 2 - (pad.left * u) / 2 - w / 2,
        y: (y0 + y1) / 2 - (pad.top * u) / 2 + (pad.bottom * u) / 2 - (w * aspect) / 2,
        w,
      };
    },
    [voyagePad, narrow, size, fitAll, aspect],
  );

  /**
   * Přelet kamery při přechodu mezi stránkami plavby: pomalu, s plynulým rozjezdem i dojezdem. Když čtenář
   * zrovna drží mapu (tahá prstem nebo myší), kamera mu ji nebere. Stejně pomalu i po „Doplout hned“.
   */
  const pageFly = useCallback(
    (target: View, loose = false) => {
      if (pointers.current.size > 0) return;
      flyTo(target, { slow: true, loose });
    },
    [flyTo],
  );

  /**
   * Proplout úsek trasy od t0 do t1 (0–1). Kamera jednou plynule obsáhne celý úsek a pak stojí; loď a brázda
   * se posouvají přímo v DOM, takže se mapa během plavby nepřekresluje (dřív kamera jela za lodí a celá mapa
   * se každý snímek kreslila znovu: blikalo to a trhalo se). `slow`: plavba ve scénách (čtenář mezitím čte).
   */
  const sailLeg = useCallback(
    async (k: number, t0: number, t1: number, alive: () => boolean, slow = false): Promise<boolean> => {
      const el = legRefs.current[k];
      const len = el ? el.getTotalLength() : 0;
      hurry.current = false;
      if (!el || len <= 0) return false;
      if (reduced()) {
        const pt = el.getPointAtLength(len * t1);
        setBoat([pt.x, pt.y]);
        setView(clamp(stopView(pt.x, pt.y)));
        return false;
      }
      // kamera: celý úsek najednou
      const xs: number[] = [];
      const ys: number[] = [];
      for (let i = 0; i <= 16; i += 1) {
        const pt = el.getPointAtLength(len * (t0 + ((t1 - t0) * i) / 16));
        xs.push(pt.x);
        ys.push(pt.y);
      }
      flyTo(boxView(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)), { slow: true });
      setSailFlowLeg(k);
      const first = el.getPointAtLength(len * t0);
      setBoat([first.x, first.y]);
      // brázda začíná znovu u lodi: po „Doplout hned“ v ní jinak zůstal kus starého úseku a na první
      // snímek se ukázala čára k minulému přístavu (cestu brázdy mění plavba přímo v DOM, mimo React)
      wakeRef.current?.setAttribute('d', `M${first.x.toFixed(1)} ${first.y.toFixed(1)}`);
      /* Příď míří tam, kam loď za chvilku popluje: směr se čte z trasy kousek před lodí, ne z toho, kolik už
         urazila. Dřív se loď otočila, až když ujela 6 jednotek do strany, a na začátku úseku (plavba se rozjíždí
         pomalu) to trvalo i přes sekundu. Teď je otočená hned při vyplutí a před každou zatáčkou. */
      const lo = len * Math.min(t0, t1);
      const hi = len * Math.max(t0, t1);
      const fwd = t1 >= t0 ? 1 : -1;
      const faceAt = (at: number) => {
        const here = el.getPointAtLength(at);
        // na konci úseku (loď zatáčí ke břehu) zbývá málo trasy: tam stačí menší krok do strany
        const left = Math.abs((fwd > 0 ? hi : lo) - at);
        for (const ahead of [10, 22, 40]) {
          const p = el.getPointAtLength(Math.min(hi, Math.max(lo, at + fwd * ahead)));
          // drobné kličky kolem ostrova loď neotáčejí
          if (Math.abs(p.x - here.x) > (left < 12 ? 0.6 : 2.5)) {
            const right = p.x > here.x;
            if (right !== facingRef.current) {
              facingRef.current = right;
              setBoatRight(right);
            }
            return;
          }
        }
      };
      faceAt(len * t0);
      const span = len * Math.abs(t1 - t0);
      const dur = slow ? Math.min(12000, Math.max(7000, span * 24)) : Math.min(3200, Math.max(1500, span * 6));
      dbgAnim('plavba', true);
      const trail: Array<[number, number]> = [[first.x, first.y]];
      return new Promise<boolean>((resolve) => {
        const start = performance.now();
        const tick = (now: number) => {
          if (!alive()) return resolve(false);
          // tlačítko deníku během plavby: loď dopluje hned (na přání čtenáře, jako skok zpět)
          const hurried = hurry.current;
          const q = hurried ? 1 : Math.min(1, (now - start) / dur);
          const e = q < 0.5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2;
          const pt = el.getPointAtLength(len * (t0 + (t1 - t0) * e));
          if (!hurried) faceAt(len * (t0 + (t1 - t0) * e));
          const bs = boatSizeRef.current;
          boatRef.current?.setAttribute('transform', `translate(${(pt.x - bs / 2).toFixed(2)} ${(pt.y - bs * 0.62).toFixed(2)}) scale(${(bs / 18.6).toFixed(4)})`);
          const last = trail[trail.length - 1];
          if (Math.hypot(pt.x - last[0], pt.y - last[1]) > 1.2) {
            trail.push([pt.x, pt.y]);
            if (trail.length > 60) trail.shift();
            wakeRef.current?.setAttribute('d', `M${trail.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`);
          }
          if (q < 1) requestAnimationFrame(tick);
          else {
            if (hurried) stopAnim();
            setSailFlowLeg(null);
            setBoat([pt.x, pt.y]);
            setWake(hurried ? [] : trail.slice(-35));
            dbgAnim('plavba', false);
            hurry.current = false;
            resolve(hurried);
          }
        };
        requestAnimationFrame(tick);
      });
    },
    [clamp, stopView, flyTo, boxView],
  );

  /** Plavba ve scénách: po připlutí zapnout pohled scény jen u jejích ostrovů, otevřít okno u ostrova nebo vrak. */
  const applyScene = useCallback(
    (pg: ScenePage, tr: Trail) => {
      setSailFlowLeg(null);
      setLens(pg.lens ?? 'mapa');
      setCurrent(pg.lens === 'proudy' ? pg.flow : null);
      setOnly(null);
      setKeyHover(null);
      const world = pg.stop !== null && !pg.wide ? tr.stops[pg.stop] : null;
      const isl = world ? byId.get(world) : null;
      const wreck = pg.wreck && isl ? isl.wrecks.find((w) => w.title === pg.wreck) : null;
      // na telefonu zabírá deník spodek rámu: okna u ostrova se neotvírají samy
      if (wreck && isl && !narrow) setWreckOpen({ island: isl.id, key: wreck.key });
      else setWreckOpen(null);
      // příšera: list legendy vpravo jako karta ostrova (kamera patří scéně, adresa se nemění)
      setTale(pg.lens === 'prisery' && pg.legend && !narrow ? pg.legend : null);
      setNote(pg.lens && pg.lens !== 'proudy' && pg.lens !== 'vraky' && pg.lens !== 'prisery' && world && !narrow ? world : null);
    },
    [byId, narrow],
  );

  /**
   * Plavba ve scénách: přejít na stránku scénáře. Krok dopředu k dalšímu ostrovu (nebo na moře mezi nimi)
   * loď propluje a pohled scény naskočí až po připlutí; ostatní skoky jsou okamžité.
   */
  /** Kamera na ostrov scény: když scéna otevře okno pohledu nad ostrovem, ostrov sjede níž, aby se okno vešlo. */
  const sceneView = useCallback(
    (pg: ScenePage, world: string, at: [number, number]): View => {
      const base = stopView(at[0], at[1]);
      const isl = byId.get(world);
      const opens = pg.lens && pg.lens !== 'proudy' && pg.lens !== 'vraky' && pg.lens !== 'prisery' && pg.lens !== 'mapa';
      return isl && opens ? roomForNote(isl, base, pg.lens!) : base;
    },
    [stopView, byId, roomForNote],
  );

  const goScene = useCallback(
    (target: number, animate = true) => {
      const tr = activeTrail;
      if (!tr?.script) return;
      const pages = tr.script.pages;
      const to = Math.min(pages.length - 1, Math.max(0, target));
      const prev = pages[page];
      const pg = pages[to];
      stopAnim();
      const run = (sailRun.current += 1);
      const alive = () => sailRun.current === run;
      const forward = animate && to === page + 1;
      setSelected(null);
      setTouched(true);
      setPage(to);
      setSailing(false);
      setSailFlowLeg(null);
      const quiet = () => {
        setLens('mapa');
        setCurrent(null);
        setNote(null);
        setWreckOpen(null);
        setTale(null);
      };
      const sail = (k: number, t0: number, t1: number, then: () => void) => {
        quiet();
        setSailing(true);
        void (async () => {
          await sailLeg(k, t0, t1, alive, true);
          if (!alive()) return;
          setSailing(false);
          then();
        })();
      };
      /* volné moře: loď stojí uprostřed úseku */
      if (pg.sea !== null) {
        const k = pg.sea;
        setStop(k);
        if (forward && prev && !prev.wide && prev.stop === k) {
          sail(k, 0, 0.5, () => applyScene(pg, tr));
          return;
        }
        const el = legRefs.current[k];
        const mid = el ? el.getPointAtLength(el.getTotalLength() / 2) : null;
        setWake([]);
        setBoat(mid ? [mid.x, mid.y] : null);
        if (mid) pageFly(stopView(mid.x, mid.y));
        applyScene(pg, tr);
        return;
      }
      /* ostrov */
      if (!pg.wide && pg.stop !== null) {
        const k = pg.stop;
        // pohled u víc ostrovů (Kompas u Death Stranding a Pentimentu): kamera na všechny
        const group = pg.lensWorlds.length > 1 ? routeView({ ...tr, stops: pg.lensWorlds }) : null;
        const arrive = () => {
          setBoat(null);
          setWake([]);
          setStop(k);
          const at = roadstead(tr.id, tr.stops[k]);
          if (group) pageFly(group);
          else if (at) pageFly(sceneView(pg, tr.stops[k], at), true);
          applyScene(pg, tr);
        };
        if (forward && prev && k > 0) {
          if (prev.sea === k - 1) return sail(k - 1, 0.5, 1, arrive);
          if (!prev.wide && prev.stop === k - 1) return sail(k - 1, 0, 1, arrive);
        }
        setStop(k);
        setBoat(null);
        setWake([]);
        const at = roadstead(tr.id, tr.stops[k]);
        if (group) pageFly(group);
        else if (at) pageFly(sceneView(pg, tr.stops[k], at), true);
        applyScene(pg, tr);
        return;
      }
      /* celá trasa (vyplutí, portolán, tváře, závěr): loď kotví u posledního navštíveného ostrova */
      setStop(pg.stop ?? 0);
      setBoat(null);
      setWake([]);
      pageFly(routeView(tr.intro && (pg.kind === 'prolog' || pg.kind === 'epilog') ? { ...tr, stops: islands.map((i) => i.id) } : tr));
      applyScene(pg, tr);
    },
    [activeTrail, page, sailLeg, roadstead, pageFly, stopView, sceneView, routeView, applyScene, islands],
  );

  const go = goScene;

  const goStop = useCallback(
    (k: number) => {
      const pages = activeTrail?.script?.pages;
      if (pages) {
        const at = pages.findIndex((p) => p.kind === 'island' && p.stop === k);
        if (at >= 0) goScene(at, false);
      }
    },
    [activeTrail, goScene],
  );

  /* ---------- přiblížení a posun ---------- */
  const zoomAt = useCallback(
    (factor: number, px: number, py: number) => {
      stopAnim();
      setTouched(true);
      setView((v) => {
        const ux = v.x + (px / size.w) * v.w;
        const uy = v.y + (py / size.h) * v.w * aspect;
        const w = Math.min(maxViewW(), Math.max(MIN_W, v.w / factor));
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

  /* Legenda a ovládání vpravo dole drží roh viditelné části mapy (audit Fable 10.10, varianta A, 2026-12-17):
     mapa bývá vyšší než okno, takže „vpravo dole“ znamenalo roh mapy pod obrazovkou. Rám mapy má overflow hidden,
     proto sticky nejde; skript posune spodní okraj ovládání o to, co z mapy leží pod oknem (nejvýš tak, aby
     ovládání zbylo aspoň 20 rem výšky). */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const hidden = Math.max(0, r.bottom - window.innerHeight);
      const room = Math.max(0, r.height - 320);
      el.style.setProperty('--sc-vis-bottom', `${Math.round(Math.min(hidden, room))}px`);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const ro = new ResizeObserver(queue);
    ro.observe(el);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  /* Celá obrazovka jen v rámci stránky (mapa přes celé okno, `is-immersive`). Celou obrazovku
     prohlížeče (Fullscreen API) atlas nežádá: prohlížeč by pokaždé ukázal vlastní hlášku
     „Ukončete stisknutím Esc“, kterou stránka vypnout nemůže (majitel 2026-12-18: rušivá,
     hlavně na telefonu). Zavřít a Esc fungují dál. */
  const enterImmersive = useCallback(() => {
    setImmersive(true);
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
    /* Poloha rámu se během jednoho točení kolečkem nemění: čte se jen na jeho začátku. Čtení v každém kroku
       nutilo prohlížeč hned přepočítat rozvržení (po změně měřítka se texty SVG rozvrhují znovu). */
    let wheelRect: DOMRect | null = null;
    const onWheel = (e: WheelEvent) => {
      if (!wheelRect || !wheelIdle.current) wheelRect = wrapRef.current!.getBoundingClientRect();
      const r = wheelRect;
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const lineScale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dy = e.deltaY * lineScale;
      const dx = e.deltaX * lineScale;
      // Kolečko myši a sevření prstů na touchpadu přibližují, dva prsty na touchpadu posouvají.
      // Kolečko poznáme podle zastaralého wheelDeltaY (násobky 120, i při zvětšeném měřítku obrazovky), jinak
      // podle velkého kroku, který je celé číslo v CSS nebo ve fyzických pixelech (při 125 % je deltaY např. 80).
      const legacy = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
      const dpr = window.devicePixelRatio || 1;
      const whole = (v: number) => Math.abs(v - Math.round(v)) < 0.02;
      // zářez kolečka = 120 (některé prohlížeče ho při zvětšeném měřítku dělí poměrem pixelů, např. 80 při 150 %)
      const notch = typeof legacy === 'number' && Math.abs(legacy * dpr) >= 119 && (legacy % 120 === 0 || whole((legacy * dpr) / 120));
      const mouseLike = e.ctrlKey || (dx === 0 && (notch || (Math.abs(dy) >= 50 && (whole(e.deltaY) || whole(e.deltaY * dpr) || whole(e.deltaY / dpr)))));
      // Na celé mapě se kolečkem dolů (a posunem touchpadu) posouvá stránka, ne mapa: mapa není past.
      const atOverview = (live.current ?? viewRef.current).w >= fitAllRef.current().w * 0.98;
      if (!immersiveRef.current && atOverview && !e.ctrlKey && (mouseLike ? dy > 0 : Math.abs(dy) > Math.abs(dx))) return;
      // Kolečko nad prázdným stolem vedle archu mapy posouvá stránku (majitel 2026-11-30), ne mapu.
      const v = live.current ?? viewRef.current;
      const k = v.w / r.width;
      const mx = v.x + px * k;
      const my = v.y + py * k;
      if (!immersiveRef.current && !e.ctrlKey && (mx < 0 || my < 0 || mx > CHART_W || my > CHART_H)) return;
      e.preventDefault();
      // plavba při kolečku běží dál (loď pluje, čtenář si mezitím prohlíží mapu)
      // Kolečko jde mimo React jako tah prstem (vrstvy se jen posouvají a zvětšují), stav se zapíše až po
      // chvíli klidu. Dřív každý zářez překreslil celou mapu a při oddalování i vrstvu: obrazovka problikávala.
      const ops = wheelOps.current;
      if (!ops) {
        if (mouseLike) zoomAt(Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), px, py);
        else panBy(-dx, -dy);
        return;
      }
      stopAnim();
      setTouched(true);
      if (mouseLike) ops.zoom(Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)), px, py);
      else ops.pan(-dx, -dy);
      if (wheelIdle.current) clearTimeout(wheelIdle.current);
      else dbgAnim('kolečko', true);
      /* Klid kolečka se pozná až v dalším snímku: když obnova vrstvy zdrží hlavní vlákno, časovač by vypršel
         dřív, než se zpracují kroky kolečka čekající ve frontě (prohlížeč je doručí před snímkem). Mapa by si
         myslela, že čtenář přestal, zapsala pohled, naostřila vrstvu a zdržela se znovu: obnovy se řetězily. */
      const gen = (wheelGen.current += 1);
      const arm = (ms: number) => {
        wheelIdle.current = setTimeout(() => {
          requestAnimationFrame(() => {
            if (gen !== wheelGen.current) return; // mezitím přišel další krok a nastavil si vlastní čekání
            const quiet = performance.now() - wheelAt.current;
            if (quiet < 150) return arm(160 - quiet);
            wheelIdle.current = null;
            wheelOps.current?.commit();
            dbgAnim('kolečko', false);
          });
        }, ms);
      };
      wheelAt.current = performance.now();
      arm(160);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt, panBy, stopSail]);

  /* kolečko mimo React (operace se doplní, až budou `liveZoom`, `livePan` a `commitLive` definované níž) */
  const wheelOps = useRef<{ zoom: (f: number, px: number, py: number) => void; pan: (dx: number, dy: number) => void; commit: () => void } | null>(null);
  const wheelIdle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wheelGen = useRef(0);
  const wheelAt = useRef(0);

  /* ---------- tažení mimo React ----------
     Prst posouvá mapu přímo: nový pohled se zapíše do transformace obou vrstev SVG a do plátna efektů.
     React se překreslí, jen když pohled vyjede z vykreslené vrstvy (nebo se moc změní měřítko) a po puštění. */
  const applyLive = useCallback(
    (v: View) => {
      live.current = v;
      const d = drawnRef.current;
      const vu = v.w / size.w;
      // rozměry z poslední vykreslené vrstvy, ne z DOM: čtení `offsetWidth` nutilo prohlížeč při každém kroku
      // kolečka hned přepočítat rozvržení (texty SVG se po změně měřítka rozvrhují znovu)
      const lw = d && layerRefs.current[0] ? d.w : 0;
      const lh = d ? d.h : 0;
      const k = d ? d.u / vu : 0;
      const scaleOk = d?.flight !== undefined ? k <= 8 && k >= 0.12 : k <= (zoomLoose() ? ZOOM_LOOSE_UP : 2) && k >= 0.5;
      const inside =
        d && lw > 0 && scaleOk && v.x >= d.x && v.y >= d.y && v.x + v.w <= d.x + lw * d.u && v.y + v.w * (size.h / size.w) <= d.y + lh * d.u;
      if (!d || !inside) {
        // vyjeli jsme z vrstvy: nový výřez nakreslí React (render čte živý pohled)
        setView(v);
        return;
      }
      const tf = `translate(${((d.x - v.x) / vu).toFixed(2)}px, ${((d.y - v.y) / vu).toFixed(2)}px) scale(${k.toFixed(5)})`;
      for (const el of layerRefs.current) if (el) el.style.transform = tf;
      const f = frameRef.current;
      f.x = v.x;
      f.y = v.y;
      f.w = v.w;
      fxMoved.current?.();
    },
    [size.w, size.h],
  );
  applyLiveRef.current = applyLive;
  /** Konec tažení: pohled jde do stavu (jména, karta, odkazy), vrstvy zůstanou, kde jsou. */
  const commitLive = useCallback(() => {
    const v = live.current;
    if (!v) return;
    live.current = null;
    setView(v);
  }, []);
  const livePan = useCallback(
    (dxPx: number, dyPx: number) => {
      const v = live.current ?? viewRef.current;
      const upp = v.w / size.w;
      applyLive(clamp({ x: v.x - dxPx * upp, y: v.y - dyPx * upp, w: v.w }));
    },
    [size.w, clamp, applyLive],
  );
  const liveZoom = useCallback(
    (factor: number, px: number, py: number, dxPx: number, dyPx: number) => {
      const v = live.current ?? viewRef.current;
      const ux = v.x + (px / size.w) * v.w;
      const uy = v.y + (py / size.h) * v.w * aspect;
      const w = Math.min(maxViewW(), Math.max(MIN_W, v.w / factor));
      const upp = w / size.w;
      // rychlost a směr přibližování (z požadovaných kroků, ne z výsledku: na dorazu se měřítko nemění)
      const z = zoomRate.current;
      const now = performance.now();
      z.log.push({ t: now, l: -Math.log(factor) });
      while (z.log.length > 1 && now - z.log[0].t > ZOOM_RATE_MS) z.log.shift();
      const span = z.log.reduce((sum, e) => sum + e.l, 0);
      if (z.log.length >= 2 && Math.abs(span) >= ZOOM_FAST_LN) z.fastAt = now;
      z.dir = Math.sign(span);
      z.t = now;
      z.fx = px / size.w;
      z.fy = py / size.h;
      applyLive(clamp({ x: ux - (px / size.w) * w - dxPx * upp, y: uy - (py / size.h) * w * aspect - dyPx * upp, w }));
    },
    [size.w, size.h, aspect, clamp, fitAll, applyLive],
  );
  wheelOps.current = { zoom: (f, px, py) => liveZoom(f, px, py, 0, 0), pan: livePan, commit: commitLive };
  /* stopy prstu za posledních ~100 ms: z nich rychlost pro setrvačnost po puštění */
  const trace = useRef<Array<{ t: number; x: number; y: number }>>([]);
  const startFling = useCallback(() => {
    const pts = trace.current;
    trace.current = [];
    const now = performance.now();
    const recent = pts.filter((p) => now - p.t < 100);
    if (recent.length < 2 || reduced() || now - recent[recent.length - 1].t > 60) return false;
    const a = recent[0];
    const b = recent[recent.length - 1];
    const dt = Math.max(16, b.t - a.t);
    let vx = (b.x - a.x) / dt; // px za ms
    let vy = (b.y - a.y) / dt;
    if (Math.hypot(vx, vy) < 0.25) return false;
    const max = 4;
    const sp = Math.hypot(vx, vy);
    if (sp > max) {
      vx *= max / sp;
      vy *= max / sp;
    }
    let last = now;
    const step = (t: number) => {
      const ms = Math.min(34, t - last);
      last = t;
      const decay = Math.exp(-ms / 325); // doznívání jako u map v telefonu
      vx *= decay;
      vy *= decay;
      livePan(vx * ms, vy * ms);
      if (Math.hypot(vx, vy) < 0.02) {
        fling.current = null;
        commitLive();
        return;
      }
      fling.current = requestAnimationFrame(step);
    };
    fling.current = requestAnimationFrame(step);
    return true;
  }, [livePan, commitLive]);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    moved: number;
    pinch: number | null;
    downOn: string | null;
    harbour: [string, string] | null;
    wreck: string | null;
    legend: string | null;
    charting: boolean;
  }>({
    moved: 0,
    pinch: null,
    downOn: null,
    harbour: null,
    wreck: null,
    legend: null,
    charting: false,
  });
  const lastTap = useRef(0);

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    // přelet kamery skončí, plavba lodi běží dál (dřív klik do mapy plavbu zastavil a „Plout dál“ pak
    // přeskočil na další stránku)
    stopAnim();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    trace.current = [];
    const islandEl = (e.target as Element).closest('[data-island]');
    const harbourEl = (e.target as Element).closest('[data-voyage]');
    const single = pointers.current.size === 1;
    gesture.current = {
      moved: single ? 0 : 99,
      pinch: null,
      downOn: single ? (islandEl?.getAttribute('data-island') ?? null) : null,
      harbour: single && harbourEl ? [harbourEl.getAttribute('data-voyage')!, harbourEl.getAttribute('data-at')!] : null,
      wreck: single ? ((e.target as Element).closest('[data-wreck]')?.getAttribute('data-wreck') ?? null) : null,
      legend: single ? ((e.target as Element).closest('[data-legend]')?.getAttribute('data-legend') ?? null) : null,
      charting: single && Boolean((e.target as Element).closest('[data-charting]')),
    };
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (dbg.on) dbg.moves++;
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    if (pointers.current.size === 1) {
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      gesture.current.moved += Math.abs(dx) + Math.abs(dy);
      if (gesture.current.moved > 5) {
        if (!touched) setTouched(true);
        // s otevřeným okénkem pohledu (stojí v pixelech obrazovky) postaru přes React, ať jede s ostrovem
        if (note) panBy(dx, dy);
        else {
          livePan(dx, dy);
          const tr = trace.current;
          tr.push({ t: performance.now(), x: cur.x, y: cur.y });
          if (tr.length > 12) tr.shift();
        }
      }
      pointers.current.set(e.pointerId, cur);
    } else if (pointers.current.size === 2) {
      pointers.current.set(e.pointerId, cur);
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const r = wrapRef.current!.getBoundingClientRect();
      const mx = (a.x + b.x) / 2 - r.left;
      const my = (a.y + b.y) / 2 - r.top;
      if (gesture.current.pinch) {
        // posun středem sevření
        const pm = (prev.x - cur.x) / 2;
        const pn = (prev.y - cur.y) / 2;
        if (note) {
          zoomAt(d / gesture.current.pinch, mx, my);
          panBy(-pm, -pn);
        } else {
          if (!touched) setTouched(true);
          liveZoom(d / gesture.current.pinch, mx, my, -pm, -pn);
        }
      }
      trace.current = [];
      gesture.current.pinch = d;
    }
  };

  const onPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const was = pointers.current.size;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0 && live.current) {
      // po švihu mapa ještě dojede (setrvačnost), jinak se pohled hned zapíše
      if (!(was === 1 && e.type === 'pointerup' && startFling())) commitLive();
    } else if (pointers.current.size === 1) trace.current = [];
    if (was === 1 && gesture.current.moved <= 5) {
      const id = gesture.current.downOn;
      const harbour = gesture.current.harbour;
      const wreckHit = gesture.current.wreck;
      const legendHit = gesture.current.legend;
      const now = performance.now();
      if (wreckHit) {
        const [wi, wk] = wreckHit.split('|');
        openWreck(wi, wk);
      } else if (legendHit) openTale(legendHit);
      else if (gesture.current.charting) openCharting();
      else if (harbour) {
        // kotva: vyplout po putování, nebo (na jeho trase) doplout k tomuto ostrovu
        if (voyage === harbour[0] && activeTrail) goStop(activeTrail.stops.indexOf(harbour[1]));
        else startVoyage(harbour[0]);
      } else if (id) pickIsland(id);
      else if (now - lastTap.current < 320) {
        const r = wrapRef.current!.getBoundingClientRect();
        zoomAt(1.8, e.clientX - r.left, e.clientY - r.top);
      } else if (note) setNote(null);
      else if (chartingOpen) setChartingOpen(false);
      else if (wreckOpen) setWreckOpen(null);
      else if (tale) closeTale();
      else if (selected) deselect();
      lastTap.current = now;
    }
    if (pointers.current.size < 2) gesture.current.pinch = null;
  };

  escRef.current = () => {
    if (voyagesOpen) setVoyagesOpen(false);
    else if (legend) setLegend(false);
    else if (chartingOpen) setChartingOpen(false);
    else if (note) setNote(null);
    else if (wreckOpen) setWreckOpen(null);
    else if (tale) closeTale();
    else if (selected) deselect();
    else if (voyage) startVoyage(null);
    else if (current) startCurrent(null);
    else if (only) toggleOnly(only);
    else if (region) focusRegion(null);
    else if (mood) setMood(null);
    else if (immersive) exitImmersive();
    else return false;
    return true;
  };

  /* po přepnutí celé obrazovky se rám zvětší či zmenší: pohled se znovu zaměří na to, co čtenář sledoval */
  const refocusRef = useRef<() => void>(() => {});
  refocusRef.current = () => {
    if (activeTrail) go(page, false);
    else if (selected) pick(selected);
  };
  useEffect(() => {
    const id = setTimeout(() => refocusRef.current(), 140);
    return () => clearTimeout(id);
  }, [immersive]);

  /** Celá mapa: v pohledu Ostrovy zruší i kraj a plavbu, v ostatních pohledech jen oddálí (pohled a filtr zůstanou). */
  const wholeChart = () => {
    if (lens === 'mapa') focusRegion(null);
    else {
      setNote(null);
      flyTo(fitAll());
    }
  };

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
    else if (e.key === '0') wholeChart();
    else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (immersive) exitImmersive();
      else enterImmersive();
    } else if (e.key === 'Escape') {
      if (!escRef.current()) return;
    } else return;
    e.preventDefault();
  };

  /* ---------- odvozené vrstvy ---------- */
  const sel = selected ? (byId.get(selected) ?? null) : null;
  /* pohled je zapnutý mimo plavbu, v plavbě ve scénách pohled scény */
  const lensOn = lens !== 'mapa';
  const noted = note ? (byId.get(note) ?? null) : null;
  const taleLegend = tale ? (legends.find((l) => l.id === tale) ?? null) : null;
  const wreckIsland = wreckOpen ? (byId.get(wreckOpen.island) ?? null) : null;
  const openedWreck = wreckIsland ? (wreckIsland.wrecks.find((w) => w.key === wreckOpen!.key) ?? null) : null;
  const keyGroups = useMemo(() => lensGroups(lens, islands, regions, locale, legends), [lens, islands, regions, locale, legends]);
  /* příšera, která svítí: vybraná, nebo pod kurzorem (na mapě či v legendě) */
  const litLegend = lens === 'prisery' ? (tale ?? taleHover ?? keyHover) : null;
  const litWorlds = litLegend ? (legends.find((l) => l.id === litLegend)?.worlds ?? null) : null;
  /* plátno pohledu: v každém pohledu kromě Ostrovů; v plavbě ve scénách jen pohled scény */
  const fxLenses = useMemo<FxLens[]>(() => {
    // Tři tváře jsou pohled, který má jen plavba
    if (script) return scene?.faces?.length ? ['tvare'] : lens === 'mapa' ? [] : [lens];
    if (activeTrail) return [];
    return lens === 'mapa' ? [] : [lens];
  }, [lens, activeTrail, script, scene]);
  const fxIslands = useMemo<FxIsland[]>(() => {
    if (!fxLenses.length || fxLenses[0] === 'proudy') return [];
    const withRings = fxLenses.includes('vody') || fxLenses.includes('tvare');
    const pick = (i: Island): FxIsland => {
      const sh = shapes.get(i.id)!;
      const fog =
        fxLenses.includes('tajemstvi') && sh.fog
          ? {
              cx: sh.fog.cx,
              cy: sh.fog.cy,
              rx: sh.fog.rx,
              ry: sh.fog.ry,
              angle: sh.fog.angle,
              shore: sh.fog.shorePts,
              alts: sh.fog.altPts,
              end: sh.fog.end,
              mark: sh.fog.mark,
              holder: i.fog?.holder ?? null,
              kind: i.mystery?.id ?? null,
              known: i.known,
            }
          : null;
      return {
        id: i.id,
        x: i.x,
        y: i.y,
        r: i.r * (i.arch ? 1.3 : 1),
        climate: i.climate,
        overcast: i.climate === 'zatazeno',
        landmark: i.landmark,
        order: i.order,
        moral: i.moral,
        real: i.real,
        deviation: i.deviation,
        crest: sh.crest,
        crestSize: sh.crestSize,
        compass: sh.compass,
        rings: withRings ? waterRings(i.id, i.x, i.y, i.r, i.arch) : [],
        fog,
        wrecks: fxLenses.includes('vraky') ? i.wrecks.map((w) => ({ x: w.x, y: w.y, band: w.band })) : undefined,
      };
    };
    if (script) {
      // plavba ve scénách: pohled pracuje jen u ostrovů scény
      if (fxLenses[0] === 'tvare') {
        const lit = scene?.faces ?? [];
        return (script.stops.map((id) => byId.get(id)).filter(Boolean) as Island[])
          .map((i) => ({ ...pick(i), faces: lit.filter((f) => script.faces[f]?.worlds.includes(i.id)) }))
          .filter((f) => f.faces.length);
      }
      return islands
        .filter((i) => sceneSet?.has(i.id))
        // důkaz: ostrovy naskočí po řadě podle souřadnice ze scénáře (`orderBy`), jinak od nejnižší Reality
        .sort((a, b) =>
          scene?.order
            ? scene.order.indexOf(a.id) - scene.order.indexOf(b.id)
            : scene?.kind === 'proof'
              ? a.real - b.real || a.deviation - b.deviation
              : 0,
        )
        .filter((i) => (fxLenses[0] === 'tajemstvi' ? i.fog && shapes.get(i.id)?.fog : fxLenses[0] === 'vraky' ? i.wrecks.length : true))
        .map(pick);
    }
    if (activeTrail) return [];
    if (fxLenses[0] === 'prisery') {
      // příšery v plátně: záře a kruhy na vodě kolem tvora (místo ostrova jen bod v moři)
      return legends.map((l) => ({
        id: `legend:${l.id}`,
        x: l.x,
        y: l.y,
        r: 18,
        climate: null,
        landmark: null,
        moral: 0,
        real: 0,
        deviation: 0,
        crest: [l.x, l.y] as [number, number],
        crestSize: 0,
        compass: [l.x, l.y] as [number, number],
        rings: [],
        fog: null,
        // kruhy na vodě se kreslí jen po moři: ostrovy v dosahu (střed a poloměr pobřeží) je přeruší
        monster: {
          state: litLegend ? (litLegend === l.id ? 1 : 2) : 0,
          avoid: islands
            .filter((i) => Math.hypot(i.x - l.x, i.y - l.y) < i.r * 1.4 + 140)
            .map((i) => [i.x, i.y, i.r * (i.arch ? 1.35 : 1.08)] as [number, number, number]),
        },
      }));
    }
    return (
      fxLenses[0] === 'tajemstvi'
        ? islands.filter((i) => i.fog && shapes.get(i.id)?.fog)
        : fxLenses[0] === 'vraky'
          ? islands.filter((i) => i.wrecks.length)
          : islands
    ).map(pick);
  }, [fxLenses, activeTrail, islands, byId, shapes, legends, litLegend, script, scene, sceneSet]);
  /* mořský proud v plátně: úseky mezi ostrovy s tématem */
  const fxFlows = useMemo<FxFlow[]>(
    () => (lens === 'proudy' && (!activeTrail || script) ? currentLegs.map((leg) => ({ id: `${current}:${leg.from}-${leg.to}`, pts: leg.pts })) : []),
    [lens, activeTrail, currentLegs, current, script],
  );
  /* barva hodnoty v pohledu: ostrov ji dostane místo barvy archetypu (Počasí, Moc, Vody, Kompas, u Tajemství
     barva toho, kdo mezeru drží, u Proudů ostrovy s tématem) */
  const tones = useMemo(() => {
    if (script && scene?.faces?.length) {
      // Tři tváře: ostrov nese barvu první svítící tváře
      const map = new Map<string, CSSProperties>();
      for (const f of scene.faces)
        for (const id of script.faces[f]?.worlds ?? []) {
          const h = LENS_HUES[`tvar${f}`];
          if (h && !map.has(id)) map.set(id, hueStyle(h.light, h.dark));
        }
      return map.size ? map : null;
    }
    if (!lensOn) return null;
    const map = new Map<string, CSSProperties>();
    for (const i of islands) {
      if (sceneSet && !sceneSet.has(i.id)) continue;
      const value =
        lens === 'proudy'
          ? current && i.themes.includes(current)
            ? 'proud'
            : null
          : lens === 'prisery'
            ? litWorlds?.includes(i.id)
              ? 'prisera'
              : null
            : lens === 'vraky'
              ? null
              : lensValues(i, lens).find((v) => LENS_HUES[v]);
      const h = value ? LENS_HUES[value] : null;
      if (h) map.set(i.id, hueStyle(h.light, h.dark));
    }
    return map.size ? map : null;
  }, [lensOn, lens, islands, current, litWorlds, script, scene, sceneSet]);
  /* pohled Vraky: rozsvítí se jen linky hloubky, na kterých vrak leží, v barvě jeho pásma stáří (filtr z legendy
     nechá svítit jen linky vybraného pásma) */
  const wreckLines = useMemo(() => {
    if (lens !== 'vraky' || !lensOn) return null;
    const band = keyHover ?? only;
    const map = new Map<string, Map<number, CSSProperties>>();
    for (const i of islands) {
      if (sceneSet && !sceneSet.has(i.id)) continue;
      for (const w of i.wrecks) {
        const focus = wreckOpen?.island ?? note;
        if (focus ? focus !== i.id : band && w.band !== band) continue;
        const h = LENS_HUES[w.band];
        if (!h) continue;
        const lines = map.get(i.id) ?? new Map<number, CSSProperties>();
        if (!lines.has(w.ring)) lines.set(w.ring, hueStyle(h.light, h.dark));
        map.set(i.id, lines);
      }
    }
    return map;
  }, [lens, lensOn, islands, keyHover, only, wreckOpen, note, sceneSet]);
  const focusIds = useMemo(() => {
    if (sel) return new Set([sel.id, ...sel.kin.map((k) => k.id)]);
    // úvodní plavba na vyplutí a přistání ukazuje celou mapu (výklad mluví o všech ostrovech)
    if (activeTrail?.intro && (scene?.kind === 'prolog' || scene?.kind === 'epilog')) return null;
    if (activeTrail) return new Set(activeTrail.stops);
    if (current) return new Set(currentStops);
    if (lens === 'prisery') return litWorlds ? new Set(litWorlds) : null;
    if (lens === 'vraky' && wreckOpen) return new Set([wreckOpen.island]);
    // legenda: najetí na řádek zvýrazní ostrovy s hodnotou, klik je nechá pracovat samotné
    if (lens === 'mapa' && mood && !keyHover) return new Set(islands.filter((i) => moodKeys(i).includes(mood)).map((i) => i.id));
    const value = lens === 'mapa' ? (keyHover ?? region) : lens === 'proudy' ? null : (keyHover ?? only);
    if (value) return new Set(islands.filter((i) => lensValues(i, lens).includes(value)).map((i) => i.id));
    return null;
  }, [sel, activeTrail, scene, region, islands, current, currentStops, lens, keyHover, only, litWorlds, wreckOpen, mood]);
  const stopId = activeTrail && !sel ? (activeTrail.stops[stop] ?? null) : null;
  /* plavba ve scénách: značky pohledu jen u ostrovů scény */
  const sceneIslands = useMemo(() => (sceneSet ? islands.filter((i) => sceneSet.has(i.id)) : islands), [sceneSet, islands]);

  /* skutečných jednotek mapy na pixel (pro okna a plátno nad mapou) */
  /* během tažení se vrstvy počítají ze živého pohledu, aby je překreslení Reactu nevrátilo zpět */
  const cur = live.current ?? view;
  const viewUpp = cur.w / size.w;

  /* Vykreslený výřez: vrstvy SVG jsou o okraj větší než rám a mezi překresleními se jen posouvají a zvětšují.
     Nový výřez se bere, když pohled vyjede z okraje, měřítko uteče moc daleko, změní se rám, nebo se pohyb zastaví. */
  const overscan = coarse ? OVERSCAN_TOUCH : OVERSCAN;
  const drawn = (() => {
    const d = drawnRef.current;
    /* `rest` = naostření po zastavení pohybu: vrstva přesně pro současný pohled, bez předvídání */
    const fresh = (rest = false): Drawn => {
      if (dbg.on) dbg.refreshes++;
      /* Když se celá mapa, kam až pohled smí dojet, vejde do rozumné vrstvy, nakreslí se celá: posun prstem pak
         vrstvu nikdy nepřekresluje (prohlížeč si dlaždice jednou vykreslí a drží je), nový výřez až po změně měřítka. */
      const h = cur.w * aspect;
      const ex = cur.w >= CHART_W ? [(CHART_W - cur.w) / 2, (CHART_W + cur.w) / 2] : [-cur.w / 2, CHART_W + cur.w / 2];
      const ey = h >= CHART_H ? [(CHART_H - h) / 2, (CHART_H + h) / 2] : [-h / 2, CHART_H + h / 2];
      /* K tomu nejširší pohled, kam jde oddálit (o kousek víc než celá mapa), a současný pohled: u celé mapy
         byla vrstva přesně velká jako pohled a každý krok kolečka na dorazu oddálení ji kreslil znovu. */
      const far = clamp({ x: CHART_W / 2 - 5e5, y: CHART_H / 2 - 5e5 * aspect, w: 1e6 });
      ex[0] = Math.min(ex[0], far.x, cur.x);
      ex[1] = Math.max(ex[1], far.x + far.w, cur.x + cur.w);
      ey[0] = Math.min(ey[0], far.y, cur.y);
      ey[1] = Math.max(ey[1], far.y + far.w * aspect, cur.y + h);
      const fw = Math.ceil((ex[1] - ex[0]) / viewUpp);
      const fh = Math.ceil((ey[1] - ey[0]) / viewUpp);
      if (fw <= FULL_LAYER_MAX && fh <= FULL_LAYER_MAX)
        return { x: ex[0], y: ey[0], u: viewUpp, w: fw, h: fh, sw: size.w, sh: size.h, settled, full: true, over: overscan };
      /* Při oddalování vrstva hned pokryje i to, kam pohled nejspíš dojede (dvojnásobek pohledu kolem středu):
         jinak by každý krok kolečka vyjel z okraje a vrstva se kreslila znovu a znovu. Po zastavení se vrstva
         obnoví v běžné velikosti (`settled`). */
      const z = zoomRate.current;
      const moving = !rest && live.current !== null;
      const zoomed = moving && performance.now() - z.t < ZOOM_LOOSE_MS;
      const dirOut = zoomed && z.dir > 0;
      const zoomingOut = !rest && d !== null && (dirOut || viewUpp > d.u * 1.02);
      /* Pohled je v pohybu (tah, oddalování): větší vrstva, ať další krok hned nevyjede z okraje. Při
         přibližování se pohled jen zmenšuje uvnitř vrstvy, tam větší okraj není k ničemu. */
      const dirIn = zoomed && z.dir < 0;
      const grow = zoomingOut || (moving && !dirIn) ? Math.max(overscan, Math.min(2.4, FULL_LAYER_MAX / size.w, FULL_LAYER_MAX / size.h)) : overscan;
      const lw = Math.round(size.w * grow);
      const lh = Math.round(size.h * grow);
      const u = viewUpp;
      const uw = lw * u;
      const uh = lh * u;
      const curH = cur.w * aspect;
      /* Při oddalování se pohled rozpíná kolem místa pod kurzorem: vrstva leží kolem něj ve stejném poměru,
         takže vydrží celé oddálení na `grow` násobek, ať je kurzor kdekoli (vrstva na střed pohledu by při
         kurzoru u kraje došla dřív). */
      let x = dirOut ? cur.x + z.fx * cur.w - z.fx * uw : cur.x - (uw - cur.w) / 2;
      let y = dirOut ? cur.y + z.fy * curH - z.fy * uh : cur.y - (uh - curH) / 2;
      if (dirOut) {
        // střed pohledu nesmí z mapy (viz `clamp`), střed vrstvy tedy také ne; současný pohled v ní zůstane celý
        x = Math.min(CHART_W, Math.max(0, x + uw / 2)) - uw / 2;
        y = Math.min(CHART_H, Math.max(0, y + uh / 2)) - uh / 2;
        x = Math.max(cur.x + cur.w - uw, Math.min(cur.x, x));
        y = Math.max(cur.y + curH - uh, Math.min(cur.y, y));
      }
      return { x, y, u, w: lw, h: lh, sw: size.w, sh: size.h, settled, full: false, over: overscan };
    };
    const fl = flightRef.current;
    if (fl) {
      if (d && d.flight === fl.id && d.sw === size.w && d.sh === size.h) return d;
      if (dbg.on) dbg.refreshes++;
      // vrstva přes celou dráhu přeletu (s okrajem), snímky ji jen posouvají a zvětšují
      const pad = 24 * fl.u;
      return (drawnRef.current = {
        x: fl.x0 - pad,
        y: fl.y0 - pad,
        u: fl.u,
        w: Math.ceil((fl.x1 - fl.x0 + 2 * pad) / fl.u),
        h: Math.ceil((fl.y1 - fl.y0 + 2 * pad) / fl.u),
        sw: size.w,
        sh: size.h,
        settled,
        full: false,
        over: overscan,
        flight: fl.id,
      });
    }
    if (!d || d.flight !== undefined || d.sw !== size.w || d.sh !== size.h || d.settled !== settled || d.over !== overscan) return (drawnRef.current = fresh(true));
    const k = d.u / viewUpp;
    const inside = cur.x >= d.x && cur.y >= d.y && cur.x + cur.w <= d.x + d.w * d.u && cur.y + cur.w * aspect <= d.y + d.h * d.u;
    if (!inside || k > (zoomLoose() ? ZOOM_LOOSE_UP : 2) || k < 0.5) return (drawnRef.current = fresh());
    return d;
  })();
  const layerW = drawn.w;
  const layerH = drawn.h;
  /* jednotek mapy na pixel ve vykreslené vrstvě: podle nich se počítá všechno, co má na obrazovce stálou velikost */
  const upp = drawn.u;
  frameRef.current.du = drawn.u;
  const layerStyle: CSSProperties = {
    width: layerW,
    height: layerH,
    transform: `translate(${((drawn.x - cur.x) / viewUpp).toFixed(2)}px, ${((drawn.y - cur.y) / viewUpp).toFixed(2)}px) scale(${(drawn.u / viewUpp).toFixed(5)})`,
  };
  /* Po každém vykreslení se transformace vrstev zapíše do DOM natvrdo. React porovnává styl s minulým
     vykreslením, ne s tím, co je v DOM: tah a kolečko ale transformaci přepisují přímo (`applyLive`). Když pak
     nová vrstva dostala stejný text transformace jako ta minulá (dvě vrstvy stejné velikosti po sobě, třeba
     při oddalování), React styl nezměnil a nová vrstva zůstala se starým posunem a zvětšením: celá mapa se na
     okamžik (až do dalšího kroku kolečka, někdy 150 ms) nakreslila ve špatné velikosti. To bylo to blikání. */
  useLayoutEffect(() => {
    for (const el of layerRefs.current) if (el) el.style.transform = layerStyle.transform as string;
  });
  /* Výzdoba mapy s textem (růžice, kartuše, měřítko, jména krajů, „zde budou světy“), která leží celá mimo
     vykreslenou vrstvu, se vůbec nekreslí. Vidět být nemůže (vrstvu ořízne SVG), ale prohlížeč ji za okrajem
     obrazovky kreslí dál a text mimo obrazovku na počítači nesloučí do vrstvy mapy: vznikla by další obří
     skládaná vrstva (B29 v dokumentu mapy). */
  const layerX1 = drawn.x + drawn.w * drawn.u;
  const layerY1 = drawn.y + drawn.h * drawn.u;
  const inLayer = (x0: number, y0: number, x1: number, y1: number) => x1 >= drawn.x && x0 <= layerX1 && y1 >= drawn.y && y0 <= layerY1;
  const nameSize = NAME_PX * upp;
  /* maják jen na čisté mapě (pohled Ostrovy) a mimo plavbu; věž má stálou velikost na obrazovce */
  const showBeacon = lens === 'mapa' && !activeTrail;
  const beaconPx = narrow ? BEACON_PX - 4 : BEACON_PX;
  const beaconIsl = beacon ? byId.get(beacon.id) : undefined;
  // stálá velikost na obrazovce, při velkém přiblížení roste s ostrovem, aby u něj nevypadal jako tečka
  const beaconH = Math.max(beaconPx * upp, beaconIsl ? Math.min(34, beaconIsl.r * 0.55) : 0);
  beaconHRef.current = beaconH;
  /* bóje u nově zmapovaných ostrovů (stálá velikost na obrazovce, jako maják jen v pohledu Ostrovy mimo plavbu) */
  const buoys = useMemo(
    () =>
      fresh
        .map((id) => byId.get(id))
        .filter((i): i is Island => Boolean(i))
        .map((i) => ({ id: i.id, ...buoySpot(i, islands, plan[i.id] ?? [], beacon && beacon.id === i.id ? beacon.angle : null) })),
    [fresh, byId, islands, plan, beacon],
  );
  const buoyPx = narrow ? 20 : 23;
  const emergingGeo = useMemo(
    () => emergingIds.map((id) => byId.get(id)).filter((i): i is Island => Boolean(i)).map((i) => ({ x: i.x, y: i.y, r: i.r, arch: i.arch })),
    [emergingIds, byId],
  );

  // Jména bez překryvů: hladový výběr podle priority.
  const names = useMemo(() => {
    const order = [...islands].sort((a, b) => {
      const pr = (i: Island) =>
        (i.id === selected ? 1000 : 0) +
        (i.id === hovered ? 900 : 0) +
        (i.id === stopId ? 800 : 0) +
        (sceneSet?.has(i.id) ? 700 : 0) +
        (sel?.kin.some((k) => k.id === i.id) ? 500 : 0) +
        (focusIds?.has(i.id) ? 200 : 0) +
        (i.iconic ? 100 : 0) +
        i.r;
      return pr(b) - pr(a);
    });
    const boxes: Array<[number, number, number, number]> = [];
    // štítek ostrova, který právě mapujeme, má přednost (stejné míry jako ChartingMark)
    if (charting && lens === 'mapa' && !activeTrail) {
      const fs = 9.5 * upp;
      const ly = charting.foot + 13 * upp;
      const lw = 15 * fs * 0.8;
      boxes.push([charting.x - lw / 2, ly - fs, charting.x + lw / 2, ly + fs * 1.75]);
    }
    // bóje se štítkem „Nově zmapováno“ (míry jako BuoyGlyph: štítek 14,6 dílku nad hladinou, písmo 4,2 z 12)
    if (lens === 'mapa' && !activeTrail) {
      for (const b of buoys) {
        const k = (buoyPx * upp) / 12;
        const bw = 15 * 4.2 * k * 0.82;
        boxes.push([b.x - bw / 2, b.y - 19 * k, b.x + bw / 2, b.y + 4 * k]);
      }
    }
    // pohled Kompas: růžice u ostrovů (míry jako paintCompass) zabírají místo, jméno se jim vyhne (2026-12-16)
    if (lens === 'kompas') {
      for (const i of islands) {
        if (sceneSet && !sceneSet.has(i.id)) continue;
        const sh = shapes.get(i.id);
        if (!sh) continue;
        const R = Math.max(Math.min(15, Math.max(9, i.r * 0.4)), 13 * upp);
        const dx = sh.compass[0] - i.x;
        const dy = sh.compass[1] - i.y;
        const d = Math.hypot(dx, dy) || 1;
        const cx = sh.compass[0] + (dx / d) * R * 1.15;
        const cy = sh.compass[1] + (dy / d) * R * 1.15;
        boxes.push([cx - R * 1.05, cy - R * 1.6, cx + R * 1.05, cy + R * 1.05]);
      }
    }
    const regionBoxes = regions.map((r) => {
      const lines = locale === 'cs' ? r.linesCs : r.linesEn;
      const w = Math.max(...lines.map((l) => l.length)) * REGION_FONT * (0.72 + REGION_TRACK);
      const h = lines.length * REGION_FONT * 1.25;
      return [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2] as [number, number, number, number];
    });
    const out: Array<{ i: Island; x: number; y: number; strong: boolean; anchor: 'middle' | 'start' | 'end'; below: boolean }> = [];
    const visible = (x: number, y: number) => x > drawn.x - 40 && x < drawn.x + layerW * drawn.u + 40 && y > drawn.y - 40 && y < drawn.y + layerH * drawn.u + 40;
    type Box = [number, number, number, number];
    const overlaps = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    // cizí ostrov pod jménem (náhradní místo nad ostrovem nebo vedle něj nesmí ležet přes jiný ostrov)
    const overIsland = (b: Box, own: string) =>
      islands.some((o) => {
        if (o.id === own) return false;
        const rr = o.r * (o.arch ? 1.25 : 0.95);
        const cx = Math.max(b[0], Math.min(b[2], o.x));
        const cy = Math.max(b[1], Math.min(b[3], o.y));
        return Math.hypot(o.x - cx, o.y - cy) < rr;
      });
    // jména krajů jsou vidět jen v pohledu Ostrovy, jinde místo nezabírají
    const regionsCount = !lensOn && upp > 0.75;
    for (const i of order) {
      if (!visible(i.x, i.y)) continue;
      const title = t(i.title, locale);
      const w = title.length * nameSize * 0.5;
      const sh = shapes.get(i.id)!;
      // ostrovy scény plavby mají jméno vždy (na telefonu se jinak nevešlo a štítek důkazu visel bez jména)
      const must = i.id === selected || i.id === hovered || i.id === stopId || Boolean(sceneSet?.has(i.id));
      const kinOfSel = Boolean(sel?.kin.some((k) => k.id === i.id));
      // na velmi vzdáleném pohledu (telefon) jen jména, která se dají přečíst kolem ostrovů aspoň střední velikosti
      if (!must && i.r / upp < 5) continue;
      /* Místa pro jméno (2026-12-16, rozbor Moře světů): pod ostrovem, nad ním, vpravo a vlevo od něj; dřív jen pod
         ostrovem, a když tam stálo jméno kraje, ostrov zůstal bez jména (Dishonored, Disco Elysium, Tides of Numenera). */
      const top = i.y - i.r * (i.arch ? 1.3 : 1.02);
      const side = i.r * (i.arch ? 1.3 : 1.05) + 5 * upp;
      const yMid = i.y + nameSize * 0.35;
      const spots: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; box: Box; below: boolean }> = [
        { x: i.x, y: sh.foot + nameSize * 1.25, anchor: 'middle', below: true, box: [i.x - w / 2 - 2 * upp, sh.foot + nameSize * 0.25, i.x + w / 2 + 2 * upp, sh.foot + nameSize * 1.55] },
        { x: i.x, y: top - nameSize * 0.45, anchor: 'middle', below: false, box: [i.x - w / 2 - 2 * upp, top - nameSize * 1.45, i.x + w / 2 + 2 * upp, top - nameSize * 0.15] },
        { x: i.x + side, y: yMid, anchor: 'start', below: false, box: [i.x + side - 2 * upp, yMid - nameSize, i.x + side + w + 2 * upp, yMid + nameSize * 0.3] },
        { x: i.x - side, y: yMid, anchor: 'end', below: false, box: [i.x - side - w - 2 * upp, yMid - nameSize, i.x - side + 2 * upp, yMid + nameSize * 0.3] },
      ];
      let spot = spots[0];
      if (!must) {
        const free = (b: Box, withRegions: boolean) => !boxes.some((x) => overlaps(b, x)) && !(withRegions && regionsCount && !kinOfSel && regionBoxes.some((x) => overlaps(b, x)));
        // místo bez jiného jména, jména kraje i cizího ostrova; nakonec pod ostrovem i přes kraj ostrova souseda
        // (jako dřív), ale nikdy přes jméno kraje: na malé mapě se jméno raději nenapíše
        const found = spots.find((sp) => free(sp.box, true) && !overIsland(sp.box, i.id)) ?? (free(spots[0].box, true) ? spots[0] : null);
        if (!found) continue;
        spot = found;
      }
      boxes.push(spot.box);
      out.push({ i, x: spot.x, y: spot.y, anchor: spot.anchor, below: spot.below, strong: must || kinOfSel });
    }
    return out;
  }, [islands, selected, hovered, stopId, sel, focusIds, regions, locale, drawn, layerW, layerH, nameSize, upp, shapes, lensOn, charting, lens, activeTrail, buoys, buoyPx, sceneSet]);

  /* Jméno mořského proudu (2026-12-16, rozbor Moře světů): na nejdelším úseku, kde nepřekryje jméno ostrova ani
     ostrov; dřív leželo vždy na nejdelším úseku a přes jména. Když se nevejde nikam, jméno proudu nese legenda. */
  const currentLabel = useMemo(() => {
    if (lens !== 'proudy' || !currentTheme || !currentLegs.length) return null;
    const text = `${locale === 'cs' ? 'proud' : 'current'} · ${t(currentTheme.label, locale).toLocaleLowerCase(locale)}`;
    const lift = Math.max(18 * upp, Math.max(14, 26 * upp) * 0.6 + 6 * upp);
    // jména ztlumených ostrovů (bez tématu) smí proud i jeho jméno přejít, jména ostrovů proudu ne
    const nameBoxes = names
      .filter((n) => !focusIds || focusIds.has(n.i.id))
      .map((n) => {
        const w = t(n.i.title, locale).length * nameSize * 0.5;
        const x0 = n.anchor === 'start' ? n.x : n.anchor === 'end' ? n.x - w : n.x - w / 2;
        return [x0, n.y - nameSize, x0 + w, n.y + nameSize * 0.3] as [number, number, number, number];
      });
    // celý proud jako jedna čára (úseky jdou za sebou); jméno smí ležet kdekoli na ní, i přes přístav
    const whole: Array<[number, number]> = [];
    for (const leg of currentLegs) for (const q of leg.pts) {
      const last = whole[whole.length - 1];
      if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > 0.01) whole.push([q[0], q[1]]);
    }
    let best: { d: string; at: number; side: 1 | -1; fs: number } | null = null;
    // dlouhé jméno („humor, ironie, nadsázka“) se zkusí i menším písmem
    for (const fs of [16 * upp, 13 * upp]) {
    const need = text.length * fs * 0.52;
    for (const raw of [whole, [...whole].reverse()]) {
      const cum = [0];
      for (let k = 1; k < raw.length; k += 1) cum.push(cum[k - 1] + Math.hypot(raw[k][0] - raw[k - 1][0], raw[k][1] - raw[k - 1][1]));
      const len = cum[cum.length - 1];
      if (len < need * 1.08) break;
      const at = (dist: number): [number, number, number, number] => {
        let k = 1;
        while (k < cum.length - 1 && cum[k] < dist) k += 1;
        const seg = cum[k] - cum[k - 1] || 1;
        const f = (dist - cum[k - 1]) / seg;
        const tx = (raw[k][0] - raw[k - 1][0]) / seg;
        const ty = (raw[k][1] - raw[k - 1][1]) / seg;
        return [raw[k - 1][0] + (raw[k][0] - raw[k - 1][0]) * f, raw[k - 1][1] + (raw[k][1] - raw[k - 1][1]) * f, tx, ty];
      };
      const fits = (mid: number, side: 1 | -1) => {
        const a = at(mid - need / 2);
        const b = at(mid + need / 2);
        // písmo jen zleva doprava a po čáře bez ostrých zatáček (jinak by stálo hlavou dolů nebo se lámalo)
        if (b[0] - a[0] < need * 0.7) return false;
        for (let dist = mid - need / 2; dist <= mid + need / 2; dist += fs * 0.45) {
          const [x, y, tx, ty] = at(dist);
          if (tx < 0.2) return false;
          // nad proudem (side 1) leží účaří o „lift“ výš, pod proudem o lift + výšku písma níž
          const off = side === 1 ? lift : -(lift * 0.55 + fs * 0.7);
          const cx = x + ty * off;
          const cy = y - tx * off - fs * 0.3;
          const rr = fs * 0.55;
          if (nameBoxes.some((bx) => cx + rr > bx[0] && cx - rr < bx[2] && cy + rr > bx[1] && cy - rr < bx[3])) return false;
          if (islands.some((i) => Math.hypot(i.x - cx, i.y - cy) < i.r * (i.arch ? 1.3 : 1.02) + rr)) return false;
        }
        return true;
      };
      // od středu proudu k jeho koncům
      const step = fs;
      search: for (let off = 0; off < len / 2; off += step) {
        for (const mid of off ? [len / 2 - off, len / 2 + off] : [len / 2]) {
          if (mid - need / 2 < 0 || mid + need / 2 > len) continue;
          for (const side of [1, -1] as const) {
            if (fits(mid, side)) {
              best = { d: `M${raw.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L')}`, at: mid / len, side, fs };
              break search;
            }
          }
        }
      }
      if (best) break;
    }
    if (best) break;
    }
    return best ? { d: best.d, text, fs: best.fs, dy: best.side === 1 ? -lift : lift * 0.55 + best.fs * 0.7, at: best.at } : null;
  }, [lens, currentTheme, currentLegs, locale, upp, names, nameSize, islands, focusIds]);

  /* Rytá poznámka u břehu (2026-12-04, majitel): při velkém přiblížení se pod jménem ostrova vypíše drobně profil
     archetypu a jádro světa, jako poznámky na starých mapách. Jen na čisté mapě (Ostrovy, mimo plavbu), jen u
     ostrovů, které jsou na obrazovce dost velké, a jen tam, kde nic nepřekryje. */
  const engraves = useMemo(() => {
    if (lens !== 'mapa' || activeTrail) return [];
    const KICK = 8.6; // profil archetypu, px na obrazovce
    const CORE = 11; // jádro
    const per = narrow ? 24 : 30; // znaků na řádek jádra
    const placed: Array<[number, number, number, number]> = names.map((n) => {
      const w = t(n.i.title, locale).length * nameSize * 0.5;
      const x0 = n.anchor === 'start' ? n.x : n.anchor === 'end' ? n.x - w : n.x - w / 2;
      return [x0, n.y - nameSize, x0 + w, n.y + nameSize * 0.3];
    });
    const wrap = (text: string) => {
      const lines: string[] = [];
      let cur = '';
      for (const word of text.split(/\s+/)) {
        if (cur && (cur + ' ' + word).length > per) {
          lines.push(cur);
          cur = word;
        } else cur = cur ? `${cur} ${word}` : word;
      }
      if (cur) lines.push(cur);
      return lines;
    };
    const out: Array<{ id: string; x: number; y: number; kicker: string; lines: string[] }> = [];
    for (const n of names) {
      const i = n.i;
      if (!n.below || i.id === selected || i.r / upp < (narrow ? 62 : 86) || (focusIds && !focusIds.has(i.id))) continue;
      const lines = wrap(t(i.core, locale));
      if (lines.length > 5) continue;
      const kicker = t(i.genre, locale);
      const y = n.y + nameSize * 0.55 + KICK * 1.5 * upp;
      const w = Math.max(kicker.length * KICK * 0.78, Math.max(...lines.map((l) => l.length)) * CORE * 0.47) * upp;
      const h = (KICK * 1.2 + lines.length * CORE * 1.32) * upp;
      const box: [number, number, number, number] = [n.x - w / 2, y - KICK * upp, n.x + w / 2, y + h];
      const hit = (b: [number, number, number, number]) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1];
      const own = placed.findIndex((b, k) => names[k]?.i.id === i.id);
      if (placed.some((b, k) => k !== own && hit(b))) continue;
      // celá na obrazovce (vrstva sahá za okraj, poznámka bez svého ostrova by visela u kraje)
      const vh = view.w * aspect;
      if (box[0] < view.x + 6 * upp || box[2] > view.x + view.w - 6 * upp || box[1] < view.y || box[3] > view.y + vh - 6 * upp) continue;
      // ani přes cizí ostrov
      if (islands.some((o) => o.id !== i.id && o.x + o.r * 0.85 > box[0] && o.x - o.r * 0.85 < box[2] && o.y + o.r * 0.85 > box[1] && o.y - o.r * 0.85 < box[3])) continue;
      placed.push(box);
      out.push({ id: i.id, x: n.x, y, kicker, lines });
    }
    return out;
  }, [lens, activeTrail, names, nameSize, upp, narrow, locale, selected, focusIds, islands, view, aspect]);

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

  /* Stupeň příbuznosti u linek se nevypisuje (2026-12-04, majitel): popisky se opakovaly a křížily, stupeň nese
     tvar linky a karta ostrova ho říká slovy. */

  const matches = useMemo(() => {
    const q = fold(query.trim());
    if (!q) return [];
    return islands
      .filter((i) => fold(t(i.title, locale)).includes(q) || fold(i.title.en).includes(q))
      .sort((a, b) => fold(t(a.title, locale)).indexOf(q) - fold(t(b.title, locale)).indexOf(q))
      .slice(0, 7);
  }, [query, islands, locale]);

  /* Hledání najde i vrstvy mapy (2026-12-04, majitel): pohled podle jména, hodnotu pohledu (bouře, magie…)
     s filtrem, téma jako proud, kraj a příšeru. Rejstřík jsou řádky legend všech pohledů. */
  type LayerHit = { key: string; label: string; find: string; lens: LensId; tag: string; count: number; value: string };
  const layerIndex = useMemo(() => {
    const out: LayerHit[] = [];
    const cs = locale === 'cs';
    for (const l of LENSES) {
      if (l.id === 'prisery' && !legends.length) continue;
      const name = t(l.label, locale);
      if (l.id !== 'mapa') out.push({ key: `lens:${l.id}`, label: name, find: `${name} ${l.measures ? t(l.measures, locale) : ''}`, lens: l.id, tag: cs ? 'pohled' : 'lens', count: 0, value: '' });
      if (l.id === 'proudy') {
        for (const th of themes) out.push({ key: `proudy:${th.slug}`, label: t(th.label, locale), find: t(th.label, locale), lens: 'proudy', tag: name, count: th.count, value: th.slug });
        continue;
      }
      for (const g of lensGroups(l.id, islands, regions, locale, legends)) {
        for (const r of g.rows) {
          if (!r.count) continue;
          const epithet = l.id === 'prisery' ? legends.find((x) => x.id === r.value)?.epithet : null;
          out.push({
            key: `${l.id}:${r.value}`,
            label: r.label.charAt(0).toUpperCase() + r.label.slice(1),
            find: `${r.label} ${r.note ?? ''} ${epithet ? t(epithet, locale) : ''}`,
            lens: l.id,
            tag: l.id === 'mapa' ? (cs ? 'kraj' : 'region') : name,
            count: r.count,
            value: r.value,
          });
        }
      }
    }
    // nálady: pohled nemají, hledání jen zvýrazní ostrovy, které ji mají jako hlavní nebo vedlejší
    const moods = new Map<string, { label: string; count: number }>();
    for (const i of islands) {
      for (const m of moodParts(i)) {
        const key = m.en.toLowerCase();
        const cur = moods.get(key) ?? { label: t(m, locale), count: 0 };
        cur.count += 1;
        moods.set(key, cur);
      }
    }
    for (const [key, m] of moods) {
      out.push({ key: `nalada:${key}`, label: m.label.charAt(0).toUpperCase() + m.label.slice(1), find: m.label, lens: 'mapa', tag: cs ? 'nálada' : 'mood', count: m.count, value: `nalada:${key}` });
    }
    return out;
  }, [islands, regions, legends, themes, locale]);
  const layerMatches = useMemo(() => {
    const q = fold(query.trim());
    if (q.length < 2) return [];
    const words = (h: LayerHit) => fold(h.find).split(/[^a-z0-9]+/);
    return layerIndex
      .filter((h) => fold(h.find).includes(q))
      .sort((a, b) => Number(!words(a).some((w) => w.startsWith(q))) - Number(!words(b).some((w) => w.startsWith(q))))
      .slice(0, 5);
  }, [query, layerIndex]);
  const chooseLayer = (h: LayerHit) => {
    setQuery('');
    setSearchOpen(false);
    if (h.value.startsWith('nalada:')) {
      chooseLens('mapa');
      setMood(h.value.slice(7));
      flyTo(fitAll());
    } else if (h.lens === 'mapa') focusRegion(h.value);
    else if (h.lens === 'proudy' && h.value) startCurrent(h.value);
    else {
      chooseLens(h.lens);
      if (h.lens === 'prisery' && h.value) setTimeout(() => openTale(h.value), 60);
      else if (h.value) {
        setOnly(h.value);
        writeUrl({ jen: h.value });
      }
    }
    svgRef.current?.focus({ preventScroll: true });
  };

  const choose = (id: string) => {
    setQuery('');
    setSearchOpen(false);
    pickIsland(id, true);
    svgRef.current?.focus({ preventScroll: true });
  };

  const regionLabelOpacity = upp < 0.45 ? 0.35 : 1;
  /** Kartuše jen při pohledu na většinu mapy, a to jen na telefonu (na počítači ji majitel chce vždy, 2026-12-04). */
  /* Dávka 1 Gemini (2026-12-16): na telefonu jen u opravdu celé mapy (dřív od 70 %, kartuše pak překrývala jména
     ostrovů vlevo dole), na počítači se schová při otevřené kartě ostrova nebo listu příšery (mapa ustoupí doleva
     a kartuše by se useknula). */
  const chartSigns = narrow ? upp * size.w >= CHART_W * 0.95 : !((selected || tale) && !voyage);
  /* loď: při plavbě tam, kde právě pluje, jinak kotví na rejdě aktuální zastávky; velikost stálá na obrazovce */
  const boatAt = activeTrail ? (boat ?? roadstead(activeTrail.id, activeTrail.stops[stop])) : null;
  const boatSize = 34 * upp;
  boatSizeRef.current = boatSize;
  const viewBox = `${drawn.x.toFixed(2)} ${drawn.y.toFixed(2)} ${(layerW * drawn.u).toFixed(2)} ${(layerH * drawn.u).toFixed(2)}`;
  const selRegion = sel ? regionById.get(sel.chapterId) : null;
  const total = islands.length;

  return (
    <div className="sc-page">
      <header className="atlas-page__head page-band sc-head is-night">
        <h1 className="atlas-page__title display">{locale === 'cs' ? 'Moře světů' : 'Sea of Worlds'}</h1>
        {/* krátký pás (audit Fable 10.10 B, 2026-12-17, majitel): otázka a odkaz na Srovnání; co znamenají ostrovy,
            kraje a hloubka, říká legenda Ostrovy; znak lodi v pásu majitel zrušil (opakoval hlavičku webu) */}
        <p className="atlas-page__lead sc-head__lead">
          <ViewLead id="sea" base={base}>{null}</ViewLead>
        </p>
        {/* průvodce mapou hned u vstupu: nováček sem přichází (2026-12-04, majitel) */}
        {guide ? (
          <p className="sc-head__guide">
            <button
              type="button"
              onClick={() => {
                // rám mapy pod lištu webu: výška rámu je spočítaná tak, aby se pod ni vešel celý i s deníkem
                const frame = wrapRef.current;
                if (frame) {
                  const bar = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
                  window.scrollTo({ top: frame.getBoundingClientRect().top + window.scrollY - bar - 12, behavior: reduced() ? 'auto' : 'smooth' });
                }
                startVoyage(guide.id);
              }}
            >
              <GuideRose className="sc-head__guide-rose" />
              <span className="sc-head__guide-k">{locale === 'cs' ? 'Poprvé tady?' : 'First time here?'}</span>
              <span className="sc-head__guide-t">{t(guide.title, locale)}</span>
            </button>
          </p>
        ) : null}
      </header>

      <div className={`sc-stage${immersive ? ' is-immersive' : ''}${short ? ' is-short' : ''}${activeTrail ? ' is-voyage' : ''}`} ref={stageRef}>
      <DebugPanel target={wrapRef} />
      <div className="sc-bar">
        {/* pohledy po skupinách s nadpisem (2026-12-03, majitel); na telefonu rozbalovací výběr LensPicker */}
        {/* pohledy leží na pásu hlavičky jako záložky spisu, hledání a plavba pod ním na papíře (2026-12-04, majitel) */}
        <div className="sc-lensband">
        <div className="sc-lenses" role="toolbar" aria-label={locale === 'cs' ? 'Pohledy mapy' : 'Chart lenses'}>
          {(() => {
            const list = LENSES.filter((l) => l.id !== 'prisery' || legends.length);
            return [...new Set(list.map((l) => l.group))].map((g) => (
              <div key={g} className="sc-lens-group">
                <span className="sc-lens-group__label">{t(LENS_GROUPS[g], locale)}</span>
                <div className="sc-lens-group__items">
                  {list
                    .filter((l) => l.group === g)
                    .map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        className={`sc-lens${lens === l.id && !activeTrail ? ' is-active' : ''}`}
                        onClick={() => chooseLens(l.id)}
                        aria-pressed={lens === l.id && !activeTrail}
                        title={t(l.question, locale)}
                      >
                        <LensIcon id={l.id} />
                        <span className="sc-lens__text">
                          {t(l.label, locale)}
                          <span className="sc-lens__tag">{t(l.tag, locale)}</span>
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            ));
          })()}
        </div>
        </div>
        <LensPicker lens={lens} active={!activeTrail} hasMonsters={legends.length > 0} onPick={chooseLens} locale={locale} />
        <VoyagePicker
          trails={trails}
          intro={guide}
          points={islandPoints}
          voyage={voyage}
          open={voyagesOpen}
          setOpen={setVoyagesOpen}
          onPick={startVoyage}
          onPrefetch={prefetchVoyage}
          loading={voyageLoading}
          locale={locale}
        />
        {/* předchozí a další proud v liště, aby byly vidět i se sbalenou legendou (2026-12-01, majitel) */}
        {lens === 'proudy' && !activeTrail && sortedThemes.length > 1 ? (
          <div className="sc-flow-steps" role="group" aria-label={locale === 'cs' ? 'Proud' : 'Current'}>
            <span className="sc-voyage-pick__label">{locale === 'cs' ? 'Proud' : 'Current'}</span>
            <button type="button" onClick={() => stepCurrent(-1)}>
              <span aria-hidden="true">‹ </span>
              {locale === 'cs' ? 'Předchozí' : 'Previous'}
            </button>
            <button type="button" onClick={() => stepCurrent(1)}>
              {locale === 'cs' ? 'Další' : 'Next'}
              <span aria-hidden="true"> ›</span>
            </button>
          </div>
        ) : null}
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
            placeholder={locale === 'cs' ? 'Hledat na mapě' : 'Search the chart'}
            aria-label={locale === 'cs' ? 'Hledat na mapě: svět, kraj, téma nebo hodnotu pohledu' : 'Search the chart: a world, region, theme or lens value'}
            role="combobox"
            aria-expanded={searchOpen && matches.length + layerMatches.length > 0}
            aria-controls="sc-search-list"
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (matches[0] || layerMatches[0])) {
                e.preventDefault();
                if (matches[0]) choose(matches[0].id);
                else chooseLayer(layerMatches[0]);
              } else if (e.key === 'Escape') {
                setQuery('');
                setSearchOpen(false);
              }
            }}
          />
          {searchOpen && matches.length + layerMatches.length > 0 ? (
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
              {layerMatches.length ? (
                <li className="sc-search__group" role="presentation">
                  {locale === 'cs' ? 'Na mapě' : 'On the chart'}
                </li>
              ) : null}
              {layerMatches.map((h) => {
                const r = h.lens === 'mapa' ? regionById.get(h.value) : null;
                return (
                  <li key={h.key} role="option" aria-selected="false">
                    <button type="button" style={r ? hueStyle(r.light, r.dark) : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => chooseLayer(h)}>
                      {r ? <span className="sc-tab__dot" aria-hidden="true" /> : h.value.startsWith('nalada:') ? <span className="sc-search__mood" aria-hidden="true" /> : <LensIcon id={h.lens} />}
                      <span>{h.label}</span>
                      <span className="sc-search__arch">
                        {h.tag}
                        {h.count ? ` · ${h.count}` : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </div>

      <div
        className={`sc-frame${narrow ? ' is-narrow' : ''}${short ? ' is-short' : ''}${sel || (taleLegend && lensOn) ? ' has-card' : ''}${activeTrail ? ' has-voyage' : ''}${lensOn || scene?.faces?.length ? ' is-lens' : ''}`}
        data-lens={lens}
        ref={wrapRef}
        onKeyDown={onKey}
      >
        {/* Vrstvu nese obal: transform na samotném <svg> by prohlížeč nutil kresbu v každém snímku přepočítat
            (čáry se stálou tloušťkou závisí na měřítku kořene), obal se jen přesune jako hotový obraz. */}
        <div className="sc-layer" style={layerStyle} ref={(el) => { layerRefs.current[0] = el; }}>
        <svg
          ref={svgRef}
          className="sc-svg"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="application"
          aria-label={locale === 'cs' ? `Moře světů: ${total} ostrovů. Šipky posouvají, plus a minus přibližují.` : `Sea of Worlds: ${total} islands.`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={(e) => {
            const r = wrapRef.current!.getBoundingClientRect();
            if (!(e.target as Element).closest('[data-island], [data-voyage]')) zoomAt(1.8, e.clientX - r.left, e.clientY - r.top);
          }}
        >
          <defs>
            <clipPath id="sc-sea">
              <rect x={38} y={38} width={CHART_W - 76} height={CHART_H - 76} />
            </clipPath>
          </defs>
          <rect className="sc-sea" x={-4000} y={-4000} width={CHART_W + 8000} height={CHART_H + 8000} />
          <rect className="sc-chart" x={0} y={0} width={CHART_W} height={CHART_H} />
          <Rhumbs rose={rose} />
          <Neatline />

          <g className={`sc-regions${focusIds ? ' is-muted' : ''}`} style={{ '--sc-regions-fade': regionLabelOpacity } as CSSProperties} aria-hidden="true">
            {regions.map((r) => {
              const lines = locale === 'cs' ? r.linesCs : r.linesEn;
              const active = region === r.id || selRegion?.id === r.id;
              // odhad obrysu jména (s rezervou): znak zabere nejvýš písmo × (1 + proklad)
              const half = (Math.max(...lines.map((l) => l.length)) * REGION_FONT * (1 + REGION_TRACK)) / 2 + REGION_FONT;
              const tall = lines.length * REGION_FONT * 1.25;
              if (!inLayer(r.x - half, r.y - tall, r.x + half, r.y + tall)) return null;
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

          {inLayer(rose[0] - 125, rose[1] - 130, rose[0] + 125, rose[1] + 125) ? <Rose at={rose} /> : null}

          {inLayer(empty[0] - 130, empty[1] - 30, empty[0] + 130, empty[1] + 15) ? (
            <text className="sc-empty" x={empty[0]} y={empty[1]} aria-hidden="true" style={{ fontSize: Math.max(19, 13 * upp) }}>
              {locale === 'cs' ? 'zde budou světy' : 'here be worlds'}
            </text>
          ) : null}

          {sel ? (
            <g className="sc-kin" style={styles.get(sel.id)} aria-hidden="true">
              {kinLines.map((l) => (
                <line key={l.id} className={`is-level-${l.level}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
          ) : null}

          <Islands
            islands={islands}
            shapes={shapes}
            styles={tones ?? styles}
            toned={Boolean(tones)}
            focusIds={focusIds}
            selected={selected}
            hovered={hovered}
            labels={ariaLabels}
            onPick={pickIsland}
            onHover={hoverIsland}
            emerging={emergingSet}
            rising={emergeFrom > 0}
            wreckLines={wreckLines}
          />

          {/* ostrov, který právě mapujeme: místo ke klepnutí (obrys a štítek jsou ve vrchní vrstvě) */}
          {charting && showBeacon ? (
            <g className="sc-charting-hit" data-charting="1" role="button" tabIndex={0} aria-label={locale === 'cs' ? 'Právě mapujeme: ostrov v mlze' : 'Being charted: an island in the fog'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openCharting();
                }
              }}
            >
              <path d={charting.coast} />
              <circle cx={charting.x} cy={charting.y} r={(charting.arch ? charting.r * 1.35 : charting.r) + 10} />
            </g>
          ) : null}

          {/* bóje nově zmapovaných: klepnutí otevře ostrov */}
          {showBeacon
            ? buoys.map((b) => <circle key={b.id} className="sc-beacon-hit" data-island={b.id} cx={b.x} cy={b.y - buoyPx * upp * 0.4} r={Math.max(buoyPx * upp * 0.55, 8)} aria-hidden="true" />)
            : null}

          {/* maják Světa dne: klepnutí na věž otevře ostrov (kresba je ve vrchní vrstvě, ta nic nechytá) */}
          {beacon && showBeacon ? (
            <circle
              className="sc-beacon-hit"
              data-island={beacon.id}
              cx={beacon.x}
              cy={beacon.y - beaconH * 0.45}
              r={Math.max(beaconH * 0.55, 10)}
              aria-hidden="true"
            />
          ) : null}

          {/* vraky a příšery: místa ke klepnutí (kresba je ve vrchní vrstvě, ta nic nechytá) */}
          {lensOn && lens === 'vraky' ? <WreckHits islands={islands} upp={upp} locale={locale} onPick={openWreck} /> : null}
          {lensOn && lens === 'prisery' ? <LegendHits legends={legends} upp={upp} locale={locale} onPick={openTale} onHover={setTaleHover} /> : null}

          {sailFlowLeg !== null && legFlows[sailFlowLeg] ? (
            <FlowMarks flows={legFlows[sailFlowLeg]} size={0.85} className="sc-flow is-voyage" />
          ) : null}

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

          <Harbours plan={voyagePlan} styles={styles} focusIds={focusIds} voyage={voyage} detail={upp < 0.8} titles={trailTitles} />

          {/* kartuše patří k celé mapě: na telefonu při přiblížení zmizí, aby nezakrývala ostrovy (2026-12-04, majitel);
              display, ne průhlednost (průhledná skupina se rozpadá na skládané vrstvy, B29) */}
          <g className="sc-cartouche" aria-hidden="true" style={chartSigns && inLayer(60, 808, 428, 946) ? undefined : { display: 'none' }}>
            <rect x={64} y={812} width={360} height={130} className="sc-cartouche__box" />
            <rect x={70} y={818} width={348} height={118} className="sc-cartouche__box sc-cartouche__box--in" />
            <text x={244} y={862} className="sc-cartouche__title">
              Here{' '}
              <tspan fontWeight="400">
                Be
              </tspan>{' '}
              Worlds
            </text>
            <text x={244} y={890} className="sc-cartouche__sub" style={{ fontSize: Math.max(17, 13 * upp) }}>
              {locale === 'cs' ? 'Mapa známých světů' : 'Chart of known worlds'}
            </text>
            <text x={244} y={917 + Math.max(0, 12.5 * upp - 13) * 0.6} className="sc-cartouche__meta" style={{ fontSize: Math.max(13, 12.5 * upp) }}>
              {locale === 'cs' ? `${total} světů · stav k ${stamp}` : `${total} worlds · as of ${stamp}`}
            </text>
          </g>

          {/* měřítko vpravo dole proti kartuši (majitel 2026-12-04: vedle kartuše bylo nesouměrné), o kus výš než dřív,
              aby nezajelo pod sbalenou legendu a ovládání */}
          <g className="sc-scale" aria-hidden="true" style={inLayer(1260, 845, 1700, 910) ? undefined : { display: 'none' }}>
            {[0, 1, 2, 3, 4].map((k) => (
              <rect key={k} x={1270 + k * 44} y={874} width={44} height={6} className={k % 2 ? 'sc-scale__light' : 'sc-scale__dark'} />
            ))}
            {/* „blízko“ začíná s prvním dílkem, „daleko“ s posledním (majitel 2026-12-01; text-anchor drží CSS na start) */}
            {/* písmo aspoň 12,5 px na obrazovce (dávka 9; při 1024 px mělo 7,7 px) */}
            <text x={1270} y={898 + Math.max(0, 12.5 * upp - 13) * 0.8} className="sc-scale__lab" style={{ fontSize: Math.max(13, 12.5 * upp) }}>
              {locale === 'cs' ? 'blízko' : 'near'}
            </text>
            <text x={1270 + 4 * 44} y={898 + Math.max(0, 12.5 * upp - 13) * 0.8} className="sc-scale__lab" style={{ fontSize: Math.max(13, 12.5 * upp) }}>
              {locale === 'cs' ? 'daleko' : 'far'}
            </text>
            {/* „Poloha je přibližná.“ je od dávky 9 v legendě: tady ji zakrývala sbalená legenda a na menší ploše měla 6–8 px */}
          </g>
        </svg>
        </div>

        {/* vlnky ve vlastní vrstvě nad základem (pohupuje je skladatel, mapa se nepřekresluje) */}
        <div className="sc-layer sc-layer--waves sc-waves" style={layerStyle} ref={(el) => { layerRefs.current[2] = el; }} aria-hidden="true">
          <SeaWaves waves={waves} viewBox={viewBox} />
        </div>

        {/* plátno pohledu mezi základem a vrchem; existuje jen, když má co kreslit */}
        {fxIslands.length || fxFlows.length ? (
          <FxLayer lenses={fxLenses} islands={fxIslands} flows={fxFlows} stagger={scene?.kind === 'proof' ? 'island' : false} lit={activeTrail || lens === 'prisery' ? null : focusIds} frame={frameRef} moved={view} movedRef={fxMoved} />
        ) : null}

        {/* život na hladině: kruhy a záblesky, které přijdou a odejdou */}
        <SeaLife spots={waves} frame={frameRef} on={!intro} quiet={lens !== 'mapa'} />

        {(charting && showBeacon) || emergingGeo.length ? (
          <ChartingFog charting={charting && showBeacon ? charting : null} emerging={emergingGeo} emergeFrom={emergeFrom} frame={frameRef} />
        ) : null}

        {beacon && showBeacon ? (
          <BeaconLight at={[beacon.x, beacon.y]} islands={beaconGlow} frame={frameRef} startAt={lightFrom || 1e15} tower={beaconH} />
        ) : null}

        {/* vrchní vrstva: značky pohledu, brázda, loď a jména. Mezi ni a základ přijde plátno s kresbou pohledu
            (docs/mapa-pohledy-a-grafika.md, B2); vrstva sama nic nechytá, klik propadne na ostrov pod ní. */}
        <div className="sc-layer sc-layer--top" style={layerStyle} ref={(el) => { layerRefs.current[1] = el; }}>
        <svg className="sc-top" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            {/* závoj mlhy: papír uprostřed plný, do stran mizí */}
            <radialGradient id="sc-fog-veil">
              <stop offset="0" className="sc-fog__stop" stopOpacity="1" />
              <stop offset="0.55" className="sc-fog__stop" stopOpacity="0.92" />
              <stop offset="1" className="sc-fog__stop" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* Neviditelná podlaha přes celou vrstvu. Prohlížeč slučuje kresbu do jedné skládané vrstvy jen tehdy,
              když by sloučená plocha nebyla o moc větší než její části: bez podlahy dostalo průhledné jméno
              daleko od ostatních vlastní obří vrstvu (B29 v dokumentu mapy). */}
          <rect className="sc-floor" x={-4000} y={-4000} width={CHART_W + 8000} height={CHART_H + 8000} />
          <LensMarks lens={lensOn ? lens : 'mapa'} islands={sceneIslands} shapes={shapes} upp={upp} markPx={markPx} focusIds={focusIds} stopIsland={null} />
          {lensOn && lens === 'vraky' ? <WreckMarks islands={sceneIslands} upp={upp} band={keyHover ?? only} open={wreckOpen} island={note} /> : null}
          {lensOn && lens === 'prisery' ? <LegendMarks legends={legends} byId={byId} upp={upp} active={tale} hover={taleHover ?? keyHover} locale={locale} /> : null}
          {/* jméno mořského proudu na jeho nejdelším úseku (proud sám kreslí plátno) */}
          {currentLabel ? (
            <g className="sc-current" aria-hidden="true">
              <path id="sc-current-label" d={currentLabel.d} className="sc-current__guide" />
              <text className="sc-current__name" style={{ fontSize: currentLabel.fs }} dy={currentLabel.dy}>
                <textPath href="#sc-current-label" startOffset={`${Math.round(currentLabel.at * 100)}%`} textAnchor="middle">
                  {currentLabel.text}
                </textPath>
              </text>
            </g>
          ) : null}

          {activeTrail ? (
            <path
              ref={wakeRef}
              className="sc-wake"
              d={wake.length > 1 ? `M${wake.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}` : 'M0 0'}
              vectorEffect="non-scaling-stroke"
              aria-hidden="true"
              style={wake.length > 1 || sailing ? undefined : { display: 'none' }}
            />
          ) : null}

          {activeTrail && boatAt ? (
            <g
              ref={boatRef}
              className="sc-boat"
              aria-hidden="true"
              transform={`translate(${(boatAt[0] - boatSize / 2).toFixed(2)} ${(boatAt[1] - boatSize * 0.62).toFixed(2)}) scale(${(boatSize / 18.6).toFixed(4)})`}
            >
              <g className={`sc-boat__turn${boatRight ? ' is-right' : ''}`}>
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
            </g>
          ) : null}

          {beacon && showBeacon ? (
            <LighthouseGlyph x={beacon.x} y={beacon.y} h={beaconH} minFont={12.5 * upp} label={locale === 'cs' ? 'Svět dne' : 'World of the day'} />
          ) : null}

          {charting && showBeacon ? (
            <ChartingMark isle={charting} upp={upp} label={locale === 'cs' ? 'PRÁVĚ MAPUJEME' : 'BEING CHARTED'} date={revealDate(charting.date, locale)} />
          ) : null}

          {showBeacon
            ? buoys.map((b) => (
                <g key={b.id} className={emergingSet.has(b.id) ? 'sc-buoy-wrap is-emerging' : 'sc-buoy-wrap'}>
                  <BuoyGlyph x={b.x} y={b.y} size={buoyPx * upp} label={locale === 'cs' ? 'NOVĚ ZMAPOVÁNO' : 'NEWLY CHARTED'} />
                </g>
              ))
            : null}

          <g className="sc-names" aria-hidden="true" style={{ fontSize: nameSize }}>
            {names.map((n) => (
              <text
                key={n.i.id}
                x={n.x}
                y={n.y}
                className={`sc-name${n.strong ? ' is-strong' : ''}${focusIds && !focusIds.has(n.i.id) ? ' is-dim' : ''}${emergingSet.has(n.i.id) ? (emergeFrom ? ' is-emerging is-rising' : ' is-emerging') : ''}`}
                style={{ strokeWidth: 3.2 * upp, textAnchor: n.anchor }}
              >
                {t(n.i.title, locale)}
              </text>
            ))}
          </g>

          {engraves.length ? (
            <g className="sc-engraves" aria-hidden="true">
              {engraves.map((e) => (
                <text key={e.id} x={e.x} y={e.y} style={{ strokeWidth: 3 * upp }}>
                  <tspan className="sc-engrave__kick" x={e.x} style={{ fontSize: 8.6 * upp }}>
                    {e.kicker}
                  </tspan>
                  {e.lines.map((l, k) => (
                    <tspan key={k} className="sc-engrave__core" x={e.x} dy={(k ? 11 * 1.32 : 8.6 * 1.2 + 11 * 0.95) * upp} style={{ fontSize: 11 * upp }}>
                      {l}
                    </tspan>
                  ))}
                </text>
              ))}
            </g>
          ) : null}

          {/* důkaz: hodnota souřadnice u každého ostrova scény jako štítek pod jménem (pětidílný pruh jako na spisu,
              svítí dílek hodnoty v barvě pohledu, vedle číslo); naskočí ve stejném pořadí jako pohled (2026-12-03) */}
          {scene?.kind === 'proof' && scene.measure ? (
            <g className="sc-measures" key={`m-${page}`} aria-hidden="true">
              {(() => {
                /* štítky sousedních ostrovů (Hades a Bloodborne) se nesmí překrýt: překrývající se dvojici
                   rozestoupit do stran, každý o polovinu překryvu (2026-12-04) */
                const k = upp * (narrow ? 1.1 : 1);
                const w = 5 * 14 * k + 4 * 3 * k + 6 * k + 11 * k + 12 * k;
                const h = 18 * k;
                const boxes = Object.keys(scene.measure!.values).flatMap((id) => {
                  const i = byId.get(id);
                  const sh = shapes.get(id);
                  return i && sh ? [{ id, x: i.x, y: sh.foot + nameSize * 1.25 + 5 * k }] : [];
                });
                for (let pass = 0; pass < 6; pass += 1) {
                  for (let a = 0; a < boxes.length; a += 1) {
                    for (let b = a + 1; b < boxes.length; b += 1) {
                      const A = boxes[a];
                      const B = boxes[b];
                      const dx = B.x - A.x;
                      if (Math.abs(B.y - A.y) >= h + 2 * k || Math.abs(dx) >= w + 4 * k) continue;
                      const push = (w + 4 * k - Math.abs(dx)) / 2;
                      const dir = dx >= 0 ? 1 : -1;
                      A.x -= push * dir;
                      B.x += push * dir;
                    }
                  }
                }
                const placeX = new Map(boxes.map((bx) => [bx.id, bx.x]));
                return Object.entries(scene.measure!.values).map(([id, v]) => {
                const i = byId.get(id);
                const sh = shapes.get(id);
                if (!i || !sh) return null;
                const idx = Math.max(0, scene.order ? scene.order.indexOf(id) : 0);
                const cw = 14 * k;
                const gap = 3 * k;
                const ch = 7.5 * k;
                const barW = 5 * cw + 4 * gap;
                const padX = 6 * k;
                const y = sh.foot + nameSize * 1.25 + 5 * k;
                const x0 = (placeX.get(id) ?? i.x) - w / 2;
                const ax = scene.measure!.axis;
                const toneKey =
                  ax === 'hopeDespair' && scene.lens === 'pocasi' ? (CLIMATES_BY_OUTLOOK[v] ?? null) : ax === 'realismMetaphysical' ? `r${v - 1}` : ax === 'moralClarityAmbiguity' ? `m${v - 1}` : null;
                const hue = toneKey ? LENS_HUES[toneKey] : null;
                return (
                  <g key={id} className="sc-measure" style={{ animationDelay: `${250 + idx * 420}ms`, ...(hue ? hueStyle(hue.light, hue.dark) : {}) }}>
                    <rect x={x0} y={y} width={w} height={h} className="sc-measure__plate" style={{ strokeWidth: 0.8 * k }} />
                    {[0, 1, 2, 3, 4].map((c) => (
                      <rect key={c} x={x0 + padX + c * (cw + gap)} y={y + (h - ch) / 2} width={cw} height={ch} className={c === v - 1 ? 'is-on' : undefined} />
                    ))}
                    <text x={x0 + padX + barW + 6 * k} y={y + h / 2 + 5 * k} style={{ fontSize: 14.5 * k }}>
                      {v}
                    </text>
                  </g>
                );
                });
              })()}
            </g>
          ) : null}

        </svg>
        </div>

        {intro ? <SeaReveal origin={introOrigin} skipRef={introSkip} onDone={endIntro} /> : null}

        <div className="sc-controls">
        <LensKey
          lens={lens}
          locale={locale}
          groups={activeTrail ? [] : keyGroups}
          active={activeTrail ? null : lens === 'mapa' ? region : lens === 'prisery' ? tale : only}
          open={activeTrail ? voyageKeyOpen && !sel : keyOpen && !sel && !(lensOn && taleLegend) && !chartingOpen}
          onOpen={() => {
            // otevřená příšera drží legendu sbalenou (list leží na stejném místě): klik na legendu list zavře
            // a legendu otevře, aby šlo vybrat jinou příšeru
            if (lensOn && taleLegend) {
              closeTale();
              setKeyOpen(true);
              return;
            }
            if (sel) {
              deselect();
              if (activeTrail) setVoyageKeyOpen(true);
              else setKeyOpen(true);
            } else if (activeTrail) setVoyageKeyOpen((v) => !v);
            else setKeyOpen((v) => !v);
          }}
          onHover={setKeyHover}
          onToggle={toggleOnly}
          heading={activeTrail ? (locale === 'cs' ? 'Plavba' : 'Voyage') : undefined}
          hint={!intro && !activeTrail && lens === 'mapa' && !keyTouched.current && !sel}
        >
          {activeTrail ? (
            <ul className="sc-key__signs">
              <li>
                <svg viewBox="0 0 28 16" aria-hidden="true">
                  <path d="M2 11C8 2 18 14 26 5" className="lg-route" />
                </svg>
                {locale === 'cs' ? 'trasa plavby' : 'the route'}
              </li>
              {scene?.lens && scene.lens !== 'mapa' ? (
                <li className="sc-key__sep">
                  {(() => {
                    const l = LENSES.find((x) => x.id === scene.lens);
                    return l ? `${locale === 'cs' ? 'Pohled scény' : 'Scene lens'}: ${t(l.label, locale)}${l.measures ? ` · ${t(l.measures, locale)}` : ''}` : null;
                  })()}
                </li>
              ) : null}
            </ul>
          ) : lens === 'mapa' ? (
            <>
              {beacon ? (
                <button type="button" className="sc-key__beacon" onClick={() => pick(beacon.id)}>
                  <svg viewBox="-0.6 -1.05 1.2 1.15" width="16" height="16" aria-hidden="true">
                    <LighthouseGlyph x={0} y={0} h={1} />
                  </svg>
                  <span>
                    <span className="sc-key__beacon-k">{locale === 'cs' ? 'Maják · Svět dne' : 'Lighthouse · World of the day'}</span>
                    {t(byId.get(beacon.id)!.title, locale)}
                  </span>
                </button>
              ) : null}
              {buoys.map((b) => (
                <button key={b.id} type="button" className="sc-key__beacon" onClick={() => pick(b.id)}>
                  <svg viewBox="-8 -13 16 17" width="16" height="16" aria-hidden="true">
                    <BuoyGlyph x={0} y={0} size={12} />
                  </svg>
                  <span>
                    <span className="sc-key__beacon-k">{locale === 'cs' ? 'Bóje · Nově zmapováno' : 'Buoy · Newly charted'}</span>
                    {t(byId.get(b.id)!.title, locale)}
                  </span>
                </button>
              ))}
              {charting ? (
                <button type="button" className="sc-key__beacon" onClick={() => openCharting(true)}>
                  <svg viewBox="-10 -10 20 20" width="16" height="16" aria-hidden="true">
                    <path className="sc-key__charting" d="M-7 1C-7-5-1-8 3-6S8 2 5 5S-7 7-7 1Z" />
                  </svg>
                  <span>
                    <span className="sc-key__beacon-k">{locale === 'cs' ? 'Právě mapujeme' : 'Being charted'}</span>
                    {locale === 'cs' ? `vynoří se ${revealDate(charting.date, locale)}` : `rises ${revealDate(charting.date, locale)}`}
                  </span>
                </button>
              ) : null}
              {guide ? (
                <button type="button" className="sc-key__guide" onClick={() => startVoyage(guide.id)}>
                  <GuideRose className="sc-key__guide-rose" />
                  <span>
                    <span className="sc-key__guide-t">{t(guide.title, locale)}</span>
                    <span className="sc-key__guide-k">{locale === 'cs' ? `průvodce mapou · ${guide.stops.length} ostrovů` : `a guide to the chart · ${guide.stops.length} islands`}</span>
                  </span>
                </button>
              ) : null}
              <button
                type="button"
                className="sc-key__more"
                onClick={() => {
                  // velká nápověda obsahuje vše z legendy: legenda se sbalí, aby mapa měla místo vedle pásu
                  if (!legend) setKeyOpen(false);
                  setLegend(!legend);
                }}
                aria-expanded={legend}
                aria-controls="sc-legend"
              >
                {locale === 'cs' ? 'Jak mapě rozumět' : 'Understanding the chart'}
              </button>
            </>
          ) : lens === 'proudy' ? (
            <>
              <label className="sc-key__pick">
                <select value={current ?? ''} onChange={(e) => startCurrent(e.target.value || null)} aria-label={locale === 'cs' ? 'Téma' : 'Theme'}>
                  <option value="">{locale === 'cs' ? 'Vyber téma' : 'Choose a theme'}</option>
                  {sortedThemes.map((th) => (
                    <option key={th.slug} value={th.slug}>
                      {t(th.label, locale)} ({th.count})
                    </option>
                  ))}
                </select>
              </label>
              {/* z Moře zpět na stránku tématu (2026-12-12, rozbor Témat T8) */}
              {currentTheme?.page ? (
                <a className="sc-key__theme" href={withBase(base, `/temata/${currentTheme.page}/`)}>
                  {locale === 'cs' ? 'O tématu ' : 'About '}
                  {t(currentTheme.label, locale)}
                </a>
              ) : null}
            </>
          ) : null}
        </LensKey>
        <div className="sc-controls__col">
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
            onClick={wholeChart}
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
        </div>

        {noted && lensOn ? (
          <LensNote
            lens={lens}
            island={noted}
            locale={locale}
            at={{
              x: (noted.x - view.x) / viewUpp,
              top: (noted.y - noteReach(noted) - view.y) / viewUpp,
              bottom: ((shapes.get(noted.id)?.foot ?? noted.y) - view.y) / viewUpp + 22,
            }}
            frame={size}
            themes={themes}
            current={current}
            mysteryHref={withBase(base, `/galerie-triad/#t-${noted.id}`)}
            themesHelpHref={withBase(base, '/vysvetlivky/#temata')}
            axesHelpHref={withBase(base, '/vysvetlivky/#stupnice')}
            onTheme={startCurrent}
            onCard={() => pick(noted.id)}
            onClose={() => setNote(null)}
            legends={legends}
            onWreck={(key) => openWreck(noted.id, key)}
            onLegend={openTale}
          />
        ) : null}

        {chartingOpen && charting && showBeacon ? (
          <ChartingNote
            isle={charting}
            regionTitle={regionById.get(charting.region) ? t(regionById.get(charting.region)!.title, locale) : ''}
            hue={regionHues.get(charting.region) ?? {}}
            locale={locale}
            base={base}
            at={{ x: (charting.x - view.x) / viewUpp, y: (charting.y - view.y) / viewUpp }}
            frame={size}
            onClose={() => setChartingOpen(false)}
          />
        ) : null}

        {lensOn && lens === 'vraky' && wreckIsland && openedWreck ? (
          <WreckNote
            island={wreckIsland}
            wreck={openedWreck}
            locale={locale}
            base={base}
            at={{ x: (openedWreck.x - view.x) / viewUpp, y: (openedWreck.y - view.y) / viewUpp }}
            frame={size}
            islandY={(wreckIsland.y - view.y) / viewUpp}
            reach={(Math.max(13, WRECK_PX * upp) / viewUpp) * 1.25 + 14}
            onStep={(dir) => {
              const k = wreckIsland.wrecks.findIndex((w) => w.key === openedWreck.key) + dir;
              const next = wreckIsland.wrecks[k];
              if (next) setWreckOpen({ island: wreckIsland.id, key: next.key });
            }}
            onIsland={() => pickIsland(wreckIsland.id)}
            onClose={() => setWreckOpen(null)}
          />
        ) : null}

        {lensOn && lens === 'prisery' && taleLegend ? (
          <TalePanel
            legend={taleLegend}
            islands={byId}
            hues={regionHues}
            locale={locale}
            base={base}
            draft={draftLegends}
            onIsland={(id) => pick(id)}
            onClose={closeTale}
          />
        ) : null}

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

        {/* nálada z hledání: štítek s počtem ostrovů a křížkem (2026-12-04) */}
        {mood && lens === 'mapa' && !activeTrail ? (
          (() => {
            const hit = layerIndex.find((h) => h.value === `nalada:${mood}`);
            return (
              <p className="sc-moodchip" role="status">
                <span className="sc-moodchip__k">{locale === 'cs' ? 'Nálada' : 'Mood'}</span>
                <span className="sc-moodchip__v">{hit?.label ?? mood}</span>
                {hit ? <span className="sc-moodchip__n">{hit.count}</span> : null}
                <button type="button" onClick={() => setMood(null)} aria-label={locale === 'cs' ? 'Zrušit zvýraznění nálady' : 'Clear the mood highlight'}>
                  ×
                </button>
              </p>
            );
          })()
        ) : null}

        {!touched ? (
          <p className="sc-hint" aria-hidden="true">
            {coarse
              ? locale === 'cs'
                ? 'Táhni prstem, roztáhni dvěma prsty, klepni na ostrov.'
                : 'Drag, pinch to zoom, tap an island.'
              : locale === 'cs'
                ? 'Táhni pro posun, kolečkem přibližuj, klikni na ostrov. Klávesa F přepne celou obrazovku.'
                : 'Drag to pan, scroll to zoom, click an island. Press F for full screen.'}
          </p>
        ) : null}

        {activeTrail ? (
          <aside className={`sc-log${sel ? ' is-under' : ''}`} aria-label={locale === 'cs' ? 'Lodní deník' : 'Ship’s log'}>
            <div className="sc-log__top">
            <header className="sc-log__head">
              <p className="sc-log__kicker">
                {locale === 'cs' ? 'Lodní deník' : 'Ship’s log'} ·{' '}
                {activeTrail.intro ? (locale === 'cs' ? 'průvodce mapou' : 'a guide to the chart') : locale === 'cs' ? 'plavba po putování' : 'voyage along a journey'}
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
                const firstAt = script ? script.pages.findIndex((p) => p.kind === 'island' && p.stop === k) : -1;
                const here = Boolean(scene && !scene.wide && scene.stop === k);
                const done = page > firstAt && !here;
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
            </div>
            <div className="sc-log__page" key={`${activeTrail.id}-${page}`} aria-live="polite">
              {scene ? (
                <SceneView
                  trail={activeTrail}
                  page={scene}
                  byId={byId}
                  regionById={regionById}
                  base={base}
                  locale={locale}
                  onward={scene.kind === 'epilog' ? onwardTrails(activeTrail, trails) : undefined}
                  onSail={startVoyage}
                />
              ) : null}
            </div>
            <nav className="sc-log__nav">
              <button
                type="button"
                className="sc-log__prev"
                onClick={() => go(page - 1, false)}
                disabled={page === 0}
                aria-label={locale === 'cs' ? 'Předchozí zápis' : 'Previous entry'}
              >
                ‹
              </button>
              <span className="sc-log__count">
                {page + 1} / {pageCount}
              </span>
              <button
                type="button"
                className="sc-log__next"
                onClick={() => {
                  // během plavby: loď dopluje hned (na přání čtenáře); jinak další stránka
                  if (sailing) hurry.current = true;
                  else if (page >= pageCount - 1 && activeTrail.intro) setVoyagesOpen(true);
                  else if (page >= pageCount - 1) go(0, false);
                  else go(page + 1);
                }}
              >
                {(() => {
                  const cs = locale === 'cs';
                  if (sailing) return cs ? 'Doplout hned' : 'Arrive now';
                  if (script) {
                    const cur = script.pages[page];
                    const nextPg = script.pages[page + 1];
                    if (!nextPg) return activeTrail.intro ? (cs ? 'Vybrat plavbu' : 'Choose a voyage') : cs ? 'Plout znovu' : 'Sail again';
                    if (nextPg.kind === 'epilog') return cs ? 'Přistát' : 'Make landfall';
                    // popisek podle toho, co přijde: loď popluje (stejné podmínky jako goScene), nebo jen další scéna
                    const sails =
                      cur &&
                      ((nextPg.sea !== null && !cur.wide && cur.stop === nextPg.sea) ||
                        (nextPg.kind === 'island' && nextPg.stop !== null && nextPg.stop > 0 && (cur.sea === nextPg.stop - 1 || (!cur.wide && cur.stop === nextPg.stop - 1))));
                    if (sails) return cs ? 'Plout dál' : 'Sail on';
                    if (nextPg.kind === 'island' && (cur?.kind === 'prolog' || cur?.kind === 'frame')) return cs ? 'Vyplout' : 'Set sail';
                    return cs ? 'Pokračovat' : 'Continue';
                  }
                  return cs ? 'Pokračovat' : 'Continue';
                })()}{' '}
                <span aria-hidden="true">{page >= pageCount - 1 && !activeTrail.intro ? '↺' : '→'}</span>
              </button>
            </nav>
          </aside>
        ) : null}

        {legend ? (
          <div className="sc-legend" id="sc-legend">
            <p className="sc-legend__head">
              {locale === 'cs' ? 'Jak mapě rozumět' : 'Understanding the chart'}
              <button type="button" onClick={() => setLegend(false)} aria-label={locale === 'cs' ? 'Zavřít legendu' : 'Close the legend'}>
                ×
              </button>
            </p>
            {guide ? (
              <button
                type="button"
                className="sc-key__guide sc-legend__guide"
                onClick={() => {
                  setLegend(false);
                  startVoyage(guide.id);
                }}
              >
                <GuideRose className="sc-key__guide-rose" />
                <span>
                  <span className="sc-key__guide-t">{t(guide.title, locale)}</span>
                  <span className="sc-key__guide-k">
                    {locale === 'cs' ? 'Krátká plavba, která mapu vysvětlí přímo na ostrovech' : 'A short voyage that explains the chart on the islands themselves'}
                  </span>
                </span>
              </button>
            ) : null}
            <p className="sc-legend__sub">{locale === 'cs' ? 'Značky mapy' : 'Map signs'}</p>
            <dl className="sc-legend__body">
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <ellipse cx="9" cy="10" rx="4" ry="3" className="lg-land" />
                    <ellipse cx="25" cy="10" rx="7.5" ry="6" className="lg-land" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Velikost ostrova: prostorový dosah. Souostroví: svět o více rovinách.' : 'Island size: spatial reach. Archipelago: a world of many planes.'}</dd>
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
                <dd>{locale === 'cs' ? 'Linky hloubky: paměť světa, jedna linka na řád let. ' : 'Depth lines: the world’s memory, one line per order of magnitude. '}
                  <a href={withBase(base, '/hlubina-casu/')}>{locale === 'cs' ? 'Hlubina času' : 'Deep time'}</a>
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <ellipse cx="17" cy="10" rx="5" ry="3.4" className="lg-land" />
                    <ellipse cx="17" cy="10" rx="11" ry="7" className="lg-myth" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Tečkovaná linka: mýtický čas.' : 'Dotted line: mythic time.'}</dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="-0.75 -1.02 1.5 1.1" aria-hidden="true">
                    <LighthouseGlyph x={0} y={0} h={1} />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Maják: Svět dne.' : 'Lighthouse: World of the day.'}</dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="-8 -13 16 17" aria-hidden="true">
                    <BuoyGlyph x={0} y={0} size={12} />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Bóje: nově zmapovaný svět.' : 'Buoy: a newly charted world.'}</dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="-10 -10 20 20" aria-hidden="true">
                    <path className="sc-key__charting" d="M-7 1C-7-5-1-8 3-6S8 2 5 5S-7 7-7 1Z" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Obrys v mlze: svět, který právě mapujeme.' : 'Outline in the fog: the world being charted now.'}</dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <path d="M2 5H32" className="lg-kin lg-kin--5" />
                    <path d="M2 10H32" className="lg-kin lg-kin--4" />
                    <path d="M2 15H32" className="lg-kin" />
                  </svg>
                </dt>
                <dd>
                  <a className="sc-legend__term" href={withBase(base, '/vysvetlivky/#pribuznost')}>
                    {locale === 'cs' ? 'Linky k příbuzným' : 'Lines to kin'}
                  </a>
                  {locale === 'cs' ? ': silná Sourozenci, plná Blízcí příbuzní, čárkovaná Spříznění.' : ': thick siblings, solid close kin, dashed kindred.'}
                </dd>
              </div>
            </dl>
            <p className="sc-legend__sub">{locale === 'cs' ? 'Pohledy' : 'Lenses'}</p>
            <dl className="sc-legend__body sc-legend__body--lenses">
              {/* název pohledu vede na stránku nebo do Vysvětlivek, kde je pojem vyložený (2026-12-04, majitel) */}
              {(
                [
                  ['moc', '/vysvetlivky/#charakter', 'Moc', 'původ moci.', 'Power', 'source of power.'],
                  ['rad', '/vysvetlivky/#charakter', 'Řád', 'struktura společnosti.', 'Order', 'societal order.'],
                  ['pocasi', '/vysvetlivky/#stupnice', 'Počasí', 'vyhlídka, od slunce (naděje) po bouři (zoufalství).', 'Weather', 'outlook, from sun (hope) to storm (despair).'],
                  ['vody', '/vysvetlivky/#stupnice', 'Vody', 'morálka, od hladké (jednoznačná) po víry (komplexní).', 'Waters', 'morality, from smooth (clear-cut) to whirlpools (complex).'],
                  ['kompas', '/vysvetlivky/#stupnice', 'Kompas', 'realita, od pevné střelky (realismus) po bloudící (metafyzično).', 'Compass', 'reality, from a steady needle (realism) to a wandering one (metaphysical).'],
                  ['proudy', '/temata/', 'Proudy', 'témata.', 'Currents', 'themes.'],
                  ['vraky', '/hlubina-casu/', 'Vraky', 'fundamentální události. Čím hlouběji, tím dávněji; svatyně = mýtický čas.', 'Wrecks', 'fundamental events. The deeper, the older; a shrine = mythic time.'],
                  ['tajemstvi', '/galerie-triad/#hlavni-tajemstvi', 'Tajemství', 'co svět neřekne. Znak = druh tajemství, okraj koule = kdo drží klíč.', 'Mystery', 'what the world never tells. Sign = kind, rim of the orb = who holds the key.'],
                  ['prisery', '/galerie-triad/', 'Příšery', 'motiv, který sdílejí dva nebo tři sousední světy.', 'Monsters', 'a motif shared by two or three neighbouring worlds.'],
                ] as Array<[LensId, string, string, string, string, string]>
              ).map(([id, href, labelCs, cs, labelEn, en]) => (
                <div key={id}>
                  <dt>
                    <LensIcon id={id} />
                  </dt>
                  <dd>
                    <a className="sc-legend__term" href={withBase(base, href)}>
                      {locale === 'cs' ? labelCs : labelEn}
                    </a>
                    : {locale === 'cs' ? cs : en}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="sc-legend__sub">{locale === 'cs' ? 'Plavby' : 'Voyages'}</p>
            <dl className="sc-legend__body">
              <div>
                <dt>
                  <svg viewBox="-17 -10 34 20" aria-hidden="true">
                    <path d={ANCHOR} className="lg-anchor" transform="scale(1.5)" />
                  </svg>
                </dt>
                <dd>
                  {locale === 'cs' ? 'Kotva: ' : 'Anchor: '}
                  <a className="sc-legend__term" href={withBase(base, '/putovani/')}>
                    {locale === 'cs' ? 'putování' : 'a journey'}
                  </a>
                  {locale === 'cs' ? ', které ostrovem vede. Klik = vyplutí.' : ' through the island. Click to sail.'}
                </dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <path d="M2 14C10 2 22 18 32 6" className="lg-route" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Zlatá trasa: plavba po putování.' : 'Golden route: a voyage along a journey.'}</dd>
              </div>
              <div>
                <dt>
                  <svg viewBox="0 0 34 20" aria-hidden="true">
                    <path d="M2 13C10 4 22 16 32 7" className="lg-current-band" />
                    <path d="M2 13C10 4 22 16 32 7" className="lg-current" />
                    <path d="M9.4 6.6l3 1.4-2.2 2.5M21.2 10.6l3 .4-1.6 2.8" className="lg-current" />
                  </svg>
                </dt>
                <dd>{locale === 'cs' ? 'Mořský proud: téma, které ostrovy spojuje.' : 'Sea current: a theme linking the islands.'}</dd>
              </div>
            </dl>
            {/* plakát k tisku a ke stažení (2026-12-04, majitel) */}
            <a className="sc-legend__poster" href={withBase(base, '/more-svetu/plakat/')}>
              {locale === 'cs' ? 'Moře jako plakát: tisk, PDF, obrázek' : 'The sea as a poster: print, PDF, image'}
            </a>
          </div>
        ) : null}

        {sel && selRegion ? (
          <aside ref={cardRef} onScroll={cardMore} className={`sc-card${cardHead ? ' has-head' : ''}${moreBelow ? ' is-more' : ''}`} style={{ ...hueStyle(selRegion.light, selRegion.dark), ...(cardHead ? { '--sc-card-head': `${cardHead}px` } : {}) } as CSSProperties} aria-live="polite">
            <button type="button" className="sc-card__close" onClick={deselect} aria-label={locale === 'cs' ? 'Zavřít' : 'Close'}>
              ×
            </button>
            <p className="sc-card__kicker">
              {t(selRegion.title, locale)} · {t(sel.genre, locale)}
              {sel.id === beaconId ? <span className="sc-card__today"> · {locale === 'cs' ? 'Svět dne' : 'World of the day'}</span> : null}
              {fresh.includes(sel.id) ? <span className="sc-card__today"> · {locale === 'cs' ? 'Nově zmapováno' : 'Newly charted'}</span> : null}
            </p>
            <h2 className="sc-card__title">{t(sel.title, locale)}</h2>
            <p className="sc-card__core" ref={coreRef}>{t(sel.core, locale)}</p>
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
              {/* nálada už nemá pohled (Počasí ukazuje Vyhlídku, 2026-12-03), zůstává jako údaj */}
              <div>
                <dt>{locale === 'cs' ? 'Nálada' : 'Mood'}</dt>
                <dd>{capital(t(sel.mood.main, locale)) + (sel.mood.second ? ` · ${t(sel.mood.second, locale)}` : '')}</dd>
              </div>
              <div>
                <dt>{locale === 'cs' ? 'Paměť světa' : 'Memory of the world'}</dt>
                <dd>
                  <a href={withBase(base, `/hlubina-casu/?svet=${sel.id}`)}>
                    {[sel.memory ? t(sel.memory, locale) : null, sel.myth ? (locale === 'cs' ? 'mýtický čas' : 'mythic time') : null].filter(Boolean).join(' · ') ||
                      (locale === 'cs' ? 'bez letopočtu' : 'undated')}
                  </a>
                </dd>
              </div>
            </dl>
            {/* rozcestník pohledů (majitel 2026-11-29): údaj slovy atlasu, ikonka pohledu, klik přepne mapu do pohledu
                a u ostrova otevře jeho okno; čtenář se tak pohledy naučí z ostrova, který ho zajímá */}
            {(() => {
              const rows = (
                [
                  ['pocasi', locale === 'cs' ? 'Vyhlídka' : 'Outlook', <HubBar key="b" value={sel.hope} words={HOPE_WORDS[locale === 'cs' ? 'cs' : 'en']} />],
                  ['moc', uiT('card.sourceOfPower', locale), capital(t(sel.power, locale))],
                  ['rad', uiT('card.societalOrder', locale), sel.order ? t(ORDERS.find((o) => o.id === sel.order)!.label, locale) : null],
                  ['vody', locale === 'cs' ? 'Morálka' : 'Morality', <HubBar key="b" value={sel.moral} words={MORAL_WORDS[locale === 'cs' ? 'cs' : 'en']} />],
                  ['kompas', locale === 'cs' ? 'Realita' : 'Reality', <HubBar key="b" value={sel.real} words={REAL_WORDS[locale === 'cs' ? 'cs' : 'en']} />],
                  [
                    'proudy',
                    uiT('card.themesHeading', locale),
                    themes
                      .filter((th) => sel.themes.includes(th.slug))
                      .slice(0, 3)
                      .map((th) => t(th.label, locale))
                      .join(', ') || null,
                  ],
                  [
                    'vraky',
                    locale === 'cs' ? 'Fundamentální události' : 'Fundamental events',
                    sel.wrecks.length ? `${sel.wrecks.length} ${locale === 'cs' ? (sel.wrecks.length === 1 ? 'vrak' : sel.wrecks.length < 5 ? 'vraky' : 'vraků') : sel.wrecks.length === 1 ? 'wreck' : 'wrecks'}` : null,
                  ],
                  [
                    'tajemstvi',
                    uiT('card.ultimateMystery', locale),
                    sel.mystery?.kind && sel.mystery.holder
                      ? `${t(sel.mystery.kind, locale)} · ${t(sel.mystery.holder, locale).toLocaleLowerCase(locale)}`
                      : null,
                  ],
                  [
                    'prisery',
                    locale === 'cs' ? 'Společný motiv' : 'Shared motif',
                    legends
                      .filter((l) => sel.legends.includes(l.id))
                      .map((l) => t(l.motif.label, locale))
                      .join(', ') || null,
                  ],
                ] as Array<[LensId, string, ReactNode]>
              )
                .filter(([, , value]) => value)
                // stejné pořadí jako pohledy v liště (majitel 2026-12-04)
                .sort(([a], [b]) => LENSES.findIndex((l) => l.id === a) - LENSES.findIndex((l) => l.id === b));
              return (
                <div className={`sc-card__views${hubOpen ? ' is-open' : ''}`}>
                  <button type="button" className="sc-card__views-head" aria-expanded={hubOpen} aria-controls="sc-card-hub" onClick={() => setHubOpen((v) => !v)}>
                    <span className="sc-card__views-label">{locale === 'cs' ? 'Ostrov v pohledech' : 'The island in views'}</span>
                    <span className="sc-card__views-icons" aria-hidden="true">
                      {rows.map(([id]) => (
                        <LensIcon key={id} id={id} />
                      ))}
                    </span>
                    <span className="sc-card__views-chev" aria-hidden="true" />
                  </button>
                  {hubOpen ? (
            <ul className="sc-card__hub" id="sc-card-hub" aria-label={locale === 'cs' ? 'Ukázat ostrov v pohledu' : 'Show the island in a view'}>
              {rows.map(([id, label, value]) => (
                  <li key={id}>
                    <button type="button" onClick={() => viewIn(id, sel.id)} title={locale === 'cs' ? `Ukázat v pohledu ${t(LENSES.find((l) => l.id === id)!.label, locale)}` : `Show in the ${t(LENSES.find((l) => l.id === id)!.label, locale)} view`}>
                      <span className="sc-card__hub-icon" aria-hidden="true">
                        <LensIcon id={id} />
                      </span>
                      <span className="sc-card__hub-label">{label}</span>
                      <span className="sc-card__hub-value">{value}</span>
                      <span className="sc-card__hub-go" aria-hidden="true">
                        {t(LENSES.find((l) => l.id === id)!.label, locale)}
                      </span>
                    </button>
                    {id === 'tajemstvi' ? (
                      <a className="sc-card__hub-link" href={withBase(base, `/galerie-triad/#t-${sel.id}`)}>
                        {locale === 'cs' ? 'Detail v Galerii triád' : 'Detail in the Triad gallery'}
                      </a>
                    ) : null}
                  </li>
                ))}
            </ul>
                  ) : null}
                </div>
              );
            })()}
            {/* příšery, které u ostrova žijí (2026-12-04, majitel): kresba tvora, jméno a motiv; klik otevře legendu */}
            {(() => {
              const mine = legends.filter((l) => sel.legends.includes(l.id));
              return mine.length ? (
                <div className="sc-card__sec sc-card__sec--monsters">
                  <h3 className="sc-card__h">{locale === 'cs' ? 'Příšery u ostrova' : 'Monsters by the island'}</h3>
                  <ul className="sc-card__monsters" style={LENS_HUES.prisera ? hueStyle(LENS_HUES.prisera.light, LENS_HUES.prisera.dark) : undefined}>
                    {mine.map((l) => (
                      <li key={l.id}>
                        <button
                          type="button"
                          onClick={() => {
                            chooseLens('prisery');
                            openTale(l.id);
                          }}
                        >
                          <svg viewBox="-19 -15 38 22" aria-hidden="true">
                            <CreatureGlyph kind={l.creature} x={0} y={0} size={32} />
                          </svg>
                          <span className="sc-card__monster-name">{CREATURE_NAMES[l.creature][locale === 'cs' ? 'cs' : 'en']}</span>
                          <span className="sc-card__monster-motif">{t(l.motif.label, locale)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })()}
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
            <div className="sc-card__acts">
              <a className="sc-card__go" href={withBase(base, worldPath(sel.id))}>
                {locale === 'cs' ? 'Prozkoumat svět' : 'Explore the world'}
              </a>
              <button type="button" className="sc-card__share" onClick={() => shareIsland(sel.id, t(sel.title, locale))} aria-live="polite">
                {shared === sel.id ? (locale === 'cs' ? 'Odkaz zkopírován' : 'Link copied') : locale === 'cs' ? 'Sdílet ostrov' : 'Share island'}
              </button>
            </div>
          </aside>
        ) : null}
      </div>
      </div>

      {/* seznam ostrovů ve stejné podobě jako Zmapované světy na titulní straně (2026-12-04, majitel) */}
      <section className="hp-index sc-list" aria-labelledby="sc-list-title">
        <div className="hp-section-head">
          <h2 id="sc-list-title" className="hp-h2">
            {uiT('home2.index', locale)}
          </h2>
          <a className="hp-link" href={withBase(base, '/more-svetu/plakat/')}>
            {locale === 'cs' ? 'Moře jako plakát' : 'The sea as a poster'}
          </a>
        </div>
        <div className="hp-index__grid">
          {regions.map((r) => (
            <div key={r.id} className="hp-index__col" style={hueStyle(r.light, r.dark)}>
              <a className="hp-tab" href={withBase(base, `/archetypy/${r.id}/`)}>
                {t(r.short ?? r.title, locale)} · {r.count}
              </a>
              <div className="hp-index__body">
                <ul className="hp-index__list">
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
                          <span>{t(i.title, locale)}</span>
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

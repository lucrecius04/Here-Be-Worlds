/**
 * Pohledy Moře světů (2026-11-29, pravidla v docs/mapa-pohledy-a-grafika.md): základní mapa je čistá
 * a každý pohled ukáže přes celou mapu jedinou kategorii. Tady je kostra: značky pohledu ve vrchní vrstvě SVG,
 * legenda vpravo dole (zároveň filtr) a malé okno s odpovědí pohledu u ostrova.
 *
 * Počasí, Kompas, Vody a Proudy kreslí celé plátno (`fx/`). Moc a Tajemství mají tady ostrou kresbu (znak dominanty,
 * znak druhu tajemství, pečeť a praporek) a plátno pod ní dává barvu, černou mlhavou kouli tajemství a pohyb.
 * Každá hodnota má svou barvu (`LENS_HUES`): nese ji ostrov, kresba v plátně i řádek legendy. U Tajemství barvu nese
 * ten, kdo mezeru drží; druh tajemství nese znak.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t } from '../../lib/i18n';
import type { FogSpec, IslandShape } from '../../lib/sea-chart';
import { CLIMATES, COMPASS_DEVIATION, COMPASS_WORDS, LANDMARKS, LENSES, LENS_HUES, ORDERS, WATER_WORDS } from '../../lib/sea-signs';
import type { Climate, Landmark, LensId, Order } from '../../lib/sea-signs';
import { ClimateGlyph, Compass, CREATURE_NAMES, CreatureGlyph, LandmarkGlyph, MysteryGlyph, OrderGlyph, Seal, ShrineGlyph, SurveyFlag, WreckGlyph } from './glyphs';
import type { Creature, MysteryKind } from './glyphs';
import { orbRadius } from './fx/paint-sea';

type Locale = 'cs' | 'en';

/** Co pohledy potřebují o ostrově vědět (podmnožina dat ostrova z mapy). */
export type LensIsland = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  x: number;
  y: number;
  r: number;
  fog: FogSpec | null;
  mystery: { id: string; kind: LocalizedString | null; holder: LocalizedString | null; question: LocalizedString } | null;
  climate: Climate | null;
  /** Vyhlídka 0–4 (počasí). */
  hope: number;
  mood: { main: LocalizedString; second: LocalizedString | null };
  landmark: Landmark | null;
  power: LocalizedString;
  /** Upřesnění původu moci ze spisu světa (např. „psionika, Khala a Prázdnota“). */
  powerSub?: LocalizedString | null;
  /** Klíčoví aktéři ze spisu světa (oddělení „ · “): kdo moc drží. */
  actors?: LocalizedString;
  /** Řád společnosti (pohled Řád) a jeho upřesnění ze spisu. */
  order: Order | null;
  orderSub?: LocalizedString | null;
  moral: number;
  real: number;
  deviation: number;
  themes: string[];
  /** Vraky u ostrova (pohled Vraky), od nejstaršího. */
  wrecks: WreckMark[];
  /** Příšery, ke kterým ostrov patří (pohled Příšery). */
  legends: string[];
};

/** Vrak na mapě: fundamentální událost světa (src/lib/sea-wrecks.ts) a jeho místo na lince hloubky. */
export type WreckMark = {
  key: string;
  title: string;
  when: string;
  age: LocalizedString;
  excerpt: string;
  source: 'kronika' | 'faktografie' | 'atlas';
  anchor: string;
  band: 'myth' | 'pradavno' | 'davno' | 'nedavno';
  myth: boolean;
  /** Linka hloubky, na které vrak leží (index od pobřeží; −1 = tečkovaná linka mýtického času). */
  ring: number;
  x: number;
  y: number;
};

/** Příšera: legenda o motivu, který sdílejí tři blízké ostrovy (data/meta/sea-legends.json). */
export type Legend = {
  id: string;
  x: number;
  y: number;
  worlds: string[];
  creature: Creature;
  epithet: LocalizedString;
  motif: { label: LocalizedString; kind: LocalizedString; href: string };
  lead: LocalizedString;
  parts: Record<string, LocalizedString>;
  close: LocalizedString;
  approved: boolean;
};

export const WRECK_BANDS: Array<{ id: WreckMark['band']; label: LocalizedString; note: LocalizedString }> = [
  { id: 'myth', label: { cs: 'Mýtický čas', en: 'Mythic time' }, note: { cs: 'Zatopená svatyně', en: 'Sunken shrine' } },
  { id: 'pradavno', label: { cs: 'Pradávno', en: 'In deep time' }, note: { cs: 'Víc než 10 000 let před přítomností světa', en: 'Over 10,000 years before the world’s present' } },
  { id: 'davno', label: { cs: 'Dávno', en: 'Long ago' }, note: { cs: '100 až 10 000 let před přítomností světa', en: '100 to 10,000 years before the world’s present' } },
  { id: 'nedavno', label: { cs: 'Nedávno', en: 'Recently' }, note: { cs: 'Do sta let před přítomností světa', en: 'Within a century before the world’s present' } },
];

export type LensRegion = { id: string; title: LocalizedString; short?: LocalizedString; light: string; dark: string; count: number };

const MYSTERY_KINDS: MysteryKind[] = ['postava-bez-tvare', 'sila-bez-jmena', 'ztracena-udalost', 'za-koncem'];
const HOLDERS = ['zamceno-tvurci', 'ceka-na-pokracovani', 'otevreno-vykladu'] as const;

const LANDMARK_SHORT: Record<Locale, Record<Landmark, string>> = {
  cs: { zvonice: 'mysl, víra a duše', vez: 'magie', obelisk: 'božské a kosmické', komin: 'technologie', hrad: 'lidské síly', kostra: 'biologie' },
  en: { zvonice: 'mind, faith and souls', vez: 'magic', obelisk: 'divine and cosmic', komin: 'technology', hrad: 'human means', kostra: 'biology' },
};

const POLES: Record<'pocasi' | 'vody' | 'kompas', Record<Locale, [string, string]>> = {
  pocasi: { cs: ['naděje', 'zoufalství'], en: ['hope', 'despair'] },
  vody: { cs: ['jednoznačná', 'komplexní'], en: ['clear-cut', 'complex'] },
  kompas: { cs: ['realismus', 'metafyzično'], en: ['realism', 'metaphysical'] },
};

/** Hodnoty ostrova v daném pohledu (podle nich legenda počítá a filtruje). */
export function lensValues(i: LensIsland, lens: LensId): string[] {
  switch (lens) {
    case 'mapa':
      return [i.chapterId];
    case 'pocasi':
      return i.climate ? [i.climate] : [];
    case 'moc':
      return i.landmark ? [i.landmark] : [];
    case 'rad':
      return i.order ? [i.order] : [];
    case 'tajemstvi':
      return [i.mystery?.id, i.fog?.holder].filter((v): v is string => Boolean(v));
    case 'vody':
      return [`m${i.moral}`];
    case 'kompas':
      return [`r${i.real}`];
    case 'proudy':
      return i.themes;
    case 'vraky':
      return [...new Set(i.wrecks.map((w) => w.band))];
    case 'prisery':
      return i.legends;
  }
}

const hue = (light: string, dark: string) => ({ '--hue-l': light, '--hue-d': dark }) as CSSProperties;
const tone = (value: string) => {
  const h = LENS_HUES[value];
  return h ? hue(h.light, h.dark) : undefined;
};

/* ---------- značka pohledu v přepínači: drobná rytá kresba ---------- */

export function LensIcon({ id }: { id: LensId }) {
  const art: Record<LensId, ReactNode> = {
    mapa: (
      <>
        <path d="M5.2 10.4c0-2.6 2.2-4.2 5-4.2s4.6 1.5 4.6 3.9-2 4-4.9 4-4.7-1.3-4.7-3.7Z" />
        <path d="M2.4 10.3c0-4.2 3.4-6.7 7.8-6.7s7.4 2.4 7.4 6.4-3.2 6.6-7.7 6.6-7.5-2.3-7.5-6.3Z" opacity="0.5" />
      </>
    ),
    pocasi: (
      <>
        <path d="M4.2 9.6h10.9a2.6 2.6 0 0 0 .3-5.2 4 4 0 0 0-7.6-.9 3.1 3.1 0 0 0-3.6 6.1Z" />
        <path d="M6.6 12.2l-1.3 4M10 12.2l-1.3 4M13.4 12.2l-1.3 4" />
      </>
    ),
    moc: (
      <>
        <path d="M7.6 16.5V8.2h4.8v8.3M6.4 8.2L10 3.4l3.6 4.8Z" />
        <path d="M3 16.5h14" />
      </>
    ),
    rad: (
      <>
        <path d="M7.6 3.4h4.8v3.6H7.6ZM5.2 7h9.6v4.6H5.2ZM2.6 11.6h14.8v5H2.6Z" />
      </>
    ),
    tajemstvi: (
      <>
        <path d="M3.4 12.6c.4 2.6 3.2 4 6.6 4s6.2-1.4 6.6-4" />
        <path d="M3.4 12.6c0-4.6 2.8-8.4 6.6-8.4s6.6 3.8 6.6 8.4" strokeDasharray="0.1 2.6" />
      </>
    ),
    vody: <path d="M2.6 6.2c2.4-2 4.9 2 7.4 0s4.9 2 7.4 0M2.6 10.4c2.4-2 4.9 2 7.4 0s4.9 2 7.4 0M2.6 14.6c2.4-2 4.9 2 7.4 0s4.9 2 7.4 0" />,
    kompas: (
      <>
        <circle cx="10" cy="10" r="6.8" />
        <path d="M12.6 4.8L11 11 7.4 15.2 9 9Z" />
      </>
    ),
    proudy: (
      <>
        <path d="M2.6 13.4c4.2-7.6 8-1.4 14.6-7.4" />
        <path d="M13.6 5.6l3.6.4-1.2 3.4" />
        <path d="M3.6 16.6c3.6-3.6 6.4-1.2 9.6-3.2" opacity="0.5" />
      </>
    ),
    vraky: (
      <>
        <path d="M2.6 12.4l1.4-2.2q6-0.4 12.2-3.2l-1 3.4q-6 2.4-12.6 2Z" />
        <path d="M9.2 10.2l1.4-7.4 3 1.2" />
        <path d="M1.8 15.6q2-1.4 4 0t4 0t4 0t4 0" opacity="0.6" />
      </>
    ),
    prisery: (
      <>
        <path d="M2.4 13.6c1-4.2 3.6-4.8 4.8-0.4M8.4 13.6c1-5.4 4.4-6 5.4-0.2" />
        <path d="M14.6 13.4c0.2-3.6 1.4-6.2 3.2-6.4" />
        <path d="M1.8 16.4q2-1.4 4 0t4 0t4 0t4 0" opacity="0.6" />
      </>
    ),
  };
  return (
    <svg className="sc-lens__icon" viewBox="0 0 20 20" aria-hidden="true">
      {art[id]}
    </svg>
  );
}

/* ---------- značky pohledu na mapě (vrchní vrstva SVG) ---------- */

type MarksProps = {
  lens: LensId;
  islands: LensIsland[];
  shapes: Map<string, IslandShape>;
  /** Jednotek mapy na pixel: značky mají nejmenší velikost na obrazovce, aby se pohled dal číst i z celé mapy. */
  upp: number;
  /** Nejmenší velikost dominanty v pixelech (stejnou bere plátno, aby aura a pohyb seděly na znak). */
  markPx: number;
  focusIds: Set<string> | null;
  /** Zastávka plavby: u tohoto ostrova se ukáže dominanta, počasí i kompas najednou. */
  stopIsland: string | null;
};

export function LensMarks({ lens, islands, shapes, upp, markPx, focusIds, stopIsland }: MarksProps) {
  return (
    <g className={`sc-marks sc-marks--${lens}`}>
      {islands.map((i) => {
        const sh = shapes.get(i.id);
        if (!sh) return null;
        const atStop = stopIsland === i.id;
        if (lens !== 'tajemstvi' && lens !== 'moc' && lens !== 'rad' && lens !== 'kompas' && !atStop) return null;
        const on = (l: LensId) => lens === l || (atStop && (l === 'moc' || l === 'kompas'));
        const dim = !atStop && focusIds ? !focusIds.has(i.id) : false;
        const parts: ReactNode[] = [];
        if (on('tajemstvi') && sh.fog && i.fog) {
          // černá koule (plátno, fx/paint-sea.ts) leží ve středu mlhy; znak druhu tajemství je uprostřed ní,
          // pečeť a praporek na jejím okraji
          const R = orbRadius(sh.fog.rx, sh.fog.ry, i.r, upp);
          const mark = Math.max(R * 0.9, 13 * upp);
          const h = i.mystery ? LENS_HUES[i.mystery.id] : null;
          parts.push(
            <g key="tajemstvi" className={`sc-fog sc-fog--${i.fog.holder ?? 'none'}`} style={h ? hue(h.light, h.dark) : undefined}>
              {i.mystery ? <MysteryGlyph kind={i.mystery.id as MysteryKind} x={sh.fog.cx} y={sh.fog.cy} size={mark} /> : null}
              {i.fog.holder === 'zamceno-tvurci' ? <Seal x={sh.fog.cx + R * 0.85} y={sh.fog.cy + R * 0.7} size={Math.max(4.6, R * 0.5, 11 * upp)} /> : null}
              {i.fog.holder === 'ceka-na-pokracovani' ? <SurveyFlag x={sh.fog.cx + R * 1.05} y={sh.fog.cy + R * 0.35} size={Math.max(6, R * 0.7, 15 * upp)} /> : null}
            </g>,
          );
        }
        if (on('moc') && i.landmark) {
          const h = LENS_HUES[i.landmark];
          parts.push(
            <g key="moc" className="sc-mark__moc" style={hue(h.light, h.dark)}>
              <LandmarkGlyph kind={i.landmark} x={sh.crest[0]} y={sh.crest[1]} size={Math.max(sh.crestSize * 2.3, markPx * upp)} />
            </g>,
          );
        }
        if (lens === 'rad' && i.order) {
          const h = LENS_HUES[i.order];
          parts.push(
            <g key="rad" className="sc-mark__moc sc-mark__rad" style={hue(h.light, h.dark)}>
              <OrderGlyph kind={i.order} x={sh.crest[0]} y={sh.crest[1]} size={Math.max(sh.crestSize * 2.3, markPx * upp)} />
            </g>,
          );
        }
        if (on('kompas')) {
          // písmeno R (realismus) nad růžicí, kterou kreslí plátno (fx/paint-lenses.ts, stejný výpočet polohy):
          // střelka, která ho drží, ukazuje na realismus (2026-12-01, majitel)
          const R = Math.max(Math.min(15, Math.max(9, i.r * 0.4)), 13 * upp);
          const dx = sh.compass[0] - i.x;
          const dy = sh.compass[1] - i.y;
          const d = Math.hypot(dx, dy) || 1;
          const cx = sh.compass[0] + (dx / d) * R * 1.15;
          const cy = sh.compass[1] + (dy / d) * R * 1.15;
          const h = LENS_HUES[`r${Math.max(0, Math.min(4, i.real))}`];
          parts.push(
            <text
              key="kompas"
              className="sc-mark__rose-r"
              x={cx}
              y={cy - R * 1.26}
              style={{ ...hue(h.light, h.dark), fontSize: Math.max(R * 0.62, 11 * upp) }}
              textAnchor="middle"
            >
              R
            </text>,
          );
        }
        // počasí a vody kreslí plátno (fx/), ve vrchní vrstvě SVG značku nemají
        if (!parts.length) return null;
        return (
          <g key={i.id} className={`sc-mark${dim ? ' is-dim' : ''}${atStop ? ' is-stop' : ''}`}>
            {parts}
          </g>
        );
      })}
    </g>
  );
}

/* ---------- legenda vpravo dole: hodnoty pohledu s počty, klik = filtr ---------- */

export type KeyRow = { value: string; label: string; note?: string; count: number; glyph: ReactNode; style?: CSSProperties };
export type KeyGroup = { title?: string; rows: KeyRow[]; poles?: [string, string] };


/** Pět kreseb vody v legendě, stejné jako kreslí plátno kolem ostrovů. */
const WATER_ART: ReactNode[] = [
  <>
    <path d="M2 5.4C8 2.8 20 2.8 26 5.4" />
    <path d="M2 11C8 8.4 20 8.4 26 11" />
  </>,
  <>
    <path d="M2 5.6c1.5-2.4 3-2.4 4.5-1s3 1.2 4.5-.4 3-1.6 4.5-.3 3 1.4 4.5 0 3-1.1 4.5.9" />
    <path d="M2 11.2c1.5-2.4 3-2.4 4.5-1s3 1.2 4.5-.4 3-1.6 4.5-.3 3 1.4 4.5 0 3-1.1 4.5.9" />
  </>,
  <>
    <path d="M2 5.4C8 2.8 20 2.8 26 5.4" strokeDasharray="0.01 3.1" strokeWidth="1.9" />
    <path d="M2 11C8 8.4 20 8.4 26 11" strokeDasharray="0.01 3.1" strokeWidth="1.9" />
  </>,
  <>
    <path d="M2 6l2-3 2 2.4 2-3.2 2 2.8 2-3.2 2 3 2-3 2 2.8 2-3 2 3 2-2.6 2 2.8" />
    <path d="M2 12l2-3 2 2.4 2-3.2 2 2.8 2-3.2 2 3 2-3 2 2.8 2-3 2 3 2-2.6 2 2.8" />
  </>,
  <>
    <path d="M2 5.2C4.5 3.9 7 3.4 9.4 3.3M14.6 3.3C17 3.4 19.4 3.8 21.6 4.5" />
    <path d="M2 11.2C4 10 6.4 9.4 8.6 9.2M22.4 9.6C23.8 10 25 10.5 26 11.2" />
    <path d="M15.4 10.6c0-1.3 1-2.2 2.2-2.2 1.6 0 2.8 1.2 2.8 2.9 0 2-1.6 3.5-3.7 3.5-2.4 0-4.2-1.9-4.2-4.3" />
  </>,
];

/** Řádky legendy pro pohled: značka, název hodnoty, počet ostrovů. */
/** Nálady pod podnebím, jak je atlas píše jinde (malými písmeny, oddělené tečkou). */
export function lensGroups(lens: LensId, islands: LensIsland[], regions: LensRegion[], locale: Locale, legends: Legend[] = []): KeyGroup[] {
  const count = (value: string) => islands.filter((i) => lensValues(i, lens).includes(value)).length;
  const label = (pick: (i: LensIsland) => LocalizedString | null | undefined, value: string) => {
    const hit = islands.find((i) => lensValues(i, lens).includes(value));
    const l = hit ? pick(hit) : null;
    return l ? t(l, locale) : value;
  };
  switch (lens) {
    case 'mapa':
      return [
        {
          title: locale === 'cs' ? 'Kraje · archetypy' : 'Regions · archetypes',
          rows: regions.map((r) => ({
            value: r.id,
            label: t(r.short ?? r.title, locale),
            count: r.count,
            glyph: <span className="sc-tab__dot" />,
            style: hue(r.light, r.dark),
          })),
        },
      ];
    case 'pocasi':
      return [
        {
          poles: POLES.pocasi[locale],
          rows: CLIMATES.map((c) => ({
            value: c.id,
            label: t(c.label, locale),
            count: count(c.id),
            style: tone(c.id),
            glyph: (
              <svg viewBox="-14 -14 28 28">
                <ClimateGlyph kind={c.id} x={0} y={0} size={24} />
              </svg>
            ),
          })),
        },
      ];
    case 'moc':
      return [
        {
          rows: LANDMARKS.map((l) => ({
            value: l.id,
            label: LANDMARK_SHORT[locale][l.id],
            count: count(l.id),
            style: tone(l.id),
            glyph: (
              <svg viewBox="-12 -25 24 28">
                <LandmarkGlyph kind={l.id} x={0} y={0} size={20} />
              </svg>
            ),
          })),
        },
      ];
    case 'rad':
      return [
        {
          rows: ORDERS.map((o) => ({
            value: o.id,
            label: t(o.label, locale),
            count: count(o.id),
            style: tone(o.id),
            glyph: (
              <svg viewBox="-12 -25 24 28">
                <OrderGlyph kind={o.id} x={0} y={0} size={20} />
              </svg>
            ),
          })),
        },
      ];
    case 'tajemstvi':
      return [
        {
          title: locale === 'cs' ? 'Druh tajemství' : 'Kind of mystery',
          rows: MYSTERY_KINDS.map((k) => ({
            value: k,
            label: label((i) => i.mystery?.kind, k),
            count: count(k),
            style: tone(k),
            glyph: (
              <svg viewBox="-8 -8 16 16">
                <MysteryGlyph kind={k} x={0} y={0} size={13} />
              </svg>
            ),
          })),
        },
        {
          title: locale === 'cs' ? 'Kdo mezeru drží' : 'Who holds the gap',
          rows: HOLDERS.map((h) => ({
            value: h,
            label: label((i) => i.mystery?.holder, h),
            count: count(h),
            // kdo mezeru drží, nese okraj koule (jako na mapě): pevný dvojitý obrys · dobíhající oblouk · bloudící obrysy
            glyph:
              h === 'zamceno-tvurci' ? (
                <svg viewBox="-8 -8 16 16" className="lg-rim">
                  <circle r={4.4} className="sg-void" />
                  <circle r={5.2} />
                  <circle r={7} className="lg-rim__thin" />
                </svg>
              ) : h === 'ceka-na-pokracovani' ? (
                <svg viewBox="-8 -8 16 16" className="lg-rim">
                  <circle r={4.4} className="sg-void" />
                  <path d="M0 -6 A6 6 0 1 1 -5.2 3" className="lg-rim__bold" />
                  <path d="M-5.2 3 A6 6 0 0 1 0 -6" className="lg-rim__dots" />
                </svg>
              ) : (
                <svg viewBox="-8 -8 16 16" className="lg-rim">
                  <circle r={4.4} className="sg-void" />
                  <circle r={5.4} cx={-0.8} cy={0.4} className="lg-rim__dash" />
                  <circle r={6.4} cx={0.9} cy={-0.5} className="lg-rim__dash" />
                  <circle r={7.2} cx={-0.3} cy={0.8} className="lg-rim__dash" />
                </svg>
              ),
          })),
        },
      ];
    case 'vody':
      return [
        {
          poles: POLES.vody[locale],
          rows: WATER_WORDS.map((w, k) => ({
            value: `m${k}`,
            label: t(w, locale),
            count: count(`m${k}`),
            style: tone(`m${k}`),
            glyph: (
              <svg viewBox="0 0 28 16" className="sc-vody">
                {WATER_ART[k]}
              </svg>
            ),
          })),
        },
      ];
    case 'kompas':
      return [
        {
          poles: POLES.kompas[locale],
          rows: COMPASS_WORDS.map((w, k) => ({
            value: `r${k}`,
            label: t(w, locale),
            count: count(`r${k}`),
            style: tone(`r${k}`),
            glyph: (
              <svg viewBox="-9 -12 18 21">
                <Compass x={0} y={0.5} size={14} deviation={COMPASS_DEVIATION[k]} level={k} />
              </svg>
            ),
          })),
        },
      ];
    case 'proudy':
      return [];
    case 'vraky':
      return [
        {
          title: locale === 'cs' ? 'Kdy se to stalo' : 'When it happened',
          rows: WRECK_BANDS.map((b) => ({
            value: b.id,
            label: t(b.label, locale),
            note: t(b.note, locale),
            count: islands.reduce((n, i) => n + i.wrecks.filter((w) => w.band === b.id).length, 0),
            style: tone(b.id),
            glyph: (
              <svg viewBox="-13 -12 26 18">
                {b.id === 'myth' ? <ShrineGlyph x={0} y={0} size={22} /> : <WreckGlyph x={0} y={0} size={22} />}
              </svg>
            ),
          })),
        },
      ];
    case 'prisery': {
      /* řádek = tvor, motiv drobně pod ním; skupiny podle druhu motivu (2026-12-04, majitel: dřív se opakovaly
         stejné řádky „Postava bez tváře“ a „Síla bez jména“) */
      const kinds: Array<[string, string]> = [
        ['Original sin', locale === 'cs' ? 'Prvotní hříchy' : 'Original sins'],
        ['Central dilemma', locale === 'cs' ? 'Ústřední dilemata' : 'Central dilemmas'],
        ['Ultimate mystery', locale === 'cs' ? 'Hlavní tajemství' : 'Ultimate mysteries'],
      ];
      return kinds
        .map(([kind, title]) => ({
          title,
          rows: legends
            .filter((l) => l.motif.kind.en === kind)
            .map((l) => ({
              value: l.id,
              label: CREATURE_NAMES[l.creature][locale === 'cs' ? 'cs' : 'en'],
              note: capital(t(l.motif.label, locale)),
              count: l.worlds.length,
              style: tone('prisera'),
              glyph: (
                <svg viewBox="-19 -15 38 22">
                  <CreatureGlyph kind={l.creature} x={0} y={0} size={32} />
                </svg>
              ),
            })),
        }))
        .filter((g) => g.rows.length);
    }
  }
}

type KeyProps = {
  lens: LensId;
  locale: Locale;
  groups: KeyGroup[];
  /** Zapnutý filtr (hodnota řádku), nebo null. */
  active: string | null;
  open: boolean;
  onOpen: () => void;
  onHover: (value: string | null) => void;
  onToggle: (value: string) => void;
  /** Vlastní obsah místo řádků (plavba) nebo pod nimi (značky základní mapy, výběr tématu). */
  heading?: string;
  /** Sbalenou legendu jednou upozornit (první návštěva základní mapy). */
  hint?: boolean;
  children?: ReactNode;
};

export function LensKey({ lens, locale, groups, active, open, onOpen, onHover, onToggle, heading, hint, children }: KeyProps) {
  const def = LENSES.find((l) => l.id === lens)!;
  const activeLabel = active ? groups.flatMap((g) => g.rows).find((r) => r.value === active)?.label : null;
  return (
    <section className={`sc-key${open ? ' is-open' : ''}${hint && !open ? ' is-hint' : ''}`} aria-label={locale === 'cs' ? 'Legenda' : 'Legend'}>
      <button type="button" className="sc-key__head" onClick={onOpen} aria-expanded={open}>
        <span className="sc-key__title">
          {/* sbalená legenda základní mapy se představí jménem, aby si jí čtenář všiml */}
          {!open && !heading && lens === 'mapa' ? <span className="sc-key__name">{locale === 'cs' ? 'Legenda · ' : 'Legend · '}</span> : null}
          {heading ?? t(def.label, locale)}
          {!heading && def.measures ? <span className="sc-key__measures"> · {t(def.measures, locale)}</span> : null}
          {!open && activeLabel ? <span className="sc-key__picked"> · {activeLabel}</span> : null}
        </span>
        <svg className="sc-key__chev" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open ? (
        <div className="sc-key__body">
          {!heading && lens !== 'mapa' ? <p className="sc-key__q">{t(def.question, locale)}</p> : null}
          {!heading && lens === 'mapa' ? (
            <p className="sc-key__q">
              {locale === 'cs'
                ? 'Každý svět je ostrov: blízcí příbuzní leží u sebe, jak jen to plocha mapy dovolí, takže poloha ostrovů je jen přibližná. Kraje jsou archetypy a hloubka moře je paměť světa. Pohledy nad mapou ukážou vždy jednu další vrstvu a po putováních se dá vyplout.'
                : 'Every world is an island: close kin lie together as far as the chart allows, so positions are only approximate. Regions are archetypes and the depth of the sea is the memory of its world. The lenses above the chart each show one more layer, and you can set sail along the journeys.'}
            </p>
          ) : null}
          {groups.map((g, gi) => (
            <div key={gi} className="sc-key__group">
              {g.title ? <p className="sc-key__h">{g.title}</p> : null}
              {g.poles ? <p className="sc-key__pole">{g.poles[0]}</p> : null}
              <ul>
                {g.rows.map((r) => (
                  <li key={r.value} style={r.style} className={lens !== 'mapa' && r.style ? 'is-toned' : undefined}>
                    <button
                      type="button"
                      className={`sc-key__row${active === r.value ? ' is-on' : ''}${active && active !== r.value ? ' is-off' : ''}`}
                      aria-pressed={active === r.value}
                      disabled={r.count === 0}
                      onPointerEnter={(e) => (e.pointerType === 'mouse' ? onHover(r.value) : undefined)}
                      onPointerLeave={() => onHover(null)}
                      onFocus={() => onHover(r.value)}
                      onBlur={() => onHover(null)}
                      onClick={() => onToggle(r.value)}
                    >
                      <span className="sc-key__glyph" aria-hidden="true">
                        {r.glyph}
                      </span>
                      <span className="sc-key__label">
                        {capital(r.label)}
                        {r.note ? <small className="sc-key__note">{r.note}</small> : null}
                      </span>
                      <span className="sc-key__count">{r.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {g.poles ? <p className="sc-key__pole">{g.poles[1]}</p> : null}
            </div>
          ))}
          {children}
        </div>
      ) : null}
    </section>
  );
}

/* ---------- okno u ostrova: odpověď pohledu ---------- */

/** Pětidílný pruh souřadnice jako Profil světa na spisu: póly po stranách (ten, ke kterému se svět kloní,
 *  tučně), pět zřetelně oddělených dílků, zvýrazněný v barvě hodnoty (2026-12-01, majitel). */
function Scale({ value, poles, word, style }: { value: number; poles: [string, string]; word?: string; style?: CSSProperties }) {
  return (
    <div className="sc-note__axis" style={style}>
      {word ? <p className="sc-note__axis-word">{word}</p> : null}
      <div className="sc-note__scale">
        <span className={value < 2 ? 'is-lean' : undefined}>{poles[0]}</span>
        <span className="sc-note__bar" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((k) => (
            <i key={k} className={k === value ? 'is-on' : undefined} />
          ))}
        </span>
        <span className={value > 2 ? 'is-lean' : undefined}>{poles[1]}</span>
      </div>
    </div>
  );
}

type NoteProps = {
  lens: LensId;
  island: LensIsland;
  locale: Locale;
  /** Poloha ostrova v pixelech rámu a jeho poloměr. */
  at: { x: number; top: number; bottom: number };
  frame: { w: number; h: number };
  themes: Array<{ slug: string; label: LocalizedString }>;
  current: string | null;
  mysteryHref: string;
  /** Výklad témat ve Vysvětlivkách (pohled Proudy, vedle „Vše o ostrově“). */
  themesHelpHref?: string;
  /** Výklad pěti souřadnic ve Vysvětlivkách (pohledy Vody a Kompas). */
  axesHelpHref?: string;
  onTheme: (slug: string) => void;
  onCard: () => void;
  onClose: () => void;
  legends?: Legend[];
  onWreck?: (key: string) => void;
  onLegend?: (id: string) => void;
};

const capital = (v: string) => (v ? v[0].toLocaleUpperCase('cs') + v.slice(1) : v);

/** „U ostrova žije jedna příšera“, „dvě příšery“, „pět příšer“ (2026-12-01, majitel). */
function monstersLine(n: number, cs: boolean): string {
  if (!cs) return n === 1 ? 'One monster lives by this island.' : `${n} monsters live by this island.`;
  const words = ['', 'jedna', 'dvě', 'tři', 'čtyři'];
  if (n === 1) return 'U ostrova žije jedna příšera.';
  if (n <= 4) return `U ostrova žijí ${words[n]} příšery.`;
  return `U ostrova žije ${n} příšer.`;
}

export function LensNote({ lens, island: i, locale, at, frame, themes, current, mysteryHref, themesHelpHref, axesHelpHref, onTheme, onCard, onClose, legends = [], onWreck, onLegend }: NoteProps) {
  const cs = locale === 'cs';
  const def = LENSES.find((l) => l.id === lens)!;
  const half = 140;
  const left = Math.min(Math.max(at.x, half + 8), Math.max(half + 8, frame.w - half - 8));
  const below = at.top < 190;
  const top = Math.min(at.bottom + 10, frame.h - 60);
  const bottom = Math.max(frame.h - at.top + 10, 8);
  // okno se vejde do rámu: delší obsah (vraky ostrova) se posouvá uvnitř
  const style: CSSProperties = below
    ? { left, top, maxHeight: Math.max(120, frame.h - top - 8) }
    : { left, bottom, maxHeight: Math.max(120, frame.h - bottom - 8) };
  let body: ReactNode = null;
  if (lens === 'pocasi' && i.climate) {
    body = (
      <>
        <Scale value={i.hope} poles={POLES.pocasi[locale]} word={`${capital(t(CLIMATES.find((c) => c.id === i.climate)!.label, locale))}.`} style={tone(i.climate)} />
      </>
    );
  } else if (lens === 'moc') {
    body = (
      <>
        <p className="sc-note__value">{capital(t(i.power, locale))}</p>
        {i.powerSub ? <p className="sc-note__detail">{t(i.powerSub, locale)}</p> : null}
        {i.actors ? (
          <p className="sc-note__sub">
            {cs ? 'Kdo ji drží: ' : 'Who holds it: '}
            {t(i.actors, locale)}
          </p>
        ) : null}
      </>
    );
  } else if (lens === 'rad' && i.order) {
    body = (
      <>
        <p className="sc-note__value">{t(ORDERS.find((o) => o.id === i.order)!.label, locale)}</p>
        {i.orderSub ? <p className="sc-note__detail">{t(i.orderSub, locale)}</p> : null}
      </>
    );
  } else if (lens === 'tajemstvi' && i.mystery) {
    body = (
      <>
        <p className="sc-note__quote">{t(i.mystery.question, locale)}</p>
        {i.mystery.kind && i.mystery.holder ? (
          <p className="sc-note__sub">
            {t(i.mystery.kind, locale)} · {t(i.mystery.holder, locale).toLocaleLowerCase(locale)}
          </p>
        ) : null}
        <a className="sc-note__link" href={mysteryHref}>
          {cs ? 'Hlavní tajemství' : 'Ultimate mystery'}
        </a>
      </>
    );
  } else if (lens === 'vody') {
    body = (
      <>
        <Scale value={i.moral} poles={POLES.vody[locale]} word={`${capital(t(WATER_WORDS[Math.max(0, Math.min(4, i.moral))], locale))}.`} style={tone(`m${i.moral}`)} />
      </>
    );
  } else if (lens === 'kompas') {
    body = (
      <>
        <Scale value={i.real} poles={POLES.kompas[locale]} word={`${capital(t(COMPASS_WORDS[Math.max(0, Math.min(4, i.real))], locale))}.`} style={tone(`r${i.real}`)} />
      </>
    );
  } else if (lens === 'vraky') {
    body = i.wrecks.length ? (
      <>
        <p className="sc-note__sub">{cs ? 'Od nejstaršího záznamu · před přítomností světa' : 'Oldest record first · before the world’s present'}</p>
        <ol className="sc-note__wrecks">
          {i.wrecks.map((w) => (
            <li key={w.key} style={tone(w.band)}>
              <button type="button" onClick={() => onWreck?.(w.key)}>
                <span className="sc-note__wreck-title">{w.title}</span>
                <span className="sc-note__wreck-age">{t(w.age, locale)}</span>
              </button>
            </li>
          ))}
        </ol>
      </>
    ) : (
      <p className="sc-note__sub">{cs ? 'Kronika tu žádnou fundamentální událost nezaznamenala.' : 'The chronicle records no fundamental event here.'}</p>
    );
  } else if (lens === 'prisery') {
    const mine = legends.filter((l) => i.legends.includes(l.id));
    body = mine.length ? (
      <>
        <p className="sc-note__sub">{monstersLine(mine.length, cs)}</p>
        {mine.map((l) => (
          <button key={l.id} type="button" className="sc-note__legend" onClick={() => onLegend?.(l.id)}>
            <svg viewBox="-19 -15 38 22" aria-hidden="true">
              <CreatureGlyph kind={l.creature} x={0} y={0} size={32} />
            </svg>
            <span>
              <strong>{t(l.motif.label, locale)}</strong>
              <em>{t(l.epithet, locale)}</em>
            </span>
          </button>
        ))}
      </>
    ) : (
      <p className="sc-note__sub">{cs ? 'U tohoto ostrova zatím žádná příšera nežije.' : 'No monster lives near this island yet.'}</p>
    );
  } else if (lens === 'proudy') {
    const own = themes.filter((th) => i.themes.includes(th.slug));
    body = (
      <ul className="sc-note__themes">
        {own.map((th) => (
          <li key={th.slug}>
            <button type="button" className={current === th.slug ? 'is-on' : undefined} onClick={() => onTheme(th.slug)}>
              {t(th.label, locale)}
            </button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <aside className={`sc-note${below ? ' is-below' : ''}`} style={style} aria-live="polite">
      <button type="button" className="sc-note__close" onClick={onClose} aria-label={cs ? 'Zavřít' : 'Close'}>
        ×
      </button>
      <p className="sc-note__kicker">
        {t(def.label, locale)}
        {def.measures ? ` · ${t(def.measures, locale)}` : ''}
      </p>
      <h2 className="sc-note__title">{t(i.title, locale)}</h2>
      {body}
      {(lens === 'pocasi' || lens === 'vody' || lens === 'kompas') && axesHelpHref ? (
        <div className="sc-note__foot">
          <button type="button" className="sc-note__card" onClick={onCard}>
            {cs ? 'Vše o ostrově' : 'All about this island'}
          </button>
          {/* výklad pěti souřadnic ve Vysvětlivkách (2026-12-01, majitel) */}
          <a className="sc-note__help" href={axesHelpHref}>
            {cs ? 'Co jsou souřadnice?' : 'What are coordinates?'}
          </a>
        </div>
      ) : lens === 'proudy' && themesHelpHref ? (
        <div className="sc-note__foot">
          <button type="button" className="sc-note__card" onClick={onCard}>
            {cs ? 'Vše o ostrově' : 'All about this island'}
          </button>
          {/* výklad témat ve Vysvětlivkách (2026-12-01, majitel) */}
          <a className="sc-note__help" href={themesHelpHref}>
            {cs ? 'Co jsou témata?' : 'What are themes?'}
          </a>
        </div>
      ) : (
        <button type="button" className="sc-note__card" onClick={onCard}>
          {cs ? 'Vše o ostrově' : 'All about this island'}
        </button>
      )}
    </aside>
  );
}

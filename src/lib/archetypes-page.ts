/**
 * Podklady stránky Archetypy světů (/archetypy/, 2026-12-13) podle rozboru „Srovnání archetypů — rozbor a návrh
 * stránky“ v Claude Docs (https://claude.ai/artifact/XH87S2FiCjVgDBcyTcJPE5), odpovědi majitele týž den.
 * Rozcestník sedmi archetypů a jediné místo, kde jdou archetypy porovnat mezi sebou: souřadnice, charakter světů,
 * paměť světů a příbuznost mezi archetypy s přesahy. Počítá se při sestavení; do prohlížeče jdou jen hotová čísla.
 * Příbuznost se nepočítá znovu: mřížka jen průměruje stupně z `compare.ts` přes dvojice světů.
 */
import type { LocalizedString, World } from '../schemas/world';
import { chapters, worlds } from './worlds';
import { AXIS_KEYS } from './axes';
import { axisSpread, type AxisSpread } from './chapter-portrait';
import { kinPublished } from './kin-worlds';
import { affinityPercent, kinshipLevel, type KinshipLevel } from './compare';
import { CHARACTER_FIELDS, chapterPageData, type OverItem } from './chapter-pages';
import { NARR_RINGS, narrTools, techniqueOf } from './narrative-tools';
import { archetypePoetics, atlasShares } from './archetype-poetics';
import { historicalDepthOptions, spatialScopeOptions } from '../../data/meta/field-options';
import { DILEMMA_TYPES, GALLERY_PATH, MYSTERY_KINDS, SIN_TYPES, WORLD_TRIAD_TYPES, type TriadType } from './triad-types';
import { THEMES, themePath } from './themes';
import { seaIslandBase } from './sea-geo';
import { regionLines } from './sea-chart';
import { atlasMean } from './theme-pages';
import { formatDuration } from './deep-time';
import chart from '../../data/meta/sea-chart.json';

type Accent = { light: string; dark: string };
type AxisKey = (typeof AXIS_KEYS)[number];

const published = worlds.filter((w) => !w.draft);
const shortOf = (c: (typeof chapters)[number]): LocalizedString => (c as { short?: LocalizedString }).short ?? c.title;
const chapterIds = chapters.map((c) => c.id);

export type ArchCard = {
  id: string;
  title: LocalizedString;
  short: LocalizedString;
  thesis: LocalizedString;
  accent: Accent;
  worlds: Array<{ id: string; title: LocalizedString }>;
  /** nástroje světů archetypu po šesti kruzích (od slova k hráči) */
  poetics: number[] | null;
  /** dvě položky z Typické pro archetyp */
  typical: Array<Pick<OverItem, 'part' | 'label' | 'href'>>;
  spread: AxisSpread | null;
  /** paměť světů (roky, 0 = jen mýtický čas) */
  memory: Array<{ id: string; title: LocalizedString; years: number; myth: boolean; label: LocalizedString }>;
  /** medián paměti (roky; světy jen s mýtickým časem se nepočítají) */
  median: number;
};

/** Pole charakteru, která jdou srovnat napříč archetypy (profil archetypu má každý archetyp vlastní). */
export const COMPARE_FIELDS = CHARACTER_FIELDS.filter(([f]) => f !== 'genreProfile');
type FieldKey = (typeof COMPARE_FIELDS)[number][0];

/** Charakter světů: u pole všechny hodnoty od nejčastější v atlasu, u každé světy po archetypech. */
export type CharacterField = {
  field: FieldKey | 'sin' | 'dilemma' | 'mystery' | 'themes';
  /** skupina záložek (2026-12-13, majitel: jádro příběhu a témata jako další záložky téže mřížky) */
  group: 'character' | 'core' | 'themes';
  label: string;
  values: Array<{ label: LocalizedString; total: number; by: Record<string, Array<{ id: string; title: LocalizedString }>>; rank: number; href?: string }>;
  /** přirozené pořadí pole: hloubka a dosah od nejmenšího, ostatní pole podle abecedy */
  natural: 'scale' | 'alpha';
};

/** Pole se škálou (od nejmělčí / nejmenšího), pořadí z filtrů atlasu (`field-options.ts`). */
const SCALES: Partial<Record<FieldKey, string[]>> = {
  historicalDepth: historicalDepthOptions.map((o) => o.en),
  spatialScope: spatialScopeOptions.map((o) => o.en),
};

export type KinCell = {
  a: string;
  b: string;
  /** průměrný stupeň příbuznosti mezi světy obou archetypů (jen na tón políčka, čtenáři se neukazuje) */
  avg: number;
  /** kolik dvojic světů je v kterém stupni (index 1–5, slovy ve výpisu) */
  levels: number[];
  /** nejbližší dvojice světů */
  best: { a: { id: string; title: LocalizedString }; b: { id: string; title: LocalizedString }; level: KinshipLevel } | null;
};

export type Overlap = { id: string; title: LocalizedString; from: string; to: string };

export type ArchSeaData = {
  islands: Array<{
    id: string;
    x: number;
    y: number;
    r: number;
    arch: boolean;
    depth: number;
    myth: boolean;
    harbours: number[];
    chapterId: string;
    accent: Accent;
    title: LocalizedString;
  }>;
  regions: Array<{ id: string; x: number; y: number; cs: string[]; en: string[]; accent: Accent }>;
  /** výřez mapy na plochu ostrovů (2026-12-13, rozbor stránky: mapa byla malá) */
  view: [number, number, number, number];
  /** velikost jmen krajů v jednotkách mapy */
  regionSize: number;
};

/** Archetypy v kostce: hlavní zjištění stránky, skládaná z jejích dat (2026-12-13, majitel: ano). */
export type Glance = {
  nearest: [string, string];
  farthest: [string, string];
  coherent: string;
  loose: string;
  /** archetyp, ke kterému má nejméně sourodý archetyp blíž než sám k sobě */
  looseCloser: string | null;
  deepest: { id: string; label: LocalizedString };
  shallowest: { id: string; label: LocalizedString };
  overlap: { from: string; to: string; n: number } | null;
};

/** délka paměti slovy v obou jazycích (formatDuration nese data Hlubiny, do prohlížeče nesmí) */
const dur = (years: number): LocalizedString => ({ cs: formatDuration(years, 'cs'), en: formatDuration(years, 'en') });

/**
 * Medián paměti (roky; světy jen s mýtickým časem se nepočítají). Při sudém počtu průměr dvou prostředních
 * (2026-12-13, majitel: u Hororu vycházel horní z dvojice, 1 000 let, přitom tři ze čtyř světů leží níž).
 */
export function median(values: number[]): number {
  const s = values.filter((v) => v > 0).sort((a, b) => a - b);
  if (!s.length) return 0;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function cards(): ArchCard[] {
  const tools = narrTools.map((x) => ({ world: x.world, ring: techniqueOf(x.technique)?.family ?? '' }));
  const chapterOfWorld = new Map(published.map((w) => [w.id, w.chapterId]));
  const poetics = archetypePoetics(tools, (w) => chapterOfWorld.get(w), NARR_RINGS.map((r) => r.id), chapterIds);
  return chapters.map((c) => {
    const own = published.filter((w) => w.chapterId === c.id).sort((a, b) => (a.gameTitle.cs ?? a.gameTitle.en).localeCompare(b.gameTitle.cs ?? b.gameTitle.en, 'cs'));
    const kin = kinPublished.filter((w) => w.chapterId === c.id);
    const data = chapterPageData(c.id, '');
    const memory = own.map((w) => {
      const k = kin.find((x) => x.id === w.id)?.kin;
      const years = k?.memory ?? 0;
      return { id: w.id, title: w.gameTitle, years, myth: Boolean(k?.myth), label: dur(years) };
    });
    return {
      id: c.id,
      title: c.title,
      short: shortOf(c),
      thesis: (c as { thesis?: LocalizedString }).thesis ?? c.title,
      accent: c.accent,
      worlds: own.map((w) => ({ id: w.id, title: w.gameTitle })),
      poetics: poetics.find((p) => p.id === c.id)?.counts ?? null,
      typical: data.over.slice(0, 2).map((o) => ({ part: o.part, label: o.label, href: o.href })),
      spread: axisSpread(own),
      memory,
      median: median(memory.map((m) => m.years)),
    };
  });
}

const alpha = (a: { label: LocalizedString }, b: { label: LocalizedString }) => (a.label.cs ?? a.label.en).localeCompare(b.label.cs ?? b.label.en, 'cs');

/** Hodnoty pole po archetypech; `pick` vrátí klíče hodnot světa (téma víc, ostatní jednu). */
function fieldValues(
  pick: (w: World) => string[],
  label: (key: string) => LocalizedString | null,
  order: (keys: string[]) => string[],
  href?: (key: string) => string,
): Pick<CharacterField, 'values'> {
  const map = new Map<string, CharacterField['values'][number]>();
  for (const w of published)
    for (const key of pick(w)) {
      const l = label(key);
      if (!l) continue;
      if (!map.has(key)) map.set(key, { label: l, total: 0, by: {}, rank: 0, ...(href ? { href: href(key) } : {}) });
      const row = map.get(key)!;
      row.total += 1;
      (row.by[w.chapterId] ??= []).push({ id: w.id, title: w.gameTitle });
    }
  const keys = order([...map.keys()]);
  keys.forEach((k, n) => (map.get(k)!.rank = n));
  const values = [...map.values()].sort((a, b) => b.total - a.total || alpha(a, b));
  return { values };
}

function characterFields(): CharacterField[] {
  const plain = COMPARE_FIELDS.map(([field, label]): CharacterField => {
    const labels = new Map<string, LocalizedString>();
    for (const w of published) {
      const v = w.metadata[field];
      labels.set(v.en, { en: v.en, ...(v.cs ? { cs: v.cs } : {}) });
    }
    const scale = SCALES[field];
    const order = (keys: string[]) =>
      [...keys].sort((a, b) => {
        if (scale) {
          const ia = scale.indexOf(a);
          const ib = scale.indexOf(b);
          if (ia !== ib) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        }
        return alpha({ label: labels.get(a)! }, { label: labels.get(b)! });
      });
    return {
      field,
      group: 'character',
      label,
      ...fieldValues((w) => [w.metadata[field].en], (k) => labels.get(k) ?? null, order),
      natural: (scale ? 'scale' : 'alpha') as 'scale' | 'alpha',
    };
  });
  // jádro příběhu: typ prvotního hříchu, ústředního dilematu a druh tajemství z Galerie triád (jen hlavní typ)
  const triad = (field: 'sin' | 'dilemma' | 'mystery', label: string, types: TriadType[], anchor: (id: string) => string): CharacterField => {
    const by = new Map(types.map((x) => [x.id, x]));
    const order = (keys: string[]) => [...keys].sort((a, b) => alpha({ label: by.get(a)!.label }, { label: by.get(b)!.label }));
    return {
      field,
      group: 'core',
      label,
      ...fieldValues((w) => (WORLD_TRIAD_TYPES[w.id] ? [WORLD_TRIAD_TYPES[w.id][field]] : []), (k) => by.get(k)?.label ?? null, order, (k) => `${GALLERY_PATH}#${anchor(k)}`),
      natural: 'alpha',
    };
  };
  const themeBy = new Map(THEMES.map((x) => [x.slug, x]));
  const themes: CharacterField = {
    field: 'themes',
    group: 'themes',
    label: 'card.themesHeading',
    ...fieldValues(
      (w) => w.themes ?? [],
      (k) => (themeBy.get(k)?.label as LocalizedString | undefined) ?? null,
      (keys) => [...keys].sort((a, b) => alpha({ label: themeBy.get(a)!.label as LocalizedString }, { label: themeBy.get(b)!.label as LocalizedString })),
      (k) => themePath(k),
    ),
    natural: 'alpha',
  };
  return [
    ...plain,
    triad('sin', 'card.originalSin', SIN_TYPES, (id) => id),
    triad('dilemma', 'card.centralDilemma', DILEMMA_TYPES, (id) => id),
    triad('mystery', 'card.ultimateMystery', MYSTERY_KINDS, (id) => `druh-${id}`),
    themes,
  ];
}

function kinCells(): KinCell[] {
  const by = new Map(chapterIds.map((id) => [id, kinPublished.filter((w) => w.chapterId === id)]));
  const out: KinCell[] = [];
  for (const a of chapterIds)
    for (const b of chapterIds) {
      const A = by.get(a)!;
      const B = by.get(b)!;
      let sum = 0;
      let n = 0;
      const counts = [0, 0, 0, 0, 0, 0];
      let best: { a: World; b: World; level: KinshipLevel; p: number } | null = null;
      for (const x of A)
        for (const y of B) {
          if (x.id === y.id || (a === b && x.id > y.id)) continue;
          const level = kinshipLevel(x, y);
          const p = affinityPercent(x, y);
          sum += level;
          n += 1;
          counts[level] += 1;
          if (!best || level > best.level || (level === best.level && p > best.p)) best = { a: x, b: y, level, p };
        }
      out.push({
        a,
        b,
        avg: n ? Math.round((sum / n) * 100) / 100 : 0,
        levels: counts,
        best: best ? { a: { id: best.a.id, title: best.a.gameTitle }, b: { id: best.b.id, title: best.b.gameTitle }, level: best.level } : null,
      });
    }
  return out;
}

function overlaps(): Overlap[] {
  return published
    .filter((w) => w.secondaryChapterId && w.secondaryChapterId !== w.chapterId)
    .map((w) => ({ id: w.id, title: w.gameTitle, from: w.chapterId, to: w.secondaryChapterId! }))
    .sort((x, y) => (x.title.cs ?? x.title.en).localeCompare(y.title.cs ?? y.title.en, 'cs'));
}

const REGION_SIZE = 34;
/** šířka znaku Cinzel Decorative s prostrkáním 0,16 em, v násobcích velikosti písma (odhad pro rozmístění jmen) */
const REGION_CHAR = 0.86;

function sea(): ArchSeaData {
  const regions = chart.regions as unknown as Record<string, [number, number]>;
  const islands = seaIslandBase.map((b) => {
    const w = published.find((x) => x.id === b.id)!;
    const c = chapters.find((x) => x.id === w.chapterId)!;
    return { ...b, chapterId: w.chapterId, accent: c.accent, title: w.gameTitle };
  });
  // výřez: ostrovy i s linkami hloubky (asi 1,6 × poloměr) a okrajem, který maska nechá ztratit do noci
  const pad = 110;
  const x0 = Math.max(0, Math.min(...islands.map((i) => i.x - i.r * 1.6)) - pad);
  const x1 = Math.min(1600, Math.max(...islands.map((i) => i.x + i.r * 1.6)) + pad);
  const y0 = Math.max(0, Math.min(...islands.map((i) => i.y - i.r * 1.6)) - pad);
  const y1 = Math.min(1000, Math.max(...islands.map((i) => i.y + i.r * 1.6)) + pad);
  const view: [number, number, number, number] = [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)];
  // jména krajů: místo blízko ostrovů kraje, které nepřekryje žádný ostrov ani jiné jméno (jako jména na stránce tématu)
  const boxes: Array<[number, number, number, number]> = [];
  const hit = (b: [number, number, number, number], c: { x: number; y: number; r: number }) => {
    const r = c.r * 1.5 + 8;
    const nx = Math.max(b[0], Math.min(c.x, b[2]));
    const ny = Math.max(b[1], Math.min(c.y, b[3]));
    return Math.hypot(nx - c.x, ny - c.y) < r;
  };
  const overlapArea = (a: [number, number, number, number], b: [number, number, number, number]) =>
    Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const ordered = chapters
    .filter((c) => regions[c.id])
    .map((c) => ({ c, own: islands.filter((i) => i.chapterId === c.id) }))
    .sort((a, b) => b.own.length - a.own.length);
  const placed = new Map<string, [number, number]>();
  for (const { c, own } of ordered) {
    const s = (c as { short?: { cs?: string; en?: string } }).short;
    const lines = regionLines(s?.cs ?? c.title.cs ?? c.title.en);
    const w = Math.max(...lines.map((l) => l.length)) * REGION_SIZE * REGION_CHAR;
    const h = lines.length * REGION_SIZE * 1.25;
    const cx = own.length ? own.reduce((n, i) => n + i.x, 0) / own.length : regions[c.id][0];
    const cy = own.length ? own.reduce((n, i) => n + i.y, 0) / own.length : regions[c.id][1];
    // vzdálenost rámečku jména od nejbližšího ostrova kraje: jméno má stát u svých ostrovů, ne v těžišti kraje,
    // které u rozptýlených krajů leží mezi cizími ostrovy (2026-12-13)
    const gap = (box: [number, number, number, number]) =>
      Math.min(
        ...own.map((i) => {
          const nx = Math.max(box[0], Math.min(i.x, box[2]));
          const ny = Math.max(box[1], Math.min(i.y, box[3]));
          return Math.max(0, Math.hypot(nx - i.x, ny - i.y) - i.r * 1.5);
        }),
      );
    let best: { x: number; y: number; cost: number } | null = null;
    for (let y = view[1] + h / 2 + 14; y <= view[1] + view[3] - h / 2 - 14; y += 10)
      for (let x = view[0] + w / 2 + 14; x <= view[0] + view[2] - w / 2 - 14; x += 12) {
        const box: [number, number, number, number] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
        let cost = own.length ? gap(box) * 2 + Math.hypot(x - cx, y - cy) * 0.15 : Math.hypot(x - cx, y - cy);
        for (const i of islands) if (hit(box, i)) cost += i.chapterId === c.id ? 1200 : 2400;
        for (const b of boxes) cost += overlapArea(box, b) * 6;
        if (!best || cost < best.cost) best = { x, y, cost };
      }
    const at = best ?? { x: regions[c.id][0], y: regions[c.id][1] };
    placed.set(c.id, [Math.round(at.x), Math.round(at.y)]);
    boxes.push([at.x - w / 2 - 12, at.y - h / 2 - 8, at.x + w / 2 + 12, at.y + h / 2 + 8]);
  }
  return {
    islands,
    regions: chapters
      .filter((c) => regions[c.id])
      .map((c) => {
        const s = (c as { short?: { cs?: string; en?: string } }).short;
        const [x, y] = placed.get(c.id)!;
        return {
          id: c.id,
          x,
          y,
          cs: regionLines(s?.cs ?? c.title.cs ?? c.title.en),
          en: regionLines(s?.en ?? c.title.en),
          accent: c.accent,
        };
      }),
    view,
    regionSize: REGION_SIZE,
  };
}

function glance(cards: Array<{ id: string; median: number }>, kin: KinCell[], ov: Overlap[]): Glance {
  const off = kin.filter((c) => c.a < c.b).sort((x, y) => y.avg - x.avg);
  const diag = kin.filter((c) => c.a === c.b).sort((x, y) => y.avg - x.avg);
  const loose = diag[diag.length - 1];
  const closer = kin
    .filter((c) => c.a === loose.a && c.b !== loose.a && c.avg > loose.avg)
    .sort((x, y) => y.avg - x.avg)[0];
  const mem = cards.filter((c) => c.median > 0).sort((a, b) => b.median - a.median);
  const flows = new Map<string, number>();
  for (const o of ov) flows.set(`${o.from}|${o.to}`, (flows.get(`${o.from}|${o.to}`) ?? 0) + 1);
  const top = [...flows].sort((a, b) => b[1] - a[1])[0];
  return {
    nearest: [off[0].a, off[0].b],
    farthest: [off[off.length - 1].a, off[off.length - 1].b],
    coherent: diag[0].a,
    loose: loose.a,
    looseCloser: closer ? closer.b : null,
    deepest: { id: mem[0].id, label: dur(mem[0].median) },
    shallowest: { id: mem[mem.length - 1].id, label: dur(mem[mem.length - 1].median) },
    overlap: top ? { from: top[0].split('|')[0], to: top[0].split('|')[1], n: top[1] } : null,
  };
}

export function archetypesPageData() {
  const all = cards();
  const atlasMedian = median(all.flatMap((c) => c.memory.map((m) => m.years)));
  const kin = kinCells();
  const ov = overlaps();
  return {
    cards: all.map((c) => ({ ...c, medianLabel: dur(c.median) })),
    /** podíly nástrojů celého atlasu po kruzích: znak poetiky kreslí rozdíl proti nim */
    poeticsAtlas: atlasShares(all.filter((c) => c.poetics).map((c) => ({ counts: c.poetics! }))),
    rings: NARR_RINGS.map((r) => r.label),
    atlasMean: atlasMean as Record<AxisKey, number>,
    atlasMedian,
    atlasMedianLabel: dur(atlasMedian),
    character: characterFields(),
    kin,
    overlaps: ov,
    glance: glance(all, kin, ov),
    sea: sea(),
    worlds: published.length,
  };
}

export type ArchetypesPageData = ReturnType<typeof archetypesPageData>;

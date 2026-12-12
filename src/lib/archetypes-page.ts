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
  field: FieldKey;
  label: string;
  values: Array<{ label: LocalizedString; total: number; by: Record<string, Array<{ id: string; title: LocalizedString }>>; rank: number }>;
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

function characterFields(): CharacterField[] {
  return COMPARE_FIELDS.map(([field, label]) => {
    const map = new Map<string, CharacterField['values'][number]>();
    for (const w of published) {
      const v = w.metadata[field];
      if (!map.has(v.en)) map.set(v.en, { label: { en: v.en, ...(v.cs ? { cs: v.cs } : {}) }, total: 0, by: {}, rank: 0 });
      const row = map.get(v.en)!;
      row.total += 1;
      (row.by[w.chapterId] ??= []).push({ id: w.id, title: w.gameTitle });
    }
    const values = [...map.values()].sort((a, b) => b.total - a.total || (a.label.cs ?? a.label.en).localeCompare(b.label.cs ?? b.label.en, 'cs'));
    const scale = SCALES[field];
    const natural = [...values].sort((a, b) => {
      if (scale) {
        const ia = scale.indexOf(a.label.en);
        const ib = scale.indexOf(b.label.en);
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a.label.cs ?? a.label.en).localeCompare(b.label.cs ?? b.label.en, 'cs');
      }
      return (a.label.cs ?? a.label.en).localeCompare(b.label.cs ?? b.label.en, 'cs');
    });
    natural.forEach((v, k) => (v.rank = k));
    return { field, label, values, natural: (scale ? 'scale' : 'alpha') as 'scale' | 'alpha' };
  });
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

function sea(): ArchSeaData {
  const regions = chart.regions as unknown as Record<string, [number, number]>;
  return {
    islands: seaIslandBase.map((b) => {
      const w = published.find((x) => x.id === b.id)!;
      const c = chapters.find((x) => x.id === w.chapterId)!;
      return { ...b, chapterId: w.chapterId, accent: c.accent, title: w.gameTitle };
    }),
    regions: chapters
      .filter((c) => regions[c.id])
      .map((c) => {
        const s = (c as { short?: { cs?: string; en?: string } }).short;
        return {
          id: c.id,
          x: regions[c.id][0],
          y: regions[c.id][1],
          cs: regionLines(s?.cs ?? c.title.cs ?? c.title.en),
          en: regionLines(s?.en ?? c.title.en),
          accent: c.accent,
        };
      }),
  };
}

export function archetypesPageData() {
  const all = cards();
  const atlasMedian = median(all.flatMap((c) => c.memory.map((m) => m.years)));
  return {
    cards: all.map((c) => ({ ...c, medianLabel: dur(c.median) })),
    /** podíly nástrojů celého atlasu po kruzích: znak poetiky kreslí rozdíl proti nim */
    poeticsAtlas: atlasShares(all.filter((c) => c.poetics).map((c) => ({ counts: c.poetics! }))),
    rings: NARR_RINGS.map((r) => r.label),
    atlasMean: atlasMean as Record<AxisKey, number>,
    atlasMedian,
    atlasMedianLabel: dur(atlasMedian),
    character: characterFields(),
    kin: kinCells(),
    overlaps: overlaps(),
    sea: sea(),
    worlds: published.length,
  };
}

export type ArchetypesPageData = ReturnType<typeof archetypesPageData>;

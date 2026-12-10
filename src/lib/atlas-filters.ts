/**
 * Filtry, řazení a adresa katalogu atlasu (/atlas/, 2026-12-10). Smí do prohlížeče (bez souborů).
 *
 * Každý filtr má jméno parametru v adrese (česky), možnosti s krátkou hodnotou (slug bez diakritiky) a test světa.
 * Počty u možností se počítají se všemi ostatními filtry (`matchesExcept`), jako počty u záložek archetypů.
 */
import type { LocalizedString, World } from '../schemas/world';
import {
  atmosphereOptions,
  fieldMatchesOption,
  historicalDepthOptions,
  protagonistPerspectiveOptions,
  societalOrderOptions,
  sourceOfPowerOptions,
  spatialScopeOptions,
  type FieldOption,
} from '../../data/meta/field-options';
import { NARR_RINGS, NARR_TECHNIQUES, worldTechniques } from './narrative-taxonomy';
import { TRAILS, trailSlug } from './trails';
import type { AtlasType, AtlasWorld } from './atlas-facts';

export type FilterKey =
  | 'theme'
  | 'atmosphere'
  | 'historicalDepth'
  | 'spatialScope'
  | 'societalOrder'
  | 'sourceOfPower'
  | 'perspective'
  | 'narration'
  | 'sin'
  | 'dilemma'
  | 'mystery'
  | 'memory'
  | 'decade'
  | 'trail';

export type Filters = Partial<Record<FilterKey, string>>;

export type FilterOption = { value: string; label: LocalizedString; group?: LocalizedString };

export type FilterDef = {
  key: FilterKey;
  /** jméno parametru v adrese */
  param: string;
  /** i18n klíč popisku pole */
  labelKey: string;
  /** i18n klíč volby „vše“ */
  allKey: string;
  options: FilterOption[];
  /** seřadit možnosti podle abecedy (jinak pořadí, jak přišly) */
  sort?: boolean;
  test: (world: World, facts: AtlasWorld | undefined, value: string) => boolean;
};

/** Slug bez diakritiky z českého názvu. */
export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function fieldDef(
  key: FilterKey,
  param: string,
  labelKey: string,
  allKey: string,
  list: FieldOption[],
  field: keyof World['metadata'],
  sort = false,
): FilterDef {
  const enBySlug = new Map(list.map((o) => [slugify(o.cs), o.en]));
  return {
    key,
    param,
    labelKey,
    allKey,
    sort,
    options: list.map((o) => ({ value: slugify(o.cs), label: { en: o.en, cs: o.cs } })),
    test: (w, _f, v) => fieldMatchesOption(w.metadata[field], enBySlug.get(v) ?? ''),
  };
}

/** Pásma paměti světa (Hlubina času): jak hluboko sahají datované dějiny. */
export const MEMORY_BANDS: Array<{ value: string; label: LocalizedString; test: (f: AtlasWorld) => boolean }> = [
  { value: 'do-sta-let', label: { cs: 'Do sta let', en: 'Up to a century' }, test: (f) => f.memory != null && f.memory <= 100 },
  { value: 'do-tisice-let', label: { cs: 'Sto až tisíc let', en: 'A century to a millennium' }, test: (f) => f.memory != null && f.memory > 100 && f.memory <= 1000 },
  { value: 'do-sta-tisic-let', label: { cs: 'Tisíc až sto tisíc let', en: 'A millennium to 100,000 years' }, test: (f) => f.memory != null && f.memory > 1000 && f.memory <= 100_000 },
  { value: 'hloubeji', label: { cs: 'Přes sto tisíc let', en: 'Over 100,000 years' }, test: (f) => f.memory != null && f.memory > 100_000 },
  { value: 'jen-mytus', label: { cs: 'Jen mýtický čas', en: 'Mythic time only' }, test: (f) => f.memory == null && f.myth },
];

const DECADES = [1980, 1990, 2000, 2010, 2020];

const typeOptions = (list: AtlasType[]): FilterOption[] => list.map((x) => ({ value: x.id, label: x.label }));

export function filterDefs(themeLabels: Record<string, LocalizedString>, triad: { sin: AtlasType[]; dilemma: AtlasType[]; mystery: AtlasType[] }): FilterDef[] {
  return [
    {
      key: 'theme',
      param: 'tema',
      labelKey: 'filter.theme',
      allKey: 'filter.allThemes',
      sort: true,
      options: Object.entries(themeLabels).map(([slug, label]) => ({ value: slug, label })),
      test: (w, _f, v) => w.themes.includes(v),
    },
    fieldDef('atmosphere', 'nalada', 'card.atmosphere', 'filter.allAtmospheres', atmosphereOptions, 'atmosphere', true),
    fieldDef('historicalDepth', 'hloubka', 'card.historicalDepth', 'filter.allHistoricalDepths', historicalDepthOptions, 'historicalDepth'),
    fieldDef('spatialScope', 'dosah', 'card.spatialScope', 'filter.allSpatialScopes', spatialScopeOptions, 'spatialScope'),
    fieldDef('societalOrder', 'spolecnost', 'card.societalOrder', 'filter.allSocietalOrders', societalOrderOptions, 'societalOrder', true),
    fieldDef('sourceOfPower', 'moc', 'card.sourceOfPower', 'filter.allSourcesOfPower', sourceOfPowerOptions, 'sourceOfPower', true),
    fieldDef('perspective', 'perspektiva', 'card.protagonistPerspective', 'filter.allPerspectives', protagonistPerspectiveOptions, 'protagonistPerspective', true),
    {
      key: 'narration',
      param: 'poetika',
      labelKey: 'card.narrationHeading',
      allKey: 'filter.allNarrations',
      options: NARR_RINGS.flatMap((ring) =>
        NARR_TECHNIQUES.filter((t) => t.family === ring.id).map((t) => ({ value: t.id, label: t.label, group: ring.label })),
      ),
      test: (w, _f, v) => worldTechniques(w.id).includes(v),
    },
    {
      key: 'sin',
      param: 'hrich',
      labelKey: 'card.originalSin',
      allKey: 'atlasPage.allSins',
      options: typeOptions(triad.sin),
      test: (_w, f, v) => Boolean(f && (f.sin?.id === v || f.sinAlso === v)),
    },
    {
      key: 'dilemma',
      param: 'dilema',
      labelKey: 'card.centralDilemma',
      allKey: 'atlasPage.allDilemmas',
      options: typeOptions(triad.dilemma),
      test: (_w, f, v) => Boolean(f && (f.dilemma?.id === v || f.dilemmaAlso === v)),
    },
    {
      key: 'mystery',
      param: 'tajemstvi',
      labelKey: 'card.ultimateMystery',
      allKey: 'atlasPage.allMysteries',
      options: typeOptions(triad.mystery),
      test: (_w, f, v) => Boolean(f && (f.mystery === v || f.mysteryAlso === v)),
    },
    {
      key: 'memory',
      param: 'pamet',
      labelKey: 'atlasPage.memory',
      allKey: 'atlasPage.allMemories',
      options: MEMORY_BANDS.map((b) => ({ value: b.value, label: b.label })),
      test: (_w, f, v) => Boolean(f && MEMORY_BANDS.find((b) => b.value === v)?.test(f)),
    },
    {
      key: 'decade',
      param: 'vydani',
      labelKey: 'atlasPage.released',
      allKey: 'atlasPage.allDecades',
      options: DECADES.map((d) => ({ value: String(d), label: { cs: `${d}–${d + 9}`, en: `${d}s` } })),
      test: (_w, f, v) => Boolean(f?.year != null && Math.floor(f.year / 10) * 10 === Number(v)),
    },
    {
      key: 'trail',
      param: 'putovani',
      labelKey: 'trails.toggle',
      allKey: 'atlasPage.allTrails',
      options: TRAILS.map((tr) => ({ value: trailSlug(tr.id), label: { cs: tr.nameKey, en: tr.nameKey } })),
      test: (w, _f, v) => Boolean(TRAILS.find((tr) => trailSlug(tr.id) === v)?.match(w)),
    },
  ];
}

/** Vyhovuje svět všem filtrům kromě `except`? */
export function matchesExcept(world: World, facts: AtlasWorld | undefined, filters: Filters, defs: FilterDef[], except?: FilterKey): boolean {
  for (const def of defs) {
    if (def.key === except) continue;
    const v = filters[def.key];
    if (v && !def.test(world, facts, v)) return false;
  }
  return true;
}

export type SortKey = 'archetyp' | 'abeceda' | 'rok' | 'pamet' | 'nove';
export const SORTS: SortKey[] = ['archetyp', 'abeceda', 'rok', 'pamet', 'nove'];

export type ViewKey = 'obrazy' | 'rejstrik' | 'more';
export const VIEWS: ViewKey[] = ['obrazy', 'rejstrik', 'more'];

/** Stav katalogu z adresy (`?tema=vira&hrich=…&razeni=rok&pohled=rejstrik`); staré `?theme=` a `?trail=` platí dál. */
export function readParams(search: string, defs: FilterDef[], chapterIds: string[]) {
  const p = new URLSearchParams(search);
  const filters: Filters = {};
  for (const def of defs) {
    const v = p.get(def.param);
    if (v && def.options.some((o) => o.value === v)) filters[def.key] = v;
  }
  const legacyTheme = p.get('theme');
  if (!filters.theme && legacyTheme && defs[0].options.some((o) => o.value === legacyTheme)) filters.theme = legacyTheme;
  const legacyTrail = p.get('trail');
  if (!filters.trail && legacyTrail && TRAILS.some((tr) => tr.id === legacyTrail)) filters.trail = trailSlug(legacyTrail);
  const chapter = p.get('archetyp') ?? '';
  const sort = p.get('razeni') as SortKey | null;
  const view = p.get('pohled') as ViewKey | null;
  return {
    query: p.get('q') ?? '',
    chapter: chapterIds.includes(chapter) ? chapter : '',
    filters,
    sort: sort && SORTS.includes(sort) ? sort : null,
    view: view && VIEWS.includes(view) ? view : null,
  };
}

export function writeParams(state: { query: string; chapter: string; filters: Filters; sort: SortKey | null; view: ViewKey | null }, defs: FilterDef[]): string {
  const p = new URLSearchParams();
  if (state.query.trim()) p.set('q', state.query.trim());
  if (state.chapter) p.set('archetyp', state.chapter);
  for (const def of defs) {
    const v = state.filters[def.key];
    if (v) p.set(def.param, v);
  }
  if (state.sort && state.sort !== 'archetyp') p.set('razeni', state.sort);
  if (state.view) p.set('pohled', state.view);
  const s = p.toString();
  return s ? `?${s}` : '';
}

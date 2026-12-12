/**
 * Podklady stránky archetypu (/chapters/<id>/), skládané při sestavení (přestavba 2026-12-12 podle rozboru
 * „Stránka archetypu — rozbor a návrhy“ v Claude Docs). Stránka je portrét kraje: co mají světy archetypu
 * společného, čím se liší od zbytku atlasu, jak drží pohromadě a kde hraničí s ostatními archetypy.
 * Do prohlížeče jdou jen hotová čísla a jména; katalog světů, příbuznost ani data Hlubiny se nevozí celé.
 */
import type { LocalizedString, World } from '../schemas/world';
import { chapters, worlds } from './worlds';
import { AXIS_KEYS } from './axes';
import { axisSpread, type AxisSpread } from './chapter-portrait';
import { kinPublished } from './kin-worlds';
import { affinityPercent, kinshipLevel, kinshipRanking, type KinshipLevel } from './compare';
import { TRAILS, trailSlug } from './trails';
import { publishedEssayFor } from './trail-pages';
import { trailImages } from './trail-images';
import { thumb } from './atlas-facts';
import { THEMES, themePageSlug } from './themes';
import { DILEMMA_TYPES, MYSTERY_KINDS, SIN_TYPES } from './triad-types';
import { NARR_FAMILIES, techniqueOf } from './narrative-taxonomy';
import { DEEP_TIME } from './deep-time';
import { seaIslandBase } from './sea-geo';
import { depthReach, regionLines, CHART_W, CHART_H } from './sea-chart';
import { atlasMean, type ThemeJourney, type ThemeSeaData, type ThemeWorld } from './theme-pages';
import chart from '../../data/meta/sea-chart.json';
import seaLegends from '../../data/meta/sea-legends.json';

type Accent = { light: string; dark: string };
type AxisKey = (typeof AXIS_KEYS)[number];

const published = worlds.filter((w) => !w.draft);
const kinById = new Map(kinPublished.map((w) => [w.id, w]));
const chapterOf = (id: string) => chapters.find((c) => c.id === id);
const accentOf = (chapterId: string): Accent => chapterOf(chapterId)?.accent ?? { light: '#57534d', dark: '#c9ceda' };
const shortOf = (chapterId: string): LocalizedString => {
  const c = chapterOf(chapterId) as { short?: LocalizedString; title: LocalizedString } | undefined;
  return c?.short ?? c?.title ?? { en: chapterId };
};
const titleCs = (w: World) => w.gameTitle.cs ?? w.gameTitle.en;

/** Pole charakteru v pořadí karty světa, profil archetypu na konci. */
export const CHARACTER_FIELDS = [
  ['atmosphere', 'card.atmosphere'],
  ['historicalDepth', 'card.historicalDepth'],
  ['spatialScope', 'card.spatialScope'],
  ['societalOrder', 'card.societalOrder'],
  ['sourceOfPower', 'card.sourceOfPower'],
  ['protagonistPerspective', 'card.protagonistPerspective'],
  ['genreProfile', 'card.genreProfile'],
] as const;
type FieldKey = (typeof CHARACTER_FIELDS)[number][0];

/** Odchylka světa od průměru kraje, od které ji karta jmenuje (majitel 2026-12-12: zatím dva stupně, sedm světů atlasu). */
export const DEVIATION_STEP = 2;

export type ChapterWorld = ThemeWorld & {
  dilemma: LocalizedString;
  /** souřadnice, kde je svět od průměru kraje aspoň o DEVIATION_STEP stupňů, a ke kterému pólu */
  apart: Array<{ axis: AxisKey; side: 'left' | 'right' }>;
  year: number;
  /** roky vydání (yearRange), na kartě místo profilu, když jsou světy seskupené podle profilu */
  years: string;
};

export type CharacterRow = {
  field: FieldKey;
  label: string;
  /** hodnoty se dvěma a více světy (nejvýš tři), od nejčastější */
  values: Array<{ label: LocalizedString; worlds: string[]; lead: boolean }>;
  /** ostatní hodnoty (každou má jediný svět) */
  rest: Array<{ label: LocalizedString; world: string }>;
};

export type OverItem = {
  part: 'theme' | 'sin' | 'dilemma' | 'mystery' | 'poetics';
  id: string;
  label: LocalizedString;
  c: number;
  n: number;
  a: number;
  total: number;
  href: string;
  ring?: LocalizedString;
};

export type KinDot = { id: string; title: LocalizedString; chapterId: string; accent: Accent; level: KinshipLevel };
export type ChapterKin = {
  /** u každého světa kraje tři nejbližší příbuzní */
  rows: Array<{ id: string; title: LocalizedString; rel: KinDot[] }>;
  home: number;
  slots: number;
  /** ostatní archetypy od nejbližšího (průměrný stupeň mezi jejich světy) a nejbližší most mezi nimi */
  neighbours: Array<{ id: string; short: LocalizedString; accent: Accent; bridge: { a: KinDot; b: KinDot; level: KinshipLevel } }>;
  /** světy jiných archetypů s přesahem sem a světy kraje s přesahem jinam */
  overlapIn: Array<{ id: string; title: LocalizedString; chapterId: string; short: LocalizedString; accent: Accent }>;
  overlapOut: Array<{ id: string; title: LocalizedString; to: string; short: LocalizedString; accent: Accent }>;
  /** nejbližší a nejvzdálenější dvojice uvnitř kraje (od tří světů) */
  near: { a: string; b: string; level: KinshipLevel } | null;
  far: { a: string; b: string; level: KinshipLevel } | null;
};

export type ChapterDeepWorld = { id: string; title: LocalizedString; deep: (typeof DEEP_TIME)[string] };

export type ChapterLegend = {
  id: string;
  creature: string;
  epithet: LocalizedString;
  kind: 'sin' | 'dilemma' | 'mystery';
  motif: LocalizedString;
  worlds: Array<{ id: string; title: LocalizedString; accent: Accent; own: boolean }>;
};

export type ChapterLink = { id: string; title: LocalizedString; short: LocalizedString };

/** Výřez Moře s krajem: stejný tvar jako u stránky tématu, bez proudu; `overlap` = ostrovy s přesahem sem. */
export type ChapterSeaData = ThemeSeaData & { overlap: string[]; region: string };

const SEA_ASPECT = 1.72;

function chapterSea(id: string, own: Set<string>, overlap: Set<string>): ChapterSeaData {
  const islands = seaIslandBase.map((b) => {
    const w = published.find((x) => x.id === b.id)!;
    return { ...b, accent: accentOf(w.chapterId), title: w.gameTitle, lit: own.has(b.id) };
  });
  const lit = islands.filter((i) => i.lit);
  const pos = (chart.regions as unknown as Record<string, [number, number]>)[id];
  const reach = (i: (typeof islands)[number]) => (i.arch ? i.r * 1.32 : i.r) + depthReach(i.depth, i.myth) + 10;
  // výřez: ostrovy kraje i jméno kraje, doplněný na poměr stran a držený na mapě
  const xs = lit.flatMap((i) => [i.x - reach(i), i.x + reach(i)]).concat(pos ? [pos[0] - 120, pos[0] + 120] : []);
  const ys = lit.flatMap((i) => [i.y - reach(i), i.y + reach(i)]).concat(pos ? [pos[1] - 40, pos[1] + 40] : []);
  let x0 = Math.min(...xs) - 28;
  let x1 = Math.max(...xs) + 28;
  let y0 = Math.min(...ys) - 24;
  let y1 = Math.max(...ys) + 42;
  let w = Math.max(x1 - x0, 520);
  let h = Math.max(y1 - y0, w / SEA_ASPECT);
  w = Math.max(w, h * SEA_ASPECT);
  if (w > CHART_W) {
    w = CHART_W;
    h = w / SEA_ASPECT;
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  x0 = Math.min(Math.max(0, cx - w / 2), CHART_W - w);
  y0 = Math.min(Math.max(0, cy - h / 2), CHART_H - h);
  if (h > CHART_H) y0 = (CHART_H - h) / 2;
  const regions = chapters
    .map((c) => {
      const p = (chart.regions as unknown as Record<string, [number, number]>)[c.id];
      if (!p) return null;
      const short = (c as { short?: { cs?: string; en?: string } }).short;
      return {
        id: c.id,
        x: p[0],
        y: p[1],
        cs: regionLines(short?.cs ?? c.title.cs ?? c.title.en),
        en: regionLines(short?.en ?? c.title.en),
        accent: c.accent,
        lit: c.id === id,
      };
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
  const r1 = (v: number) => Math.round(v);
  return {
    view: [r1(x0), r1(y0), r1(w), r1(h)],
    islands,
    current: [],
    labelLeg: -1,
    regions,
    overlap: [...overlap],
    region: id,
  };
}

/** Nadprůměr jako na stránce tématu: (c + 1) / (očekávané + 1), očekávané podle celého atlasu. */
function overRepresented(own: World[], valuesOf: (w: World) => string[]) {
  const all = new Map<string, number>();
  for (const w of kinPublished) for (const v of new Set(valuesOf(w))) all.set(v, (all.get(v) ?? 0) + 1);
  const mine = new Map<string, number>();
  for (const w of own) for (const v of new Set(valuesOf(w))) mine.set(v, (mine.get(v) ?? 0) + 1);
  return [...mine.entries()]
    .map(([id, c]) => ({ id, c, a: all.get(id) ?? 0, score: (c + 1) / ((own.length * (all.get(id) ?? 0)) / kinPublished.length + 1) }))
    .sort((a, b) => b.score - a.score || b.c - a.c || a.id.localeCompare(b.id));
}

/** Práh počtu světů pro „víc než jinde“ podle velikosti kraje: aspoň dva a aspoň čtvrtina kraje. */
export const overMin = (n: number) => Math.max(2, Math.ceil(n / 4));

function overItems(own: World[]): OverItem[] {
  const n = own.length;
  const min = overMin(n);
  const total = kinPublished.length;
  const good = (x: { c: number; score: number }) => x.c >= min && x.score >= 1.5;
  const out: OverItem[] = [];
  // témata: nejvýš dvě
  for (const x of overRepresented(own, (w) => w.themes).filter(good).slice(0, 2)) {
    const th = THEMES.find((t) => t.slug === x.id);
    if (th) out.push({ part: 'theme', id: x.id, label: th.label, c: x.c, n, a: x.a, total, href: `/temata/${themePageSlug(x.id)}/` });
  }
  const triad = (part: 'sin' | 'dilemma' | 'mystery', valuesOf: (w: World) => string[]) => {
    const x = overRepresented(own, valuesOf).find(good);
    if (!x) return;
    const list = part === 'sin' ? SIN_TYPES : part === 'dilemma' ? DILEMMA_TYPES : MYSTERY_KINDS;
    const type = list.find((y) => y.id === x.id);
    if (!type) return;
    out.push({ part, id: x.id, label: type.label, c: x.c, n, a: x.a, total, href: `/galerie-triad/#${part === 'mystery' ? `druh-${x.id}` : x.id}` });
  };
  triad('sin', (w) => (w.kin ? [w.kin.sin] : []));
  triad('dilemma', (w) => (w.kin ? [w.kin.dilemma] : []));
  triad('mystery', (w) => (w.kin ? [w.kin.mystery] : []));
  const way = overRepresented(own, (w) => (w.kin ? w.kin.tools.map((t) => t.t) : [])).find(good);
  if (way) {
    const tech = techniqueOf(way.id);
    const ring = tech ? NARR_FAMILIES.find((f) => f.id === tech.family) : undefined;
    if (tech) out.push({ part: 'poetics', id: way.id, label: tech.label, c: way.c, n, a: way.a, total, href: `/poetika-svetu/#${way.id}`, ...(ring ? { ring: ring.label } : {}) });
  }
  return out.sort((a, b) => b.c / b.n - a.c / a.n || b.c - a.c).slice(0, 6);
}

function characterRows(own: World[]): CharacterRow[] {
  return CHARACTER_FIELDS.map(([field, label]) => {
    const groups = new Map<string, { label: LocalizedString; worlds: string[] }>();
    for (const w of own) {
      const v = w.metadata[field];
      const key = v.en;
      if (!groups.has(key)) groups.set(key, { label: { en: v.en, ...(v.cs ? { cs: v.cs } : {}) }, worlds: [] });
      groups.get(key)!.worlds.push(w.id);
    }
    const sorted = [...groups.values()].sort((a, b) => b.worlds.length - a.worlds.length || (a.label.cs ?? a.label.en).localeCompare(b.label.cs ?? b.label.en, 'cs'));
    const values = sorted.filter((g) => g.worlds.length >= 2).slice(0, 3);
    const rest = sorted.filter((g) => !values.includes(g)).flatMap((g) => g.worlds.map((id) => ({ label: g.label, world: id })));
    return {
      field,
      label,
      values: values.map((g, k) => ({ ...g, lead: k === 0 && g.worlds.length * 2 >= own.length })),
      rest,
    };
  });
}

const dot = (w: World, level: KinshipLevel): KinDot => ({ id: w.id, title: w.gameTitle, chapterId: w.chapterId, accent: accentOf(w.chapterId), level });

function chapterKin(id: string, own: World[]): ChapterKin {
  const kinOwn = own.map((w) => kinById.get(w.id)!).filter(Boolean);
  const rows = kinOwn.map((w) => ({
    id: w.id,
    title: w.gameTitle,
    rel: kinshipRanking(w, kinPublished).map((r) => dot(r.world, r.level)),
  }));
  const home = rows.reduce((s, r) => s + r.rel.filter((d) => d.chapterId === id).length, 0);
  const neighbours = chapters
    .filter((c) => c.id !== id)
    .map((c) => {
      const other = kinPublished.filter((w) => w.chapterId === c.id);
      let sum = 0;
      let k = 0;
      let best: { a: World; b: World; level: KinshipLevel; p: number } | null = null;
      for (const a of kinOwn)
        for (const b of other) {
          const level = kinshipLevel(a, b);
          const p = affinityPercent(a, b);
          sum += level;
          k += 1;
          if (!best || level > best.level || (level === best.level && p > best.p)) best = { a, b, level, p };
        }
      return { c, avg: k ? sum / k : 0, best };
    })
    .filter((x) => x.best)
    .sort((x, y) => y.avg - x.avg)
    .map(({ c, best }) => ({
      id: c.id,
      short: shortOf(c.id),
      accent: c.accent,
      bridge: { a: dot(best!.a, best!.level), b: dot(best!.b, best!.level), level: best!.level },
    }));
  const overlapIn = published
    .filter((w) => w.secondaryChapterId === id)
    .sort((a, b) => (chapters.findIndex((c) => c.id === a.chapterId) - chapters.findIndex((c) => c.id === b.chapterId)) || titleCs(a).localeCompare(titleCs(b), 'cs'))
    .map((w) => ({ id: w.id, title: w.gameTitle, chapterId: w.chapterId, short: shortOf(w.chapterId), accent: accentOf(w.chapterId) }));
  const overlapOut = own
    .filter((w) => w.secondaryChapterId)
    .map((w) => ({ id: w.id, title: w.gameTitle, to: w.secondaryChapterId!, short: shortOf(w.secondaryChapterId!), accent: accentOf(w.secondaryChapterId!) }));
  let near: ChapterKin['near'] = null;
  let far: ChapterKin['far'] = null;
  if (kinOwn.length >= 3) {
    let hi = -Infinity;
    let lo = Infinity;
    for (let i = 0; i < kinOwn.length; i += 1)
      for (let j = i + 1; j < kinOwn.length; j += 1) {
        const p = affinityPercent(kinOwn[i], kinOwn[j]);
        const level = kinshipLevel(kinOwn[i], kinOwn[j]);
        if (p > hi) {
          hi = p;
          near = { a: kinOwn[i].id, b: kinOwn[j].id, level };
        }
        if (p < lo) {
          lo = p;
          far = { a: kinOwn[i].id, b: kinOwn[j].id, level };
        }
      }
  }
  return { rows, home, slots: rows.length * 3, neighbours, overlapIn, overlapOut, near, far };
}

function chapterJourneys(own: Set<string>, base: string): Array<ThemeJourney & { own: number }> {
  return TRAILS.map((tr) => ({ tr, c: tr.members.filter((m) => own.has(m)).length }))
    .filter((x) => x.c >= 2)
    .sort((x, y) => y.c / y.tr.members.length - x.c / x.tr.members.length || y.c - x.c)
    .map(({ tr, c }) => {
      const essay = publishedEssayFor(tr.id);
      return {
        id: tr.id,
        slug: trailSlug(tr.id),
        nameKey: tr.nameKey,
        descKey: tr.descKey,
        tagline: essay?.tagline,
        minutes: essay?.minutes ?? null,
        members: tr.members
          .map((m) => published.find((w) => w.id === m))
          .filter((w): w is World => Boolean(w))
          .map((w) => ({ id: w.id, title: w.gameTitle, accent: accentOf(w.chapterId) })),
        image: trailImages(base, tr.id)[0],
        own: c,
      };
    });
}

type Legend = { id: string; approved?: boolean; worlds: string[]; creature: string; epithet: LocalizedString; motif: { kind: string; type: string } };

function chapterLegends(own: Set<string>): ChapterLegend[] {
  const pub = new Set(kinPublished.map((w) => w.id));
  const typeLabel = (kind: string, id: string) =>
    (kind === 'sin' ? SIN_TYPES : kind === 'dilemma' ? DILEMMA_TYPES : MYSTERY_KINDS).find((x) => x.id === id)?.label ?? { en: id };
  return (seaLegends as unknown as { legends: Legend[] }).legends
    .filter((l) => l.approved && l.worlds.every((id) => pub.has(id)) && l.worlds.filter((id) => own.has(id)).length >= 2)
    .sort((a, b) => b.worlds.filter((id) => own.has(id)).length / b.worlds.length - a.worlds.filter((id) => own.has(id)).length / a.worlds.length)
    .map((l) => ({
      id: l.id,
      creature: l.creature,
      epithet: l.epithet,
      kind: l.motif.kind as ChapterLegend['kind'],
      motif: typeLabel(l.motif.kind, l.motif.type),
      worlds: l.worlds.map((id) => {
        const w = published.find((x) => x.id === id)!;
        return { id, title: w.gameTitle, accent: accentOf(w.chapterId), own: own.has(id) };
      }),
    }));
}

/** Světy v kraji: podle profilu archetypu, když má většina světů s někým společný profil (Fantasy, Sci-fi), jinak podle roku. */
function sortWorlds(own: World[]): { list: World[]; groups: boolean } {
  const count = new Map<string, number>();
  for (const w of own) count.set(w.metadata.genreProfile.en, (count.get(w.metadata.genreProfile.en) ?? 0) + 1);
  const singles = [...count.values()].filter((c) => c === 1).length;
  const year = (w: World) => parseInt(w.yearRange, 10) || 9999;
  if (singles <= 1 && count.size < own.length) {
    return {
      groups: true,
      list: [...own].sort(
        (a, b) =>
          (count.get(b.metadata.genreProfile.en) ?? 0) - (count.get(a.metadata.genreProfile.en) ?? 0) ||
          a.metadata.genreProfile.en.localeCompare(b.metadata.genreProfile.en) ||
          year(a) - year(b),
      ),
    };
  }
  return { groups: false, list: [...own].sort((a, b) => year(a) - year(b) || titleCs(a).localeCompare(titleCs(b), 'cs')) };
}

export function chapterPageData(id: string, base: string) {
  const own = published.filter((w) => w.chapterId === id);
  const ownIds = new Set(own.map((w) => w.id));
  const overlapIds = new Set(published.filter((w) => w.secondaryChapterId === id).map((w) => w.id));
  const spread = axisSpread(own);
  const mean = spread ? (Object.fromEntries(AXIS_KEYS.map((k) => [k, spread[k].mean])) as Record<AxisKey, number>) : null;
  const { list, groups } = sortWorlds(own);
  const worldsOut: ChapterWorld[] = list.map((w) => {
    const image = thumb(base, w.id);
    const apart = mean
      ? AXIS_KEYS.filter((k) => Math.abs(w.axes[k].value - mean[k]) >= DEVIATION_STEP).map((k) => ({
          axis: k,
          side: (w.axes[k].value < mean[k] ? 'left' : 'right') as 'left' | 'right',
        }))
      : [];
    return {
      id: w.id,
      title: w.gameTitle,
      chapterId: w.chapterId,
      accent: accentOf(w.chapterId),
      genre: w.metadata.genreProfile,
      core: w.core,
      ...(image ? { image } : {}),
      dilemma: w.triad.centralDilemma,
      apart,
      year: parseInt(w.yearRange, 10) || 0,
      years: w.yearRange,
    };
  });
  // krajní světy na každé souřadnici (u rozpětí stupnice): všechny světy s nejnižší a nejvyšší hodnotou
  const ends = spread
    ? (Object.fromEntries(
        AXIS_KEYS.map((k) => [
          k,
          {
            lo: own.filter((w) => w.axes[k].value === spread[k].min).map((w) => w.gameTitle),
            hi: own.filter((w) => w.axes[k].value === spread[k].max).map((w) => w.gameTitle),
          },
        ]),
      ) as Record<AxisKey, { lo: LocalizedString[]; hi: LocalizedString[] }>)
    : null;
  const k = chapters.findIndex((c) => c.id === id);
  const link = (c: (typeof chapters)[number]): ChapterLink => ({ id: c.id, title: c.title, short: shortOf(c.id) });
  return {
    worlds: worldsOut,
    groups,
    sea: chapterSea(id, ownIds, overlapIds),
    spread: spread as AxisSpread | null,
    atlasMean,
    ends,
    character: characterRows(own),
    over: overItems(own.map((w) => kinById.get(w.id)!).filter(Boolean)),
    kin: chapterKin(id, own),
    deep: own
      .filter((w) => DEEP_TIME[w.id])
      .map((w) => ({ id: w.id, title: w.gameTitle, deep: DEEP_TIME[w.id] })),
    journeys: chapterJourneys(ownIds, base),
    legends: chapterLegends(ownIds),
    prev: link(chapters[(k - 1 + chapters.length) % chapters.length]),
    next: link(chapters[(k + 1) % chapters.length]),
  };
}

export type ChapterPageData = ReturnType<typeof chapterPageData>;

/** Medián paměti světa v celém atlasu (roky; světy jen s mýtickým časem se nepočítají). */
export const atlasMemoryMedian: number = (() => {
  const list = kinPublished
    .map((w) => w.kin?.memory ?? 0)
    .filter((m) => m > 0)
    .sort((a, b) => a - b);
  return list.length ? list[Math.floor(list.length / 2)] : 0;
})();

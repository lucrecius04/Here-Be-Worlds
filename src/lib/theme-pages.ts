/**
 * Podklady stránek témat, skládané při sestavení (/temata/ a /temata/<slug>/).
 * Výřez Moře světů se počítá tady, aby stránka nevozila celý katalog (skrytou oblohu majitel 2026-12-12 zrušil).
 */
import type { LocalizedString, World } from '../schemas/world';
import { worlds, chapters } from './worlds';
import { AXIS_KEYS } from './axes';
import { axisSpread, type AxisSpread } from './chapter-portrait';
import { windingPath } from './sky';
import { TRAILS, trailSlug } from './trails';
import { publishedEssayFor } from './trail-pages';
import { trailImages, type TrailImage } from './trail-images';
import { thumb } from './atlas-facts';
import { THEMES, meetScore, themeMatrix, themeMeetings, themePageSlug, type ThemeDef } from './themes';
import { kinPublished } from './kin-worlds';
import { affinityPercent } from './compare';
import { SIN_TYPES, DILEMMA_TYPES } from './triad-types';
import { NARR_FAMILIES, techniqueOf } from './narrative-taxonomy';
import { folderImages, triadImages } from './triad-images';
import axesData from '../../data/meta/axes.json';
import { seaIslandBase, currentLegs } from './sea-geo';
import { depthReach, regionLines, CHART_W, CHART_H } from './sea-chart';
import chart from '../../data/meta/sea-chart.json';

type Accent = { light: string; dark: string };

const SHORT: Record<string, LocalizedString> = {
  fantasy: { cs: 'Fantasy', en: 'Fantasy' },
  'science-fiction': { cs: 'Sci-fi', en: 'Sci-fi' },
  'post-apocalypse': { cs: 'Postapokalypsa', en: 'Post-apocalypse' },
  horror: { cs: 'Horor', en: 'Horror' },
  dystopia: { cs: 'Dystopie', en: 'Dystopia' },
  historical: { cs: 'Historie', en: 'Historical' },
  metaphysical: { cs: 'Metafyzika', en: 'Metaphysical' },
};

export type ThemeChapter = { id: string; short: LocalizedString; accent: Accent; total: number };
export type ThemeWorld = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  accent: Accent;
  genre: LocalizedString;
  core: LocalizedString;
  /** náhled kresby světa jako v atlasu (2026-12-12, rozbor Témat T3) */
  image?: TrailImage;
  /** první putování s tímto tématem, kterým svět prochází */
  journey?: { slug: string; nameKey: string };
};
export type ThemeLink = { slug: string; page: string; label: LocalizedString };

/** Deska Podoba tématu (2026-12-12, rozbor Témat T2): co o tématu říkají data atlasu. */
export type ThemeFacts = {
  /** kde se téma drží: převládá archetyp (od 55 % a tří světů), nebo napříč atlasem (od pěti archetypů) */
  home: { chapter: string; c: number; n: number } | null;
  spread: { k: number; total: number } | null;
  /** souřadnice, ve které se téma nejvíc liší od celého atlasu (od 0,4 stupně) */
  coord: { axis: string; pole: LocalizedString; mean: number; atlas: number } | null;
  /** víc než jinde v atlasu: typ hříchu, dilematu a způsob poetiky (skóre nadprůměru od 1,5 a aspoň tři světy) */
  over: Array<{
    part: 'sin' | 'dilemma' | 'poetics';
    id: string;
    label: LocalizedString;
    c: number;
    n: number;
    href: string;
    /** viněta typu triády, u poetiky viněta kruhu, do kterého způsob patří (2026-12-12) */
    image?: TrailImage;
    /** u poetiky název kruhu */
    ring?: LocalizedString;
  }>;
  /** stejné téma, nejvzdálenější světy (od tří světů), s náhledy kreseb */
  far: { a: string; b: string; imageA?: TrailImage; imageB?: TrailImage } | null;
};
/**
 * Potkávají se (T5, druhá podoba 2026-12-12, majitel: kroužky nad očekávání mátly): témata seřazená podle toho, jak velká
 * část jejich světů nese i toto téma; u každého jeho světy jako čtverečky, plné = společné.
 */
export type ThemeMeetRow = ThemeLink & {
  n: number;
  worlds: Array<{ id: string; title: LocalizedString; accent: Accent; shared: boolean }>;
};
export type ThemeJourney = {
  id: string;
  slug: string;
  nameKey: string;
  descKey: string;
  tagline?: string;
  minutes: number | null;
  members: Array<{ id: string; title: LocalizedString; accent: Accent }>;
  image?: TrailImage;
};

/** Výřez Moře světů v hlavičce stránky tématu (od 2026-12-09 místo oblohy): ostrovy s tématem a jejich proud. */
export type ThemeSeaData = {
  view: [number, number, number, number];
  islands: Array<{
    id: string;
    x: number;
    y: number;
    r: number;
    arch: boolean;
    depth: number;
    myth: boolean;
    harbours: number[];
    accent: Accent;
    title: LocalizedString;
    lit: boolean;
  }>;
  current: Array<Array<[number, number]>>;
  /** úsek proudu, podél kterého je napsané jméno tématu (nejdelší) */
  labelLeg: number;
  regions: Array<{ id: string; x: number; y: number; cs: string[]; en: string[]; accent: Accent; lit: boolean }>;
};

const published = worlds.filter((w) => !w.draft);
const chapterOf = (id: string) => chapters.find((c) => c.id === id);
const accentOf = (w: World): Accent => chapterOf(w.chapterId)?.accent ?? { light: '#57534d', dark: '#c9ceda' };
const order = new Map(chapters.map((c, i) => [c.id, i]));
const byArchetype = (a: World, b: World) =>
  (order.get(a.chapterId) ?? 0) - (order.get(b.chapterId) ?? 0) ||
  (a.gameTitle.cs ?? a.gameTitle.en).localeCompare(b.gameTitle.cs ?? b.gameTitle.en, 'cs');

export const themeChapters: ThemeChapter[] = chapters.map((c) => ({
  id: c.id,
  short: SHORT[c.id] ?? c.title,
  accent: c.accent,
  total: published.filter((w) => w.chapterId === c.id).length,
}));

const link = (th: ThemeDef): ThemeLink => ({ slug: th.slug, page: themePageSlug(th.slug), label: th.label });

const toThemeWorld = (w: World, slug?: string, base?: string): ThemeWorld => {
  const trail = slug ? TRAILS.find((tr) => tr.themes.includes(slug) && tr.members.includes(w.id)) : undefined;
  const image = base !== undefined ? thumb(base, w.id) : null;
  return {
    id: w.id,
    title: w.gameTitle,
    chapterId: w.chapterId,
    accent: accentOf(w),
    genre: w.metadata.genreProfile,
    core: w.core,
    ...(image ? { image } : {}),
    ...(trail ? { journey: { slug: trailSlug(trail.id), nameKey: trail.nameKey } } : {}),
  };
};

/** Proud tématu: nejkratší trasa mezi ostrovy s tématem a úsek, podél kterého se píše jméno (nejdelší). */
function themeCurrent(slug: string, lit: Array<{ id: string; x: number; y: number }>) {
  const order = windingPath(lit.map((i) => [i.x, i.y] as [number, number])).map((k) => lit[k].id);
  const current = currentLegs(slug, order);
  let labelLeg = -1;
  let best = 0;
  current.forEach((leg, k) => {
    const d = Math.hypot(leg[leg.length - 1][0] - leg[0][0], leg[leg.length - 1][1] - leg[0][1]);
    if (d > best) {
      best = d;
      labelLeg = k;
    }
  });
  return { current, labelLeg };
}

/** Poměr stran výřezu: stejný prostor, jaký měla obloha. */
const SEA_ASPECT = 1.72;
/** Kraje (archetypy) pro výřez Moře; `lit` = kraj má aspoň jeden ostrov s tématem. */
function seaRegions(litIds: Set<string>): ThemeSeaData['regions'] {
  return chapters
    .map((c) => {
      const pos = (chart.regions as Record<string, [number, number]>)[c.id];
      if (!pos) return null;
      const short = (c as { short?: { cs?: string; en?: string } }).short;
      return {
        id: c.id,
        x: pos[0],
        y: pos[1],
        cs: regionLines(short?.cs ?? c.title.cs ?? c.title.en),
        en: regionLines(short?.en ?? c.title.en),
        accent: c.accent,
        lit: published.some((p) => litIds.has(p.id) && p.chapterId === c.id),
      };
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
}

function themeSea(slug: string, ids: Set<string>): ThemeSeaData {
  const islands = seaIslandBase.map((b) => {
    const w = published.find((x) => x.id === b.id)!;
    return { ...b, accent: accentOf(w), title: w.gameTitle, lit: ids.has(b.id) };
  });
  const lit = islands.filter((i) => i.lit);
  // výřez: ostrovy s tématem i s linkami hloubky a místem pro jména, doplněný na poměr stran a držený na mapě
  const reach = (i: (typeof islands)[number]) => (i.arch ? i.r * 1.32 : i.r) + depthReach(i.depth, i.myth) + 10;
  // (2026-12-09, majitel: ostrovy blíž) okraje jen na jména a ztracení do noci
  let x0 = Math.min(...lit.map((i) => i.x - reach(i))) - 24;
  let x1 = Math.max(...lit.map((i) => i.x + reach(i))) + 24;
  let y0 = Math.min(...lit.map((i) => i.y - reach(i))) - 22;
  let y1 = Math.max(...lit.map((i) => i.y + reach(i))) + 40;
  let w = Math.max(x1 - x0, 500);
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
  const { current, labelLeg } = themeCurrent(slug, lit);
  const regions = seaRegions(new Set(lit.map((i) => i.id)));
  const r1 = (v: number) => Math.round(v);
  return { view: [r1(x0), r1(y0), r1(w), r1(h)], islands, current, labelLeg, regions };
}

function journeysFor(slug: string, base: string): ThemeJourney[] {
  return TRAILS.filter((tr) => tr.themes.includes(slug))
    .sort((a, b) => a.themes.indexOf(slug) - b.themes.indexOf(slug))
    .map((tr) => {
      const essay = publishedEssayFor(tr.id);
      return {
        id: tr.id,
        slug: trailSlug(tr.id),
        nameKey: tr.nameKey,
        descKey: tr.descKey,
        tagline: essay?.tagline,
        minutes: essay?.minutes ?? null,
        members: tr.members
          .map((id) => published.find((w) => w.id === id))
          .filter((w): w is World => Boolean(w))
          .map((w) => ({ id: w.id, title: w.gameTitle, accent: accentOf(w) })),
        image: trailImages(base, tr.id)[0],
      };
    });
}

export const atlasSpread: AxisSpread = axisSpread(published)!;
export const atlasMean = Object.fromEntries(AXIS_KEYS.map((k) => [k, atlasSpread[k].mean])) as Record<
  (typeof AXIS_KEYS)[number],
  number
>;

const kinById = new Map(kinPublished.map((w) => [w.id, w]));
const artCache = new Map<string, Record<string, TrailImage>>();
const triadArt = (base: string) => artCache.get(`t${base}`) ?? (artCache.set(`t${base}`, triadImages(base)), artCache.get(`t${base}`)!);
const ringArt = (base: string) => artCache.get(`r${base}`) ?? (artCache.set(`r${base}`, folderImages(base, 'kruhy-obrazky')), artCache.get(`r${base}`)!);
const AXES = axesData.axes as Array<{ id: string; left: LocalizedString; right: LocalizedString }>;

/** Nadprůměr: kolikrát je hodnota ve světech tématu častější, než by odpovídalo celému atlasu (vyhlazeno +1). */
function overRepresented(own: World[], valuesOf: (w: World) => string[]): Array<{ id: string; c: number; score: number }> {
  const all = new Map<string, number>();
  for (const w of kinPublished) for (const v of new Set(valuesOf(w))) all.set(v, (all.get(v) ?? 0) + 1);
  const mine = new Map<string, number>();
  for (const w of own) for (const v of new Set(valuesOf(w))) mine.set(v, (mine.get(v) ?? 0) + 1);
  return [...mine.entries()]
    .map(([id, c]) => ({ id, c, score: (c + 1) / ((own.length * (all.get(id) ?? 0)) / kinPublished.length + 1) }))
    .sort((a, b) => b.score - a.score || b.c - a.c || a.id.localeCompare(b.id));
}

export function themeFacts(own: World[], base = ''): ThemeFacts {
  const n = own.length;
  const byChapter = new Map<string, number>();
  for (const w of own) byChapter.set(w.chapterId, (byChapter.get(w.chapterId) ?? 0) + 1);
  const ranked = [...byChapter.entries()].sort((a, b) => b[1] - a[1]);
  const [first, second] = ranked;
  const homeOk = n >= 3 && first && first[1] >= 3 && first[1] / n >= 0.55 && (!second || second[1] < first[1]);
  const home = homeOk ? { chapter: first[0], c: first[1], n } : null;
  const spread = !home && ranked.length >= 5 ? { k: ranked.length, total: chapters.filter((c) => published.some((w) => w.chapterId === c.id)).length } : null;

  const mine = axisSpread(own);
  let coord: ThemeFacts['coord'] = null;
  if (mine && n >= 3) {
    let best = 0.4;
    for (const key of AXIS_KEYS) {
      const diff = mine[key].mean - atlasMean[key];
      if (Math.abs(diff) >= best) {
        best = Math.abs(diff);
        const axis = AXES.find((a) => a.id === key)!;
        coord = { axis: key, pole: diff > 0 ? axis.right : axis.left, mean: Math.round(mine[key].mean * 10) / 10, atlas: Math.round(atlasMean[key] * 10) / 10 };
      }
    }
  }

  const kinOwn = own.map((w) => kinById.get(w.id)).filter((w): w is World => Boolean(w));
  const over: ThemeFacts['over'] = [];
  const pick = (part: 'sin' | 'dilemma' | 'poetics', valuesOf: (w: World) => string[]) => {
    const top = overRepresented(kinOwn, valuesOf).find((x) => x.c >= 3 && x.score >= 1.5);
    if (!top) return;
    if (part === 'poetics') {
      const tech = techniqueOf(top.id);
      const ring = tech ? NARR_FAMILIES.find((f) => f.id === tech.family) : undefined;
      if (tech)
        over.push({
          part,
          id: top.id,
          label: tech.label,
          c: top.c,
          n,
          href: `/poetika-svetu/#${top.id}`,
          ...(ring ? { ring: ring.label } : {}),
          ...(ring && ringArt(base)[ring.id] ? { image: ringArt(base)[ring.id] } : {}),
        });
    } else {
      const type = (part === 'sin' ? SIN_TYPES : DILEMMA_TYPES).find((x) => x.id === top.id);
      if (type)
        over.push({
          part,
          id: top.id,
          label: type.label,
          c: top.c,
          n,
          href: `/galerie-triad/#${top.id}`,
          ...(triadArt(base)[top.id] ? { image: triadArt(base)[top.id] } : {}),
        });
    }
  };
  pick('sin', (w) => (w.kin ? [w.kin.sin] : []));
  pick('dilemma', (w) => (w.kin ? [w.kin.dilemma] : []));
  pick('poetics', (w) => (w.kin ? w.kin.tools.map((x) => x.t) : []));

  let far: ThemeFacts['far'] = null;
  if (kinOwn.length >= 3) {
    let low = Infinity;
    for (let i = 0; i < kinOwn.length; i += 1)
      for (let j = i + 1; j < kinOwn.length; j += 1) {
        const p = affinityPercent(kinOwn[i], kinOwn[j]);
        if (p < low) {
          low = p;
          far = { a: kinOwn[i].id, b: kinOwn[j].id };
        }
      }
    if (far) {
      const imageA = thumb(base, far.a);
      const imageB = thumb(base, far.b);
      far = { ...far, ...(imageA ? { imageA } : {}), ...(imageB ? { imageB } : {}) };
    }
  }
  return { home, spread, coord, over, far };
}

/**
 * Potkávají se: nejvýš šest témat, která sdílejí aspoň dva světy, seřazená podle toho, jak velká část jejich světů nese
 * i toto téma (3 z 3 před 5 z 12); pod nimi témata, se kterými se téma míjí (skóre setkání proti náhodě nejvýš 0,6).
 */
function themeMeet(slug: string): { together: ThemeMeetRow[]; apart: ThemeLink[] } {
  const meetings = themeMeetings(slug, published);
  const worldsOf = (s: string) => published.filter((w) => w.themes.includes(s)).sort(byArchetype);
  return {
    together: meetings
      .filter((m) => m.n >= 2)
      .map((m) => ({ m, list: worldsOf(m.slug) }))
      .sort((x, y) => y.m.n / y.list.length - x.m.n / x.list.length || y.m.n - x.m.n)
      .slice(0, 6)
      .map(({ m, list }) => ({
        ...link(THEMES.find((th) => th.slug === m.slug)!),
        n: m.n,
        worlds: list
          .map((w) => ({ id: w.id, title: w.gameTitle, accent: accentOf(w), shared: w.themes.includes(slug) }))
          .sort((a, b) => Number(b.shared) - Number(a.shared)),
      })),
    apart: meetings
      .filter((m) => m.expected >= 1.5 && m.score <= 0.6)
      .sort((a, b) => a.score - b.score)
      .map((m) => link(THEMES.find((th) => th.slug === m.slug)!)),
  };
}

/** Předchozí a další téma v pořadí rejstříku (podle abecedy, jen témata se světy), na konci stránky. */
function prevNext(slug: string): { prev: ThemeLink; next: ThemeLink } {
  const used = THEMES.filter((th) => published.some((w) => w.themes.includes(th.slug))).sort((a, b) =>
    (a.label.cs ?? a.label.en).localeCompare(b.label.cs ?? b.label.en, 'cs'),
  );
  const k = used.findIndex((th) => th.slug === slug);
  return { prev: link(used[(k - 1 + used.length) % used.length]), next: link(used[(k + 1) % used.length]) };
}

export function themePageData(slug: string, base: string) {
  const theme = THEMES.find((th) => th.slug === slug)!;
  const own = published.filter((w) => w.themes.includes(slug)).sort(byArchetype);
  return {
    theme: { ...link(theme), question: theme.question, intro: theme.intro },
    worlds: own.map((w) => toThemeWorld(w, slug, base)),
    sea: themeSea(slug, new Set(own.map((w) => w.id))),
    spread: axisSpread(own),
    journeys: journeysFor(slug, base),
    ...prevNext(slug),
    facts: themeFacts(own, base),
    meet: themeMeet(slug),
  };
}

/** Rejstřík témat: každé téma s otiskem světů po archetypech a matice potkávání. */
export function themesIndexData() {
  const used = THEMES.filter((th) => published.some((w) => w.themes.includes(th.slug)));
  return {
    themes: used.map((th) => ({
      ...link(th),
      question: th.question,
      worlds: published
        .filter((w) => w.themes.includes(th.slug))
        .sort(byArchetype)
        .map((w) => ({ id: w.id, title: w.gameTitle, accent: accentOf(w), chapterId: w.chapterId })),
      journeys: TRAILS.filter((tr) => tr.themes.includes(th.slug)).length,
    })),
    matrix: themeMatrix(
      used.map((th) => th.slug),
      published,
    ),
    sea: themesSea(used.map((th) => th.slug)),
    ...meetPairs(used),
  };
}

/** Rejstřík: témata, která se drží spolu (nejvýš pět, aspoň tři společné světy), a ta, která se míjejí. */
function meetPairs(used: ThemeDef[]) {
  const size = (s: string) => published.filter((w) => w.themes.includes(s)).length;
  const pairs: Array<{ a: ThemeLink; b: ThemeLink; n: number; expected: number; score: number; worlds: LocalizedString[] }> = [];
  for (let i = 0; i < used.length; i += 1)
    for (let j = i + 1; j < used.length; j += 1) {
      const both = published.filter((w) => w.themes.includes(used[i].slug) && w.themes.includes(used[j].slug)).sort(byArchetype);
      const a = size(used[i].slug);
      const b = size(used[j].slug);
      pairs.push({
        a: link(used[i]),
        b: link(used[j]),
        n: both.length,
        expected: (a * b) / published.length,
        score: meetScore(both.length, a, b, published.length),
        worlds: both.map((w) => w.gameTitle),
      });
    }
  return {
    together: pairs
      .filter((p) => p.n >= 3)
      .sort((x, y) => y.score - x.score || y.n - x.n)
      .slice(0, 5)
      .map(({ a, b, n, worlds }) => ({ a, b, n, worlds })),
    apart: pairs
      .filter((p) => p.expected >= 2.5 && p.n <= 1)
      .sort((x, y) => x.score - y.score)
      .slice(0, 3)
      .map(({ a, b, n }) => ({ a, b, n })),
    never: pairs.filter((p) => p.n === 0).length,
  };
}

/**
 * Moře světů se všemi proudy v hlavičce rejstříku (2026-12-12, rozbor Témat R2): celé moře, ostrovy jen obrysem,
 * proud každého tématu. Body proudů jsou proředěné a zaokrouhlené, aby stránka nenesla zbytečná čísla.
 */
export type ThemesSeaData = {
  view: [number, number, number, number];
  islands: ThemeSeaData['islands'];
  regions: ThemeSeaData['regions'];
  currents: Record<string, { current: Array<Array<[number, number]>>; labelLeg: number; ids: string[] }>;
};
function themesSea(slugs: string[]): ThemesSeaData {
  const islands = seaIslandBase.map((b) => {
    const w = published.find((x) => x.id === b.id)!;
    return { ...b, accent: accentOf(w), title: w.gameTitle, lit: false };
  });
  const thin = (leg: Array<[number, number]>) =>
    leg.filter((_, k) => k === 0 || k === leg.length - 1 || k % 3 === 0).map(([x, y]) => [Math.round(x), Math.round(y)] as [number, number]);
  const currents: ThemesSeaData['currents'] = {};
  for (const slug of slugs) {
    const lit = islands.filter((i) => published.find((p) => p.id === i.id)?.themes.includes(slug));
    const { current, labelLeg } = themeCurrent(slug, lit);
    currents[slug] = { current: current.map(thin), labelLeg, ids: lit.map((i) => i.id) };
  }
  const reach = (i: (typeof islands)[number]) => (i.arch ? i.r * 1.32 : i.r) + depthReach(i.depth, i.myth) + 10;
  const x0 = Math.max(0, Math.min(...islands.map((i) => i.x - reach(i))) - 20);
  const x1 = Math.min(CHART_W, Math.max(...islands.map((i) => i.x + reach(i))) + 20);
  const y0 = Math.max(0, Math.min(...islands.map((i) => i.y - reach(i))) - 20);
  const y1 = Math.min(CHART_H, Math.max(...islands.map((i) => i.y + reach(i))) + 30);
  return { view: [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)], islands, regions: seaRegions(new Set()), currents };
}

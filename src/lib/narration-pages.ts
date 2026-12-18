/**
 * Podklady stránky Poetika světů při sestavení (rozbor „Poetika světů — rozbor a návrhy“, 2026-12-11):
 * první věta každého nástroje (list světa, Nástroj dne), ukázka u každého způsobu, věty z dat a mosty jinam
 * (nejvzdálenější dvojice světů se stejným způsobem podle indexu příbuznosti) a nástroje s celým textem
 * pro rozcestník a stránky kruhů (`pageTools`).
 */
import { NARR_FAMILIES, NARR_RINGS, NARR_TECHNIQUES, OWN_FROM, familyCounts, narrChapters, narrTools, narrWorlds, type NarrTool } from './narrative-tools';
import { NARR_ASSIGNMENTS, ringSlug } from './narrative-taxonomy';
import { featuredWorldIndex } from './calendar';
import { folderImages } from './triad-images';
import { TRAILS, trailSlug } from './trails';
import { uiT } from './i18n';
import { dayList } from './narr-day';
import { kinPublished } from './kin-worlds';
import { affinityPercent } from './compare';

export const toolKey = (tool: { world: string; index: number }) => `${tool.world}:${tool.index}`;

const UPPER = 'A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ';
/** Konec věty: tečka, vykřičník, otazník nebo tři tečky, za nimi mezera a velké písmeno či uvozovka. */
const SENTENCE_END = new RegExp(`[.!?…](?=\\s+[${UPPER}„(])`, 'g');
/** Zkratky, za kterými věta nekončí, i když po nich stojí velké písmeno („např. Gwyn“). */
const ABBR = /(?:např|tzv|tj|resp|apod|atd|cca|sv|č|str|r|st|mj|zvl|vč|ad)\.$/i;

/**
 * První věta odstavce. Celá do 280 znaků; delší se utne na konci vedlejší věty (čárka, pomlčka, středník
 * nebo závorka) a dostane „…“, jen když takové místo není, tak na celém slově (2026-12-11, dřív uprostřed věty po 220 znacích).
 */
export function leadSentence(text: string, max = 280): string {
  let end = -1;
  for (const m of text.matchAll(SENTENCE_END)) {
    const upto = text.slice(0, m.index! + 1);
    if (ABBR.test(upto.trim())) continue;
    if (m.index! < 40) continue;
    end = m.index! + 1;
    break;
  }
  const first = end > 0 ? text.slice(0, end) : text;
  if (first.length <= max) return first.trim();
  const cut = first.slice(0, max);
  const clause = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf(' – '), cut.lastIndexOf('; '), cut.lastIndexOf(' ('));
  const stop = clause >= 120 ? clause : cut.lastIndexOf(' ');
  return `${cut.slice(0, stop).replace(/[,;:–(\s]+$/, '')}…`;
}

const OUTSIDE_FAMILY = NARR_FAMILIES.find((f) => f.outside)?.id ?? '';
const familyOfTech = new Map(NARR_TECHNIQUES.map((t) => [t.id, t.family]));

/** Ukázka u způsobu: nástroj z dat (`sample`), jinak první nástroj způsobu (např. když je svět ukázky ještě skrytý). */
export function sampleKey(techniqueId: string, tools: NarrTool[] = narrTools): string | null {
  const tech = NARR_TECHNIQUES.find((t) => t.id === techniqueId);
  const own = tools.filter((x) => x.technique === techniqueId);
  if (tech?.sample && own.some((x) => toolKey(x) === tech.sample)) return tech.sample;
  return own[0] ? toolKey(own[0]) : null;
}

/**
 * Nástroje pro stránky Poetiky světů (od 2026-12-18 rozcestník a šest stránek kruhů): první věta u všech
 * (list poetiky světa, Nástroj dne, mapa), celý odstavec jen u nástrojů, které stránka ukazuje: stránka kruhu
 * u nástrojů svého kruhu, rozcestník u vlastností světa (Mimo kruhy).
 */
export function pageTools(ring: string | null) {
  const shown = ring ?? OUTSIDE_FAMILY;
  return narrTools.map((tool) => {
    const family = familyOfTech.get(tool.technique) ?? '';
    return { ...tool, ring: family, lead: leadSentence(tool.text), text: family === shown ? tool.text : '' };
  });
}

/** Nástroje rozcestníku (počty na stránce O atlasu, Nástroj dne). */
export const narrPageTools = pageTools(null);

export const RING_IDS = NARR_RINGS.map((r) => r.id);

/* ---------- věty z dat a mosty u způsobu ---------- */

export type NarrInsight =
  | { kind: 'home'; chapter: string; c: number; n: number }
  | { kind: 'spread'; k: number; total: number }
  | { kind: 'emergent'; c: number; n: number }
  | { kind: 'partner'; technique: string; c: number };

export type NarrTechFacts = { insights: NarrInsight[]; far: { a: string; b: string } | null };

const chapterOf = new Map(narrWorlds.map((w) => [w.id, w.chapterId]));
const kinById = new Map(kinPublished.map((w) => [w.id, w]));
const TOTAL_CHAPTERS = new Set(narrWorlds.map((w) => w.chapterId)).size;

function topCount(values: string[]) {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return null;
  return { id: sorted[0][0], c: sorted[0][1], unique: !sorted[1] || sorted[1][1] < sorted[0][1], distinct: sorted.length };
}

/**
 * Věty jen popisné (majitel nechce hodnocení typu „víc hrou“): kde se způsob drží (archetyp, od 55 % a tří
 * nástrojů), nebo jak je rozprostřený (od pěti archetypů); kolik jeho nástrojů se rodí při hraní (od dvou);
 * s kterým jiným způsobem se nejčastěji potkává ve stejných světech (od tří světů, jasný první).
 */
function techFacts(techniqueId: string): NarrTechFacts {
  const own = narrTools.filter((x) => x.technique === techniqueId);
  const n = own.length;
  const insights: NarrInsight[] = [];
  const arch = topCount(own.map((x) => chapterOf.get(x.world) ?? ''));
  if (n >= 3 && arch) {
    if (arch.unique && arch.c >= 3 && arch.c / n >= 0.55) insights.push({ kind: 'home', chapter: arch.id, c: arch.c, n });
    else if (arch.distinct >= 5) insights.push({ kind: 'spread', k: arch.distinct, total: TOTAL_CHAPTERS });
  }
  const emergent = own.filter((x) => x.mode === 'E').length;
  if (emergent >= 2) insights.push({ kind: 'emergent', c: emergent, n });
  const worlds = new Set(own.map((x) => x.world));
  const partner = topCount(
    narrTools
      .filter((x) => x.technique !== techniqueId && worlds.has(x.world) && familyOfTech.get(x.technique) !== OUTSIDE_FAMILY)
      // každý svět jednou za způsob
      .map((x) => `${x.technique}|${x.world}`)
      .filter((v, i, all) => all.indexOf(v) === i)
      .map((v) => v.split('|')[0]),
  );
  if (partner && partner.unique && partner.c >= 3) insights.push({ kind: 'partner', technique: partner.id, c: partner.c });

  // nejvzdálenější dvojice jen tam, kde je z čeho vybírat (u dvou světů by to byla jediná dvojice)
  let far: NarrTechFacts['far'] = null;
  let low = Infinity;
  const ids = worlds.size >= 3 ? [...worlds] : [];
  for (let i = 0; i < ids.length; i += 1)
    for (let j = i + 1; j < ids.length; j += 1) {
      const a = kinById.get(ids[i]);
      const b = kinById.get(ids[j]);
      if (!a || !b) continue;
      const p = affinityPercent(a, b);
      if (p < low) {
        low = p;
        far = { a: a.id, b: b.id };
      }
    }
  return { insights, far };
}

export const narrTechFacts: Record<string, NarrTechFacts> = Object.fromEntries(
  NARR_TECHNIQUES.filter((t) => familyOfTech.get(t.id) !== OUTSIDE_FAMILY).map((t) => [t.id, techFacts(t.id)]),
);

/** Ukázky po způsobech (`svět:pořadí`). */
export const narrSamples: Record<string, string> = Object.fromEntries(
  NARR_TECHNIQUES.map((t) => [t.id, sampleKey(t.id)]).filter((e): e is [string, string] => Boolean(e[1])),
);

/* ---------- podklady pro rozcestník a stránky kruhů (2026-12-18) ---------- */

/**
 * Všechno, co komponenta NarrationPage potřebuje, pro rozcestník (`ring` = null) nebo stránku kruhu.
 * Celé texty nese jen stránka, která nástroje ukazuje; věty z dat jen pro způsoby té stránky.
 */
export function poeticsPageProps(base: string, ring: string | null) {
  const rings = NARR_RINGS.map((f, i) => ({ ...f, own: i >= OWN_FROM }));
  const outsideFamily = NARR_FAMILIES.find((f) => f.outside)!;
  const techniques = NARR_TECHNIQUES.map(({ sample: _sample, ...tech }) => {
    const trail = tech.trail ? TRAILS.find((x) => x.id === tech.trail) : undefined;
    return {
      ...tech,
      trail: trail ? { slug: trailSlug(trail.id), label: { cs: uiT(trail.nameKey, 'cs'), en: uiT(trail.nameKey, 'en') } } : undefined,
    };
  });
  const tools = pageTools(ring);
  const facts = ring
    ? Object.fromEntries(Object.entries(narrTechFacts).filter(([id]) => familyOfTech.get(id) === ring))
    : {};
  return {
    base,
    rings,
    outside: { ...outsideFamily, own: false },
    techniques,
    tools,
    worlds: narrWorlds.map((w) => ({ id: w.id, title: w.title, chapterId: w.chapterId, accent: w.accent, anchor: w.anchor, counts: familyCounts(w.id) })),
    chapters: narrChapters,
    facts,
    samples: narrSamples,
    // Nástroj dne v den sestavení; prohlížeč stejným výpočtem přepočítá dnešek.
    dayIndex: featuredWorldIndex(dayList(tools, RING_IDS).length),
    // Viněty kruhů (public/kruhy-obrazky/<kruh>.jpg, 2026-12-11)
    ringImages: folderImages(base, 'kruhy-obrazky'),
    ring,
    ringSlugs: Object.fromEntries(NARR_RINGS.map((r) => [r.id, ringSlug(r.id)])),
  };
}

/**
 * Přesměrování starých kotev rozcestníku (#volba-a-nasledky, #n-hades-2, #cin) na stránku kruhu: data pro
 * malý skript v hlavičce rozcestníku. S = slugy kruhů, T = způsob → kruh, R = kruh → kruh,
 * W = svět → kruh každého nástroje v pořadí kroniky (číslice, „-“ = mimo kruhy).
 */
export function poeticsRedirectData() {
  const ringIdx = new Map(NARR_RINGS.map((r, i) => [r.id, i]));
  const T: Record<string, number> = {};
  for (const tech of NARR_TECHNIQUES) {
    const k = ringIdx.get(tech.family);
    if (k !== undefined) T[tech.id] = k;
  }
  const W: Record<string, string> = {};
  for (const [world, list] of Object.entries(NARR_ASSIGNMENTS)) {
    W[world] = list.map((a) => {
      const k = ringIdx.get(familyOfTech.get(a.t) ?? '');
      return k === undefined ? '-' : String(k);
    }).join('');
  }
  return {
    S: NARR_RINGS.map((r) => ringSlug(r.id)),
    T,
    R: Object.fromEntries(NARR_RINGS.map((r, i) => [r.id, i])),
    W,
  };
}

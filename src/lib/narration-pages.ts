/**
 * Podklady stránky Poetika světů při sestavení (rozbor „Poetika světů — rozbor a návrhy“, 2026-12-11):
 * první věta každého nástroje (list světa, Nástroj dne), ukázka u každého způsobu, věty z dat a mosty jinam
 * (nejvzdálenější dvojice světů se stejným způsobem podle indexu příbuznosti) a texty nástrojů po kruzích,
 * které si prohlížeč stáhne až při rozbalení (/poetika-svetu/texty/<kruh>.json).
 */
import { NARR_FAMILIES, NARR_RINGS, NARR_TECHNIQUES, narrTools, narrWorlds, type NarrTool } from './narrative-tools';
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

const SAMPLES = new Set(NARR_TECHNIQUES.map((t) => sampleKey(t.id)).filter(Boolean) as string[]);

/**
 * Nástroje pro stránku: první věta u všech, celý text jen u ukázek a vlastností světa (ty jsou na stránce vždy
 * rozbalené); ostatní texty se stáhnou až při rozbalení po kruzích.
 */
export const narrPageTools = narrTools.map((tool) => {
  const family = familyOfTech.get(tool.technique) ?? '';
  const inline = family === OUTSIDE_FAMILY || SAMPLES.has(toolKey(tool));
  return { ...tool, ring: family, lead: leadSentence(tool.text), text: inline ? tool.text : '' };
});

/** Celé texty nástrojů jednoho kruhu pro /poetika-svetu/texty/<kruh>.json (klíč `n-<svět>-<pořadí>`). */
export function ringTexts(ringId: string): Record<string, string> {
  return Object.fromEntries(
    narrTools.filter((tool) => familyOfTech.get(tool.technique) === ringId).map((tool) => [`n-${tool.world}-${tool.index}`, tool.text]),
  );
}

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

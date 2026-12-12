/**
 * Poetika archetypů (druhé kolo rozboru Poetiky, B1 a C3, 2026-12-11): kolik nástrojů mají světy jednoho
 * archetypu v každém ze šesti kruhů. Smí do prohlížeče (bez dat): počítá z nástrojů, které stránka už má.
 */
export type ArchetypePoetics = { id: string; counts: number[]; total: number; worlds: number };

export function archetypePoetics(
  tools: { world: string; ring: string }[],
  chapterOf: (world: string) => string | undefined,
  ringIds: string[],
  chapterIds: string[],
): ArchetypePoetics[] {
  return chapterIds
    .map((id) => {
      const own = tools.filter((x) => chapterOf(x.world) === id && ringIds.includes(x.ring));
      const counts = ringIds.map((ring) => own.filter((x) => x.ring === ring).length);
      return { id, counts, total: own.length, worlds: new Set(own.map((x) => x.world)).size };
    })
    .filter((a) => a.total > 0);
}

/** Podíl nástrojů celého atlasu v každém kruhu (součet všech archetypů). */
export function atlasShares(all: Array<{ counts: number[] }>): number[] {
  const sum = all.reduce((acc, a) => acc.map((v, k) => v + (a.counts[k] ?? 0)), all[0]?.counts.map(() => 0) ?? []);
  const total = sum.reduce((n, v) => n + v, 0) || 1;
  return sum.map((v) => v / total);
}

/** Rozdíl podílu, od kterého je kruh u archetypu „víc než celý atlas“ (2026-12-13, majitel: půlkruhy byly všude skoro stejné). */
export const OVER_STEP = 0.05;

/** Kruhy, kde má archetyp víc nástrojů než celý atlas (aspoň o OVER_STEP), od největšího rozdílu. */
export function overRings(counts: number[], atlas: number[]): number[] {
  const total = counts.reduce((n, c) => n + c, 0) || 1;
  return counts
    .map((c, k) => ({ k, d: c / total - (atlas[k] ?? 0) }))
    .filter((x) => x.d >= OVER_STEP)
    .sort((a, b) => b.d - a.d)
    .map((x) => x.k);
}

/** Kruh s nejvíc nástroji (při shodě ten blíž slovu). */
export function topRing(counts: number[]): number {
  return counts.reduce((best, c, k) => (c > counts[best] ? k : best), 0);
}

/** „z“ nebo „ze“ před číslovkou (ze dvou, ze sedmi, ze sedmnácti). */
export const zPrep = (n: number, locale: string) =>
  locale === 'en' ? 'of' : n === 2 || n === 7 || n === 17 || (n >= 70 && n < 80) ? 'ze' : 'z';

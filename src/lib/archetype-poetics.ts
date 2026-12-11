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

/** Kruh s nejvíc nástroji (při shodě ten blíž slovu). */
export function topRing(counts: number[]): number {
  return counts.reduce((best, c, k) => (c > counts[best] ? k : best), 0);
}

/** „z“ nebo „ze“ před číslovkou (ze dvou, ze sedmi, ze sedmnácti). */
export const zPrep = (n: number, locale: string) =>
  locale === 'en' ? 'of' : n === 2 || n === 7 || n === 17 || (n >= 70 && n < 80) ? 'ze' : 'z';

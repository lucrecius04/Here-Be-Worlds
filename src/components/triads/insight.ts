import { WORLD_TRIAD_TYPES, type TriadPart } from '../../lib/triad-types';
import type { TriadWorld } from './shared';

/**
 * Věta z dat pod typem (dávka 3 rozboru Galerie triád): kde typ převládá nebo jak je rozprostřený
 * a k čemu nejčastěji vede. Prahy drží věty jen tam, kde nesou skutečné zjištění.
 */

/** „z“ nebo „ze“ před číslovkou (ze dvou, ze sedmi, ze sedmnácti). */
export const zPrep = (n: number) => (n === 2 || n === 7 || n === 17 || (n >= 70 && n < 80) || n === 200 || n === 700 ? 'ze' : 'z');

export type Insight =
  | { kind: 'home'; chapter: string; c: number; n: number }
  | { kind: 'spread'; k: number; total: number }
  | { kind: 'leadsTo' | 'openedBy' | 'holder'; type: string; c: number; n: number };

const top = (values: string[]) => {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return null;
  const [first, second] = sorted;
  return { id: first[0], c: first[1], unique: !second || second[1] < first[1], distinct: sorted.length };
};

/** Nejvýš dvě věty: archetyp (převládá / napříč atlasem) a nejčastější partner v triádě. */
export function typeInsights(part: TriadPart, typeId: string, worlds: TriadWorld[], totalChapters: number): Insight[] {
  const members = worlds.filter((w) => WORLD_TRIAD_TYPES[w.id]?.[part] === typeId);
  const n = members.length;
  const out: Insight[] = [];
  if (n < 3) return out;
  const arch = top(members.map((w) => w.chapterId));
  if (arch && arch.unique && arch.c >= 3 && arch.c / n >= 0.55) out.push({ kind: 'home', chapter: arch.id, c: arch.c, n });
  else if (arch && arch.distinct >= 5) out.push({ kind: 'spread', k: arch.distinct, total: totalChapters });
  const partnerKey = part === 'sin' ? 'dilemma' : part === 'dilemma' ? 'sin' : 'holder';
  const partner = top(members.map((w) => WORLD_TRIAD_TYPES[w.id][partnerKey]));
  // u tajemství nese zprávu jen menšina: „otevřeno výkladu“ je výchozí stav, ne zjištění
  if (partner && partner.unique && partner.c >= 3 && partner.c / n >= 0.4 && partner.id !== 'otevreno-vykladu')
    out.push({ kind: part === 'sin' ? 'leadsTo' : part === 'dilemma' ? 'openedBy' : 'holder', type: partner.id, c: partner.c, n });
  return out;
}

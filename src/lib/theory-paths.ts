/**
 * Adresy Teoretického zázemí (od 2026-12-18 rozcestník a devět stránek oblastí, majitel po rozdělení Poetiky světů).
 * Oblast (## v content/essays/teoreticke-zazemi.md) má stránku /teoreticke-zazemi/<oblast>/, heslo (###) leží na stránce
 * své oblasti s dosavadní kotvou. Jen při sestavení (čte text eseje).
 */
import raw from '../../content/essays/teoreticke-zazemi.md?raw';
import { slugifyChronicleHeading } from './chronicle-toc';

export const THEORY_PATH = '/teoreticke-zazemi/';

/** Oddíly ##, které nejsou oblastí: zůstávají na rozcestníku. */
const NOT_AREAS = new Set(['Úvodem', 'Jak s prameny pracujeme', 'Zdroje']);

const areaOfEntry = new Map<string, string>();
const areaIds: string[] = [];
let area: string | null = null;
for (const line of raw.split(/\r?\n/)) {
  const h2 = /^## (.+)$/.exec(line);
  if (h2) {
    const title = h2[1].trim();
    area = NOT_AREAS.has(title) ? null : slugifyChronicleHeading(title);
    if (area) areaIds.push(area);
    continue;
  }
  const h3 = /^### (.+)$/.exec(line);
  if (h3 && area) areaOfEntry.set(slugifyChronicleHeading(h3[1].trim()), area);
}

export const THEORY_AREAS = areaIds;

/** Oblast, do které kotva patří (oblast sama nebo heslo); u ostatních kotev null. */
export const theoryAreaOf = (anchor: string): string | null =>
  areaIds.includes(anchor) ? anchor : (areaOfEntry.get(anchor) ?? null);

/** Adresa místa v Teoretickém zázemí (bez základu webu): oblast na svou stránku, heslo na stránku oblasti s kotvou. */
export function theoryPath(anchor = ''): string {
  if (!anchor) return THEORY_PATH;
  const a = theoryAreaOf(anchor);
  if (!a) return `${THEORY_PATH}#${anchor}`;
  return a === anchor ? `${THEORY_PATH}${a}/` : `${THEORY_PATH}${a}/#${anchor}`;
}

/** Data pro skript na rozcestníku, který staré kotvy hesel a oblastí přesměruje na stránku oblasti. */
export const theoryRedirectData = () => ({ E: Object.fromEntries(areaOfEntry), A: areaIds });

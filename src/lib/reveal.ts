/**
 * Postupné odkrývání světů (docs/odkryvani.md, majitel 2026-11-29: start zhruba s 25 světy, zbytek po jednom).
 *
 * Svět s `publishAt` v budoucnosti se do toho dne chová jako `draft`: není v atlasu, na obloze, ve srovnání,
 * na Moři světů ani v hádance a jeho stránka se nesestaví. Od toho dne je zveřejněný a `addedAt` = `publishAt`,
 * takže „Nově zmapováno“ ukáže naposledy odkrytý svět. Den se počítá v pražském čase a zamrzne při sestavení
 * (`__HBW_TODAY__` z astro.config.mjs), aby server i prohlížeč viděly totéž; web se sestavuje každé ráno
 * (cron v `.github/workflows/deploy.yml`), takže se svět objeví sám bez commitu. Pro zkoušku: `HBW_TODAY=2026-12-24`.
 */
declare const __HBW_TODAY__: string | undefined;
declare const __HBW_HIDDEN__: string[] | undefined;

export const REVEAL_TZ = 'Europe/Prague';

/** Datum YYYY-MM-DD v pražském čase. */
export function pragueDate(at: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: REVEAL_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
}

/** Dnešek atlasu: datum sestavení (v testech a skriptech skutečný dnešek, nebo HBW_TODAY). */
export const ATLAS_TODAY: string =
  typeof __HBW_TODAY__ !== 'undefined' && __HBW_TODAY__
    ? __HBW_TODAY__
    : (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.HBW_TODAY || pragueDate(new Date());

/**
 * Světy, které dnes ještě nejsou zveřejněné (draft nebo budoucí publishAt). Vkládá je Vite při sestavení
 * (scripts/reveal-define.mjs), takže je smí použít i kód v prohlížeči bez načtení worlds.json.
 */
export const HIDDEN_WORLDS: ReadonlySet<string> = new Set(typeof __HBW_HIDDEN__ !== 'undefined' ? __HBW_HIDDEN__ : []);

type Revealable = { id: string; draft?: boolean; addedAt?: string; publishAt?: string };

/** Uplatní data odkrytí: budoucí svět je skrytý (draft), odkrytý dostane `addedAt` = `publishAt`. */
export function applyReveal<T extends Revealable>(list: T[], today: string = ATLAS_TODAY): T[] {
  return list.map((w) => {
    if (!w.publishAt || w.draft) return w;
    return w.publishAt > today ? { ...w, draft: true } : { ...w, addedAt: w.publishAt };
  });
}

/** Světy, které čekají na odkrytí (mají `publishAt` v budoucnosti), od nejbližšího. */
export function scheduledOf<T extends Revealable>(list: T[], today: string = ATLAS_TODAY): T[] {
  return list.filter((w) => !w.draft && w.publishAt && w.publishAt > today).sort((a, b) => a.publishAt!.localeCompare(b.publishAt!));
}

/** Kolik dní uplynulo od data A do data B (obě YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);
}

/**
 * Naposledy srovnávané (Srovnání, 2026-12-04): nejvýš pět sestav světů, nejnovější první, jen v tomto
 * prohlížeči (`hbw_compare_recent`). Stejná sestava v jiném pořadí se nezdvojí, jen se posune nahoru.
 */
export const RECENT_KEY = 'hbw_compare_recent';
export const RECENT_MAX = 5;

const keyOf = (ids: string[]) => [...ids].sort().join('|');

/** Čistá funkce: přidá sestavu na začátek, odstraní stejnou sestavu v jiném pořadí, ořízne na `max`. */
export function mergeRecent(list: unknown, ids: string[], max = RECENT_MAX): string[][] {
  const clean = sanitizeRecent(list, max);
  if (ids.length < 2) return clean;
  const key = keyOf(ids);
  return [ids, ...clean.filter((other) => keyOf(other) !== key)].slice(0, max);
}

/** Uložený seznam po kontrole: jen pole aspoň dvou textových id, nejvýš `max`. */
export function sanitizeRecent(list: unknown, max = RECENT_MAX): string[][] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((ids): ids is string[] => Array.isArray(ids) && ids.length >= 2 && ids.every((id) => typeof id === 'string'))
    .slice(0, max);
}

export function readRecent(): string[][] {
  try {
    return sanitizeRecent(JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]'));
  } catch {
    return [];
  }
}

export function rememberRecent(ids: string[]): string[][] {
  const next = mergeRecent(readRecent(), ids);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* plné nebo zakázané úložiště: seznam se jen neuloží */
  }
  return next;
}

/* Bezpečné dekódování adresy (audit Astra K-5, 2026-12-18): neúplně zkopírovaný odkaz s kotvou
   jako „#%“ nesmí shodit stránku. decodeURIComponent při chybném kódování vyhazuje výjimku. */
export function safeDecode(value: string, fallback = ''): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return fallback;
  }
}

/** Kotva z adresy bez „#“, dekódovaná; při chybném kódování prázdná. */
export function safeHash(hash: string): string {
  return safeDecode(hash.replace(/^#/, ''));
}

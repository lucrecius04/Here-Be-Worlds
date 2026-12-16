/**
 * Předložka „z“ nebo „ze“ před číslem podle toho, jak se číslo čte:
 * ze dvou, ze tří, ze čtyř, ze šesti, ze sedmi, ze dvanácti, ze sta…, ale z pěti, z osmi, z tisíce.
 * Smí do prohlížeče (bez dat).
 */
const SMALL: Record<number, 'z' | 'ze'> = {
  0: 'z', 1: 'z', 2: 'ze', 3: 'ze', 4: 'ze', 5: 'z', 6: 'ze', 7: 'ze', 8: 'z', 9: 'z',
  10: 'z', 11: 'z', 12: 'ze', 13: 'ze', 14: 'ze', 15: 'z', 16: 'ze', 17: 'ze', 18: 'z', 19: 'z',
};
const TENS: Record<number, 'z' | 'ze'> = { 2: 'ze', 3: 'ze', 4: 'ze', 5: 'z', 6: 'ze', 7: 'ze', 8: 'z', 9: 'z' };

export function zPrepCs(n: number): 'z' | 'ze' {
  const v = Math.floor(Math.abs(n));
  if (v >= 1e9) return v < 2e9 ? 'z' : zPrepCs(Math.floor(v / 1e9));
  if (v >= 1e6) return v < 2e6 ? 'z' : zPrepCs(Math.floor(v / 1e6));
  if (v >= 1000) return v < 2000 ? 'z' : zPrepCs(Math.floor(v / 1000));
  if (v >= 100) {
    const h = Math.floor(v / 100);
    return h === 1 ? 'ze' : zPrepCs(h);
  }
  if (v >= 20) return TENS[Math.floor(v / 10)];
  return SMALL[v];
}

/** „z“ / „ze“ / „of“ podle jazyka. */
export const zPrep = (n: number, locale: string = 'cs') => (locale === 'en' ? 'of' : zPrepCs(n));

/**
 * Opraví „z“ před číslem v hotovém českém textu („z 7“ → „ze 7“, „z 4 208“ → „ze 4 208“).
 * Číslo se čte i s mezerami tisíců a desetinnou čárkou (rozhoduje celá část).
 */
export function fixZ(text: string): string {
  return text.replace(/(^|[\s(„])([zZ]) (\d[\d   ]*)/g, (all, pre: string, z: string, num: string) => {
    const n = Number(num.replace(/[\s  ]/g, ''));
    if (!Number.isFinite(n)) return all;
    const p = zPrepCs(n);
    return `${pre}${z === 'Z' ? p[0].toUpperCase() + p.slice(1) : p} ${num}`;
  });
}

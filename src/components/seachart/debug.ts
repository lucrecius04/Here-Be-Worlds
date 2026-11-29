/**
 * Ladění plynulosti Moře světů: zapíná se adresou `?ladeni` (jen pro toho, kdo ji otevře).
 * Mapa sem bez režie počítá, co se při tahu dělo (překreslení Reactu, obnova vrstev, kresba plátna),
 * panel `DebugPanel.tsx` z toho po každém tahu složí řádek, který jde zkopírovat do konverzace.
 */
export const dbg = {
  on: typeof window !== 'undefined' && /[?&]ladeni\b/.test(window.location.search),
  /** překreslení komponenty mapy (React) */
  renders: 0,
  /** nový výřez vrstev SVG (změna viewBox = prohlížeč mapu znovu rozvrhne a nakreslí) */
  refreshes: 0,
  /** události pohybu prstu */
  moves: 0,
  /** kresby plátna a jejich čas v ms */
  draws: 0,
  drawMs: 0,
  drawMax: 0,
};

export function dbgDraw(ms: number) {
  dbg.draws++;
  dbg.drawMs += ms;
  if (ms > dbg.drawMax) dbg.drawMax = ms;
}

/**
 * Pomůcky po bývalé obloze atlasu (obloha na titulní straně smazána 2026-12-18, svět je všude ostrov):
 * nejkratší linka mezi body (proudy témat, plavby, Moře) a nejznámější světy každého archetypu.
 */
/**
 * Trvale popsané hvězdy: světy, které čtenář pozná nejspíš (velká souhvězdí tři, malá dvě).
 * Ostatní jména se ukážou po najetí na hvězdu nebo na název souhvězdí.
 */
export const ICONIC: Record<string, string[]> = {
  fantasy: ['the-witcher', 'dark-souls', 'elder-scrolls'],
  'science-fiction': ['mass-effect', 'halo', 'starcraft'],
  'post-apocalypse': ['fallout', 'metro'],
  horror: ['silent-hill', 'resident-evil'],
  historical: ['disco-elysium', 'assassins-creed'],
  dystopia: ['cyberpunk-2077', 'bioshock'],
  metaphysical: ['outer-wilds', 'control'],
};

/**
 * Nejkratší možná linka přes všechny hvězdy (otevřená cesta, začít i skončit může kdekoli).
 * Přesně (Held–Karp) do 16 hvězd, nad tím nejbližší soused + 2-opt. Každá hvězda má nejvýš
 * dva sousedy a linka se nekříží.
 */
export function windingPath(coords: Array<[number, number]>): number[] {
  const n = coords.length;
  if (n < 3) return coords.map((_, k) => k);
  const d = (a: number, b: number) => Math.hypot(coords[a][0] - coords[b][0], coords[a][1] - coords[b][1]);
  if (n <= 16) {
    const full = (1 << n) - 1;
    const dp = new Float64Array((full + 1) * n).fill(Infinity);
    const from = new Int8Array((full + 1) * n).fill(-1);
    for (let j = 0; j < n; j += 1) dp[(1 << j) * n + j] = 0;
    for (let mask = 1; mask <= full; mask += 1) {
      for (let j = 0; j < n; j += 1) {
        const cur = dp[mask * n + j];
        if (!(mask & (1 << j)) || cur === Infinity) continue;
        for (let k = 0; k < n; k += 1) {
          if (mask & (1 << k)) continue;
          const next = mask | (1 << k);
          const len = cur + d(j, k);
          if (len < dp[next * n + k] - 1e-9) {
            dp[next * n + k] = len;
            from[next * n + k] = j;
          }
        }
      }
    }
    let end = 0;
    for (let j = 1; j < n; j += 1) if (dp[full * n + j] < dp[full * n + end] - 1e-9) end = j;
    const order: number[] = [];
    for (let mask = full, j = end; j >= 0; ) {
      order.push(j);
      const prev = from[mask * n + j];
      mask &= ~(1 << j);
      j = prev;
    }
    return order.reverse();
  }
  let start = 0;
  coords.forEach((c, k) => {
    if (c[0] < coords[start][0]) start = k;
  });
  const order = [start];
  const left = new Set(coords.map((_, k) => k).filter((k) => k !== start));
  while (left.size) {
    const last = order[order.length - 1];
    let next = -1;
    left.forEach((k) => {
      if (next < 0 || d(last, k) < d(last, next)) next = k;
    });
    order.push(next);
    left.delete(next);
  }
  for (let pass = 0, improved = true; improved && pass < 30; pass += 1) {
    improved = false;
    for (let i = -1; i < n - 2; i += 1) {
      for (let j = i + 2; j < n; j += 1) {
        const a = i >= 0 ? order[i] : -1;
        const b = order[i + 1];
        const c = order[j];
        const e = j + 1 < n ? order[j + 1] : -1;
        const before = (a >= 0 ? d(a, b) : 0) + (e >= 0 ? d(c, e) : 0);
        const after = (a >= 0 ? d(a, c) : 0) + (e >= 0 ? d(b, e) : 0);
        if (after < before - 0.01) {
          order.splice(i + 1, j - i, ...order.slice(i + 1, j + 1).reverse());
          improved = true;
        }
      }
    }
  }
  return order;
}

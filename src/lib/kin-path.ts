/**
 * Cesta mezi dvěma světy (Moře světů, 2026-11-29): řetěz nejbližších příbuzných od jednoho světa k druhému.
 *
 * Graf: světy jsou uzly, hrany vedou mezi příbuznými (stupeň z `compare.ts`; Cizí spojení nedávají). Cesta je
 * nejlevnější podle ceny kroku: Sourozenci 1, Blízcí příbuzní 1,15, Spříznění 1,45; Vzdálení příbuzní stojí 4,5,
 * takže se použijí jen tam, kde by jinak cesta nevedla (dnes nikde: přes Spřízněné a bližší vede cesta mezi
 * každými dvěma světy nejvýš ve třech krocích). Cesta tak jde po skutečně blízkých poutech, ne napřímo.
 * Stejnou funkci volá sestavení (které z ní pozná, jaká pouta popsat slovy) i prohlížeč, proto musí být
 * deterministická (stejný vstup = stejná cesta).
 */

/** Hrana grafu: indexy dvou světů a stupeň příbuznosti (2–5). */
export type KinEdge = [number, number, number];

/** Cena jednoho kroku podle stupně příbuznosti. */
export const STEP_COST: Record<number, number> = { 5: 1, 4: 1.15, 3: 1.45, 2: 4.5 };

/** Nejmenší stupeň, který ještě tvoří hranu. */
export const MIN_PATH_LEVEL = 2;

export type KinGraph = Array<Array<{ to: number; level: number }>>;

export function kinGraph(n: number, edges: KinEdge[]): KinGraph {
  const g: KinGraph = Array.from({ length: n }, () => []);
  for (const [a, b, level] of edges) {
    if (level < MIN_PATH_LEVEL) continue;
    g[a].push({ to: b, level });
    g[b].push({ to: a, level });
  }
  for (const list of g) list.sort((x, y) => x.to - y.to);
  return g;
}

/** Nejlevnější cesta z `from` do `to` (indexy světů včetně obou konců), nebo null, když nevede. */
export function kinPath(g: KinGraph, from: number, to: number): number[] | null {
  if (from === to) return [from];
  const n = g.length;
  const dist = new Array<number>(n).fill(Infinity);
  const hops = new Array<number>(n).fill(Infinity);
  const prev = new Array<number>(n).fill(-1);
  const done = new Array<boolean>(n).fill(false);
  dist[from] = 0;
  hops[from] = 0;
  for (;;) {
    // nejbližší nehotový uzel; při shodě méně kroků, pak nižší index (deterministické)
    let u = -1;
    for (let i = 0; i < n; i += 1) {
      if (done[i] || dist[i] === Infinity) continue;
      if (u < 0 || dist[i] < dist[u] - 1e-9 || (Math.abs(dist[i] - dist[u]) < 1e-9 && (hops[i] < hops[u] || (hops[i] === hops[u] && i < u)))) u = i;
    }
    if (u < 0) return null;
    if (u === to) break;
    done[u] = true;
    for (const { to: v, level } of g[u]) {
      if (done[v]) continue;
      const nd = dist[u] + STEP_COST[level];
      const better = nd < dist[v] - 1e-9 || (Math.abs(nd - dist[v]) < 1e-9 && (hops[u] + 1 < hops[v] || (hops[u] + 1 === hops[v] && u < prev[v])));
      if (better) {
        dist[v] = nd;
        hops[v] = hops[u] + 1;
        prev[v] = u;
      }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return path;
}

/** Klíč hrany bez ohledu na směr. */
export const edgeKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** Česky „1 krok · 2 kroky · 5 kroků“. */
export function stepsLabel(n: number, locale: 'cs' | 'en'): string {
  if (locale === 'en') return `${n} ${n === 1 ? 'step' : 'steps'}`;
  return `${n} ${n === 1 ? 'krok' : n >= 2 && n <= 4 ? 'kroky' : 'kroků'}`;
}

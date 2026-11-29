import { describe, expect, it } from 'vitest';
import { kinGraph, kinPath, stepsLabel, type KinEdge } from './kin-path';
import { kinshipLevel } from './compare';
import { kinPublished } from './kin-worlds';

describe('cesta mezi dvěma světy (kin-path)', () => {
  it('volí silná pouta, slabé jen když ušetří kroky', () => {
    // dva kroky přes Sourozence (2) jsou levnější než přímé slabé pouto (4,5)
    const g = kinGraph(3, [
      [0, 1, 5],
      [1, 2, 5],
      [0, 2, 2],
    ]);
    expect(kinPath(g, 0, 2)).toEqual([0, 1, 2]);
    // i přes Spřízněné (2,9) se jde raději než po slabém pouti; přímé blízké pouto (1,15) vyhraje
    const h = kinGraph(3, [
      [0, 1, 3],
      [1, 2, 3],
      [0, 2, 2],
    ]);
    expect(kinPath(h, 0, 2)).toEqual([0, 1, 2]);
    const k = kinGraph(3, [
      [0, 1, 5],
      [1, 2, 5],
      [0, 2, 4],
    ]);
    expect(kinPath(k, 0, 2)).toEqual([0, 2]);
  });

  it('bez hrany cesta nevede a Cizí (stupeň 1) hranu netvoří', () => {
    expect(kinPath(kinGraph(3, [[0, 1, 1]]), 0, 1)).toBeNull();
    expect(kinPath(kinGraph(2, []), 0, 0)).toEqual([0]);
  });

  it('česká čísla kroků', () => {
    expect(['1 krok', '2 kroky', '4 kroky', '5 kroků'].join()).toBe([1, 2, 4, 5].map((n) => stepsLabel(n, 'cs')).join());
  });

  it('mezi každými dvěma publikovanými světy cesta vede a je souměrná délkou', () => {
    const w = kinPublished;
    const edges: KinEdge[] = [];
    for (let i = 0; i < w.length; i += 1) for (let j = i + 1; j < w.length; j += 1) edges.push([i, j, kinshipLevel(w[i], w[j])]);
    const g = kinGraph(w.length, edges);
    let longest = 0;
    for (let i = 0; i < w.length; i += 1) {
      for (let j = i + 1; j < w.length; j += 1) {
        const p = kinPath(g, i, j);
        expect(p, `${w[i].id} → ${w[j].id}`).not.toBeNull();
        const back = kinPath(g, j, i)!;
        expect(back.length).toBe(p!.length);
        longest = Math.max(longest, p!.length - 1);
        for (let k = 1; k < p!.length; k += 1) expect(kinshipLevel(w[p![k - 1]], w[p![k]]), `${w[i].id} → ${w[j].id}`).toBeGreaterThanOrEqual(3);
      }
    }
    // atlas je hustě propojený: žádná cesta nemá víc než pět kroků a žádná nejde po Vzdálených příbuzných
    expect(longest).toBeLessThanOrEqual(5);
  });
});

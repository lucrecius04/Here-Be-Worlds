import { describe, expect, it } from 'vitest';
import { kinPublished } from './kin-worlds';
import { deepBand, emblemShape, islandEmblem, kinRow, seaExcerpt } from './world-visuals';
import { kinshipRanking } from './compare';

describe('obrazy stránky světa', () => {
  it('každý zveřejněný svět má ostrov, výřez Moře s příbuznými a řadu příbuzných', () => {
    for (const w of kinPublished) {
      const emblem = islandEmblem(w);
      expect(emblemShape(emblem!).coast.length, w.id).toBeGreaterThan(20);
      const rel = kinshipRanking(w, kinPublished, 3).map((r) => ({ id: r.world.id, level: r.level }));
      const sea = seaExcerpt(w, rel, kinPublished);
      expect(sea, w.id).not.toBeNull();
      // svět i všichni tři příbuzní jsou ve výřezu
      for (const id of [w.id, ...rel.map((r) => r.id)]) expect(sea!.islands.some((i) => i.id === id && i.rank !== null), `${w.id} → ${id}`).toBe(true);
      expect(kinRow(w, kinPublished)).toHaveLength(kinPublished.length - 1);
    }
  });

  it('pás Hlubiny leží na stupnici 0–1 a vraky mají kotvu', () => {
    for (const w of kinPublished) {
      const band = deepBand(w);
      if (!band) continue;
      for (const m of [...band.marks, ...band.myth]) {
        expect(m.x, `${w.id} ${m.when}`).toBeGreaterThanOrEqual(0);
        expect(m.x, `${w.id} ${m.when}`).toBeLessThanOrEqual(1);
        if (m.wreck) expect(m.wreck.anchor.length, `${w.id} ${m.when}`).toBeGreaterThan(0);
      }
    }
  });
});

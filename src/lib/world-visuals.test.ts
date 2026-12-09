import { describe, expect, it } from 'vitest';
import { kinPublished } from './kin-worlds';
import { deepBand, kinRow, seaExcerpt } from './world-visuals';
import { kinshipRanking } from './compare';

describe('obrazy stránky světa', () => {
  it('každý zveřejněný svět má výřez Moře s příbuznými a řadu příbuzných', () => {
    for (const w of kinPublished) {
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

  it('stupnice pásu Hlubiny končí podle hloubky světa a hry kánonu mají polohu na stupnici', () => {
    for (const w of kinPublished) {
      const band = deepBand(w);
      if (!band) continue;
      // oříznutá stupnice nemá zlom 100 000 let – milion, celá ho má
      expect(band.cropped === null, w.id).toBe(band.breakAt !== null);
      expect(band.deepest, w.id).toBeLessThanOrEqual(1);
      for (const t of band.ticks) expect(t.x, `${w.id} ${t.label.cs}`).toBeLessThanOrEqual(1);
      // konec oříznuté stupnice je popsaný (čtenář vidí, kam stupnice sahá)
      if (band.cropped) expect(band.ticks.some((t) => t.x === 1), w.id).toBe(true);
      // Warhammer 40 000 hru v kronice nemá (deep-time.json), řádek her se pak nekreslí
      for (const g of band.games) if (g.x !== null) expect(g.x, `${w.id} ${g.name}`).toBeLessThanOrEqual(1);
    }
  });
});

describe('rok našeho letopočtu v popisku pásu Hlubiny', () => {
  it('doplní rok jen tam, kde datum z kroniky rok nemá', () => {
    const sh = deepBand(kinPublished.find((w) => w.id === 'silent-hill')!);
    const m = sh.marks.find((x) => x.when === '80. léta');
    expect(m?.year).toMatch(/^19\d\d–19\d\d$/);
    const cp = deepBand(kinPublished.find((w) => w.id === 'cyberpunk-2077')!);
    expect(cp.marks.every((x) => x.year === undefined)).toBe(true);
    expect(cp.presentYear).toBe(2077);
  });
});

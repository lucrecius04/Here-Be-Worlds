import { describe, expect, it } from 'vitest';
import { chapters, worlds } from './worlds';
import { atlasMemoryMedian, chapterPageData, DEVIATION_STEP, overMin } from './chapter-pages';
import { archetypesPageData } from './archetypes-page';

// Stránka archetypu (přestavba 2026-12-12): podklady z dat, bez ručních textů.
describe('stránka archetypu', () => {
  const published = worlds.filter((w) => !w.draft);

  it('každý archetyp má své světy, kraj na Moři a souseda za každý jiný archetyp', () => {
    for (const c of chapters) {
      const d = chapterPageData(c.id, '');
      const own = published.filter((w) => w.chapterId === c.id).map((w) => w.id).sort();
      expect(d.worlds.map((w) => w.id).sort()).toEqual(own);
      expect(d.sea.region).toBe(c.id);
      expect(d.sea.islands.filter((i) => i.lit).length).toBe(own.length);
      expect(d.kin.neighbours.length).toBe(chapters.length - 1);
      expect(d.kin.rows.length).toBe(own.length);
      expect(d.kin.slots).toBe(own.length * 3);
    }
  });

  it('víc než jinde v atlasu drží práh počtu světů podle velikosti archetypu', () => {
    for (const c of chapters) {
      const d = chapterPageData(c.id, '');
      for (const o of d.over) {
        expect(o.c).toBeGreaterThanOrEqual(overMin(o.n));
        expect(o.c).toBeLessThanOrEqual(o.a);
      }
    }
  });

  it('odchylka od archetypu jen od dvou stupňů a přesahy sedí na data světů', () => {
    for (const c of chapters) {
      const d = chapterPageData(c.id, '');
      for (const w of d.worlds) {
        const src = published.find((x) => x.id === w.id)!;
        for (const a of w.apart) {
          const values = published.filter((x) => x.chapterId === c.id).map((x) => x.axes[a.axis].value);
          const mean = values.reduce((s, v) => s + v, 0) / values.length;
          expect(Math.abs(src.axes[a.axis].value - mean)).toBeGreaterThanOrEqual(DEVIATION_STEP);
        }
      }
      expect(d.kin.overlapIn.every((x) => published.find((w) => w.id === x.id)?.secondaryChapterId === c.id)).toBe(true);
      expect(d.kin.overlapOut.every((x) => published.find((w) => w.id === x.id)?.chapterId === c.id)).toBe(true);
    }
  });

  // druhé kolo rozboru (2026-12-13): stránka archetypu mluví stejnými čísly jako Archetypy světů
  it('archetyp v kostce sedí na Archetypy světů a skupiny Charakteru pokrývají každý svět', () => {
    const all = archetypesPageData();
    const ranks = new Set<number>();
    for (const c of chapters) {
      const d = chapterPageData(c.id, '');
      const n = d.worlds.length;
      const card = all.cards.find((x) => x.id === c.id)!;
      // medián paměti stejný jako na kartě archetypu
      expect(d.memoryMedian).toBe(card.median);
      expect(d.glance.home).toEqual({ c: d.kin.home, n: d.kin.slots });
      expect(d.glance.overlap).toEqual({ in: d.kin.overlapIn.length, out: d.kin.overlapOut.length });
      ranks.add(d.glance.cohesion.rank);
      // nejsourodější archetyp podle stránky Archetypy světů má i tady první místo
      if (all.glance.coherent === c.id) expect(d.glance.cohesion.rank).toBe(1);
      // charakter a jádro příběhu: každý svět právě jednou v každém poli
      for (const row of d.character.filter((r) => r.group !== 'themes')) {
        expect(row.groups.reduce((k, g) => k + g.worlds.length, 0)).toBe(n);
      }
      expect(d.character.filter((r) => r.group === 'core').map((r) => r.field)).toEqual(['sin', 'dilemma', 'mystery']);
      // témata: řádek na téma, plné + světlé čtverečky = všechny světy archetypu
      for (const row of d.character.filter((r) => r.group === 'themes')) {
        expect(row.share).toBe(true);
        expect(row.groups[0].worlds.length + row.groups[1].worlds.length).toBe(n);
        expect(row.groups[0].worlds.length).toBeGreaterThan(0);
      }
      // tón sousedů 6–70 % jako v mřížce
      for (const nb of d.kin.neighbours) expect(nb.tone).toBeGreaterThanOrEqual(6), expect(nb.tone).toBeLessThanOrEqual(70);
    }
    expect([...ranks].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(atlasMemoryMedian).toBe(all.atlasMedian);
  });
});

import { describe, expect, it } from 'vitest';
import { archetypesPageData } from './archetypes-page';
import { chapters, worlds } from './worlds';

const data = archetypesPageData();
const published = worlds.filter((w) => !w.draft);

describe('stránka Archetypy světů', () => {
  it('karta každého archetypu má jeho zveřejněné světy, souřadnice a paměť', () => {
    expect(data.cards.map((c) => c.id)).toEqual(chapters.map((c) => c.id));
    expect(data.cards.reduce((n, c) => n + c.worlds.length, 0)).toBe(published.length);
    for (const c of data.cards) {
      expect(c.memory.length).toBe(c.worlds.length);
      if (c.worlds.length) expect(c.spread).not.toBeNull();
    }
  });

  it('mřížka příbuznosti má všechny dvojice archetypů a stupně 1–5', () => {
    expect(data.kin.length).toBe(chapters.length ** 2);
    for (const k of data.kin) {
      expect(k.avg).toBeGreaterThanOrEqual(0);
      expect(k.avg).toBeLessThanOrEqual(5);
      expect(k.levels.slice(1).every((n) => n >= 0)).toBe(true);
    }
    // mřížka je souměrná (průměr stupňů nezávisí na pořadí archetypů)
    const at = (a: string, b: string) => data.kin.find((k) => k.a === a && k.b === b)!.avg;
    for (const a of chapters) for (const b of chapters) expect(at(a.id, b.id)).toBe(at(b.id, a.id));
  });

  it('přesahy odpovídají světům s druhým archetypem a charakter počítá každý svět jednou', () => {
    expect(data.overlaps.length).toBe(published.filter((w) => w.secondaryChapterId && w.secondaryChapterId !== w.chapterId).length);
    for (const f of data.character) expect(f.values.reduce((n, v) => n + v.total, 0)).toBe(published.length);
  });
});

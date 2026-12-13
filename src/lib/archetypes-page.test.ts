import { describe, expect, it } from 'vitest';
import { median, archetypesPageData } from './archetypes-page';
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
    // charakter a jádro příběhu: každý svět právě jednou; témata má svět víc, tam aspoň jednou
    for (const f of data.character.filter((f) => f.group !== 'themes')) expect(f.values.reduce((n, v) => n + v.total, 0)).toBe(published.length);
    const themes = data.character.find((f) => f.group === 'themes')!;
    expect(themes.values.reduce((n, v) => n + v.total, 0)).toBe(published.reduce((n, w) => n + w.themes.length, 0));
    expect(data.glance.nearest[0]).not.toBe(data.glance.nearest[1]);
  });
});

describe('medián a pořadí hodnot (2026-12-13)', () => {
  it('medián sudého počtu je průměr dvou prostředních, mýtický čas se nepočítá', () => {
    expect(median([89, 107, 1000, 1000])).toBe(553.5);
    expect(median([0, 5, 1, 3])).toBe(3);
    expect(median([0])).toBe(0);
  });

  it('hloubka a dosah jdou od nejmenšího, ostatní pole abecedně', () => {
    const d = archetypesPageData();
    const order = (f: string) => [...d.character.find((x) => x.field === f)!.values].sort((a, b) => a.rank - b.rank).map((v) => v.label.en);
    expect(order('historicalDepth')[0]).toBe('Generational');
    expect(order('spatialScope').at(-1)).toBe('Multiverse and multiple planes');
    const cs = [...d.character.find((x) => x.field === 'sourceOfPower')!.values].sort((a, b) => a.rank - b.rank).map((v) => v.label.cs ?? v.label.en);
    expect(cs).toEqual([...cs].sort((a, b) => a.localeCompare(b, 'cs')));
  });
});

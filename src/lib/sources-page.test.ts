import { describe, expect, it } from 'vitest';
import data from '../../data/meta/sources.json';
import { sourceAreas, sourceEntries, authorIndex, termIndex, sourceMatrix, sourceBiblio } from './sources-page';

describe('Teoretické zázemí jako rejstřík pramenů', () => {
  it('každé heslo ### má údaje v sources.json a naopak', () => {
    const headings = sourceEntries.map((e) => e.heading).sort();
    expect(Object.keys((data as { entries: object }).entries).sort()).toEqual(headings);
  });

  it('devět oblastí, každá s otázkou a aspoň jedním heslem', () => {
    expect(sourceAreas).toHaveLength(9);
    for (const a of sourceAreas) {
      expect(a.question, a.title).toMatch(/\?$/);
      expect(a.entries.length, a.title).toBeGreaterThan(0);
    }
  });

  it('každé heslo má obor a kotvu, díla mají pojmy a větu Co tvrdí', () => {
    const ids = new Set<string>();
    for (const e of sourceEntries) {
      expect(e.field, e.heading).toBeTruthy();
      expect(ids.has(e.id), e.id).toBe(false);
      ids.add(e.id);
      for (const w of e.works) {
        expect(w.terms.length, e.heading).toBeGreaterThan(0);
        expect(w.claim.length, e.heading).toBeGreaterThan(20);
      }
    }
  });

  it('rejstříky vedou jen na existující hesla', () => {
    const ids = new Set(sourceEntries.map((e) => e.id));
    for (const l of [...authorIndex, ...termIndex]) for (const it of l.items) expect(ids.has(it.id), it.label).toBe(true);
  });

  it('prameny v putováních: řádky jen s putováním, sloupce jen schválené eseje', () => {
    const m = sourceMatrix();
    expect(m.rows.length).toBeGreaterThan(20);
    const slugs = new Set(m.cols.flatMap((c) => c.trails.map((t) => t.slug)));
    for (const r of m.rows) for (const s of r.slugs) expect(slugs.has(s), `${r.label} ${s}`).toBe(true);
  });

  it('literatura: knihy a studie i web podle abecedy', () => {
    expect(sourceBiblio).toMatch(/\*\*Knihy a studie\*\*/);
    expect(sourceBiblio).toMatch(/\*\*Na webu\*\*/);
  });
});

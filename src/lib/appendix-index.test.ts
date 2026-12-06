import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { matchesQuery, normText, sectionTables, splitAppendix, tableEntries } from './appendix-index';

const charted = worlds.filter((w) => !w.id.startsWith('vzorek'));
const appendixOf = (slug: string) =>
  formatChronicleMarkdown(splitChronicleMarkdown(readFileSync(`content/chronicles/${slug}.md`, 'utf8')).appendices);

describe('Faktografie jako rejstřík', () => {
  it('hledání nedbá diakritiky ani velikosti písmen a chce všechna slova', () => {
    const t = normText('Gwyn, Pán slunečního svitu');
    expect(matchesQuery(t, 'pan SLUNECNIHO')).toBe(true);
    expect(matchesQuery(t, 'gwyn manus')).toBe(false);
  });

  it('číslovaná tabulka: číslo před heslem, krátké sloupce v řádku údajů', () => {
    const data = tableEntries(
      ['', 'Primarcha', 'Legie', 'Osud'],
      [
        ['I', "Lion El'Jonson", 'Temní andělé', 'Věrný. Po Kacířství zmizel, v M42 se vrátil'],
        ['II', 'neznámý', 'vymazána', 'Záznamy zničeny, osud neznámý'],
      ],
      new Set(),
      'other',
    );
    expect(data.entries[0]).toMatchObject({ num: 'I', term: "Lion El'Jonson", meta: [{ label: 'Legie', value: 'Temní andělé' }] });
    expect(data.entries[0].body[0].label).toBe('Osud');
  });

  it('každá kronika: oddíly mají jedinečné štítky, každá tabulka je rejstřík a kotvy hesel se neopakují', () => {
    for (const w of charted) {
      const { sections } = splitAppendix(appendixOf(w.chronicleSlug));
      expect(sections.length, w.id).toBeGreaterThan(2);
      expect(sections[0].kind, w.id).toBe('timeline');
      const labels = sections.map((s) => s.label);
      expect(new Set(labels).size, `${w.id}: ${labels.join(' · ')}`).toBe(labels.length);
      labels.forEach((l) => expect(l.length, `${w.id}: ${l}`).toBeLessThanOrEqual(26));
      const used = new Set<string>();
      for (const s of sections) {
        if (s.kind === 'timeline') continue;
        const tables = sectionTables(s, used);
        expect(tables.length, `${w.id}: ${s.heading}`).toBeGreaterThan(0);
        for (const t of tables) for (const e of t.entries) expect(e.term, `${w.id}: ${s.heading}`).not.toBe('');
      }
      // má postavy a aspoň jeden další rejstřík
      expect(sections.some((s) => s.kind === 'people'), w.id).toBe(true);
    }
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { sectionTables, splitAppendix } from './appendix-index';
import { gamesEntry, withGamesList } from './games-list';

const charted = worlds.filter((w) => !w.id.startsWith('vzorek'));
const raw = (slug: string) => readFileSync(`content/chronicles/${slug}.md`, 'utf8').replace(/\r\n?/g, '\n');
const works = (md: string) =>
  splitAppendix(formatChronicleMarkdown(splitChronicleMarkdown(md).appendices), 'cs').sections.filter((s) => s.kind === 'works');

describe('Výčet her ve Faktografii', () => {
  it('každá kronika má ve Faktografii výčet her (vlastní, nebo z games.json), nikdy oba', () => {
    for (const w of charted) {
      const own = works(raw(w.chronicleSlug)).length > 0;
      const added = gamesEntry(w.chronicleSlug) != null;
      expect(own || added, w.id).toBe(true);
      expect(own && added, `${w.id}: kronika už tabulku her má`).toBe(false);
    }
  });

  it('doplněná tabulka je rejstřík děl s rokem a stojí před postavami a místy', () => {
    for (const w of charted) {
      const entry = gamesEntry(w.chronicleSlug);
      if (!entry) continue;
      const md = withGamesList(w.chronicleSlug, raw(w.chronicleSlug));
      const split = splitAppendix(formatChronicleMarkdown(splitChronicleMarkdown(md).appendices), 'cs');
      const at = split.sections.findIndex((s) => s.kind === 'works');
      expect(at, w.id).toBeGreaterThan(0);
      const tables = sectionTables(split.sections[at], new Set());
      expect(tables[0]?.layout, w.id).toBe('works');
      expect(tables[0]?.entries.length, w.id).toBe(entry.rows.length);
      const after = split.sections.slice(0, at).some((s) => s.kind === 'people' || s.kind === 'terms');
      expect(after, w.id).toBe(false);
      for (const r of entry.rows) {
        expect(r.length, `${w.id}: ${r[0]}`).toBe((entry.header ?? [1, 2, 3, 4]).length);
        expect(r[1], `${w.id}: ${r[0]}`).toMatch(/^\d{4}(–\d{4})?$/);
      }
      // zbytek kroniky beze změny
      expect(md.replace(/### (Hry série|Hra a rozšíření|Hra|Hlavní díla)\n\n(\|.*\|\n)+\n/, '')).toBe(raw(w.chronicleSlug));
    }
  });
});

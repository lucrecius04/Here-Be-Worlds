import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { sectionTables, splitAppendix } from './appendix-index';
import { actorLinks, firstSentence } from './actor-links';

const charted = worlds.filter((w) => !w.id.startsWith('vzorek'));
const md = (slug: string) => readFileSync(`content/chronicles/${slug}.md`, 'utf8');

describe('klíčoví aktéři jako odkazy na hesla', () => {
  it('první věta výkladu', () => {
    expect(firstSentence('Pán slunečního svitu. Druhá věta.')).toBe('Pán slunečního svitu. Druhá věta');
    expect(firstSentence('Krátce. A tady je druhá, mnohem delší věta, která pokračuje.')).toBe('Krátce. A tady je druhá, mnohem delší věta, která pokračuje');
    expect(firstSentence('x '.repeat(200)).length).toBeLessThanOrEqual(182);
    // řadová číslovka větu nekončí
    expect(firstSentence('Velitel špehů, který ve 3. díle sesadí krále. Druhá věta.')).toBe('Velitel špehů, který ve 3. díle sesadí krále');
  });

  it('aktér složený z kousků dá přesně původní text a každý odkaz vede na existující heslo', () => {
    let links = 0;
    for (const w of charted) {
      const segs = actorLinks(w, md(w.chronicleSlug));
      expect(segs, w.id).not.toBeNull();
      const actors = (w.metadata.keyActors.cs ?? w.metadata.keyActors.en ?? '').split(/\s+·\s+/).filter(Boolean);
      expect(segs!.length, w.id).toBe(actors.length);
      const ids = new Set<string>();
      const used = new Set<string>();
      for (const s of splitAppendix(formatChronicleMarkdown(splitChronicleMarkdown(md(w.chronicleSlug)).appendices)).sections) {
        for (const t of sectionTables(s, used)) for (const e of t.entries) ids.add(e.id);
      }
      segs!.forEach((parts, i) => {
        expect(parts.map((p) => (typeof p === 'string' ? p : p.text)).join(''), w.id).toBe(actors[i]);
        for (const p of parts) {
          if (typeof p === 'string') continue;
          links += 1;
          expect(ids.has(p.id), `${w.id}: ${p.id}`).toBe(true);
          expect(p.note.length, `${w.id}: ${p.term}`).toBeGreaterThan(0);
        }
      });
    }
    // zhruba 160 odkazů ve 43 světech; výrazný pokles znamená, že se rozbilo párování
    expect(links).toBeGreaterThan(130);
  });
});

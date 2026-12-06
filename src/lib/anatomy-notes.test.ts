import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { worlds } from './worlds';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { NARR_ASSIGNMENTS } from './narrative-taxonomy';
import { toolLines } from './anatomy-notes';

describe('Anatomie vyprávění: poznámky u nástrojů', () => {
  it('oddíl 5 každé kroniky má stejně nástrojů jako narrative-tools.json (jinak se poznámky nekreslí)', () => {
    for (const w of worlds.filter((x) => !x.draft && !x.id.startsWith('vzorek'))) {
      const md = fs.readFileSync(`content/chronicles/${w.chronicleSlug ?? w.id}.md`, 'utf8');
      const lines = toolLines(formatChronicleMarkdown(splitChronicleMarkdown(md).analysis));
      expect(lines.size, w.id).toBe((NARR_ASSIGNMENTS[w.id] ?? []).length);
    }
  });
});

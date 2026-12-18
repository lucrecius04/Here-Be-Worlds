import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TRIAD_DISPUTES, disputeTitle } from './triad-disputes';
import newcomer from '../../data/meta/newcomer-notes.json';

describe('spory o zařazení', () => {
  it('každý spor patří k hraničnímu typu světa a má text', () => {
    const list = Object.values(TRIAD_DISPUTES);
    expect(list.length).toBeGreaterThan(0);
    for (const d of list) {
      expect(d.alsoId, d.worldId).not.toBe('');
      expect(d.text.join(' ').length, d.worldId).toBeGreaterThan(200);
      expect(disputeTitle(d)).toMatch(/^Proč ne „.+“\?$|^Proč ne „.+\?“$/);
    }
  });
});

describe('vysvětlivky pro nehráče', () => {
  it('každá vysvětlivka sedí na nadpis ### své eseje', () => {
    for (const [slug, data] of Object.entries(newcomer as Record<string, unknown>)) {
      if (slug.startsWith('_')) continue;
      const md = readFileSync(`content/trails/${slug}.md`, 'utf8');
      const heads = [...md.matchAll(/^### (.+)$/gm)].map((m) => m[1].split(':')[0].trim());
      for (const key of Object.keys((data as { sections: Record<string, string> }).sections)) expect(heads, `${slug}: ${key}`).toContain(key);
      expect(md).toMatch(/^## Úvodem\s*$/m);
    }
  });
});

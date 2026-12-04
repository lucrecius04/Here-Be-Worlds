import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scheduledWorlds, worlds } from './worlds';
import { missingWreckTexts, staleWreckEntries, worldWrecks } from './sea-wrecks';
import { slugifyChronicleHeading } from './chronicle-toc';
import { WORLD_TRIAD_TYPES } from './triad-types';
import legendData from '../../data/meta/sea-legends.json';

// i světy, které čekají na odkrytí: texty vraků a příšer musí být hotové předem
const published = [...worlds.filter((w) => !w.draft), ...scheduledWorlds];

describe('vraky na Moři světů', () => {
  it('každá fundamentální událost publikovaného světa má text a kotvu (data/meta/sea-wrecks.json)', () => {
    expect(missingWreckTexts(published.map((w) => w.id))).toEqual([]);
  });

  it('v sea-wrecks.json nejsou záznamy bez události v Hlubině času', () => {
    expect(staleWreckEntries()).toEqual([]);
  });

  it('kotva vraku vede na nadpis kroniky', () => {
    const bad: string[] = [];
    for (const w of published) {
      const md = readFileSync(join(process.cwd(), 'content/chronicles', `${w.chronicleSlug ?? w.id}.md`), 'utf8');
      const slugs = new Set(
        md
          .split('\n')
          .map((l) => /^#{1,6}\s+(.+)$/.exec(l.trim())?.[1])
          .filter((h): h is string => Boolean(h))
          .map((h) => slugifyChronicleHeading(h.replace(/\*\*/g, '').trim())),
      );
      for (const wr of worldWrecks(w.id)) if (wr.source !== 'atlas' && !slugs.has(wr.anchor)) bad.push(`${w.id}: ${wr.key} → ${wr.anchor}`);
    }
    expect(bad).toEqual([]);
  });

  it('mýtické vraky leží na mýtické lince, ostatní na lince hloubky', () => {
    for (const w of published) for (const wr of worldWrecks(w.id)) expect(wr.myth ? wr.ring === -1 : wr.ring >= 0).toBe(true);
  });
});

describe('příšery na Moři světů', () => {
  const ids = new Set(published.map((w) => w.id));
  // pravidla od 2026-12-04 (majitel): příšera spojuje dva nebo tři světy, svět smí patřit nejvýš ke dvěma příšerám
  it('každá příšera spojuje dva nebo tři publikované světy se společným motivem z Galerie triád', () => {
    for (const l of legendData.legends) {
      expect(l.worlds.length).toBeGreaterThanOrEqual(2);
      expect(l.worlds.length).toBeLessThanOrEqual(3);
      for (const id of l.worlds) {
        expect(ids.has(id)).toBe(true);
        const types = WORLD_TRIAD_TYPES[id] as unknown as Record<string, string>;
        expect(types[l.motif.kind]).toBe(l.motif.type);
        expect((l.parts as Record<string, { cs: string }>)[id]?.cs).toBeTruthy();
      }
    }
  });

  it('žádný svět nepatří k víc než dvěma příšerám', () => {
    const count = new Map<string, number>();
    for (const id of legendData.legends.flatMap((l) => l.worlds)) count.set(id, (count.get(id) ?? 0) + 1);
    for (const [id, n] of count) expect(n, id).toBeLessThanOrEqual(2);
  });
});

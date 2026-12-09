import { describe, expect, it } from 'vitest';
import { scheduledWorlds, worlds } from './worlds';
import { ALL_TRAILS, TRAILS, TRAIL_SLUGS, dailyTrails, trailSlug } from './trails';
import { HIDDEN_WORLDS } from './reveal';
import { readdirSync, readFileSync } from 'node:fs';
import themeTaxonomy from '../../data/meta/theme-taxonomy.json';

// i světy, které čekají na odkrytí: jejich putování musí být hotové předem
const published = new Set([...worlds.filter((w) => !w.draft), ...scheduledWorlds].map((w) => w.id));

describe('tematické stezky', () => {
  it('každý člen je publikovaný svět a stezka má 4–7 světů', () => {
    for (const trail of ALL_TRAILS) {
      for (const id of trail.members) expect(published.has(id), `${trail.id}: ${id}`).toBe(true);
      expect(new Set(trail.members).size).toBe(trail.members.length);
      expect(trail.members.length).toBeGreaterThanOrEqual(4);
      expect(trail.members.length).toBeLessThanOrEqual(7);
    }
  });

  it('témata stezek jsou z taxonomie, dvě až čtyři na stezku', () => {
    const list = Array.isArray(themeTaxonomy) ? themeTaxonomy : (themeTaxonomy as { themes: { slug: string }[] }).themes;
    const slugs = new Set(list.map((t: { slug: string }) => t.slug));
    for (const trail of TRAILS) {
      for (const slug of trail.themes) expect(slugs.has(slug), `${trail.id}: ${slug}`).toBe(true);
      expect(trail.themes.length).toBeGreaterThanOrEqual(2);
      expect(trail.themes.length).toBeLessThanOrEqual(4);
    }
  });

  it('na webu jsou jen putování, jejichž světy jsou všechny zveřejněné', () => {
    for (const trail of ALL_TRAILS) {
      const open = trail.members.every((id) => !HIDDEN_WORLDS.has(id));
      expect(TRAILS.includes(trail), trail.id).toBe(open);
    }
  });

  it('id stezek jsou jedinečná', () => {
    expect(new Set(TRAILS.map((t) => t.id)).size).toBe(TRAILS.length);
  });

  it('každá stezka má vlastní českou adresu a eseje se k nim hlásí', () => {
    for (const trail of ALL_TRAILS) expect(TRAIL_SLUGS[trail.id], trail.id).toBeTruthy();
    expect(new Set(ALL_TRAILS.map((t) => trailSlug(t.id))).size).toBe(ALL_TRAILS.length);
    const dir = new URL('../../content/trails/', import.meta.url);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
      const trail = /^trail:\s*(\S+)/m.exec(readFileSync(new URL(file, dir), 'utf8'))?.[1];
      expect(trail && trailSlug(trail), file).toBe(file.replace(/\.md$/, ''));
    }
  });

  it('stezky dne: tři různé a za pár dní se vystřídají všechny', () => {
    const seen = new Set<string>();
    for (let day = 0; day < Math.ceil(TRAILS.length / 3); day++) {
      const today = dailyTrails(day);
      expect(new Set(today.map((t) => t.id)).size).toBe(3);
      today.forEach((t) => seen.add(t.id));
    }
    expect(seen.size).toBe(TRAILS.length);
  });
});

describe('okruhy putování', () => {
  it('každé putování leží právě v jednom okruhu', async () => {
    const { TRAIL_GROUPS, ALL_TRAILS } = await import('./trails');
    const ids = TRAIL_GROUPS.flatMap((g) => g.trails);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(ALL_TRAILS.map((tr) => tr.id).sort());
  });
});

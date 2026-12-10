import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { worlds, themeTaxonomy } from './worlds';
import { atlasSea, atlasTriadOptions, atlasWorlds, firstYear } from './atlas-facts';
import { filterDefs, matchesExcept, MEMORY_BANDS, readParams, writeParams } from './atlas-filters';
import { WORLD_IMAGES } from './world-images';

const published = worlds.filter((w) => !w.draft);
const themeLabels = Object.fromEntries(themeTaxonomy.map((t) => [t.slug, t.label]));
const defs = filterDefs(themeLabels, atlasTriadOptions);
const facts = atlasWorlds('/', published);

describe('katalog atlasu', () => {
  it('každý svět s obrázkem má náhled pro katalog (python3 scripts/world-thumbs.py)', () => {
    for (const id of Object.keys(WORLD_IMAGES)) {
      expect(existsSync(`public/svety-obrazky/nahled/${id}.jpg`), id).toBe(true);
      expect(existsSync(`public/svety-obrazky/nahled/maska/${id}.png`), id).toBe(true);
    }
  });

  it('každý publikovaný svět má typ hříchu a dilematu, rok prvního dílu a ostrov na Moři', () => {
    const sea = atlasSea(published);
    for (const w of published) {
      const f = facts[w.id];
      expect(f.sin, w.id).not.toBeNull();
      expect(f.dilemma, w.id).not.toBeNull();
      expect(f.year, w.id).toBeGreaterThan(1970);
      expect(sea.islands.some((i) => i.id === w.id), w.id).toBe(true);
    }
    expect(firstYear('od 1987')).toBe(1987);
    expect(firstYear('1998–2023')).toBe(1998);
  });

  it('pásma paměti světa pokryjí každý svět právě jednou', () => {
    for (const w of published) {
      const hits = MEMORY_BANDS.filter((b) => b.test(facts[w.id]));
      expect(hits.length, w.id).toBe(1);
    }
  });

  it('hodnoty filtrů jsou krátké a v rámci filtru jedinečné', () => {
    const params = defs.map((d) => d.param);
    expect(new Set(params).size).toBe(params.length);
    for (const d of defs) {
      const values = d.options.map((o) => o.value);
      expect(new Set(values).size, d.key).toBe(values.length);
      for (const v of values) expect(v, d.key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('každá možnost filtru (kromě nálad a pásem) najde aspoň jeden svět', () => {
    for (const d of defs) {
      if (d.key === 'atmosphere' || d.key === 'decade' || d.key === 'theme' || d.key === 'narration') continue;
      for (const o of d.options) {
        const n = published.filter((w) => matchesExcept(w, facts[w.id], { [d.key]: o.value }, defs)).length;
        expect(n, `${d.key}=${o.value}`).toBeGreaterThan(0);
      }
    }
  });

  it('výběr se zapíše do adresy a zpět beze změny, staré ?theme= a ?trail= platí', () => {
    const state = { query: 'boha', chapter: 'horror', filters: { theme: 'gods', sin: 'zadrzeny-konec', memory: 'hloubeji' }, sort: 'rok' as const, view: 'rejstrik' as const };
    const url = writeParams(state, defs);
    expect(url).toContain('tema=gods');
    expect(url).toContain('hrich=zadrzeny-konec');
    const back = readParams(url, defs, ['horror', 'fantasy']);
    expect(back).toEqual(state);
    expect(readParams('?theme=gods', defs, []).filters.theme).toBe('gods');
    expect(readParams('?trail=gods-burden', defs, []).filters.trail).toBe('bohove-jako-bremeno');
    expect(readParams('?hrich=neexistuje&razeni=nic', defs, []).filters.sin).toBeUndefined();
  });
});

describe('vstupy otázkou a ořezané světy (2026-12-11)', () => {
  it('každá otázka míří na existující možnost filtru a najde aspoň dva světy', async () => {
    const { ATLAS_QUESTIONS } = await import('./atlas-questions');
    for (const q of ATLAS_QUESTIONS) {
      for (const [key, value] of Object.entries(q.filters)) {
        const def = defs.find((d) => d.key === key);
        expect(def, `${q.id}: ${key}`).toBeTruthy();
        expect(def!.options.some((o) => o.value === value), `${q.id}: ${key}=${value}`).toBe(true);
      }
      const hits = published.filter((w) => matchesExcept(w, facts[w.id], q.filters, defs));
      expect(hits.length, q.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('ořezaný svět filtruje a hledá stejně jako celý', async () => {
    const { atlasSlimWorld } = await import('./atlas-facts');
    const { createWorldIndex, searchWorldIds } = await import('./search');
    const slim = published.map(atlasSlimWorld);
    for (const def of defs) {
      for (const o of def.options) {
        const a = published.filter((w) => def.test(w, facts[w.id], o.value)).map((w) => w.id);
        const b = slim.filter((w) => def.test(w, facts[w.id], o.value)).map((w) => w.id);
        expect(b, `${def.key}=${o.value}`).toEqual(a);
      }
    }
    const full = createWorldIndex(published);
    const cut = createWorldIndex(slim);
    for (const q of ['bůh', 'oheň', 'Rapture', 'kyberpunk', 'mrtví']) {
      expect([...searchWorldIds(cut, q)].sort(), q).toEqual([...searchWorldIds(full, q)].sort());
    }
    expect(JSON.stringify(slim).length).toBeLessThan(JSON.stringify(published).length * 0.6);
  });

  it('každý svět má tři nejbližší příbuzné', () => {
    for (const w of published) expect(facts[w.id].kin.length, w.id).toBe(3);
  });
});

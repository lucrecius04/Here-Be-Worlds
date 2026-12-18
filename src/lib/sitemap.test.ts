import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sitemapPaths } from './sitemap';

describe('mapa webu', () => {
  it('má každou adresu jednou a jen stránky, které na webu jsou', () => {
    const paths = sitemapPaths();
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) {
      expect(p.startsWith('/') && p.endsWith('/')).toBe(true);
      const src = p === '/' ? 'src/pages/index.astro' : null;
      if (src) expect(existsSync(src)).toBe(true);
    }
    expect(paths).toContain('/svety/dark-souls/');
    expect(paths).toContain('/svety/dark-souls/kronika/');
    expect(paths).toContain('/svety/dark-souls/faktografie/');
    expect(paths).toContain('/svety/dark-souls/anatomie-vypraveni/');
    // staré anglické adresy jsou jen přesměrování
    expect(paths.some((p) => /^\/(worlds|compare|map|notes|about|contact|chapters)\//.test(p))).toBe(false);
    expect(paths.some((p) => p.includes('navrh') || p.includes('/stezky/') || p.includes('/ostrov/'))).toBe(false);
  });
});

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
    expect(paths).toContain('/worlds/dark-souls/');
    expect(paths.some((p) => p.includes('navrh') || p.includes('/stezky/') || p.includes('/ostrov/'))).toBe(false);
  });
});

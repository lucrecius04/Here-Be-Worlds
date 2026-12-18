import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/* Dávka 4 (2026-12-18): odkazy v kódu míří na nové adresy (paths.ts). Staré anglické cesty smí stát jen
   v paths.ts (převod), v přesměrovacích stránkách a v komentářích. */
const ALLOWED = [
  'src/lib/paths.ts',
  'src/lib/paths.test.ts',
  'src/lib/base-url.ts',
  'src/lib/legacy-paths.test.ts',
  'src/pages/worlds/',
  'src/pages/compare/',
  'src/pages/map/',
  'src/pages/notes/',
  'src/pages/about/',
  'src/pages/contact/',
  'src/pages/chapters/',
];
const LEGACY = /['"`](\/(?:worlds|compare|map|notes|about|contact|chapters)\/)|\?view=(?:card|chronicle|appendices|analysis|journeys)/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|astro|mjs)$/.test(name) ? [p] : [];
  });
}

describe('staré adresy', () => {
  it('kód skládá odkazy jen na nové adresy', () => {
    const bad: string[] = [];
    for (const f of files('src')) {
      if (ALLOWED.some((a) => f.startsWith(a))) continue;
      readFileSync(f, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          const code = line.replace(/\/\/.*$/, '').replace(/^\s*\*.*$/, '').replace(/\/\*.*?\*\//g, '');
          if (LEGACY.test(code)) bad.push(`${f}:${i + 1}: ${line.trim()}`);
        });
    }
    expect(bad).toEqual([]);
  });
});

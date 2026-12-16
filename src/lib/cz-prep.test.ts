import { describe, expect, it } from 'vitest';
import { fixZ, zPrepCs } from './cz-prep';

describe('z / ze před číslem', () => {
  it('podle čtení čísla', () => {
    const ze = [2, 3, 4, 6, 7, 12, 17, 22, 43, 70, 78, 100, 120, 200, 700, 2000, 4208, 7000, 2_000_000];
    const z = [1, 5, 8, 9, 10, 11, 15, 18, 19, 50, 85, 500, 800, 1000, 1500, 10000, 1_000_000];
    for (const n of ze) expect(zPrepCs(n), String(n)).toBe('ze');
    for (const n of z) expect(zPrepCs(n), String(n)).toBe('z');
  });

  it('v hotovém textu', () => {
    expect(fixZ('3 z 7 světů')).toBe('3 ze 7 světů');
    expect(fixZ('948 let z 4 208 let')).toBe('948 let ze 4 208 let');
    expect(fixZ('Má 2 z 5:')).toBe('Má 2 z 5:');
    expect(fixZ('Z 2 putování')).toBe('Ze 2 putování');
    expect(fixZ('cesta z města')).toBe('cesta z města');
  });
});

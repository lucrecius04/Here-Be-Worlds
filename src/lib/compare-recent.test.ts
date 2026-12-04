import { describe, expect, it } from 'vitest';
import { mergeRecent, sanitizeRecent } from './compare-recent';

describe('naposledy srovnávané', () => {
  it('přidá sestavu na začátek a drží nejvýš pět', () => {
    let list: string[][] = [];
    for (let k = 0; k < 7; k += 1) list = mergeRecent(list, [`a${k}`, `b${k}`]);
    expect(list).toHaveLength(5);
    expect(list[0]).toEqual(['a6', 'b6']);
    expect(list[4]).toEqual(['a2', 'b2']);
  });

  it('stejnou sestavu v jiném pořadí nezdvojí, jen ji posune nahoru', () => {
    const list = mergeRecent(mergeRecent(mergeRecent([], ['x', 'y']), ['p', 'q']), ['y', 'x']);
    expect(list).toEqual([
      ['y', 'x'],
      ['p', 'q'],
    ]);
  });

  it('jeden svět neuloží a poškozená data zahodí', () => {
    expect(mergeRecent([['a', 'b']], ['c'])).toEqual([['a', 'b']]);
    expect(sanitizeRecent('nesmysl')).toEqual([]);
    expect(sanitizeRecent([['a'], [1, 2], ['a', 'b'], null])).toEqual([['a', 'b']]);
  });
});

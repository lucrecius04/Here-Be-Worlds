import { describe, expect, it } from 'vitest';
import { worldCardSvg, wrap } from './world-card-image';

const data = {
  tab: 'Temná fantasy',
  hue: '#9a6a00',
  title: 'Dark Souls',
  chronicle: 'Kronika Popela',
  core: 'Svět, v němž stárne i oheň – a každé hrdinství jen prodlužuje umírání.',
  axesLabel: 'Profil světa',
  axes: [1, 2, 3, 4, 5].map((value) => ({ left: 'A & B', right: 'C', value })),
  monster: { kicker: 'Příšera', name: 'Drak <ohnivý>', motif: 'Ústřední dilema: Udržet, nebo nechat skončit' },
  url: 'example.org/worlds/dark-souls/',
};

describe('karta světa jako obrázek', () => {
  it('zalomí jádro a nepřeteče počet řádků', () => {
    const lines = wrap('slovo '.repeat(60), 40, 4);
    expect(lines).toHaveLength(4);
    expect(lines.every((l) => l.length <= 40)).toBe(true);
    expect(lines[3].endsWith('…')).toBe(true);
    expect(wrap('krátké jádro', 40, 4)).toEqual(['krátké jádro']);
  });

  it('skládá platné SVG s ošetřeným textem a pěti souřadnicemi', () => {
    const svg = worldCardSvg(data);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('Dark Souls');
    expect(svg).toContain('A &amp; B');
    expect(svg).toContain('Drak &lt;ohnivý&gt;');
    expect(svg).not.toContain('<ohnivý>');
    // v každém řádku souřadnic jeden dílek v barvě archetypu
    expect(svg.match(/height="9" fill="#9a6a00"/g)).toHaveLength(5);
    expect(new DOMParserLike(svg).balanced).toBe(true);
  });
});

/** Hrubá kontrola párovosti značek (bez DOM v testech). */
class DOMParserLike {
  balanced: boolean;
  constructor(xml: string) {
    const stack: string[] = [];
    let ok = true;
    for (const m of xml.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
      const [, close, name, self] = m;
      if (self) continue;
      if (close) ok = ok && stack.pop() === name;
      else stack.push(name);
    }
    this.balanced = ok && stack.length === 0;
  }
}

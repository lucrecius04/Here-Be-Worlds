import { describe, expect, it } from 'vitest';
import { compareCardSvg, type CompareCardData } from './compare-card';

const a = { name: 'Baldur\'s Gate & <Tiefling>', hue: '#1A9389' };
const b = { name: 'Assassin\'s Creed', hue: '#B74A9D' };
const c = { name: 'DOOM', hue: '#5F9205' };
const pair = { a, b, level: 3, levelWord: 'Spříznění', gap: 1.15 };

const two: CompareCardData = {
  kicker: 'Srovnání světů',
  worlds: [a, b],
  pair,
  reading: 'Podobou spříznění, povahou cizí.',
  url: 'example.org/compare/?w=a,b',
  halves: ['Podoba', 'Povaha'].map((label) => ({
    label,
    level: 3,
    levelWord: 'Spříznění',
    pillars: [
      { label: 'Témata', strength: 'Strong' as const, strengthWord: 'silná shoda', evidence: 'Víra · Moc' },
      { label: 'Triáda', strength: 'None' as const, strengthWord: 'bez shody', evidence: 'jiný hřích', muted: true },
      { label: 'Poetika', strength: 'Faint' as const, strengthWord: 'slabá shoda', evidence: '' },
    ],
  })),
};

describe('karta srovnání', () => {
  it('je platné SVG 1200 × 630 se zapsanými zvláštními znaky', () => {
    const svg = compareCardSvg(two);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('viewBox="0 0 1200 630"');
    expect(svg).toContain('&amp; &lt;Tiefling&gt;');
    expect(svg).not.toContain('<Tiefling>');
  });

  it('nikde nevyjde prázdná ani nečíselná hodnota', () => {
    const three: CompareCardData = {
      ...two,
      worlds: [a, b, c],
      halves: undefined,
      pairs: [
        { ...pair, active: true },
        { a: b, b: c, level: 1, levelWord: 'Cizí', gap: 2.3 },
        { a, b: c, level: 5, levelWord: 'Sourozenci', gap: 0.45 },
      ],
      pairsTitle: 'Dvojice',
    };
    for (const svg of [compareCardSvg(two), compareCardSvg(three)]) {
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
});

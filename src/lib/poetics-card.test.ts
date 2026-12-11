import { describe, expect, it } from 'vitest';
import { poeticsCardSvg } from './poetics-card';

describe('karta poetiky světa', () => {
  it('složí SVG se jménem, kruhy a nástroji', () => {
    const svg = poeticsCardSvg({
      kicker: 'Poetika světa',
      world: 'Hades & <test>',
      archetype: 'Fantasy',
      hue: '#E5BE7E',
      counts: [1, 1, 0, 0, 1, 0],
      own: 3,
      groups: [{ ring: 'Slovo a stavba', tools: [{ title: 'Kontextuální databáze dialogů', tech: 'Postavy a rozhovory' }] }],
      url: 'https://example.org/poetika-svetu/?svet=hades',
    });
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('Hades &amp; &lt;test&gt;');
    expect(svg).toContain('Kontextuální databáze dialogů');
    expect((svg.match(/A \d+ \d+ 0 0 1/g) ?? []).length).toBe(6);
  });
});

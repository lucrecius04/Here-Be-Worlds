import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { AXIS_KEYS } from './axes';
import { partialImprintNeighbors, rankByImprint } from './imprint';
import { axisPairs, byStrength, coordinateGlance, edgeScore, strengthOf, youFromParam, youToParam } from './coordinate-map';

const published = worlds.filter((w) => !w.draft);

describe('Mapa souřadnic', () => {
  it('deset dvojic, počty v políčkách dají všechny světy', () => {
    const pairs = axisPairs(published);
    expect(pairs).toHaveLength(10);
    for (const p of pairs) {
      expect(p.counts.flat().reduce((s, n) => s + n, 0)).toBe(published.length);
      expect(Math.abs(p.r)).toBeLessThanOrEqual(1);
      expect(p.strength).toBe(strengthOf(p.r));
    }
  });

  it('řada od nejsilnější souvislosti', () => {
    const ranked = byStrength(axisPairs(published));
    for (let k = 1; k < ranked.length; k++) expect(Math.abs(ranked[k - 1].r)).toBeGreaterThanOrEqual(Math.abs(ranked[k].r));
  });

  it('v kostce: kraj, střed a prázdné póly sedí na data', () => {
    const g = coordinateGlance(published);
    expect(g.worlds).toBe(published.length);
    const max = Math.max(...published.map(edgeScore));
    const min = Math.min(...published.map(edgeScore));
    for (const id of g.edge) expect(edgeScore(published.find((w) => w.id === id)!)).toBe(max);
    for (const id of g.centre) expect(edgeScore(published.find((w) => w.id === id)!)).toBe(min);
    for (const { key, side } of g.emptyPoles)
      expect(published.some((w) => w.axes[key].value === (side === 'left' ? 1 : 5))).toBe(false);
  });

  it('profil čtenáře v adrese tam i zpět', () => {
    const you = [3, null, 4, null, 2];
    expect(youToParam(you)).toBe('3x4x2');
    expect(youFromParam('3x4x2')).toEqual(you);
    expect(youFromParam('39')).toEqual(AXIS_KEYS.map(() => null));
    expect(youToParam(AXIS_KEYS.map(() => null))).toBe('');
  });

  it('úplný profil dá stejné pořadí jako kompas', () => {
    const values = { hopeDespair: 4, knownUnknown: 5, intimateEpic: 2, moralClarityAmbiguity: 4, realismMetaphysical: 5 };
    const full = partialImprintNeighbors(AXIS_KEYS.map((k) => values[k]), published);
    const ranked = rankByImprint(values, published);
    expect(full.nearest.map((h) => h.world.id)).toEqual(ranked.slice(0, 2).map((h) => h.world.id));
  });
});

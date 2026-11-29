import { describe, expect, it } from 'vitest';
import { kinPublished as worlds } from './kin-worlds';
import { CLIMATES, LANDMARKS, LENSES, WATER_WORDS, isLens, climateOf, landmarkOf, FOG_SPAN, FOG_WORDS, REEF_COUNT, REEF_WORDS, COMPASS_DEVIATION, COMPASS_WORDS } from './sea-signs';
import { islandShape, WATER_OFFSETS } from './sea-chart';
import { atmosphereOptions, sourceOfPowerOptions } from '../../data/meta/field-options';

describe('znaky Mapy známých světů', () => {
  it('každá nálada z filtrů má právě jedno podnebí', () => {
    for (const mood of atmosphereOptions) {
      expect(CLIMATES.filter((c) => c.moods.includes(mood.en)), mood.en).toHaveLength(1);
    }
  });

  it('každý původ moci z filtrů má dominantu', () => {
    for (const power of sourceOfPowerOptions) expect(landmarkOf(power.en), power.en).not.toBeNull();
    expect(new Set(LANDMARKS.map((l) => l.power)).size).toBe(LANDMARKS.length);
  });

  it('každý publikovaný svět dostane podnebí i dominantu', () => {
    for (const w of worlds) {
      expect(climateOf(w.metadata.atmosphere.en), `${w.id}: ${w.metadata.atmosphere.en}`).not.toBeNull();
      expect(landmarkOf(w.metadata.sourceOfPower.en), `${w.id}: ${w.metadata.sourceOfPower.en}`).not.toBeNull();
    }
  });

  it('stupnice 1–5 mají pět hodnot a rostou', () => {
    for (const scale of [FOG_SPAN, REEF_COUNT, COMPASS_DEVIATION]) {
      expect(scale).toHaveLength(5);
      for (let k = 1; k < 5; k += 1) expect(scale[k]).toBeGreaterThan(scale[k - 1]);
    }
    for (const words of [FOG_WORDS, REEF_WORDS, COMPASS_WORDS]) expect(words).toHaveLength(5);
  });

  it('pohledy: sedm různých, první je čistá mapa, každý má název a otázku v obou jazycích', () => {
    expect(LENSES.map((l) => l.id)).toEqual(['mapa', 'pocasi', 'moc', 'tajemstvi', 'vody', 'kompas', 'proudy']);
    for (const l of LENSES) {
      expect(l.label.cs && l.label.en && l.question.cs && l.question.en, l.id).toBeTruthy();
      expect(isLens(l.id)).toBe(true);
    }
    expect(isLens('uskali')).toBe(false);
    expect(isLens(null)).toBe(false);
  });

  it('pohled Vody: pět stupňů a u každého ostrova stejné tři linky bez ohledu na paměť světa', () => {
    expect(WATER_WORDS).toHaveLength(5);
    const shallow = islandShape('a', 100, 100, 20, false, { depth: 0 });
    const deep = islandShape('b', 100, 100, 20, true, { depth: 10, myth: true });
    expect(shallow.waters).toHaveLength(WATER_OFFSETS.length);
    expect(deep.waters).toHaveLength(WATER_OFFSETS.length);
  });
});

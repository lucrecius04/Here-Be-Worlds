import { describe, expect, it } from 'vitest';
import { kinPublished as worlds } from './kin-worlds';
import { CLIMATES, LANDMARKS, climateOf, landmarkOf, FOG_SPAN, FOG_WORDS, REEF_COUNT, REEF_WORDS, COMPASS_DEVIATION, COMPASS_WORDS } from './sea-signs';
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
});

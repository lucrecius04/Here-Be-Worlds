import { describe, expect, it } from 'vitest';
import { liteVoyage, scriptFiles, seaIntro, seaVoyages } from './sea-voyages';

describe('plavby Moře: scénáře se stahují až po vyplutí', () => {
  const voyages = seaVoyages('/zaklad');
  const files = new Map(scriptFiles().map((f) => [f.file, f.script]));

  it('každá plavba na stránce má svůj soubor se scénářem a stejnými ostrovy', () => {
    for (const v of voyages) {
      const lite = liteVoyage(v, '/zaklad');
      expect('script' in lite, v.slug).toBe(false);
      if (v.script) {
        expect(lite.scriptUrl).toBe(`/zaklad/more-svetu/plavby/${v.slug}.json`);
        expect(files.get(v.slug)?.stops).toEqual(v.stops);
      }
      if (v.draft) expect(files.has(`navrh-${v.slug}`), v.slug).toBe(true);
    }
  });

  it('úvodní plavba má soubor', () => {
    const intro = seaIntro();
    expect(intro).not.toBeNull();
    expect(files.has(intro!.slug)).toBe(true);
  });
});

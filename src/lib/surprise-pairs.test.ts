import { describe, expect, it } from 'vitest';
import { kinCharted } from './kin-worlds';
import { SURPRISE_PAIRS, isSurprising, surprisingCount } from './surprise-pairs';

describe('překvapivé dvojice', () => {
  const byId = new Map(kinCharted.map((w) => [w.id, w]));

  it('každá dvojice platí podle indexu příbuznosti: jiný archetyp, podobou cizí nebo vzdálení, povahou blízcí', () => {
    for (const p of SURPRISE_PAIRS) {
      const a = byId.get(p.a);
      const b = byId.get(p.b);
      expect(a, p.a).toBeTruthy();
      expect(b, p.b).toBeTruthy();
      expect(isSurprising(a!, b!), `${p.a} × ${p.b}`).toBe(true);
    }
  });

  it('každý svět je nejvýš v jedné dvojici a dvojic je sudý počet (dvě čtveřice)', () => {
    const ids = SURPRISE_PAIRS.flatMap((p) => [p.a, p.b]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(SURPRISE_PAIRS.length % 4).toBe(0);
  });

  it('titulek a text mají délku podle zadání a text jmenuje obě hry', () => {
    for (const p of SURPRISE_PAIRS) {
      const words = p.text.cs.split(/\s+/).length;
      expect(words, p.title.cs).toBeGreaterThanOrEqual(35);
      expect(words, p.title.cs).toBeLessThanOrEqual(58);
      expect(p.title.cs.split(/\s+/).length, p.title.cs).toBeLessThanOrEqual(6);
      expect(p.text.cs, p.title.cs).not.toMatch(/ – |nýbrž|navíc|\bpt(á|ají) se\b|\bobě hry\b|\boba světy\b/i);
    }
  });

  it('takových dvojic je v atlasu víc, než ukazuje titulní strana', () => {
    expect(surprisingCount()).toBeGreaterThan(SURPRISE_PAIRS.length);
  });
});

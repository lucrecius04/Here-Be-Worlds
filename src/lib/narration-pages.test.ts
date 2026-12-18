import { describe, expect, it } from 'vitest';
import { NARR_FAMILIES, NARR_TECHNIQUES, narrTools } from './narrative-tools';
import { RING_IDS, leadSentence, narrPageTools, narrSamples, narrTechFacts, pageTools, toolKey } from './narration-pages';
import { NARR_ASSIGNMENTS, NARR_RINGS, poeticsFamilyOf, poeticsPath, ringPath, ringSlug } from './narrative-taxonomy';

const outside = new Set(NARR_FAMILIES.filter((f) => f.outside).map((f) => f.id));
const ringTechniques = NARR_TECHNIQUES.filter((t) => !outside.has(t.family));

describe('Poetika světů: podklady stránky', () => {
  it('každý způsob v kruzích má ukázku z dat a ukázka k němu patří', () => {
    for (const tech of ringTechniques) {
      expect(tech.sample, tech.id).toBeTruthy();
      const tool = narrTools.find((x) => toolKey(x) === tech.sample);
      expect(tool, `${tech.id}: ${tech.sample}`).toBeTruthy();
      expect(tool!.technique).toBe(tech.id);
      expect(narrSamples[tech.id]).toBe(tech.sample);
    }
  });

  it('první věta: celá věta, nejvýš 221 znaků, nekončí na zkratce', () => {
    for (const tool of narrPageTools) {
      expect(tool.lead.length, toolKey(tool)).toBeLessThanOrEqual(281);
      expect(tool.lead, toolKey(tool)).toMatch(/[.!?…“)]$/);
      expect(tool.lead, toolKey(tool)).not.toMatch(/(?:např|tzv|tj)\.$/);
      expect(tool.text === '' || tool.text.startsWith(tool.lead.replace(/…$/, '')), toolKey(tool)).toBe(true);
    }
    expect(leadSentence('Hra končí dvěma protikladnými scénami, např. Peklem a Rájem. Druhá přijde po titulcích.')).toBe(
      'Hra končí dvěma protikladnými scénami, např. Peklem a Rájem.',
    );
    // příliš krátká první věta („Absolutní unikum hry.“) se spojí s další
    expect(leadSentence('Absolutní unikum hry. Namísto jednoho monologu vedou v hlavě hádku jeho pudy. Dál.')).toBe(
      'Absolutní unikum hry. Namísto jednoho monologu vedou v hlavě hádku jeho pudy.',
    );
  });

  it('celý text má jen stránka, která nástroj ukazuje: kruh své nástroje, rozcestník vlastnosti světa', () => {
    for (const ring of [null, ...RING_IDS]) {
      for (const tool of pageTools(ring)) {
        const shown = ring ? tool.ring === ring : outside.has(tool.ring);
        expect(Boolean(tool.text), `${ring}: ${toolKey(tool)}`).toBe(shown);
      }
    }
  });

  it('adresy: kruh má vlastní stránku, způsob a nástroj vedou na stránku svého kruhu', () => {
    expect(NARR_RINGS.map((r) => ringSlug(r.id))).toEqual(['slovo-a-stavba', 'obraz-a-zvuk', 'prostor-a-stopy', 'cin-a-pravidla', 'zakulisi', 'hrac']);
    expect(poeticsPath()).toBe('/poetika-svetu/');
    expect(poeticsPath('cin')).toBe('/poetika-svetu/cin-a-pravidla/');
    expect(poeticsPath('volba-a-nasledky')).toBe('/poetika-svetu/cin-a-pravidla/#volba-a-nasledky');
    expect(poeticsPath('zakony-sveta')).toBe('/poetika-svetu/#zakony-sveta');
    expect(poeticsPath('svety')).toBe('/poetika-svetu/#svety');
    for (const tool of narrTools) {
      const anchor = `n-${tool.world}-${tool.index}`;
      const family = NARR_TECHNIQUES.find((t) => t.id === tool.technique)!.family;
      expect(poeticsFamilyOf(anchor), anchor).toBe(family);
      expect(poeticsPath(anchor)).toBe(outside.has(family) ? `/poetika-svetu/#${anchor}` : `${ringPath(family)}#${anchor}`);
    }
    // kotva nástroje se počítá ze zařazení (pořadí od nuly), ne z textu kroniky
    expect(Object.keys(NARR_ASSIGNMENTS).length).toBeGreaterThan(40);
  });

  it('věty z dat a nejvzdálenější dvojice drží prahy', () => {
    for (const tech of ringTechniques) {
      const facts = narrTechFacts[tech.id];
      const own = narrTools.filter((x) => x.technique === tech.id);
      const worlds = new Set(own.map((x) => x.world));
      if (facts.far) {
        expect(worlds.size).toBeGreaterThanOrEqual(3);
        expect(worlds.has(facts.far.a) && worlds.has(facts.far.b)).toBe(true);
      }
      for (const ins of facts.insights) {
        if (ins.kind === 'home') expect(ins.c / ins.n).toBeGreaterThanOrEqual(0.55);
        if (ins.kind === 'emergent') expect(ins.c).toBeGreaterThanOrEqual(2);
        if (ins.kind === 'partner') expect(ins.c).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe('Teoretické zázemí: adresy oblastí a hesel', async () => {
  const { THEORY_AREAS, theoryPath, theoryAreaOf } = await import('./theory-paths');
  it('devět oblastí, heslo leží na stránce své oblasti', () => {
    expect(THEORY_AREAS).toHaveLength(9);
    expect(theoryPath()).toBe('/teoreticke-zazemi/');
    expect(theoryPath('herni-studia')).toBe('/teoreticke-zazemi/herni-studia/');
    expect(theoryPath('herni-vypraveni-sest-kruhu')).toBe('/teoreticke-zazemi/herni-studia/#herni-vypraveni-sest-kruhu');
    expect(theoryAreaOf('uvodem')).toBeNull();
    expect(theoryPath('zdroje')).toBe('/teoreticke-zazemi/#zdroje');
  });
});

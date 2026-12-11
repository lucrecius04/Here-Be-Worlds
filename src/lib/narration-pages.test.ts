import { describe, expect, it } from 'vitest';
import { NARR_FAMILIES, NARR_TECHNIQUES, narrTools } from './narrative-tools';
import { RING_IDS, leadSentence, narrPageTools, narrSamples, narrTechFacts, ringTexts, toolKey } from './narration-pages';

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
      expect(tool.lead.length, toolKey(tool)).toBeLessThanOrEqual(221);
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

  it('celý text je ve stránce jen u ukázek a vlastností světa, ostatní se stáhnou po kruzích', () => {
    const samples = new Set(Object.values(narrSamples));
    const loaded = Object.assign({}, ...RING_IDS.map((id) => ringTexts(id))) as Record<string, string>;
    for (const tool of narrPageTools) {
      const inline = outside.has(tool.ring) || samples.has(toolKey(tool));
      expect(Boolean(tool.text), toolKey(tool)).toBe(inline);
      if (!outside.has(tool.ring)) expect(loaded[`n-${tool.world}-${tool.index}`], toolKey(tool)).toBeTruthy();
    }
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

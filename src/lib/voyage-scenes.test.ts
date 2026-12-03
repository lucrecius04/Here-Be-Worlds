import { describe, expect, it } from 'vitest';
import { INTRO_VOYAGE, VOYAGES, buildScript, essaySections, plainEssay, spoilerText, words } from './voyage-scenes';
import { essayFor } from './trail-pages';
import { TRAILS } from './trails';
import { LENSES, LENS_HUES } from './sea-signs';
import themeTaxonomy from '../../data/meta/theme-taxonomy.json';
import { worldWrecks } from './sea-wrecks';
import { worlds } from './worlds';
import seaLegends from '../../data/meta/sea-legends.json';

const LENS_IDS = new Set(LENSES.map((l) => l.id));
const THEMES = new Set((themeTaxonomy.themes as Array<{ slug: string }>).map((t) => t.slug));
const MAX_WORDS = 100;
const LEGENDS = new Map((seaLegends.legends as Array<{ id: string; approved?: boolean; worlds: string[] }>).map((l) => [l.id, l]));

describe('plavby ve scénách', () => {
  it('aspoň jeden scénář existuje', () => {
    expect(Object.keys(VOYAGES).length).toBeGreaterThan(0);
  });

  for (const [trailId, v] of Object.entries(VOYAGES)) {
    describe(trailId, () => {
      const trail = TRAILS.find((t) => t.id === trailId);
      const essay = essayFor(trailId);
      const md = essay?.markdown ?? '';
      const plain = plainEssay(md);
      const spoilers = spoilerText(md);
      const script = buildScript(v);

      it('patří k putování se schválenou esejí a slug sedí', () => {
        expect(trail).toBeTruthy();
        expect(essay?.approved).toBe(true);
        expect(essay?.slug).toBe(v.slug);
      });

      it('citace jsou v eseji doslova, celými větami a ne ze spoilerů', () => {
        const quotes = v.scenes.flatMap((s) => [s.quote, s.motto?.text, ...(s.steps ?? []).map((st) => st.quote)]).filter((q): q is string => Boolean(q));
        expect(quotes.length).toBeGreaterThan(5);
        for (const q of quotes) {
          const p = plainEssay(q);
          expect(plain, q).toContain(p);
          expect(spoilers.includes(p), `ze spoileru: ${q}`).toBe(false);
          expect(/^[„"A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/.test(p), `začátek věty: ${q}`).toBe(true);
          expect(/[.!?…“"]$/.test(p), `konec věty: ${q}`).toBe(true);
        }
      });

      it('výklad má nejvýš 100 slov na scénu nebo krok', () => {
        for (const page of script.pages) expect(words(page.text), page.text.slice(0, 60)).toBeLessThanOrEqual(MAX_WORDS);
      });

      it('ostrovy jdou v pořadí oddílů eseje a pokryjí celé putování', () => {
        expect([...script.stops].sort()).toEqual([...(trail?.members ?? [])].sort());
        const sections = essaySections(md);
        const order = script.stops.map((id) => {
          const scene = v.scenes.find((s) => s.kind === 'island' && s.world === id)!;
          return sections.indexOf(scene.section ?? '');
        });
        expect(order.every((k) => k >= 0)).toBe(true);
        expect([...order].sort((a, b) => a - b)).toEqual(order);
      });

      it('oddíly, pohledy, proudy, vraky a tváře existují', () => {
        const sections = new Set(essaySections(md).concat(['Úvodem']));
        for (const s of v.scenes) {
          expect(sections.has(s.section ?? ''), s.section).toBe(true);
          if (s.lens) expect(LENS_IDS.has(s.lens), s.lens).toBe(true);
          for (const slug of [s.flow, s.sailFlow]) if (slug) expect(THEMES.has(slug), slug).toBe(true);
          for (const id of s.lensWorlds ?? []) expect(script.stops).toContain(id);
          if (s.wreck) expect(worldWrecks(s.world!).map((w) => w.title)).toContain(s.wreck);
          if (s.motto?.world) expect(script.stops).toContain(s.motto.world);
          if (s.legend) {
            // příšera: schválená legenda, pohled Příšery a ostrovy scény z její trojice
            const l = LEGENDS.get(s.legend);
            expect(l?.approved, s.legend).toBe(true);
            expect(s.lens).toBe('prisery');
            for (const id of s.lensWorlds ?? []) expect(l?.worlds).toContain(id);
          }
        }
        for (const f of v.faces ?? []) for (const id of f.worlds) expect(script.stops).toContain(id);
        // každá tvář má svou barvu (tvar0, tvar1, …)
        (v.faces ?? []).forEach((_, k) => expect(LENS_HUES[`tvar${k}`], `tvar${k}`).toBeTruthy());
        // pořadí důkazu podle souřadnice: všechny ostrovy scény, každý jednou
        for (const page of script.pages) if (page.order) expect([...page.order].sort()).toEqual([...page.lensWorlds].sort());
      });
    });
  }
});

describe('úvodní plavba Jak plout po Moři', () => {
  const v = INTRO_VOYAGE;
  const script = buildScript(v);
  const published = new Set(worlds.filter((w) => !w.draft).map((w) => w.id));

  it('je schválená, bez citací a eseje, s vyplutím a přistáním', () => {
    expect(v.approved).toBe(true);
    expect(v.scenes[0].kind).toBe('prolog');
    expect(v.scenes[v.scenes.length - 1].kind).toBe('epilog');
    for (const s of v.scenes) {
      expect(s.quote, s.title).toBeUndefined();
      expect(s.section, s.title).toBeUndefined();
    }
  });

  it('ostrovy jsou zveřejněné a výklad má nejvýš 100 slov', () => {
    expect(script.stops.length).toBeGreaterThanOrEqual(3);
    for (const id of script.stops) expect(published.has(id), id).toBe(true);
    for (const page of script.pages) expect(words(page.text), page.text.slice(0, 60)).toBeLessThanOrEqual(MAX_WORDS);
  });

  it('pohledy, vraky a příšery existují', () => {
    for (const s of v.scenes) {
      if (s.lens) expect(LENS_IDS.has(s.lens), s.lens).toBe(true);
      for (const id of s.lensWorlds ?? []) expect(script.stops).toContain(id);
      if (s.wreck) expect(worldWrecks(s.world!).map((w) => w.title)).toContain(s.wreck);
      if (s.legend) {
        const l = LEGENDS.get(s.legend);
        expect(l?.approved, s.legend).toBe(true);
        expect(s.lens).toBe('prisery');
        expect(l?.worlds).toContain(s.world);
      }
    }
  });
});

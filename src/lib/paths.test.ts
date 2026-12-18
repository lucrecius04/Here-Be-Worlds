import { describe, expect, it } from 'vitest';
import { canonicalPath, chapterPath, localizePath, pagePath, worldPartOf, worldPath } from './paths';
import { withBase } from './base-url';

describe('adresy webu (paths.ts)', () => {
  it('stránka světa a její části', () => {
    expect(worldPath('dark-souls')).toBe('/svety/dark-souls/');
    expect(worldPath('dark-souls', 'chronicle', { hash: 'kniha-treti' })).toBe('/svety/dark-souls/kronika/#kniha-treti');
    expect(worldPath('dark-souls', 'chronicle', { resume: true })).toBe('/svety/dark-souls/kronika/?resume=1');
    expect(worldPath('dark-souls', 'appendices', { hash: 'heslo-estus' })).toBe('/svety/dark-souls/faktografie/#heslo-estus');
    expect(worldPath('dark-souls', 'analysis')).toBe('/svety/dark-souls/anatomie-vypraveni/');
    expect(worldPath('dark-souls', 'chronicle', { locale: 'en' })).toBe('/en/worlds/dark-souls/chronicle/');
  });

  it('šest starých tvarů z návrhu vede na nové adresy', () => {
    expect(canonicalPath('/worlds/dark-souls/')).toBe('/svety/dark-souls/');
    expect(canonicalPath('/worlds/dark-souls/?view=chronicle#kniha-treti')).toBe('/svety/dark-souls/kronika/#kniha-treti');
    expect(canonicalPath('/worlds/dark-souls/?view=appendices#heslo-estus')).toBe('/svety/dark-souls/faktografie/#heslo-estus');
    expect(canonicalPath('/worlds/dark-souls/?view=analysis#4-nosna-mezera')).toBe('/svety/dark-souls/anatomie-vypraveni/#4-nosna-mezera');
    expect(canonicalPath('/worlds/dark-souls/?view=chronicle&resume=1')).toBe('/svety/dark-souls/kronika/?resume=1');
    expect(canonicalPath('/worlds/dark-souls/?view=journeys')).toBe('/svety/dark-souls/#putovani');
  });

  it('ostatní staré stránky a poškozená kotva', () => {
    expect(canonicalPath('/compare/?w=halo,doom')).toBe('/srovnani/?w=halo,doom');
    expect(canonicalPath('/map/?svet=halo#cm-ty')).toBe('/mapa-souradnic/?svet=halo#cm-ty');
    expect(canonicalPath('/chapters/fantasy/')).toBe('/archetypy/fantasy/');
    expect(canonicalPath('/notes/#triada')).toBe('/vysvetlivky/#triada');
    expect(canonicalPath('/about/#jak-atlas-vznika')).toBe('/o-atlasu/#jak-atlas-vznika');
    expect(canonicalPath('/contact/?tema=oprava')).toBe('/kontakt/?tema=oprava');
    expect(canonicalPath('/worlds/halo/?view=nic#%')).toBe('/svety/halo/#%');
    expect(canonicalPath('/atlas/?q=halo')).toBe('/atlas/?q=halo');
    expect(canonicalPath('/notes-foo/')).toBe('/notes-foo/');
  });

  it('withBase převádí staré adresy se základem nasazení', () => {
    expect(withBase('/Here-Be-Worlds/', '/worlds/halo/?view=analysis')).toBe('/Here-Be-Worlds/svety/halo/anatomie-vypraveni/');
    expect(withBase('/', '/svety/halo/')).toBe('/svety/halo/');
    expect(withBase('/Here-Be-Worlds', 'temata/')).toBe('/Here-Be-Worlds/temata/');
  });

  it('příprava na angličtinu', () => {
    expect(pagePath('compare', { locale: 'en' })).toBe('/en/compare/');
    expect(pagePath('home', { locale: 'en' })).toBe('/en/');
    expect(chapterPath('fantasy', { locale: 'en' })).toBe('/en/archetypes/fantasy/');
    expect(localizePath('/svety/halo/kronika/#kniha-prvni', 'en')).toBe('/en/worlds/halo/chronicle/#kniha-prvni');
    expect(localizePath('/archetypy/fantasy/', 'en')).toBe('/en/archetypes/fantasy/');
    expect(localizePath('/archetypy/', 'en')).toBe('/en/archetypes/');
    expect(localizePath('/temata/vina/', 'en')).toBe('/en/themes/vina/');
    expect(localizePath('/', 'en')).toBe('/en/');
  });

  it('část stránky světa podle cesty', () => {
    expect(worldPartOf('/svety/halo/')).toEqual({ id: 'halo', part: 'card' });
    expect(worldPartOf('/svety/halo/faktografie/')).toEqual({ id: 'halo', part: 'appendices' });
    expect(worldPartOf('/temata/')).toBeNull();
  });
});

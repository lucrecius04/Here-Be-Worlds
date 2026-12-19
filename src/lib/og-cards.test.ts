import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chapters, scheduledWorlds, worlds } from './worlds';
import { ALL_TRAILS, TRAIL_SLUGS } from './trails';
import chart from '../../data/meta/sea-chart.json';
import { THEMES, themePageSlug } from './themes';

// Karty pro sdílení se negenerují při buildu, ale skriptem `npm run og` a commitují se.
// Tento test hlídá, aby nový publikovaný svět nezůstal bez karty. Světy, které čekají na odkrytí (publishAt),
// i jejich putování musí mít kartu předem: v den odkrytí se web sestaví sám bez commitu.
const shown = [...worlds.filter((w) => !w.draft), ...scheduledWorlds];
describe('karty pro sdílení (public/og)', () => {
  it('obecná karta webu existuje', () => {
    expect(existsSync(join(process.cwd(), 'public/og/site.jpg'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/og/more-svetu.jpg'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/og/poetika.jpg'))).toBe(true);
  });

  it('každý publikovaný svět má kartu – po přidání světa spusť `npm run og`', () => {
    const missing = shown
      .map((w) => w.id)
      .filter((id) => !existsSync(join(process.cwd(), 'public/og/worlds', `${id}.jpg`)));
    expect(missing).toEqual([]);
  });

  it('každý archetyp má kartu – po změně teze nebo přepočtu mapy spusť `npm run og -- archetypy`', () => {
    const missing = chapters.map((c) => c.id).filter((id) => !existsSync(join(process.cwd(), 'public/og/archetypy', `${id}.jpg`)));
    expect(missing).toEqual([]);
  });

  it('rozcestník Archetypy světů má kartu – po přepočtu mapy spusť `npm run og -- archetypy-index`', () => {
    expect(existsSync(join(process.cwd(), 'public/og/archetypy.jpg'))).toBe(true);
  });

  it('každé putování a rejstřík putování mají kartu – po přidání putování nebo obrázku spusť `npm run og -- putovani`', () => {
    const missing = ALL_TRAILS.map((t) => TRAIL_SLUGS[t.id]).filter(
      (slug) => !existsSync(join(process.cwd(), 'public/og/putovani', `${slug}.jpg`)),
    );
    expect(missing).toEqual([]);
    expect(existsSync(join(process.cwd(), 'public/og/putovani.jpg'))).toBe(true);
  });

  it('stránky pohledů mají vlastní kartu – po změně dat spusť `npm run og -- temata hlubina-casu galerie-triad mapa-souradnic vysvetlivky`', () => {
    for (const f of ['temata', 'hlubina-casu', 'galerie-triad', 'mapa-souradnic', 'vysvetlivky', 'anatomie-herniho-lore', 'kontakt'])
      expect(existsSync(join(process.cwd(), 'public/og', `${f}.jpg`)), f).toBe(true);
    const missing = THEMES.filter((th) => shown.some((w) => w.themes.includes(th.slug)))
      .map((th) => themePageSlug(th.slug))
      .filter((slug) => !existsSync(join(process.cwd(), 'public/og/temata', `${slug}.jpg`)));
    expect(missing).toEqual([]);
  });

  it('každý ostrov na Moři světů má kartu – po přidání světa nebo přepočtu mapy spusť `npm run og -- ostrovy`', () => {
    const pos = chart.worlds as Record<string, unknown>;
    const missing = shown
      .filter((w) => pos[w.id])
      .map((w) => w.id)
      .filter((id) => !existsSync(join(process.cwd(), 'public/og/ostrovy', `${id}.jpg`)));
    expect(missing).toEqual([]);
  });
});

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { TRAILS, TRAIL_SLUGS } from './trails';
import chart from '../../data/meta/sea-chart.json';

// Karty pro sdílení se negenerují při buildu, ale skriptem `npm run og` a commitují se.
// Tento test hlídá, aby nový publikovaný svět nezůstal bez karty.
describe('karty pro sdílení (public/og)', () => {
  it('obecná karta webu existuje', () => {
    expect(existsSync(join(process.cwd(), 'public/og/site.jpg'))).toBe(true);
    expect(existsSync(join(process.cwd(), 'public/og/more-svetu.jpg'))).toBe(true);
  });

  it('každý publikovaný svět má kartu – po přidání světa spusť `npm run og`', () => {
    const missing = worlds
      .filter((w) => !w.draft)
      .map((w) => w.id)
      .filter((id) => !existsSync(join(process.cwd(), 'public/og/worlds', `${id}.jpg`)));
    expect(missing).toEqual([]);
  });

  it('každé putování a rejstřík putování mají kartu – po přidání putování nebo obrázku spusť `npm run og -- putovani`', () => {
    const missing = TRAILS.map((t) => TRAIL_SLUGS[t.id]).filter(
      (slug) => !existsSync(join(process.cwd(), 'public/og/putovani', `${slug}.jpg`)),
    );
    expect(missing).toEqual([]);
    expect(existsSync(join(process.cwd(), 'public/og/putovani.jpg'))).toBe(true);
  });

  it('každý ostrov na Moři světů má kartu – po přidání světa nebo přepočtu mapy spusť `npm run og -- ostrovy`', () => {
    const pos = chart.worlds as Record<string, unknown>;
    const missing = worlds
      .filter((w) => !w.draft && pos[w.id])
      .map((w) => w.id)
      .filter((id) => !existsSync(join(process.cwd(), 'public/og/ostrovy', `${id}.jpg`)));
    expect(missing).toEqual([]);
  });
});

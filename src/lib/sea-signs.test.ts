import { describe, expect, it } from 'vitest';
import { kinPublished as worlds } from './kin-worlds';
import { CLIMATES, LANDMARKS, LENSES, LENS_HUES, ORDERS, WATER_WORDS, isLens, climateOf, landmarkOf, orderOf, FOG_SPAN, FOG_WORDS, REEF_COUNT, REEF_WORDS, COMPASS_DEVIATION, COMPASS_WORDS } from './sea-signs';
import { waterRings, WATER_RING_OFFSETS } from './sea-chart';
import { societalOrderOptions, sourceOfPowerOptions } from '../../data/meta/field-options';

describe('znaky Mapy známých světů', () => {
  it('každý stupeň Vyhlídky má právě jedno počasí (od slunce po bouři)', () => {
    for (let v = 1; v <= 5; v += 1) expect(CLIMATES.filter((c) => c.outlook === v), String(v)).toHaveLength(1);
    expect(CLIMATES.map((c) => c.id)).toEqual(['jasno', 'zatazeno', 'mlha', 'dusno', 'boure']);
    for (const c of CLIMATES) expect(LENS_HUES[c.id], c.id).toBeTruthy();
  });

  it('každý původ moci z filtrů má dominantu', () => {
    for (const power of sourceOfPowerOptions) expect(landmarkOf(power.en), power.en).not.toBeNull();
    expect(new Set(LANDMARKS.map((l) => l.power)).size).toBe(LANDMARKS.length);
  });

  it('každá struktura společnosti z filtrů má řád s barvou (pohled Řád)', () => {
    for (const o of societalOrderOptions) expect(orderOf(o.en), o.en).not.toBeNull();
    expect(new Set(ORDERS.map((o) => o.order)).size).toBe(ORDERS.length);
    for (const o of ORDERS) expect(LENS_HUES[o.id], o.id).toBeTruthy();
    for (const w of worlds) expect(orderOf(w.metadata.societalOrder.en), `${w.id}: ${w.metadata.societalOrder.en}`).not.toBeNull();
  });

  it('každý publikovaný svět dostane podnebí i dominantu', () => {
    for (const w of worlds) {
      expect(climateOf(w.axes.hopeDespair.value), `${w.id}: ${w.axes.hopeDespair.value}`).not.toBeNull();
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

  it('pohledy: deset různých, první je čistá mapa, každý má název a otázku v obou jazycích', () => {
    expect(LENSES.map((l) => l.id)).toEqual(['mapa', 'moc', 'rad', 'pocasi', 'vody', 'kompas', 'proudy', 'vraky', 'tajemstvi', 'prisery']);
    for (const l of LENSES) {
      expect(l.label.cs && l.label.en && l.question.cs && l.question.en, l.id).toBeTruthy();
      expect(isLens(l.id)).toBe(true);
    }
    expect(isLens('uskali')).toBe(false);
    expect(isLens(null)).toBe(false);
  });

  it('pohled Vody: pět stupňů a u každého ostrova stejné tři linky bez ohledu na paměť světa', () => {
    expect(WATER_WORDS).toHaveLength(5);
    const single = waterRings('a', 100, 100, 20, false);
    const group = waterRings('b', 100, 100, 20, true);
    expect(single).toHaveLength(WATER_RING_OFFSETS.length);
    expect(group).toHaveLength(WATER_RING_OFFSETS.length);
    // každá další linka leží dál od středu než předchozí
    const reach = (ring: Array<[number, number]>) => Math.max(...ring.map(([x, y]) => Math.hypot(x - 100, y - 100)));
    expect(reach(single[2])).toBeGreaterThan(reach(single[0]));
  });

  it('každá hodnota pohledů má svou barvu pro papír i noc (u Tajemství držitel, u Proudů proud)', () => {
    const values = [...CLIMATES.map((c) => c.id), ...LANDMARKS.map((l) => l.id), ...[0, 1, 2, 3, 4].flatMap((k) => [`m${k}`, `r${k}`]), 'zamceno-tvurci', 'ceka-na-pokracovani', 'otevreno-vykladu', 'proud'];
    for (const v of values) {
      expect(LENS_HUES[v], v).toBeTruthy();
      expect(LENS_HUES[v].light).toMatch(/^#[0-9A-F]{6}$/);
      expect(LENS_HUES[v].dark).toMatch(/^#[0-9A-F]{6}$/);
    }
    // uvnitř jednoho pohledu se žádné dvě hodnoty nesmějí barvou splést
    const rgb = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
    const far = (a: string, b: string) => Math.hypot(...rgb(a).map((v, k) => v - rgb(b)[k]));
    const groups = [CLIMATES.map((c) => c.id as string), LANDMARKS.map((l) => l.id as string), [0, 1, 2, 3, 4].map((k) => `m${k}`), [0, 1, 2, 3, 4].map((k) => `r${k}`), ['zamceno-tvurci', 'ceka-na-pokracovani', 'otevreno-vykladu']];
    for (const g of groups) {
      for (let a = 0; a < g.length; a += 1) {
        for (let b = a + 1; b < g.length; b += 1) {
          expect(far(LENS_HUES[g[a]].light, LENS_HUES[g[b]].light), `${g[a]} × ${g[b]}`).toBeGreaterThan(45);
          expect(far(LENS_HUES[g[a]].dark, LENS_HUES[g[b]].dark), `${g[a]} × ${g[b]} (noc)`).toBeGreaterThan(40);
        }
      }
    }
  });
});

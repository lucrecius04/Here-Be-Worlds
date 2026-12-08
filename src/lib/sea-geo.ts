/**
 * Geometrie Moře světů pro stránky mimo mapu (titulní strana, stránky témat), jen při sestavení.
 * Polohy, velikosti, linky hloubky a rejdy (harbourPlan ze všech plaveb) jsou stejné jako na Moři světů,
 * takže ostrov vypadá všude stejně. Pobřeží si komponenty počítají až v prohlížeči (islandShape ze semínka id),
 * do stránky jdou jen čísla.
 */
import chart from '../../data/meta/sea-chart.json';
import { kinPublished } from './kin-worlds';
import { depthLines, harbourPlan, islandRadius, isArchipelago, voyageLegs, type ChartIsland, type Harbour } from './sea-chart';
import { seaVoyages } from './sea-voyages';
import type { World } from '../schemas/world';

export const seaPositions = chart.worlds as Record<string, [number, number]>;
export const seaKinWorlds: World[] = kinPublished.filter((w) => seaPositions[w.id]);

export const seaGeo: ChartIsland[] = seaKinWorlds.map((w) => {
  const [x, y] = seaPositions[w.id];
  return { id: w.id, x, y, r: islandRadius(w.metadata.spatialScope.en), arch: isArchipelago(w.metadata.spatialScope.en) };
});

const voyageList = seaVoyages('/').filter((v) => v.script);
/** Rejdy ze všech plaveb: tvar pobřeží s přístavy je pak stejný jako na Moři. */
export const seaPlan: Record<string, Harbour[]> = harbourPlan(
  seaGeo,
  voyageList.map((v) => ({ id: v.id, stops: v.stops })),
);

export type SeaIslandBase = ChartIsland & { depth: number; myth: boolean; harbours: number[] };

export const seaIslandBase: SeaIslandBase[] = seaKinWorlds.map((w, k) => ({
  ...seaGeo[k],
  depth: depthLines(w.kin?.memory ?? null),
  myth: Boolean(w.kin?.myth),
  harbours: (seaPlan[w.id] ?? []).map((h) => Math.round(h.angle * 1000) / 1000),
}));

const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Mořský proud tématu (jako pohled Proudy na Moři): ostrovy s tématem spojené nejkratší trasou
 * (`stops` dodá volající, windingPath) a úseky plavby mezi nimi, aby proud obtékal ostrovy.
 */
export function currentLegs(id: string, stops: string[]): Array<Array<[number, number]>> {
  if (stops.length < 2) return [];
  const pseudo = { id: `proud:${id}`, stops };
  return voyageLegs(pseudo, seaGeo, harbourPlan(seaGeo, [pseudo])).map((leg) => leg.pts.map(([x, y]) => [r1(x), r1(y)] as [number, number]));
}

import type { World } from '../schemas/world';
import { AXIS_KEYS } from './axes';

export type AxisValues = Record<(typeof AXIS_KEYS)[number], number>;

export const DEFAULT_IMPRINT: AxisValues = {
  hopeDespair: 3,
  knownUnknown: 3,
  intimateEpic: 3,
  moralClarityAmbiguity: 3,
  realismMetaphysical: 3,
};

function clampAxis(value: number): number {
  return Math.min(5, Math.max(1, Math.round(value)));
}

function toVector(values: AxisValues): number[] {
  return AXIS_KEYS.map((key) => (clampAxis(values[key]) - 1) / 4);
}

function worldVector(world: World): number[] {
  return AXIS_KEYS.map((key) => (world.axes[key].value - 1) / 4);
}

function euclidean(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

const MAX_DIST = Math.sqrt(AXIS_KEYS.length);

export function matchPercent(values: AxisValues, world: World): number {
  const dist = euclidean(toVector(values), worldVector(world));
  return Math.round((1 - dist / MAX_DIST) * 100);
}

export type ImprintHit = {
  world: World;
  percent: number;
  dist: number;
};

export function rankByImprint(values: AxisValues, worlds: World[]): ImprintHit[] {
  const imprint = toVector(values);
  return worlds
    .filter((world) => !world.draft)
    .map((world) => {
      const dist = euclidean(imprint, worldVector(world));
      return {
        world,
        dist,
        percent: Math.round((1 - dist / MAX_DIST) * 100),
      };
    })
    .sort((a, b) => a.dist - b.dist || a.world.id.localeCompare(b.world.id));
}

export function imprintNeighbors(
  values: AxisValues,
  worlds: World[],
): { nearest: ImprintHit[]; antipode: ImprintHit | null } {
  const ranked = rankByImprint(values, worlds);
  const nearest = ranked.slice(0, 2);
  const skip = new Set(nearest.map((hit) => hit.world.id));
  const antipode = [...ranked].reverse().find((hit) => !skip.has(hit.world.id)) ?? null;
  return { nearest, antipode };
}

/**
 * Mapa souřadnic (2026-12-13): kompas s neúplným profilem. Čtenář nastavuje souřadnice po jedné,
 * vzdálenost se počítá jen přes ty, které už nastavil (stejná vzdálenost pěti os, jen bez chybějících).
 */
export function partialImprintRanking(profile: ReadonlyArray<number | null>, worlds: World[]): ImprintHit[] {
  const keys = AXIS_KEYS.filter((_, i) => profile[i] != null);
  if (!keys.length) return [];
  const mine = keys.map((key) => (clampAxis(profile[AXIS_KEYS.indexOf(key)] as number) - 1) / 4);
  const max = Math.sqrt(keys.length);
  return worlds
    .filter((world) => !world.draft)
    .map((world) => {
      const dist = euclidean(mine, keys.map((key) => (world.axes[key].value - 1) / 4));
      return { world, dist, percent: Math.round((1 - dist / max) * 100) };
    })
    .sort((a, b) => a.dist - b.dist || a.world.id.localeCompare(b.world.id));
}

/** Nejbližší dva světy a protinožec z `partialImprintRanking`. */
export function partialImprintNeighbors(
  profile: ReadonlyArray<number | null>,
  worlds: World[],
): { nearest: ImprintHit[]; antipode: ImprintHit | null } {
  const ranked = partialImprintRanking(profile, worlds);
  if (!ranked.length) return { nearest: [], antipode: null };
  const nearest = ranked.slice(0, 2);
  const skip = new Set(nearest.map((hit) => hit.world.id));
  const antipode = [...ranked].reverse().find((hit) => !skip.has(hit.world.id)) ?? null;
  return { nearest, antipode };
}

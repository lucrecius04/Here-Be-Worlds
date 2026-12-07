import type { World } from '../schemas/world';
import { ATLAS_TODAY, daysBetween } from './reveal';

export const ATLAS_UNIVERSE_TOTAL = 43;

export function isSampleWorld(world: { id: string }): boolean {
  return world.id.startsWith('vzorek-');
}

export function isMappedWorld(world: World): boolean {
  return !world.draft && !isSampleWorld(world);
}

export function latestAdded(worlds: World[], limit = 3): World[] {
  return worlds
    .filter((world) => Boolean(world.addedAt) && isMappedWorld(world))
    .sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? '') || b.number - a.number)
    .slice(0, limit);
}

export function mostRecentAdded(worlds: World[]): World | undefined {
  return latestAdded(worlds, 1)[0];
}

/**
 * Kolik dní po odkrytí je svět „nově zmapovaný“ (týdenní rytmus: do příštího odkrytí). Platí stejně pro bóji
 * na Moři světů a štítek v drobečcích stránky světa (2026-12-07).
 */
export const FRESH_DAYS = 10;

/** Svět odkrytý (`publishAt`) před méně než FRESH_DAYS dny. */
export function isFresh(world: { publishAt?: string }, today: string = ATLAS_TODAY): boolean {
  if (!world.publishAt) return false;
  const days = daysBetween(world.publishAt, today);
  return days >= 0 && days < FRESH_DAYS;
}

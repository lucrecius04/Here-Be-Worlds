/* Text světa pro hledání v katalogu. Samostatně bez dat, aby lupa v hlavičce (site-search → search)
   nestahovala na každé stránce celý katalog světů (2026-12-14). */
import type { World } from '../schemas/world';

export function buildSearchText(world: World): string {
  const parts = [
    world.gameTitle.en,
    world.gameTitle.cs,
    world.chronicleTitle.en,
    ...(world.universe ?? []).flatMap((name) => [name.en, name.cs]),
    world.core.en,
    world.core.cs,
    ...world.themes,
    ...world.signatureBullets?.map((b) => b.en) ?? [],
  ];
  return parts.filter(Boolean).join(' ');
}

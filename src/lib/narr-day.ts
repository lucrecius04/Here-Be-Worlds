/** Seznam pro Nástroj dne v Poetice světů: jen nástroje v kruzích, v pořadí nezávislém na jazyce (stejně při sestavení i v prohlížeči). */
export function dayList<T extends { world: string; index: number; ring: string }>(tools: T[], ringIds: string[]): T[] {
  return tools
    .filter((x) => ringIds.includes(x.ring))
    .sort((a, b) => (a.world < b.world ? -1 : a.world > b.world ? 1 : a.index - b.index));
}

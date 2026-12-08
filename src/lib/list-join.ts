/**
 * Výčet jako v běžné větě: „A, B a C“ (anglicky „A, B and C“).
 *
 * Vlastní hlas (2026-12-08): řetězy „A · B · C“ jsou poznávací znak webů od AI, atlas píše výčty česky.
 * Když některá položka sama obsahuje spojku (Moc a nadvláda), oddělují se všechny jen čárkou.
 * Tečka se dál smí mezi dvěma údaji různého druhu (archetyp · profil), ne mezi položkami jednoho výčtu.
 */
export function joinList(items: ReadonlyArray<string | null | undefined | false>, locale: string = 'cs'): string {
  const list = items.filter((item): item is string => Boolean(item));
  if (list.length < 2) return list[0] ?? '';
  const last = list[list.length - 1];
  /* položka sama obsahuje „a“ (Moc a nadvláda): poslední spojka by splývala, výčet jen čárkami */
  const and = locale === 'en' ? ' and ' : ' a ';
  if (list.some((item) => item.includes(and))) return list.join(', ');
  return `${list.slice(0, -1).join(', ')} ${locale === 'en' ? 'and' : 'a'} ${last}`;
}

/** „21 scén“, „3 scény“, „1 scéna“ (anglicky scenes); u výzvy Proplout (Astra D8). Bez dat, smí do prohlížeče. */
export function scenesLabel(n: number, locale: string): string {
  if (locale !== 'cs') return `${n} ${n === 1 ? 'scene' : 'scenes'}`;
  return `${n} ${n === 1 ? 'scéna' : n >= 2 && n <= 4 ? 'scény' : 'scén'}`;
}

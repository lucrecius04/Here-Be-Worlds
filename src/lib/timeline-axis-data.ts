/**
 * Údaje k řádkům časové osy Faktografie (dávka C, bod 18): jen při sestavení. Spojí řádky tabulek
 * z `data/meta/timeline-rows.json` s událostmi Hlubiny času a do prohlížeče pošle jen značky,
 * úsek osy a stáří slovy (ne `deep-time.json`).
 */
import raw from '../../data/meta/timeline-rows.json';
import { DEEP_TIME, formatAgo, isRange, type DeepEvent } from './deep-time';
import type { AxisLine, AxisMark, TimelineMeta, TimelineRowMeta } from './timeline-axis';
import type { LocalizedString } from '../schemas/world';

/** odkaz na událost: index, nebo [index, 'event' = jen druh události | 'game' = jen díl] */
export type RawRef = number | [number, 'event' | 'game'];
type RawRow = [string, RawRef[]] | [string, RawRef[], 'later'];
export const refIndex = (r: RawRef) => (Array.isArray(r) ? r[0] : r);
export const TIMELINE_ROWS = (raw as unknown as { worlds: Record<string, RawRow[]> }).worlds;

const both = (fn: (l: 'cs' | 'en') => string): LocalizedString => ({ cs: fn('cs'), en: fn('en') });

/** Stáří řádku od přítomnosti světa, stejnými slovy jako popisek pásu Hlubiny světa. */
function ageOf(e: DeepEvent): LocalizedString | undefined {
  if (e.after !== undefined) {
    return both((l) => `${formatAgo(e, l).replace(/^\+\s*/, '')} ${l === 'cs' ? 'později' : 'later'}`);
  }
  if (e.ago === 0) return { cs: 'přítomnost světa', en: 'the world’s present' };
  if (e.ago === 'myth') return both((l) => formatAgo(e, l));
  if (typeof e.ago === 'number' || isRange(e.ago)) {
    return both((l) => `${formatAgo(e, l)} ${l === 'cs' ? 'nazpět' : 'ago'}`);
  }
  return undefined;
}

type Era = 'myth' | 'history' | 'played' | 'later';

export function timelineMeta(worldId: string): TimelineMeta | undefined {
  const rows = TIMELINE_ROWS[worldId];
  const d = DEEP_TIME[worldId];
  if (!rows || !d) return undefined;
  type Ref = { e: DeepEvent; as?: 'event' | 'game' };
  const refs: Ref[][] = rows.map(([, idx]) =>
    idx.map((r) => ({ e: d.events[refIndex(r)], as: Array.isArray(r) ? r[1] : undefined })).filter((r) => Boolean(r.e)),
  );
  const evs = refs.map((list) => list.map((r) => r.e));

  const marksOf = (list: Ref[], flag?: 'later'): AxisMark[] => {
    const marks = new Set<AxisMark>();
    const first = list[0]?.e;
    if (flag === 'later') marks.add('laterGame');
    for (const { e, as } of list) {
      if (as === 'game') {
        marks.add('game');
        continue;
      }
      if (e.after !== undefined) {
        marks.add(e.game ? 'laterGame' : 'later');
        continue;
      }
      if (e.ago === 'myth') {
        marks.add('myth');
        continue;
      }
      if (e.kind === 'catastrophe') marks.add('fault');
      if (e.game && as !== 'event') marks.add('game');
      if ((e.kind === 'origin' || e.kind === 'turn') && e === first) marks.add('crack');
    }
    if (marks.has('fault')) marks.delete('crack');
    return [...marks];
  };

  const metas = rows.map((r, i) => ({ p: r[0], marks: marksOf(refs[i], r[2]), first: evs[i][0] as DeepEvent | undefined }));

  // přítomnost světa: poslední řádek, jehož první událost je přítomnost (ago 0)
  let present = -1;
  metas.forEach((m, i) => {
    if (m.first && m.first.ago === 0 && m.first.after === undefined) present = i;
  });
  if (present >= 0) metas[present].marks.push('present');

  // vrstvy: mýtický čas nahoře, dějiny před hrou, období her od prvního dílu, pozdější díly po přítomnosti
  const isMyth = metas.map((m) => m.marks.includes('myth'));
  const nextDated = (i: number) => evs.findIndex((list, k) => k > i && list.length > 0);
  const era: Era[] = [];
  metas.forEach((_, i) => {
    // řádek bez události mezi dvěma mýtickými patří k mýtu
    const between = !evs[i].length && i > 0 && era[i - 1] === 'myth' && nextDated(i) >= 0 && isMyth[nextDated(i)];
    era.push(isMyth[i] || between ? 'myth' : 'history');
  });
  const firstGame = metas.findIndex((m) => m.marks.includes('game'));
  const firstLater = metas.findIndex((m) => m.marks.includes('later') || m.marks.includes('laterGame'));
  for (let i = 0; i < metas.length; i++) {
    if (era[i] === 'myth') continue;
    if (firstLater >= 0 && i >= firstLater) era[i] = 'later';
    else if (firstGame >= 0 && i >= firstGame) era[i] = 'played';
  }
  const lineOf = (i: number): AxisLine => {
    if (i === metas.length - 1) return 'none';
    const next = era[i + 1];
    if (next === 'later') return 'later';
    if (era[i] === 'myth') return next === 'myth' ? 'myth' : 'gap';
    return era[i];
  };

  return metas.map((m, i): TimelineRowMeta => {
    const age = m.first ? ageOf(m.first) : undefined;
    return {
      p: m.p,
      marks: m.marks,
      ...(age ? { age } : {}),
      ...(m.first && isRange(m.first.ago) && m.first.after === undefined ? { est: true } : {}),
      line: lineOf(i),
    };
  });
}

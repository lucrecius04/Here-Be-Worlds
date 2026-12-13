/**
 * Příbuznost mezi archetypy a medián paměti, sdílené stránkou Archetypy světů a stránkou archetypu (2026-12-13,
 * druhé kolo rozboru stránky archetypu: obě stránky mají mluvit stejnými čísly). Příbuznost se nepočítá znovu:
 * buňka jen průměruje stupně z `compare.ts` přes dvojice světů obou archetypů.
 */
import type { LocalizedString, World } from '../schemas/world';
import { chapters } from './worlds';
import { kinPublished } from './kin-worlds';
import { affinityPercent, kinshipLevel, type KinshipLevel } from './compare';

const chapterIds = chapters.map((c) => c.id);

export type KinCell = {
  a: string;
  b: string;
  /** průměrný stupeň příbuznosti mezi světy obou archetypů (jen na tón políčka, čtenáři se neukazuje) */
  avg: number;
  /** kolik dvojic světů je v kterém stupni (index 1–5, slovy ve výpisu) */
  levels: number[];
  /** nejbližší dvojice světů */
  best: { a: { id: string; title: LocalizedString }; b: { id: string; title: LocalizedString }; level: KinshipLevel } | null;
};

/**
 * Medián paměti (roky; světy jen s mýtickým časem se nepočítají). Při sudém počtu průměr dvou prostředních
 * (2026-12-13, majitel: u Hororu vycházel horní z dvojice, 1 000 let, přitom tři ze čtyř světů leží níž).
 */
export function median(values: number[]): number {
  const s = values.filter((v) => v > 0).sort((a, b) => a - b);
  if (!s.length) return 0;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function kinCells(): KinCell[] {
  const by = new Map(chapterIds.map((id) => [id, kinPublished.filter((w) => w.chapterId === id)]));
  const out: KinCell[] = [];
  for (const a of chapterIds)
    for (const b of chapterIds) {
      const A = by.get(a)!;
      const B = by.get(b)!;
      let sum = 0;
      let n = 0;
      const counts = [0, 0, 0, 0, 0, 0];
      let best: { a: World; b: World; level: KinshipLevel; p: number } | null = null;
      for (const x of A)
        for (const y of B) {
          if (x.id === y.id || (a === b && x.id > y.id)) continue;
          const level = kinshipLevel(x, y);
          const p = affinityPercent(x, y);
          sum += level;
          n += 1;
          counts[level] += 1;
          if (!best || level > best.level || (level === best.level && p > best.p)) best = { a: x, b: y, level, p };
        }
      out.push({
        a,
        b,
        avg: n ? Math.round((sum / n) * 100) / 100 : 0,
        levels: counts,
        best: best ? { a: { id: best.a.id, title: best.a.gameTitle }, b: { id: best.b.id, title: best.b.gameTitle }, level: best.level } : null,
      });
    }
  return out;
}

/** Tón buňky jako v mřížce na Archetypech světů: 6–70 % podle průměrného stupně mezi nejnižší a nejvyšší buňkou. */
export function kinTone(cells: KinCell[]): (avg: number) => number {
  const all = cells.map((c) => c.avg);
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  return (v) => Math.round(6 + ((v - lo) / (hi - lo || 1)) * 64);
}

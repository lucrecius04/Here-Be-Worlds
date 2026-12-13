/**
 * Mapa souřadnic (rozbor 2026-12-13, Claude Docs „Mapa souřadnic — rozbor a návrhy“): co se dá vyčíst z pěti souřadnic.
 * Smí do prohlížeče (žádná data, jen výpočty nad světy, které stránka dostane).
 *
 * Nezakládá žádnou podobnost světů: souvislost dvou souřadnic je Pearsonova korelace hodnot 1–5 napříč světy
 * a čtenáři se ukazuje jen slovem (silná, střední, slabá, žádná; do 2026-12-13 výrazná a mírná, majitel: nebylo jasné, co je víc), nikdy číslem.
 */
import type { World } from '../schemas/world';
import { AXIS_KEYS, type AxisKey } from './axes';

export type Strength = 'strong' | 'moderate' | 'weak' | 'none';

/** Hranice slov síly souvislosti podle absolutní hodnoty korelace. */
export const STRENGTH_CUTOFFS: Array<[number, Strength]> = [
  [0.45, 'strong'],
  [0.3, 'moderate'],
  [0.15, 'weak'],
];

export const strengthOf = (r: number): Strength => STRENGTH_CUTOFFS.find(([min]) => Math.abs(r) >= min)?.[1] ?? 'none';

const val = (w: World, key: AxisKey) => w.axes[key].value;

export function correlation(worlds: World[], a: AxisKey, b: AxisKey): number {
  const n = worlds.length;
  if (n < 2) return 0;
  const xs = worlds.map((w) => val(w, a));
  const ys = worlds.map((w) => val(w, b));
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

export type AxisPair = {
  /** index první souřadnice (vodorovně), vždy menší */
  i: number;
  /** index druhé souřadnice (svisle) */
  j: number;
  r: number;
  strength: Strength;
  /** počty světů v políčkách [x - 1][y - 1] */
  counts: number[][];
  /** kolik políček z 25 má aspoň jeden svět */
  filled: number;
};

export function axisPairs(worlds: World[]): AxisPair[] {
  const out: AxisPair[] = [];
  for (let i = 0; i < AXIS_KEYS.length; i++)
    for (let j = i + 1; j < AXIS_KEYS.length; j++) {
      const counts = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]);
      for (const w of worlds) counts[val(w, AXIS_KEYS[i]) - 1][val(w, AXIS_KEYS[j]) - 1]++;
      const r = correlation(worlds, AXIS_KEYS[i], AXIS_KEYS[j]);
      out.push({ i, j, r, strength: strengthOf(r), counts, filled: counts.flat().filter(Boolean).length });
    }
  return out;
}

/** Dvojice od nejsilnější souvislosti po nejslabší. */
export const byStrength = (pairs: AxisPair[]) => [...pairs].sort((a, b) => Math.abs(b.r) - Math.abs(a.r) || a.i - b.i || a.j - b.j);

/** Póly, ke kterým se světy spolu kloní: kladná souvislost pravý s pravým, záporná pravý s levým. */
export const pairPoles = (pair: AxisPair): ['right', 'right' | 'left'] => ['right', pair.r >= 0 ? 'right' : 'left'];

/** Odchylka od středu: součet vzdáleností od trojky na všech pěti souřadnicích. */
export const edgeScore = (w: World) => AXIS_KEYS.reduce((s, key) => s + Math.abs(val(w, key) - 3), 0);

export type CoordinateGlance = {
  worlds: number;
  profiles: number;
  /** světy nejdál od středu (nejvýš čtyři) */
  edge: string[];
  /** světy nejblíž středu */
  centre: string[];
  /** prázdné póly: souřadnice a strana */
  emptyPoles: Array<{ key: AxisKey; side: 'left' | 'right' }>;
  strongest: AxisPair | null;
};

export function coordinateGlance(worlds: World[]): CoordinateGlance {
  const profiles = new Set(worlds.map((w) => AXIS_KEYS.map((key) => val(w, key)).join(''))).size;
  const scores = worlds.map((w) => ({ id: w.id, s: edgeScore(w) }));
  const max = Math.max(...scores.map((x) => x.s));
  const min = Math.min(...scores.map((x) => x.s));
  const emptyPoles: CoordinateGlance['emptyPoles'] = [];
  for (const key of AXIS_KEYS)
    for (const [side, v] of [
      ['left', 1],
      ['right', 5],
    ] as const)
      if (!worlds.some((w) => val(w, key) === v)) emptyPoles.push({ key, side });
  const strongest = byStrength(axisPairs(worlds))[0] ?? null;
  return {
    worlds: worlds.length,
    profiles,
    edge: scores.filter((x) => x.s === max).map((x) => x.id).slice(0, 4),
    centre: scores.filter((x) => x.s === min).map((x) => x.id).slice(0, 3),
    emptyPoles,
    strongest: strongest && strongest.strength !== 'none' ? strongest : null,
  };
}

/* ---------- Tvůj profil ---------- */

/** Profil čtenáře: hodnota 1–5 na každé souřadnici, nebo null (zatím nenastavená). */
export type YouProfile = Array<number | null>;

export const EMPTY_YOU: YouProfile = AXIS_KEYS.map(() => null);

/** Adresa ?ty=3x4x2: číslice, „x“ za nenastavenou souřadnici. */
export const youToParam = (you: YouProfile) => (you.some((v) => v != null) ? you.map((v) => (v == null ? 'x' : String(v))).join('') : '');

export function youFromParam(param: string | null): YouProfile {
  if (!param || param.length !== AXIS_KEYS.length) return EMPTY_YOU;
  return [...param].map((ch) => (/^[1-5]$/.test(ch) ? Number(ch) : null));
}

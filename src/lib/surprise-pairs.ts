/**
 * Překvapivé dvojice světů na titulní straně (2026-12-19, majitel schválil).
 *
 * Dvojice jsou ručně vybrané z dvojic, které index příbuznosti (`compare.ts`) ukáže jako na pohled cizí,
 * ale povahou blízké: různý hlavní archetyp, podobou nejvýš Vzdálení příbuzní, povahou aspoň Blízcí příbuzní.
 * Texty jsou v `data/meta/surprise-pairs.json`. Jen při sestavení (bere světy z kin-worlds).
 */
import data from '../../data/meta/surprise-pairs.json';
import { kinPublished } from './kin-worlds';
import { kinshipHalves, kinshipLevel, type KinshipLevel } from './compare';
import type { World } from '../schemas/world';

export type SurprisePairEntry = {
  a: string;
  b: string;
  title: { cs: string; en: string };
  text: { cs: string; en: string };
};

export const SURPRISE_PAIRS = data.pairs as SurprisePairEntry[];

/** Pravidlo výběru: jiný archetyp, podobou nejvýš 2, povahou aspoň 4. */
export const SURPRISE_LOOK_MAX = 2;
export const SURPRISE_NATURE_MIN = 4;

export function isSurprising(a: World, b: World): boolean {
  if (a.chapterId === b.chapterId) return false;
  const h = kinshipHalves(a, b);
  return h.look <= SURPRISE_LOOK_MAX && h.nature >= SURPRISE_NATURE_MIN;
}

/** Kolik dvojic zveřejněných světů pravidlo splňuje (věta pod oddílem). */
export function surprisingCount(worlds: World[] = kinPublished): number {
  let n = 0;
  for (let i = 0; i < worlds.length; i += 1)
    for (let j = i + 1; j < worlds.length; j += 1) if (isSurprising(worlds[i], worlds[j])) n += 1;
  return n;
}

export type SurprisePair = {
  a: string;
  b: string;
  title: { cs: string; en: string };
  text: { cs: string; en: string };
  level: KinshipLevel;
  look: KinshipLevel;
  nature: KinshipLevel;
};

/** Dvojice, jejichž oba světy jsou zveřejněné, s celkovým stupněm a stupněm podoby a povahy. */
export function surprisePairs(worlds: World[] = kinPublished): SurprisePair[] {
  const byId = new Map(worlds.map((w) => [w.id, w]));
  return SURPRISE_PAIRS.flatMap((p) => {
    const a = byId.get(p.a);
    const b = byId.get(p.b);
    if (!a || !b) return [];
    const h = kinshipHalves(a, b);
    return [{ ...p, level: kinshipLevel(a, b), look: h.look, nature: h.nature }];
  });
}

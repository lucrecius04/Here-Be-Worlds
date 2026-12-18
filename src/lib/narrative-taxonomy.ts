/**
 * Model šesti kruhů (docs/metodika-vypraveni.md): kruhy, způsoby a zařazení nástrojů
 * (data/meta/narrative-tools.json), bez kronik. Smí se načíst i v prohlížeči (filtr „Poetika světa“
 * v atlasu, karta světa). Nástroje z kronik: narrative-tools.ts.
 */
import type { LocalizedString } from '../schemas/world';
import raw from '../../data/meta/narrative-tools.json';

export type NarrFamily = {
  id: string;
  short: LocalizedString;
  label: LocalizedString;
  kin: LocalizedString;
  question: LocalizedString;
  desc: LocalizedString;
  /** Skupina mimo kruhy (vlastnosti světa): nevypráví, je tím, co se vypráví. */
  outside?: boolean;
};

export type NarrTechnique = {
  id: string;
  family: string;
  label: LocalizedString;
  desc: LocalizedString;
  /** Putování, které se tomuto způsobu věnuje (id z trails.ts). */
  trail?: string;
  /** Ukázka na stránce Poetika světů: nástroj `svět:pořadí`, který je u způsobu rozbalený (výběr atlasu, 2026-12-11). */
  sample?: string;
};

/** Režim: V vložený, I inscenovaný, E vznikající (vzniká při hraní). */
export type NarrMode = 'V' | 'I' | 'E';

/** Zařazení jednoho nástroje kroniky. */
export type NarrAssignment = { t: string; m?: NarrMode; also?: string };

type Raw = {
  families: NarrFamily[];
  techniques: NarrTechnique[];
  assignments: Record<string, NarrAssignment[]>;
};

const data = raw as unknown as Raw;

/** Všechny skupiny včetně té mimo kruhy (ta je poslední). */
export const NARR_FAMILIES: NarrFamily[] = data.families;
/** Jen šest kruhů, od slova k hráči. */
export const NARR_RINGS: NarrFamily[] = data.families.filter((f) => !f.outside);
/** Od kterého kruhu dál jsou kruhy z hraní (Čin a pravidla). */
export const OWN_FROM = NARR_RINGS.findIndex((f) => f.id === 'cin');

export const NARR_TECHNIQUES: NarrTechnique[] = data.techniques;
export const NARR_ASSIGNMENTS: Record<string, NarrAssignment[]> = data.assignments;

export const familyIndex = (familyId: string) => NARR_RINGS.findIndex((f) => f.id === familyId);
export const techniqueOf = (id: string) => NARR_TECHNIQUES.find((t) => t.id === id);
const isRingTechnique = (id: string) => {
  const fam = NARR_FAMILIES.find((f) => f.id === techniqueOf(id)?.family);
  return Boolean(fam && !fam.outside);
};

/* ---------- adresy: rozcestník a šest stránek kruhů (2026-12-18) ---------- */

/** Rozcestník Poetiky světů. */
export const POETICS_PATH = '/poetika-svetu/';

/** Adresa kruhu podle jeho českého názvu bez diakritiky (Slovo a stavba → slovo-a-stavba). */
export function ringSlug(ringId: string): string {
  const ring = NARR_RINGS.find((f) => f.id === ringId);
  const name = ring ? ring.label.cs ?? ring.label.en : ringId;
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Stránka kruhu, např. /poetika-svetu/cin-a-pravidla/. */
export const ringPath = (ringId: string) => `${POETICS_PATH}${ringSlug(ringId)}/`;

/** Kruh (nebo skupina mimo kruhy), do kterého patří kotva: kruh, způsob nebo nástroj `n-<svět>-<pořadí>`. */
export function poeticsFamilyOf(anchor: string): string | null {
  if (NARR_FAMILIES.some((f) => f.id === anchor)) return anchor;
  const tech = techniqueOf(anchor);
  if (tech) return tech.family;
  const m = /^n-(.+)-(\d+)$/.exec(anchor);
  const assigned = m ? NARR_ASSIGNMENTS[m[1]]?.[Number(m[2])] : undefined;
  return assigned ? (techniqueOf(assigned.t)?.family ?? null) : null;
}

/**
 * Adresa místa v Poetice světů (bez základu webu): kruh vede na svou stránku, způsob a nástroj na stránku svého
 * kruhu s kotvou; vlastnosti světa (mimo kruhy) a oddíly rozcestníku (#svety, #archetypy…) zůstávají na rozcestníku.
 */
export function poeticsPath(anchor = ''): string {
  if (!anchor) return POETICS_PATH;
  const family = poeticsFamilyOf(anchor);
  const ring = family ? NARR_RINGS.find((f) => f.id === family) : undefined;
  if (ring && anchor === ring.id) return ringPath(ring.id);
  if (ring) return `${ringPath(ring.id)}#${anchor}`;
  return `${POETICS_PATH}#${anchor}`;
}

/** Způsoby, kterými svět vypráví (podle nástrojů jeho kroniky), bez opakování, v pořadí stránky; bez vlastností světa. */
export function worldTechniques(worldId: string): string[] {
  const own = new Set((NARR_ASSIGNMENTS[worldId] ?? []).map((a) => a.t).filter(isRingTechnique));
  return NARR_TECHNIQUES.filter((t) => own.has(t.id)).map((t) => t.id);
}

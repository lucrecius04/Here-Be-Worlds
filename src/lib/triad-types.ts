/**
 * Roztřídění triád světů (data/meta/triad-types.json): typy prvotních hříchů a ústředních dilemat
 * pro Galerii triád (/galerie-triad/) a druh tajemství + kdo drží mezeru pro Mapu neznáma (/mapa-neznama/).
 * Spis světa z nich bere odkazy pod triádou. Test hlídá, že každý publikovaný svět je zařazený.
 */
import raw from '../../data/meta/triad-types.json';
import type { LocalizedString } from '../schemas/world';

export type TriadType = { id: string; label: LocalizedString; desc: LocalizedString; question?: LocalizedString };
export type WorldTriadTypes = {
  sin: string;
  sinAlso?: string;
  dilemma: string;
  dilemmaAlso?: string;
  mystery: string;
  mysteryAlso?: string;
  /** Podtyp druhu tajemství (jen u druhů, které podtypy mají). */
  mysterySub?: string;
  holder: string;
};

/** Část triády, kterou typ třídí (prvotní hřích, ústřední dilema, hlavní tajemství). */
export type TriadPart = 'sin' | 'dilemma' | 'mystery';

/** Hraniční typ světa v dané části triády („také: …“). */
export const alsoOf = (w: WorldTriadTypes | undefined, part: TriadPart): string | undefined =>
  w ? (part === 'sin' ? w.sinAlso : part === 'dilemma' ? w.dilemmaAlso : w.mysteryAlso) : undefined;

export const SIN_TYPES: TriadType[] = raw.sinTypes;
export const DILEMMA_TYPES: TriadType[] = raw.dilemmaTypes;
export const MYSTERY_KINDS: TriadType[] = raw.mysteryKinds;
export const MYSTERY_HOLDERS: TriadType[] = raw.mysteryHolders;
/** Podtypy dvou největších druhů tajemství (2026-12-10): Postava bez tváře a Síla bez jména se dělí na dva. */
export type MysterySubtype = TriadType & { kind: string };
export const MYSTERY_SUBTYPES: MysterySubtype[] = raw.mysterySubtypes;
export const subtypesOf = (kind: string) => MYSTERY_SUBTYPES.filter((x) => x.kind === kind);
export const WORLD_TRIAD_TYPES: Record<string, WorldTriadTypes> = raw.worlds;

const byId = (list: TriadType[]) => new Map(list.map((x) => [x.id, x]));
const SIN = byId(SIN_TYPES);
const DILEMMA = byId(DILEMMA_TYPES);
const KIND = byId(MYSTERY_KINDS);
const HOLDER = byId(MYSTERY_HOLDERS);
const SUB = byId(MYSTERY_SUBTYPES);

export function triadTypesOf(worldId: string) {
  const w = WORLD_TRIAD_TYPES[worldId];
  if (!w) return null;
  return {
    sin: SIN.get(w.sin),
    sinAlso: w.sinAlso ? SIN.get(w.sinAlso) : undefined,
    dilemma: DILEMMA.get(w.dilemma),
    dilemmaAlso: w.dilemmaAlso ? DILEMMA.get(w.dilemmaAlso) : undefined,
    mystery: KIND.get(w.mystery),
    mysteryAlso: w.mysteryAlso ? KIND.get(w.mysteryAlso) : undefined,
    mysterySub: w.mysterySub ? SUB.get(w.mysterySub) : undefined,
    holder: HOLDER.get(w.holder),
  };
}

/** Kotva tajemství světa v rejstříku Mapy neznáma. */
export const mysteryAnchor = (worldId: string) => `t-${worldId}`;

export const GALLERY_PATH = '/galerie-triad/';
/** Hlavní tajemství jsou od 2026-11-25 třetí oddíl Galerie triád (dřív samostatná Mapa neznáma). */
export const UNKNOWN_PATH = '/galerie-triad/';
export const MYSTERIES_ANCHOR = 'hlavni-tajemstvi';

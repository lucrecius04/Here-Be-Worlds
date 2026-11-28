/**
 * Znaky na Mapě známých světů (2026-11-28, návrh schválil majitel): každá kategorie atlasu dostane jeden prvek,
 * který ke staré námořní mapě přirozeně patří. Jen převodní tabulky a slovník, bez dat atlasu (smí do prohlížeče).
 *
 * - Nálada a estetika → podnebí nad ostrovem (pět podnebí z 21 nálad; rozdělení je výklad atlasu).
 * - Původ moci → dominanta ostrova (šest rytých značek jako na starých mapách).
 * - Poznatelnost (souřadnice) → jak velký kus břehu leží v mlze.
 * - Druh hlavního tajemství → co v mlze prosvítá; kdo mezeru drží → jak ji kartograf zakreslil.
 * - Morálka (souřadnice) → úskalí a mělčiny kolem ostrova.
 * - Realita (souřadnice) → bludný kompas (odchylka střelky).
 * - Témata → mořské proudy mezi ostrovy (vrstva mapy a úseky plavby).
 */
import type { LocalizedString } from '../schemas/world';

export type Climate = 'jasno' | 'mlha' | 'boure' | 'dusno' | 'vitr';

export const CLIMATES: Array<{ id: Climate; label: LocalizedString; phrase: LocalizedString; moods: string[] }> = [
  {
    id: 'jasno',
    label: { cs: 'Slunce proráží mraky', en: 'Sun breaking through' },
    phrase: { cs: 'slunce proráží mraky', en: 'sun breaking through the clouds' },
    moods: ['Wonder', 'Fascination', 'Sublimity', 'Hope', 'Warmth'],
  },
  {
    id: 'mlha',
    label: { cs: 'Mlha', en: 'Fog' },
    phrase: { cs: 'mlha', en: 'fog' },
    moods: ['Melancholy', 'Nostalgia', 'Dreamlike', 'Sentiment', 'Alienation'],
  },
  {
    id: 'boure',
    label: { cs: 'Bouře', en: 'Storm' },
    phrase: { cs: 'bouře', en: 'storm' },
    moods: ['Tension', 'Fear', 'Defiance'],
  },
  {
    id: 'dusno',
    label: { cs: 'Dusno a nízká oblaka', en: 'Close air, low clouds' },
    phrase: { cs: 'dusno, nízká oblaka', en: 'close air, low clouds' },
    moods: ['Oppression', 'Despair', 'Decadence'],
  },
  {
    id: 'vitr',
    label: { cs: 'Bludné větry', en: 'Wayward winds' },
    phrase: { cs: 'bludné větry', en: 'wayward winds' },
    moods: ['Absurdity', 'Irony', 'Humor', 'Grotesque', 'Cynicism'],
  },
];

/** Podnebí podle hlavní nálady (anglický klíč z `field-options.ts`). */
export function climateOf(moodEn: string): Climate | null {
  return CLIMATES.find((c) => c.moods.includes(moodEn))?.id ?? null;
}

export type Landmark = 'zvonice' | 'vez' | 'obelisk' | 'komin' | 'hrad' | 'kostra';

export const LANDMARKS: Array<{ id: Landmark; label: LocalizedString; power: string }> = [
  { id: 'zvonice', label: { cs: 'zvonice', en: 'a bell tower' }, power: 'The force of mind, faith, and souls' },
  { id: 'vez', label: { cs: 'věž mága', en: 'a mage’s tower' }, power: 'Magic and alchemy' },
  { id: 'obelisk', label: { cs: 'obelisk u kráteru padlé hvězdy', en: 'an obelisk by a fallen star’s crater' }, power: 'Divine and cosmic essence' },
  { id: 'komin', label: { cs: 'komín a stožár', en: 'a chimney and a mast' }, power: 'Technology and cybernetics' },
  { id: 'hrad', label: { cs: 'hrad', en: 'a castle' }, power: 'Purely human means' },
  { id: 'kostra', label: { cs: 'obří kostra', en: 'a giant skeleton' }, power: 'Biology, genes, and mutation' },
];

/** Dominanta ostrova podle původu moci (anglický klíč z `field-options.ts`). */
export function landmarkOf(powerEn: string): Landmark | null {
  return LANDMARKS.find((l) => l.power === powerEn)?.id ?? null;
}

/** Polovina úhlu břehu v mlze (radiány) podle Poznatelnosti 1–5: čím blíž záhadě, tím víc břehu chybí. */
export const FOG_SPAN = [0.2, 0.32, 0.5, 0.72, 0.95];
export const fogSpan = (known: number) => FOG_SPAN[Math.min(5, Math.max(1, Math.round(known))) - 1];

/** Slovník hodnot 1–5 pro záhlaví zápisu v lodním deníku. */
export const FOG_WORDS: LocalizedString[] = [
  { cs: 'jen cár mlhy', en: 'a wisp of fog' },
  { cs: 'řídká mlha', en: 'thin fog' },
  { cs: 'mlha nad severním břehem', en: 'fog over the north shore' },
  { cs: 'hustá mlha', en: 'thick fog' },
  { cs: 'sever ostrova se ztrácí v mlze', en: 'the north of the island is lost in fog' },
];

/** Kolik úskalí leží kolem ostrova podle Morálky 1–5 (jednoznačné → komplexní). */
export const REEF_COUNT = [0, 2, 4, 7, 11];
export const REEF_WORDS: LocalizedString[] = [
  { cs: 'čisté vody', en: 'clear waters' },
  { cs: 'ojedinělá úskalí', en: 'a few rocks' },
  { cs: 'úskalí u břehu', en: 'rocks near the shore' },
  { cs: 'četná úskalí', en: 'many rocks' },
  { cs: 'nebezpečné mělčiny, bez lodivoda ani ránu', en: 'dangerous shoals; no landing without a pilot' },
];

/** Odchylka střelky ve stupních podle Reality 1–5 (realismus → metafyzično). */
export const COMPASS_DEVIATION = [0, 7, 18, 40, 95];
export const COMPASS_WORDS: LocalizedString[] = [
  { cs: 'drží sever', en: 'holds north' },
  { cs: 'mírně se odchyluje', en: 'drifts slightly' },
  { cs: 'chvěje se', en: 'trembles' },
  { cs: 'bloudí', en: 'wanders' },
  { cs: 'točí se dokola', en: 'spins' },
];

export const level = (v: number) => Math.min(5, Math.max(1, Math.round(v))) - 1;

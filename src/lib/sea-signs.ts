/**
 * Znaky Moře světů (od 2026-11-28, návrhy schválil majitel): každá kategorie atlasu má jeden pohled a jeden prvek,
 * který ke staré námořní mapě přirozeně patří. Jen převodní tabulky a slovník, bez dat atlasu (smí do prohlížeče).
 * Stav k 2026-12-04, v pořadí lišty pohledů (`LENSES`, skupiny `LENS_GROUPS`):
 *
 * - Ostrovy (výchozí): velikost = prostorový dosah, souostroví = více rovin, linky hloubky = paměť, tečkovaná = mýtus.
 * - Moc = původ moci → dominanta ostrova (šest rytých značek jako na starých mapách).
 * - Řád = struktura společnosti → šest řádů se značkou (`ORDERS`).
 * - Počasí = Vyhlídka (souřadnice) → pět stupňů od slunce po bouři (2026-12-03, majitel; do té doby pět podnebí
 *   z 21 nálad).
 * - Vody = Morálka (souřadnice) → tři linky kolem ostrova od hladké po víry.
 * - Kompas = Realita (souřadnice) → růžice s odchylkou střelky.
 * - Proudy = témata → mořské proudy mezi ostrovy (i úseky plavby, `sailFlow`).
 * - Vraky = fundamentální události (`sea-wrecks.json`), Tajemství = druh tajemství a kdo drží mezeru (koule na severu
 *   ostrova), Příšery = motiv tří sousedních světů (`sea-legends.json`).
 */
import type { LocalizedString } from '../schemas/world';

export type Climate = 'jasno' | 'zatazeno' | 'mlha' | 'dusno' | 'boure' | 'vitr';

/**
 * Počasí podle Vyhlídky (2026-12-03, majitel: přesnější než nálady): stupeň 1 Naděje = slunce, 5 Zoufalství = bouře.
 * Bludné větry (`vitr`) z dřívějších nálad zůstaly jen jako kresba, žádný stupeň je nemá.
 */
export const CLIMATES: Array<{ id: Climate; outlook: number; label: LocalizedString; phrase: LocalizedString }> = [
  { id: 'jasno', outlook: 1, label: { cs: 'Slunce', en: 'Sunshine' }, phrase: { cs: 'slunce', en: 'sunshine' } },
  { id: 'zatazeno', outlook: 2, label: { cs: 'Slunce za mraky', en: 'Sun behind clouds' }, phrase: { cs: 'slunce za mraky', en: 'sun behind clouds' } },
  { id: 'mlha', outlook: 3, label: { cs: 'Mlha', en: 'Fog' }, phrase: { cs: 'mlha', en: 'fog' } },
  { id: 'dusno', outlook: 4, label: { cs: 'Dusno a nízká oblaka', en: 'Close air, low clouds' }, phrase: { cs: 'dusno, nízká oblaka', en: 'close air, low clouds' } },
  { id: 'boure', outlook: 5, label: { cs: 'Bouře', en: 'Storm' }, phrase: { cs: 'bouře', en: 'storm' } },
];

/** Počasí podle Vyhlídky (hodnota 1–5). */
export function climateOf(outlook: number): Climate | null {
  return CLIMATES.find((c) => c.outlook === outlook)?.id ?? null;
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

/**
 * Pohled Řád (2026-11-30): struktura společnosti. Šest řádů = šest hodnot `societalOrder` z `field-options.ts`,
 * každý s rytou značkou na nejvyšším místě ostrova (glyphs.tsx `OrderGlyph`) a vlastním pohybem v plátně.
 */
export type Order = 'rise' | 'trosky' | 'enklavy' | 'mikrokosmos' | 'klec' | 'stin';

export const ORDERS: Array<{ id: Order; label: LocalizedString; order: string }> = [
  { id: 'rise', label: { cs: 'Zápasící říše a národy', en: 'Contending realms and nations' }, order: 'Contending realms and nations' },
  { id: 'trosky', label: { cs: 'Umírající svět v troskách', en: 'Dying world in ruins' }, order: 'Dying world in ruins' },
  { id: 'enklavy', label: { cs: 'Roztříštěné enklávy po kolapsu', en: 'Fragmented enclaves after collapse' }, order: 'Fragmented enclaves after collapse' },
  { id: 'mikrokosmos', label: { cs: 'Uzavřený mikrokosmos', en: 'A closed microcosm' }, order: 'A closed microcosm' },
  { id: 'klec', label: { cs: 'Totalitní a korporátní klec', en: 'Totalitarian and corporate cage' }, order: 'Totalitarian and corporate cage' },
  { id: 'stin', label: { cs: 'Svět ve stínu utajené moci', en: 'A world in the shadow of hidden power' }, order: 'A world in the shadow of hidden power' },
];

/** Řád ostrova podle struktury společnosti (anglický klíč z `field-options.ts`). */
export function orderOf(orderEn: string): Order | null {
  return ORDERS.find((o) => o.order === orderEn)?.id ?? null;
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
  { cs: 'drží směr', en: 'holds steady' },
  { cs: 'mírně se odchyluje', en: 'drifts slightly' },
  { cs: 'chvěje se', en: 'trembles' },
  { cs: 'bloudí', en: 'wanders' },
  { cs: 'točí se dokola', en: 'spins' },
];

/**
 * Pohledy mapy (2026-11-29, docs/mapa-pohledy-a-grafika.md): základ je čistý a každý pohled ukáže přes celou mapu
 * jedinou kategorii. Zapnutý je vždy jen jeden; `question` je otázka, na kterou pohled odpovídá.
 */
export type LensId = 'mapa' | 'pocasi' | 'moc' | 'rad' | 'tajemstvi' | 'vody' | 'kompas' | 'proudy' | 'vraky' | 'prisery';

/**
 * Pohledy Moře světů. `measures` = co pohled sleduje slovy atlasu (majitel 2026-11-29: z poetického jména musí být
 * hned vidět, o jakou kategorii jde): ukazuje se v hlavičce legendy, v okně u ostrova a v kartě ostrova.
 * Pořadí a `group` (2026-12-02, majitel): 0 základ · 1 nad ostrovem (moc, společnost) · 2 souřadnice
 * (vyhlídka, morálka, realita; Počasí sem patří od 2026-12-03) · 3 mezi ostrovy (témata) · 4 pod hladinou (co se stalo, co se neví, o čem se šeptá).
 */
/** `tag`: věcné slovo pod jménem pohledu v liště (audit Fable 10.10, 2026-12-17: obrazná jména se jinak zkoušela naslepo) */
export const LENSES: Array<{ id: LensId; group: number; label: LocalizedString; question: LocalizedString; measures: LocalizedString | null; tag: LocalizedString }> = [
  { id: 'mapa', group: 0, label: { cs: 'Ostrovy', en: 'Islands' }, question: { cs: 'Kde co leží a jak je to blízko?', en: 'Where does everything lie, and how near?' }, measures: null, tag: { cs: 'příbuznost', en: 'kinship' } },
  { id: 'moc', group: 1, label: { cs: 'Moc', en: 'Power' }, question: { cs: 'Odkud se bere moc?', en: 'Where does power come from?' }, measures: { cs: 'původ moci', en: 'source of power' }, tag: { cs: 'původ moci', en: 'source of power' } },
  { id: 'rad', group: 1, label: { cs: 'Řád', en: 'Order' }, question: { cs: 'Jak je společnost uspořádaná?', en: 'How is society ordered?' }, measures: { cs: 'struktura společnosti', en: 'societal order' }, tag: { cs: 'společnost', en: 'society' } },
  { id: 'pocasi', group: 2, label: { cs: 'Počasí', en: 'Weather' }, question: { cs: 'Svítá na ostrově naděje, nebo zoufalství?', en: 'Does hope dawn on the island, or despair?' }, measures: { cs: 'vyhlídka', en: 'outlook' }, tag: { cs: 'vyhlídka', en: 'outlook' } },
  { id: 'vody', group: 2, label: { cs: 'Vody', en: 'Waters' }, question: { cs: 'Jak jednoznačná je morálka?', en: 'How clear-cut is morality?' }, measures: { cs: 'morálka', en: 'morality' }, tag: { cs: 'morálka', en: 'morality' } },
  { id: 'kompas', group: 2, label: { cs: 'Kompas', en: 'Compass' }, question: { cs: 'Jak pevná je realita?', en: 'How firm is reality?' }, measures: { cs: 'realita', en: 'reality' }, tag: { cs: 'realita', en: 'reality' } },
  { id: 'proudy', group: 3, label: { cs: 'Proudy', en: 'Currents' }, question: { cs: 'Které téma světy spojuje?', en: 'Which theme joins the worlds?' }, measures: { cs: 'témata', en: 'themes' }, tag: { cs: 'témata', en: 'themes' } },
  { id: 'vraky', group: 4, label: { cs: 'Vraky', en: 'Wrecks' }, question: { cs: 'Co stojí v základech světa?', en: 'What lies in the foundations of the world?' }, measures: { cs: 'fundamentální události', en: 'fundamental events' }, tag: { cs: 'zlomy dějin', en: 'breaks in history' } },
  { id: 'tajemstvi', group: 4, label: { cs: 'Tajemství', en: 'Mystery' }, question: { cs: 'Co svět nikdy neřekne?', en: 'What will the world never tell?' }, measures: { cs: 'co svět neřekne', en: 'what the world withholds' }, tag: { cs: 'co svět neřekne', en: 'what it withholds' } },
  { id: 'prisery', group: 4, label: { cs: 'Příšery', en: 'Monsters' }, question: { cs: 'Co si sousední světy vyprávějí podobně?', en: 'What story do neighbouring worlds share?' }, measures: { cs: 'společný motiv', en: 'shared motif' }, tag: { cs: 'společné motivy', en: 'shared motifs' } },
];

/** Nadpisy skupin pohledů v liště (2026-12-03, majitel): čtenář hned vidí, že pohledy mají logiku. */
export const LENS_GROUPS: Record<number, LocalizedString> = {
  0: { cs: 'Na hladině', en: 'On the surface' },
  1: { cs: 'Nad ostrovem', en: 'Above the island' },
  2: { cs: 'Souřadnice', en: 'Coordinates' },
  3: { cs: 'Mezi ostrovy', en: 'Between islands' },
  4: { cs: 'Pod hladinou', en: 'Below the surface' },
};

export const isLens = (v: string | null | undefined): v is LensId => LENSES.some((l) => l.id === v);

/** Vody kolem ostrova podle Morálky 1–5 (jednoznačné → komplexní): slovo do legendy pohledu Vody. */
export const WATER_WORDS: LocalizedString[] = [
  { cs: 'klidná hladina', en: 'still water' },
  { cs: 'zčeřená voda', en: 'rippled water' },
  { cs: 'mělčiny', en: 'shoals' },
  { cs: 'příboj', en: 'surf' },
  { cs: 'víry', en: 'whirlpools' },
];

/**
 * Barvy hodnot v pohledech (2026-11-29, majitel: animaci má podpořit barva, aby byla hodnota jasná na první pohled).
 * Barva je třetí kód vedle tvaru a pohybu. Výčtové pohledy (Počasí, Moc) mají vlastní barvu na hodnotu, stupnice
 * (Vody, Kompas) jednu řadu od klidné po vypjatou. Barvy archetypů se v pohledech nepoužívají (ostrovy jsou šedé),
 * takže se s nimi tyhle neperou. Každá má světlou podobu na papír a tmavou na noc.
 */
export const LENS_HUES: Record<string, { light: string; dark: string }> = {
  // Počasí
  jasno: { light: '#B07E1F', dark: '#F0C36A' },
  zatazeno: { light: '#6E6A4E', dark: '#B5AF90' },
  mlha: { light: '#6F82A6', dark: '#A9B8D6' },
  boure: { light: '#3C3F96', dark: '#8E94F2' },
  dusno: { light: '#9A4A27', dark: '#DD8D62' },
  vitr: { light: '#1C8573', dark: '#62D2BA' },
  // Moc
  zvonice: { light: '#74499E', dark: '#C4A2EF' },
  vez: { light: '#AD3577', dark: '#F08DC1' },
  obelisk: { light: '#B07E1F', dark: '#F0C36A' },
  komin: { light: '#27789F', dark: '#76C6EA' },
  hrad: { light: '#A5412B', dark: '#EE8F79' },
  kostra: { light: '#4A8529', dark: '#9BD775' },
  // Řád (struktura společnosti)
  rise: { light: '#A5412B', dark: '#EE8F79' },
  trosky: { light: '#7D6B55', dark: '#CDB9A0' },
  enklavy: { light: '#4A8529', dark: '#9BD775' },
  mikrokosmos: { light: '#74499E', dark: '#C4A2EF' },
  klec: { light: '#27789F', dark: '#76C6EA' },
  stin: { light: '#AD3577', dark: '#F08DC1' },
  // Tajemství: od 2026-11-30 barvu ostrova nese druh tajemství (majitel); kdo mezeru drží, nese okraj koule a pohyb.
  // Barvy držitelů zůstávají pro pohled z paluby v deníku.
  'postava-bez-tvare': { light: '#74499E', dark: '#C4A2EF' },
  'sila-bez-jmena': { light: '#AD3577', dark: '#F08DC1' },
  'ztracena-udalost': { light: '#B07714', dark: '#F0BF57' },
  'za-koncem': { light: '#2D7A9E', dark: '#7EC4E6' },
  'zamceno-tvurci': { light: '#A3362F', dark: '#EE8577' },
  'ceka-na-pokracovani': { light: '#B07714', dark: '#F0BF57' },
  'otevreno-vykladu': { light: '#2D7A9E', dark: '#7EC4E6' },
  // Proudy: jeden proud najednou, jedna barva mořské vody
  proud: { light: '#1F8291', dark: '#67D0DC' },
  // Vody (Morálka): od klidné hladiny po víry
  m0: { light: '#5FA590', dark: '#93D6BF' },
  m1: { light: '#2A8A8C', dark: '#6CCFD0' },
  m2: { light: '#3B72B8', dark: '#84AEF2' },
  m3: { light: '#6A4FB0', dark: '#B29CF5' },
  m4: { light: '#B03A86', dark: '#F08CC8' },
  // Kompas (Realita): od pevného severu po střelku, která se točí
  r0: { light: '#4E6E9E', dark: '#93B2E6' },
  r1: { light: '#2F8F86', dark: '#6FD0C4' },
  r2: { light: '#8A8C2E', dark: '#CFD06E' },
  r3: { light: '#C08A1E', dark: '#F2C063' },
  r4: { light: '#C24F2A', dark: '#F58C66' },
  // Vraky: stáří fundamentální události jako hloubka vody (2026-12-01, majitel): nedávno zelená mělčina,
  // dávno tyrkysová, pradávno hlubinná modř, mýtický čas fialová tma pod dnem
  myth: { light: '#6E4FA8', dark: '#B9A2F0' },
  pradavno: { light: '#2D63A6', dark: '#86B2EE' },
  davno: { light: '#1E8378', dark: '#6CD0C2' },
  nedavno: { light: '#437A0F', dark: '#A6D86A' },
  // Příšery: jedna barva staré mapy (rumělka, jak se na mapách kreslili tvorové)
  prisera: { light: '#A8452F', dark: '#EE9278' },
  // Tváře (plavba ve scénách): typologie eseje, nejvýš čtyři tváře na plavbu (čtvrtá 2026-12-03 pro Mluví už jen mrtví)
  tvar0: { light: '#B07E1F', dark: '#F0C36A' },
  tvar1: { light: '#A3362F', dark: '#EE8577' },
  tvar2: { light: '#2D63A6', dark: '#86B2EE' },
  tvar3: { light: '#6E4FA8', dark: '#BDA4F2' },
};

export const level = (v: number) => Math.min(5, Math.max(1, Math.round(v))) - 1;

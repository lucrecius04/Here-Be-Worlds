/**
 * Hlubina času (/hlubina-casu/): časové osy kronik jako hloubka v letech před přítomností světa.
 * Data v data/meta/deep-time.json (ověřená proti Faktografii kronik). Tady jen typy, odvozené
 * údaje a měřítko (logaritmické od jednoho roku, pod rokem odmocnina, dole mýtický čas).
 */
import { zPrepCs } from './cz-prep';
import raw from '../../data/meta/deep-time.json';

export type DeepKind = 'origin' | 'turn' | 'catastrophe' | 'game';
/** Hloubka: roky, [od, do] = odhad, 'myth' = mýtický čas, null = kronika datum neuvádí. */
export type DeepAgo = number | [number, number] | 'myth' | null;
export type DeepEvent = {
  ago?: DeepAgo;
  /** Roky po přítomnosti (pozdější díly a odbočky); jen v seznamu. */
  after?: number | [number, number];
  when: string;
  kind: DeepKind;
  /**
   * Název hry: událost je hraný díl (ryska v grafech, popisek). Má ho každá událost druhu `game`
   * a může ho mít i katastrofa nebo předěl, který je zároveň dílem (pád Raccoon City = Resident Evil 2 a 3).
   */
  game?: string;
  text: string;
};
export type DeepWorld = { present: string; presentYear?: number; cycle?: string; events: DeepEvent[] };

export const DEEP_TIME: Record<string, DeepWorld> = (raw as unknown as { worlds: Record<string, DeepWorld> }).worlds;

export const isRange = (ago: DeepAgo | undefined): ago is [number, number] => Array.isArray(ago);
export const isPlaced = (e: DeepEvent) => typeof e.ago === 'number' || isRange(e.ago);
/** Hloubka pro řazení a měřítko: u odhadu geometrický střed. */
export const agoMid = (ago: DeepAgo | undefined): number | null =>
  typeof ago === 'number' ? ago : isRange(ago) ? Math.sqrt(Math.max(ago[0], 1e-6) * ago[1]) : null;
export const agoMax = (ago: DeepAgo | undefined): number | null =>
  typeof ago === 'number' ? ago : isRange(ago) ? ago[1] : null;

/** Odstup pozdějšího dílu od přítomnosti (u odhadu geometrický střed). */
export const afterMid = (after: DeepEvent['after']): number | null =>
  typeof after === 'number' ? after : Array.isArray(after) ? Math.sqrt(Math.max(after[0], 1e-6) * after[1]) : null;

/** Hraný díl s datem: `ago` = hloubka pod přítomností (u odhadu střed), přítomnost má 0. */
export type GamePart = { e: DeepEvent; ago: number };
/** Pozdější díl nebo událost po přítomnosti: `after` = roky po přítomnosti. */
export type LaterPart = { e: DeepEvent; after: number; isGame: boolean };

/**
 * Hrané díly pod hladinou (události s názvem hry a datem), od nejstaršího po přítomnost.
 * Oba grafy je kreslí jako rysky v období her; díly bez data (Dark Souls I–II) tu nejsou.
 */
export function gameParts(world: DeepWorld): GamePart[] {
  return world.events
    .filter((e) => Boolean(e.game) && e.after === undefined && agoMid(e.ago) !== null)
    .map((e) => ({ e, ago: agoMid(e.ago)! }))
    .sort((a, b) => b.ago - a.ago);
}

/** Popis dílu bez opakovaného názvu hry: „Fallout 3: Projekt Čistota“ → „Projekt Čistota“. */
export function partDetail(e: DeepEvent): string {
  const game = e.game;
  if (!game) return '';
  if (e.text === game) return '';
  if (e.text.startsWith(`${game}: `)) return e.text.slice(game.length + 2);
  const i = e.text.indexOf(': ');
  // „Odyssey: …“ u hry „Assassin's Creed Odyssey“
  if (i > 0 && game.endsWith(e.text.slice(0, i))) return e.text.slice(i + 2);
  return e.text;
}

/** Díly a události po přítomnosti, od nejbližšího. Hry jsou plný kroužek, ostatní (seriál, epilog) prázdný. */
export function laterParts(world: DeepWorld): LaterPart[] {
  return world.events
    .filter((e) => afterMid(e.after) !== null)
    .map((e) => ({ e, after: afterMid(e.after)!, isGame: Boolean(e.game) }))
    .sort((a, b) => a.after - b.after);
}

export type DeepSummary = {
  /** Nejhlubší umístěná událost (u odhadu horní mez). */
  deepest: number;
  /** Totéž pro řazení (u odhadu geometrický střed). */
  deepestMid: number;
  deepestEvent: DeepEvent | null;
  /** Období her: od přítomnosti po nejstarší datovaný díl (u odhadu střed, jako jeho ryska). */
  played: number;
  hasMyth: boolean;
  /** Žádné přesné datum kromě přítomnosti (jen odhady a mýtus). */
  noDates: boolean;
};

export function summarize(world: DeepWorld): DeepSummary {
  let deepest = 0;
  let deepestMid = 0;
  let deepestEvent: DeepEvent | null = null;
  for (const e of world.events) {
    const max = agoMax(e.ago);
    const mid = agoMid(e.ago);
    if (max === null || mid === null) continue;
    if (mid > deepestMid) {
      deepestMid = mid;
      deepest = max;
      deepestEvent = e;
    }
  }
  const played = Math.max(0, ...gameParts(world).map((p) => p.ago));
  return {
    deepest,
    deepestMid,
    deepestEvent,
    played,
    hasMyth: world.events.some((e) => e.ago === 'myth'),
    noDates: !world.events.some((e) => typeof e.ago === 'number' && e.ago > 0),
  };
}

/* ---------- měřítko ---------- */

export const SCALE = {
  /** výška pásma pod jeden rok (odmocnina) */
  subYear: 34,
  /** výška jednoho řádu (×10) v podrobné části (1 rok – 100 000 let) */
  decade: 85,
  /** poslední řád podrobné části: 10^5 = 100 000 let (35 ze 43 světů nesahá hlouběji) */
  detailLog: 5,
  /** začátek stlačené propasti: 10^6 = milion let (mezi 100 000 a milionem žádný svět neleží) */
  abyssLog: 6,
  /** výška zlomu stupnice jako podíl řádu */
  breakShare: 0.4,
  /** výška řádu v propasti jako podíl řádu */
  abyssShare: 0.33,
  /** nejhlubší řád na stupnici (10^9,4 ≈ 2,5 miliardy let; nejhlubší svět sahá na miliardu) */
  maxLog: 9.4,
  /** mezera mezi měřitelným a mýtickým časem */
  gap: 14,
  /** výška mýtického pásma */
  myth: 92,
};

/**
 * Svislá poloha pod hladinou (0 = teď) v jednotkách SVG.
 * Stupnice se zlomem: pod rok odmocnina, 1 rok – 100 000 let po řádech podrobně,
 * pak zlom (100 000 let – milion, kde žádný svět neleží) a stlačená propast milion – miliarda.
 */
export function depthY(years: number, decade = SCALE.decade): number {
  if (years <= 0) return 0;
  if (years < 1) return SCALE.subYear * Math.sqrt(years);
  const l = Math.min(Math.log10(years), SCALE.maxLog);
  const detail = SCALE.subYear + Math.min(l, SCALE.detailLog) * decade;
  if (l <= SCALE.detailLog) return detail;
  const brk = decade * SCALE.breakShare;
  if (l < SCALE.abyssLog) return detail + ((l - SCALE.detailLog) / (SCALE.abyssLog - SCALE.detailLog)) * brk;
  return detail + brk + (l - SCALE.abyssLog) * decade * SCALE.abyssShare;
}

/**
 * Opak `depthY`: kolik let leží v dané hloubce pod hladinou (jednotky SVG). Ve zlomu stupnice vrací `null`
 * (mezi 100 000 lety a milionem žádný svět neleží a stupnice tam neměří). Řez napříč světy.
 */
export function yearsAt(y: number, decade = SCALE.decade): number | null {
  if (y <= 0) return 0;
  if (y <= SCALE.subYear) return (y / SCALE.subYear) ** 2;
  const detailEnd = SCALE.subYear + SCALE.detailLog * decade;
  if (y <= detailEnd) return 10 ** ((y - SCALE.subYear) / decade);
  const brk = decade * SCALE.breakShare;
  if (y < detailEnd + brk) return null;
  return 10 ** Math.min(SCALE.maxLog, SCALE.abyssLog + (y - detailEnd - brk) / (decade * SCALE.abyssShare));
}

/** Zaokrouhlení na kulaté číslo pro popisek hloubky (1 500, 20 000, 3 miliony). */
export function roundYears(years: number): number {
  if (years < 1) return years;
  const p = 10 ** Math.floor(Math.log10(years));
  const step = years / p < 3 ? p / 2 : p;
  return Math.max(1, Math.round(years / step) * step);
}

/** Zlom stupnice: od–do v jednotkách SVG pod hladinou. */
export const breakZone = (decade = SCALE.decade) => [depthY(10 ** SCALE.detailLog, decade), depthY(10 ** SCALE.abyssLog, decade)] as const;

export const measuredHeight = (decade = SCALE.decade) => depthY(10 ** SCALE.maxLog, decade);
export const mythTop = (decade = SCALE.decade) => measuredHeight(decade) + SCALE.gap;

/** Řády na stupnici: 1 rok … miliarda let. */
export const DECADES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Délky z našeho světa pro měřítko (šedé značky u stupnice). */
/* ---------- naše časová osa (světy s naším letopočtem) ---------- */

/** Rok události v našem letopočtu (u odhadu střed), nebo null. */
export function eventYear(e: DeepEvent, presentYear: number): number | null {
  if (e.after !== undefined) return typeof e.after === 'number' ? presentYear + e.after : null;
  const mid = agoMid(e.ago);
  return mid === null ? null : presentYear - mid;
}

/** Rok slovy: „1543“, „852 př. n. l.“, „před 60 miliony let“. */
export function formatYear(year: number, locale: Loc): string {
  const y = Math.round(year);
  if (y >= 1) return y >= 10000 ? nf(y, locale) : String(y);
  const bc = 1 - y;
  if (bc < 1e6) return locale === 'cs' ? `${nf(bc, locale)} př. n. l.` : `${nf(bc, locale)} BC`;
  if (bc < 1e9) return locale === 'cs' ? `${nf(Number((bc / 1e6).toPrecision(2)), locale, 1)} mil. let př. n. l.` : `${nf(Number((bc / 1e6).toPrecision(2)), locale, 1)} million years BC`;
  return locale === 'cs' ? `${nf(Number((bc / 1e9).toPrecision(2)), locale, 1)} mld. let př. n. l.` : `${nf(Number((bc / 1e9).toPrecision(2)), locale, 1)} billion years BC`;
}

/** Události z našeho světa na naší časové ose; `year` = rok (záporný = před n. l.), `when` = popisek data. */
export const YARDSTICKS: Array<{ year: number; key: string; when: string }> = [
  { year: -3200, key: 'deepTime.yardWriting', when: 'deepTime.yardWritingWhen' },
  { year: -300000, key: 'deepTime.yardSapiens', when: 'deepTime.yardSapiensWhen' },
  { year: -66000000, key: 'deepTime.yardDinosaurs', when: 'deepTime.yardDinosaursWhen' },
  { year: -4540000000, key: 'deepTime.yardEarth', when: 'deepTime.yardEarthWhen' },
];

/* ---------- slovy ---------- */

type Loc = 'cs' | 'en';
export const nf = (n: number, locale: Loc, digits = 0) =>
  n.toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB', { maximumFractionDigits: digits });
const csPlural = (n: number, one: string, few: string, many: string) =>
  n === 1 ? one : n >= 2 && n <= 4 && Number.isInteger(n) ? few : many;

/** Délka slovy: „22 minut“, „11 dní“, „4 208 let“, „37 milionů let“, „1 miliarda let“. */
export function formatDuration(years: number, locale: Loc): string {
  if (years <= 0) return locale === 'cs' ? 'teď' : 'now';
  if (years < 1 / 365) {
    const m = Math.round(years * 525960);
    return locale === 'cs' ? `${m} ${csPlural(m, 'minuta', 'minuty', 'minut')}` : `${m} minutes`;
  }
  if (years < 1) {
    const d = Math.round(years * 365);
    return locale === 'cs' ? `${d} ${csPlural(d, 'den', 'dny', 'dní')}` : `${d} ${d === 1 ? 'day' : 'days'}`;
  }
  if (years < 1e6) {
    const y = Math.round(years);
    return locale === 'cs' ? `${nf(y, locale)} ${csPlural(y, 'rok', 'roky', 'let')}` : `${nf(y, locale)} ${y === 1 ? 'year' : 'years'}`;
  }
  if (years < 1e9) {
    const m = Number((years / 1e6).toPrecision(2));
    return locale === 'cs' ? `${nf(m, locale, 1)} ${csPlural(m, 'milion', 'miliony', 'milionů')} let` : `${nf(m, locale, 1)} million years`;
  }
  const b = Number((years / 1e9).toPrecision(2));
  return locale === 'cs'
    ? `${nf(b, locale, 1)} ${Number.isInteger(b) ? csPlural(b, 'miliarda', 'miliardy', 'miliard') : 'miliardy'} let`
    : `${nf(b, locale, 1)} billion years`;
}

/** Délka ve 2. pádě s předložkou: „z 1 miliardy let“, „ze 4 208 let“, „z 1 roku“ (věty „948 let z …“). */
export function formatDurationOf(years: number, locale: Loc): string {
  if (locale !== 'cs') return `of ${formatDuration(years, locale)}`;
  const gen = (n: number, one: string, many: string) => (n === 1 ? one : many);
  let num: number;
  let words: string;
  if (years < 1 / 365) {
    num = Math.round(years * 525960);
    words = gen(num, 'minuty', 'minut');
  } else if (years < 1) {
    num = Math.round(years * 365);
    words = gen(num, 'dne', 'dní');
  } else if (years < 1e6) {
    num = Math.round(years);
    words = gen(num, 'roku', 'let');
  } else if (years < 1e9) {
    num = Number((years / 1e6).toPrecision(2));
    words = `${Number.isInteger(num) ? gen(num, 'milionu', 'milionů') : 'milionu'} let`;
  } else {
    num = Number((years / 1e9).toPrecision(2));
    words = `${Number.isInteger(num) ? gen(num, 'miliardy', 'miliard') : 'miliardy'} let`;
  }
  return `${zPrepCs(num)} ${nf(num, locale, 1)} ${words}`;
}

const MAGNITUDE: Array<[number, number, { cs: string; en: string }]> = [
  [100, 1000, { cs: 'řádově staletí', en: 'centuries' }],
  [1000, 10000, { cs: 'řádově tisíce let', en: 'thousands of years' }],
  [100000, 1000000, { cs: 'statisíce let', en: 'hundreds of millennia' }],
  [1000000, 10000000, { cs: 'miliony let', en: 'millions of years' }],
  [10000000, 100000000, { cs: 'desítky milionů let', en: 'tens of millions of years' }],
];

/** Hloubka události slovy (bez „před“): číslo, odhad, mýtus nebo „bez data“. */
export function formatAgo(e: DeepEvent, locale: Loc, exact = false): string {
  if (e.after !== undefined) {
    const a = e.after;
    if (Array.isArray(a)) {
      const m = MAGNITUDE.find(([lo, hi]) => lo === a[0] && hi === a[1]);
      return `+ ${m ? m[2][locale] : `${nf(a[0], locale)}–${formatDuration(a[1], locale)}`}`;
    }
    return `+ ${formatDuration(a, locale)}`;
  }
  const ago = e.ago;
  if (ago === 'myth') return locale === 'cs' ? 'mýtický čas' : 'mythic time';
  if (ago === null || ago === undefined) return locale === 'cs' ? 'bez data' : 'undated';
  if (Array.isArray(ago)) {
    // `exact`: rozpětí čísly i tam, kde jinak stačí řád slovy („10–100 milionů let“ místo „desítky milionů let“),
    // aby číslo sedělo na řazení a na pruh, který sahá k horní mezi (majitel 2026-12-13)
    const m = exact ? undefined : MAGNITUDE.find(([lo, hi]) => lo === ago[0] && hi === ago[1]);
    if (m) return m[2][locale];
    // Od menšího čísla k většímu (majitel 2026-12-13: „1–10 milionů let“, ne „10–1 milion let“): „66–450 milionů let“, „53–851 let“.
    const [lo, hi] = ago;
    if (hi >= 1e6) {
      const unit = lo >= 1e9 ? 1e9 : lo >= 1e6 ? 1e6 : 0;
      if (!unit || (hi >= 1e9) !== (lo >= 1e9)) return `${formatDuration(lo, locale)} – ${formatDuration(hi, locale)}`;
      return `${nf(Number((lo / unit).toPrecision(2)), locale, 1)}–${formatDuration(hi, locale)}`;
    }
    return `${nf(lo, locale)}–${formatDuration(hi, locale)}`;
  }
  return formatDuration(ago, locale);
}

/**
 * Podíl hraní na dějinách světa slovy (2026-12-10, oddíl Jak velký kus dějin hraješ a pás Hlubiny na stránce světa):
 * nejbližší zlomek, pod 6 % „zlomek“, od 97 % „celé“. Vrací příponu klíče `deepTime.share…`.
 */
const SHARE_STEPS: Array<[number, string]> = [
  [1, 'All'],
  [3 / 4, '34'],
  [1 / 2, '12'],
  [1 / 3, '13'],
  [1 / 4, '14'],
  [1 / 6, '16'],
  [1 / 10, '110'],
];

export function shareBucket(share: number): string {
  if (share >= 0.97) return 'All';
  if (share < 0.06) return 'Bit';
  let best = SHARE_STEPS[0];
  for (const st of SHARE_STEPS) if (Math.abs(Math.log(share / st[0])) < Math.abs(Math.log(share / best[0]))) best = st;
  return best[1];
}

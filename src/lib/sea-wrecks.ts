/**
 * Vraky na Moři světů (pohled Vraky, návrh B17 v docs/mapa-pohledy-a-grafika.md, rozhodnutí majitele 2026-11-29).
 *
 * Vrak = fundamentální událost světa: rána, na které svět stojí. Zdroj jsou události Hlubiny času
 * (`deep-time.json`, druhy `catastrophe` a `origin` a každá událost v mýtickém čase); text u vraku je výňatek
 * z kroniky (`data/meta/sea-wrecks.json`): z vyprávění, nebo řádek časové osy ve Faktografii, kde vyprávění nemá čitelné místo.
 *
 * Poloha nese stáří: vrak leží na lince hloubky, která odpovídá jeho stáří (linky = počet číslic let, jako
 * `depthLines`), mýtický na tečkované lince mýtického času. Událost bez data dostane místo mezi sousedy
 * podle pořadí v kronice. Jen při sestavení.
 */
import raw from '../../data/meta/sea-wrecks.json';
import { DEEP_TIME, agoMid, formatAgo, summarize } from './deep-time';
import type { DeepEvent } from './deep-time';
import { depthLines } from './sea-chart';

/** Pásmo stáří: barva a řádek legendy pohledu Vraky. */
export type WreckBand = 'myth' | 'pradavno' | 'davno' | 'nedavno';
export const WRECK_BANDS: Array<{ id: WreckBand; label: { cs: string; en: string }; note: { cs: string; en: string } }> = [
  { id: 'myth', label: { cs: 'mýtický čas', en: 'mythic time' }, note: { cs: 'zatopená svatyně', en: 'sunken shrine' } },
  { id: 'pradavno', label: { cs: 'pradávno', en: 'in deep time' }, note: { cs: 'před více než 10 000 lety', en: 'more than 10,000 years ago' } },
  { id: 'davno', label: { cs: 'dávno', en: 'long ago' }, note: { cs: 'před 100 až 10 000 lety', en: '100 to 10,000 years ago' } },
  { id: 'nedavno', label: { cs: 'nedávno', en: 'recently' }, note: { cs: 'v posledních sto letech', en: 'within the last century' } },
];

type Entry = { when: string; title: string; anchor: string; excerpt: string; source: WreckSource };
/** Odkud je text u vraku: vyprávění kroniky, časová osa ve Faktografii, nebo text atlasu podle kroniky. */
export type WreckSource = 'kronika' | 'faktografie' | 'atlas';
const ENTRIES = (raw as unknown as { worlds: Record<string, Entry[]> }).worlds;

export type Wreck = {
  /** Klíč události (`when` z Hlubiny času). */
  key: string;
  title: string;
  /** Datace z kroniky („1E 700“, „Věk prastarých“) a hloubka slovy („řádově tisíce let“, „mýtický čas“). */
  when: string;
  age: { cs: string; en: string };
  /** Věta z Hlubiny času. */
  text: string;
  excerpt: string;
  source: WreckSource;
  /** Kotva v kronice: oddíl vyprávění (`?view=chronicle#kotva`), nebo časová osa (`?view=appendices#kotva`). */
  anchor: string;
  band: WreckBand;
  myth: boolean;
  /** Linka hloubky, na které vrak leží (0 = nejblíž břehu), u mýtického -1 = tečkovaná linka. */
  ring: number;
};

/** Je událost vrakem? Fundamentální události a počátky, k tomu všechno z mýtického času. */
export const isWreckEvent = (e: DeepEvent) => e.kind === 'catastrophe' || e.kind === 'origin' || e.ago === 'myth';

const digits = (years: number) => (years < 1 ? 1 : Math.floor(Math.log10(years)) + 1);

const bandOf = (years: number | null, myth: boolean): WreckBand =>
  myth ? 'myth' : years === null ? 'davno' : years >= 10000 ? 'pradavno' : years >= 100 ? 'davno' : 'nedavno';

/** Vraky jednoho světa od nejstaršího po nejmladší (pořadí kroniky). */
export function worldWrecks(id: string): Wreck[] {
  const world = DEEP_TIME[id];
  if (!world) return [];
  const entries = new Map((ENTRIES[id] ?? []).map((e) => [e.when, e]));
  const lines = depthLines(summarize(world).deepest || null);
  const events = world.events.filter(isWreckEvent);
  // hloubka v letech; bez data se dopočítá z nejbližších datovaných sousedů (geometrický průměr), aby vrak
  // ležel mezi nimi, jako v kronice
  const mids = events.map((e) => (e.ago === 'myth' ? null : agoMid(e.ago)));
  const placed = mids.map((m, k) => {
    if (m !== null || events[k].ago === 'myth') return m;
    let before: number | null = null;
    for (let j = k - 1; j >= 0; j -= 1) if (mids[j] !== null) { before = mids[j]; break; }
    let after: number | null = null;
    for (let j = k + 1; j < mids.length; j += 1) if (mids[j] !== null) { after = mids[j]; break; }
    // starší než první datovaná událost a s mýtem nad sebou: hned pod mýtickou linkou
    if (before === null && after !== null) return events.slice(0, k).some((e) => e.ago === 'myth') ? Math.max(after * 10, 10 ** Math.max(0, lines - 1)) : after * 3;
    if (before !== null && after !== null) return Math.sqrt(Math.max(before, 1e-3) * Math.max(after, 1e-3));
    if (before !== null) return Math.max(before / 10, 0.01);
    return null;
  });
  return events.map((e, k) => {
    const entry = entries.get(e.when);
    const myth = e.ago === 'myth';
    const years = placed[k];
    const ring = myth ? -1 : years === null ? Math.max(0, lines - 1) : Math.min(Math.max(0, lines - 1), digits(years) - 1);
    return {
      key: e.when,
      title: entry?.title ?? e.when,
      when: e.when,
      age: { cs: e.ago === null ? 'datum neuvedeno' : formatAgo(e, 'cs'), en: e.ago === null ? 'date not given' : formatAgo(e, 'en') },
      text: e.text,
      excerpt: entry?.excerpt ?? '',
      source: entry?.source ?? 'kronika',
      anchor: entry?.anchor ?? '',
      band: bandOf(years, myth),
      myth,
      ring,
    };
  });
}

/** Všechny klíče vraků, které čekají na text (pro test). */
export function missingWreckTexts(ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) for (const w of worldWrecks(id)) if (!w.excerpt.trim() || (!w.anchor && w.source !== 'atlas')) out.push(`${id}: ${w.key}`);
  return out;
}

/** Záznamy v sea-wrecks.json, ke kterým už v Hlubině času není událost (přejmenovaná nebo smazaná). */
export function staleWreckEntries(): string[] {
  const out: string[] = [];
  for (const [id, list] of Object.entries(ENTRIES)) {
    const keys = new Set((DEEP_TIME[id]?.events ?? []).filter(isWreckEvent).map((e) => e.when));
    for (const e of list) if (!keys.has(e.when)) out.push(`${id}: ${e.when}`);
  }
  return out;
}

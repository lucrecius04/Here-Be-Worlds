/**
 * Teoretické zázemí jako rejstřík pramenů (rozbor „Teoretické zázemí — rozbor a návrhy“, 2026-12-14).
 * Jen při sestavení: text zůstává v content/essays/teoreticke-zazemi.md (oddíl ## = oblast, ### = heslo),
 * údaje k heslům (obor, díla, pojmy, co tvrdí, výhrada) jsou v data/meta/sources.json.
 * Kotvy hesel jsou stejné jako dřív, takže margináliím esejí i hledání v textech dál sedí.
 */
import raw from '../../content/essays/teoreticke-zazemi.md?raw';
import data from '../../data/meta/sources.json';
import anatomyRaw from '../../content/essays/anatomie-herniho-lore.md?raw';
import { slugifyChronicleHeading } from './chronicle-toc';
import { SOURCE_FORMS } from './trail-end';
import { trailEssays } from './trail-pages';
import { TRAILS, TRAIL_GROUPS, trailSlug } from './trails';
import { trailImages } from './trail-images';
import { uiT } from './i18n';

type Work = { title: string; year: number | null; terms: string[]; claim: string };
type EntryData = { name: string; field: string; works?: Work[]; caveat?: string; pages?: { label: string; href: string }[] };
const DATA = data as { areas: Record<string, string>; entries: Record<string, EntryData> };

export type SourceUse = { slug: string; title: string; image?: string };
export type SourceEntry = {
  id: string;
  heading: string;
  /** jméno (část nadpisu před dvojtečkou) */
  who: string;
  /** celé jméno autora (lišta hesla) */
  name: string;
  /** pojem (část nadpisu za dvojtečkou) */
  concept: string;
  field: string;
  works: Work[];
  caveat?: string;
  body: string;
  trails: SourceUse[];
  pages: { label: string; href: string }[];
  /** model atlasu, ne pramen */
  model?: boolean;
};
export type SourceArea = { id: string; title: string; lead: string; question: string; entries: SourceEntry[] };

const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*/);
export const meta = (key: string) =>
  fm ? new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm').exec(fm[1])?.[1]?.trim() : undefined;
const md = fm ? raw.slice(fm[0].length).trim() : raw.trim();

/** Oddíly ## v pořadí textu. */
const sections = md.split(/^## /m).filter(Boolean).map((s) => {
  const nl = s.indexOf('\n');
  return { title: s.slice(0, nl).trim(), body: s.slice(nl + 1).trim() };
});
const section = (title: string) => sections.find((s) => s.title === title)?.body ?? '';

/** Tvary jmen pro hledání v esejích: z marginálií, a pro hesla bez autora vlastní. */
const EXTRA_FORMS: Record<string, string[]> = {
  'Mendlesohn a James': ['Edward James', 'Fantasyland'],
  'Smith a Worch': ['Harvey Smith', 'Smith a Worch', 'Worch'],
  'Vizní dokument Planescape': ['vizní dokument', 'vizním dokumentu'],
  'Herní vyprávění': ['šest kruhů'],
};
const LETTER = 'A-Za-zÀ-ž';
function mentions(text: string, forms: string[]): boolean {
  if (!forms.length) return false;
  const esc = forms.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![${LETTER}])(?:${esc.join('|')})(?![${LETTER}])`).test(text);
}
/** Text eseje bez seznamu zdrojů: zmínka jen v literatuře se nepočítá. */
const withoutSources = (text: string) => text.split(/^## Zdroje/m)[0];

const essays = TRAILS.map((tr) => {
  const e = trailEssays.find((x) => x.trailId === tr.id && x.approved);
  const image = trailImages(import.meta.env.BASE_URL ?? '/', tr.id)[0]?.src;
  return e ? { trailId: tr.id, slug: trailSlug(tr.id), title: e.title, image, text: withoutSources(e.markdown) } : null;
}).filter((e): e is NonNullable<typeof e> => Boolean(e));
const anatomy = withoutSources(anatomyRaw);

const AREA_SKIP = new Set(['Úvodem', 'Jak s prameny pracujeme', 'Co by sem ještě patřilo', 'Zdroje']);

export const sourceAreas: SourceArea[] = sections
  .filter((s) => !AREA_SKIP.has(s.title))
  .map((s) => {
    const parts = s.body.split(/^### /m);
    const lead = parts[0].trim();
    const entries = parts.slice(1).map((p): SourceEntry => {
      const nl = p.indexOf('\n');
      const heading = p.slice(0, nl).trim();
      const body = p.slice(nl + 1).trim();
      const colon = heading.indexOf(':');
      const who = colon > 0 ? heading.slice(0, colon).trim() : heading;
      const concept = colon > 0 ? heading.slice(colon + 1).trim() : '';
      const d = DATA.entries[heading];
      if (!d) throw new Error(`sources.json: chybí heslo „${heading}“`);
      const forms = [...(SOURCE_FORMS[who] ?? []), ...(EXTRA_FORMS[who] ?? [])];
      const trails = essays.filter((e) => mentions(e.text, forms)).map((e) => ({ slug: e.slug, title: e.title, image: e.image }));
      const pages = [...(d.pages ?? [])];
      if (mentions(anatomy, forms)) pages.push({ label: 'Anatomie herního lore', href: '/anatomie-herniho-lore/' });
      return {
        id: slugifyChronicleHeading(heading),
        heading,
        who,
        name: d.name,
        concept,
        field: d.field,
        works: d.works ?? [],
        caveat: d.caveat,
        body,
        trails,
        pages,
        model: d.field === 'model atlasu' || undefined,
      };
    });
    return { id: slugifyChronicleHeading(s.title), title: s.title, lead, question: DATA.areas[s.title] ?? '', entries };
  });

export const sourceEntries = sourceAreas.flatMap((a) => a.entries);

/** Úvod, metoda, co dočíst a literatura (beze změny z textu). */
export const sourceIntro = section('Úvodem');
export const sourceMethod = section('Jak s prameny pracujeme');
export const sourceMore = section('Co by sem ještě patřilo');
/** Literatura: jméno autora před dvojtečkou tučně, aby se seznam dal projíždět očima. */
export const sourceBiblio = section('Zdroje').replace(/^- (?!\[|\*)([^:\n*„]{3,80}?):/gm, '- **$1**:');

/** Rejstřík autorů A–Z: příjmení (u dvojic první), odkaz na heslo. */
const SORT = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const CS = new Intl.Collator('cs', { sensitivity: 'base' });
const LETTER_OF = (s: string) => {
  const ch = s.normalize('NFC').charAt(0).toUpperCase();
  return ch === 'C' && /^ch/i.test(s) ? 'Ch' : ch;
};
function authorLabel(e: SourceEntry): string {
  if (e.model) return 'Šest kruhů vyprávění';
  if (e.who === 'Jan Assmann') return 'Assmann, Jan';
  if (e.who === 'Aleida Assmannová') return 'Assmannová, Aleida';
  if (e.who === 'Vizní dokument Planescape') return 'Planescape: Torment, vizní dokument';
  if (e.who === 'Drobnější prameny k mýtu') return 'Mýty o stvoření z těla boha';
  return e.who;
}
export type IndexLetter = { letter: string; items: { label: string; id: string }[] };
function byLetter(items: { label: string; id: string }[]): IndexLetter[] {
  const sorted = [...items].sort((a, b) => CS.compare(a.label, b.label));
  const out: IndexLetter[] = [];
  for (const it of sorted) {
    const l = LETTER_OF(it.label);
    const last = out[out.length - 1];
    if (last && last.letter === l) last.items.push(it);
    else out.push({ letter: l, items: [it] });
  }
  return out;
}
export const authorIndex = byLetter(sourceEntries.map((e) => ({ label: authorLabel(e), id: e.id })));
export const termIndex = byLetter(
  sourceEntries.flatMap((e) => e.works.flatMap((w) => w.terms.map((t) => ({ label: t, id: e.id })))),
);
export const termCount = new Set(sourceEntries.flatMap((e) => e.works.flatMap((w) => w.terms.map((t) => SORT(t))))).size;

/** Prameny v putováních: řádek na pramen (aspoň jedno putování), sloupce po okruzích. */
export function sourceMatrix(locale: 'cs' | 'en' = 'cs') {
  const cols = TRAIL_GROUPS.map((g) => ({
    id: g.id,
    label: uiT(`trailsPage.group${g.key[0].toUpperCase()}${g.key.slice(1)}`, locale),
    trails: g.trails
      .map((id) => TRAILS.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .filter((t) => essays.some((e) => e.trailId === t.id))
      .map((t) => ({ slug: trailSlug(t.id), title: essays.find((e) => e.trailId === t.id)!.title })),
  })).filter((g) => g.trails.length);
  const rows = sourceEntries
    .filter((e) => e.trails.length && !e.model)
    .map((e) => ({ id: e.id, label: e.who === 'Vizní dokument Planescape' ? 'Vizní dokument Planescape: Torment' : e.who, slugs: e.trails.map((t) => t.slug) }))
    .sort((a, b) => b.slugs.length - a.slugs.length || CS.compare(a.label, b.label));
  return { cols, rows };
}

export const usedTrailCount = new Set(sourceEntries.flatMap((e) => e.trails.map((t) => t.slug))).size;

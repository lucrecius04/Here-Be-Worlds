/**
 * Faktografie jako rejstřík (dávka C, bod 19, 2026-12-06): Přílohy kroniky rozdělené na oddíly (###),
 * druh oddílu (časová osa, postavy, místa, pojmy, díla, frakce), krátký štítek pro lištu a tabulky převedené
 * na hesla s kotvami. Smí do prohlížeče (bez dat). Texty hesel zůstávají doslova z kroniky.
 */
import { slugifyChronicleHeading } from './chronicle-toc';
import { TIMELINE_HEADING, splitRow } from './timeline-axis';

export type IndexKind = 'timeline' | 'people' | 'places' | 'terms' | 'works' | 'factions' | 'other';

export type AppendixSection = {
  heading: string;
  /** kotva nadpisu (stejná jako u nadpisu kroniky) */
  id: string;
  kind: IndexKind;
  /** krátký štítek do lišty rejstříku */
  label: string;
  /** markdown oddílu včetně nadpisu */
  md: string;
  /** řádek, kterým oddíl začíná v celém markdownu (od 0) */
  offset: number;
};

export const KIND_LABEL: Record<Exclude<IndexKind, 'other'>, { cs: string; en: string }> = {
  timeline: { cs: 'Časová osa', en: 'Timeline' },
  people: { cs: 'Postavy', en: 'Characters' },
  places: { cs: 'Místa', en: 'Places' },
  terms: { cs: 'Pojmy', en: 'Terms' },
  works: { cs: 'Díla', en: 'Works' },
  factions: { cs: 'Frakce', en: 'Factions' },
};

/** Druh oddílu podle nadpisu kroniky a záhlaví tabulky. */
export function indexKind(heading: string, header: string[] = []): IndexKind {
  const h = heading;
  if (TIMELINE_HEADING.test(h)) return 'timeline';
  if (/postav/i.test(h)) return 'people';
  if (/slovníč|pojm|koncept/i.test(h)) return 'terms';
  if (/\bhr[ay]\b|\bdíla\b|romány|knihy|předlohy|přehled her/i.test(h)) return 'works';
  if ((header.length >= 3 && /^kdo/i.test(header[2] ?? '')) || /frakc/i.test(h)) return 'factions';
  if (/míst|říše|planet|oblast|provinci|země|kontinent|čtvrt|sektory|ostrov|isoly|kmeny|světy/i.test(h)) return 'places';
  if (/ideolog|mocnost|síl[ay]\b|organizac|civilizac|korporac|národ|\bras[ay]?\b|panteon|boh|větve|proud|písař|patogen/i.test(h)) return 'factions';
  return 'other';
}

/** Krátké štítky do lišty pro nadpisy, které druh oddílu nevystihne nebo jsou dlouhé (podle kronik, 2026-12-06). */
const LABEL_OVERRIDES: Record<string, string> = {
  'Nepřátelé a frakce galaxie': 'Frakce',
  'Čtyři Bohové Chaosu': 'Bohové Chaosu',
  'Dvacet Primarchů a jejich legie': 'Primarchové',
  'Schéma padesátitisíciletého cyklu Sklizně': 'Cyklus Sklizně',
  'Atlas galaktických ras': 'Rasy',
  'Hlavní antagonisté ságy': 'Antagonisté',
  'Klíčové technologie a artefakty': 'Artefakty',
  'Vybrané Vaulty a jejich experimenty': 'Vaulty',
  'GAIA a jejích devět podřízených funkcí': 'GAIA',
  'Kosmické sféry a mýtické cesty': 'Sféry a cesty',
  'Stanice komplexu PATHOS-II': 'Stanice',
  'Klíčové koncepty a technologie': 'Koncepty',
  'Sedm lidských duší a jejich vlastnosti': 'Duše',
  'Šest kosmických sil a jejich zástupci': 'Kosmické síly',
  'Druhy mimozemského zvěřince': 'Zvěřinec',
  'Původní Svatá trojice procesorů (Trinity Processor)': 'Svatá trojice',
  'Slovníček pojmů světa': 'Pojmy',
  'Panteon engwithanských bohů (výběr)': 'Panteon',
  'Národy, frakce a místa světa Eora': 'Národy a místa',
  // tabulky „název · podstata · kdo ji zastupuje“, které nejsou frakce
  'Hlavní patogeny a biologické zbraně (B.O.W.)': 'Patogeny',
  'Větve božské rodiny': 'Božský rod',
  'Společenské vrstvy a světonázory v Tassingu': 'Světonázory',
  Ideologie: 'Ideologie',
  'Civilizace sluneční soustavy': 'Civilizace',
  'Čtyři Písaři (Scrybes) a jejich domény': 'Písaři',
  'Pět Proudů (The Tides)': 'Proudy',
  'Kosmické a rezonanční síly': 'Síly',
  'Ideologie a vládci měst': 'Ideologie',
  'Kosmické síly a panteony': 'Síly a panteony',
  'Vnější bohové a kosmické síly': 'Vnější bohové',
  'Národy, kultury a kosmické síly': 'Národy a síly',
  'Národy, církve a mocenské pilíře Thedasu': 'Mocnosti',
  'Vrstvy reality a frakce Řádu': 'Vrstvy reality a Řád',
  'Megakorporace a mocenské síly': 'Korporace',
};

/** Nadpis zkrácený pro lištu: do dvojtečky nebo závorky. */
export function shortHeading(heading: string): string {
  return heading.split(/\s*[:(]/)[0].trim();
}

function firstHeader(md: string): string[] {
  const line = md.split('\n').find((l) => l.trim().startsWith('|'));
  return line ? splitRow(line) : [];
}

/** Rozdělí Přílohy na úvod (nadpis Faktografie) a oddíly podle ###. */
export function splitAppendix(markdown: string, locale: 'cs' | 'en' = 'cs'): { intro: string; sections: AppendixSection[] } {
  const lines = markdown.split('\n');
  const starts: number[] = [];
  lines.forEach((l, i) => {
    if (/^###\s+/.test(l)) starts.push(i);
  });
  const intro = lines.slice(0, starts[0] ?? lines.length).join('\n');
  const raw = starts.map((s, k) => {
    const md = lines.slice(s, starts[k + 1] ?? lines.length).join('\n');
    const heading = lines[s].replace(/^###\s+/, '').replace(/^__+|__+$/g, '').replace(/\*\*/g, '').trim();
    return { heading, md, offset: s, kind: indexKind(heading, firstHeader(md)) };
  });
  const count = new Map<IndexKind, number>();
  for (const r of raw) count.set(r.kind, (count.get(r.kind) ?? 0) + 1);
  const sections = raw.map((r) => ({
    ...r,
    id: slugifyChronicleHeading(r.heading),
    label:
      (locale === 'cs' ? LABEL_OVERRIDES[r.heading] : undefined) ??
      (r.kind !== 'other' && count.get(r.kind) === 1 ? KIND_LABEL[r.kind][locale] : shortHeading(r.heading)),
  }));
  return { intro, sections };
}

/* ---------- hesla ---------- */

export type IndexEntry = {
  id: string;
  term: string;
  /** pořadové číslo z tabulky (Primarchové „I“, fáze cyklu „Fáze 1“) */
  num?: string;
  /** rok vydání u děl */
  year?: string;
  /** krátké údaje do řádku (Rok, Studio, Domovský svět) */
  meta: Array<{ label: string; value: string }>;
  /** výklad; u druhého a dalšího dlouhého sloupce se štítkem záhlaví */
  body: Array<{ label?: string; value: string }>;
  /** text hesla bez diakritiky pro hledání */
  search: string;
};

export type IndexTableData = { layout: 'entries' | 'works'; entries: IndexEntry[] };

/** Malá písmena bez diakritiky a markdownu (hledání). */
export function normText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[*_`[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Všechna slova dotazu musí v textu být (začátkem slova nebo uvnitř, bez diakritiky). */
export function matchesQuery(search: string, query: string): boolean {
  const words = normText(query).split(' ').filter(Boolean);
  return words.every((w) => search.includes(w));
}

const NUM = /^(fáze\s*)?([0-9]+|[IVXLC]+)\.?$/i;
const YEAR_HEAD = /^(rok|vydání|rok vydání)$/i;

/** Kotva hesla: `heslo-gwyn`, při shodě jmen s číslem. */
export function entryId(term: string, used: Set<string>): string {
  const base = `heslo-${slugifyChronicleHeading(term.replace(/\*\*/g, '')) || 'x'}`;
  let id = base;
  let k = 2;
  while (used.has(id)) id = `${base}-${k++}`;
  used.add(id);
  return id;
}

/**
 * Tabulka → hesla. Heslo je první sloupec (u čísel „I“, „Fáze 1“ druhý sloupec a číslo před ním).
 * Krátké prostřední sloupce jdou do řádku údajů, dlouhé do výkladu. U děl s rokem vydání je rok vlevo.
 */
export function tableEntries(header: string[], rows: string[][], used: Set<string>, kind: IndexKind): IndexTableData {
  const cols = header.length;
  const avg = (c: number) => rows.reduce((n, r) => n + (r[c] ?? '').length, 0) / Math.max(1, rows.length);
  const numbered = cols >= 3 && (header[0] === '' || rows.every((r) => NUM.test((r[0] ?? '').trim())));
  const termAt = numbered ? 1 : 0;
  const yearAt =
    kind === 'works'
      ? // řada podle roku vydání i s díly „v přípravě“ (Death Stranding): stačí, když rok má většina řádků
        header.findIndex((h, c) => c > termAt && YEAR_HEAD.test(h.trim()) && rows.filter((r) => /\d{4}/.test(r[c] ?? '')).length * 3 >= rows.length * 2)
      : -1;
  const entries = rows.map((r) => {
    const meta: IndexEntry['meta'] = [];
    const body: Array<{ label?: string; value: string; col: number }> = [];
    for (let c = termAt + 1; c < cols; c++) {
      const value = (r[c] ?? '').trim();
      if (!value || c === yearAt) continue;
      const last = c === cols - 1;
      const content = yearAt >= 0 && /obsah|přináší|jádro/i.test(header[c] ?? '');
      if (cols === 2) body.push({ value, col: c });
      // u děl je obsah vždy popisem pod heslem, i když je krátký (2026-12-10: jednotná podoba všech výčtů her)
      else if (content) body.push({ label: header[c], value, col: c });
      // krátký sloupec do řádku údajů; poslední jen když je opravdu krátký (Hrdina, Rok děje)
      else if (avg(c) <= (last ? 20 : 32)) meta.push({ label: header[c], value });
      else body.push({ label: header[c], value, col: c });
    }
    // sloupec hned za heslem je jeho popis (Podstata, Ideologie a metody, Co se v galaxii děje): bez štítku;
    // u děl obsah také bez štítku
    for (const b of body) {
      if (b.col === termAt + 1 || (yearAt >= 0 && /obsah|přináší|jádro/i.test(b.label ?? ''))) delete b.label;
    }
    const term = (r[termAt] ?? '').trim();
    return {
      id: entryId(term, used),
      term,
      ...(numbered && r[0]?.trim() ? { num: r[0].trim() } : {}),
      ...(yearAt >= 0 ? { year: (r[yearAt] ?? '').trim() } : {}),
      meta,
      body: body.map(({ label, value }) => (label ? { label, value } : { value })),
      search: normText(r.join(' ')),
    };
  });
  return { layout: yearAt >= 0 ? 'works' : 'entries', entries };
}

/** Tabulka, jejíž záhlaví leží na řádku `at` (od 0) markdownu oddílu. */
export function tableAt(md: string, at: number): { header: string[]; rows: string[][] } | null {
  const lines = md.split('\n');
  if (!lines[at]?.trim().startsWith('|')) return null;
  const header = splitRow(lines[at]);
  const rows: string[][] = [];
  for (let k = at + 1; k < lines.length && lines[k].trim().startsWith('|'); k++) {
    const cells = splitRow(lines[k]);
    if (!cells.every((c) => /^:?-{2,}:?$/.test(c.replace(/\s/g, '')))) rows.push(cells);
  }
  return { header, rows };
}

/** Tabulky oddílu s hesly; `line` = řádek záhlaví v markdownu oddílu (od 1, jako v react-markdown). */
export function sectionTables(section: AppendixSection, used: Set<string>): Array<IndexTableData & { line: number }> {
  if (section.kind === 'timeline') return [];
  const lines = section.md.split('\n');
  const out: Array<IndexTableData & { line: number }> = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith('|') || lines[i - 1]?.trim().startsWith('|')) continue;
    const t = tableAt(section.md, i);
    if (t && t.rows.length) out.push({ ...tableEntries(t.header, t.rows, used, section.kind), line: i + 1 });
  }
  return out;
}

/** Text řádků časové osy oddílu (bez diakritiky) pro hledání. */
export function timelineSearch(section: AppendixSection): string[] {
  const lines = section.md.split('\n');
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].trim().startsWith('|') || lines[i - 1]?.trim().startsWith('|')) continue;
    const t = tableAt(section.md, i);
    if (t) for (const r of t.rows) out.push(normText(r.join(' ')));
  }
  return out;
}

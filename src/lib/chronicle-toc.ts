export type ChronicleTocEntry = {
  id: string;
  label: string;
  title?: string;
  kind?: 'book' | 'section';
};

const ORD = 'první|druhá|třetí|čtvrtá|pátá|šestá|sedmá|osmá|devátá|desátá';
const ORD_U = 'PRVNÍ|DRUHÁ|TŘETÍ|ČTVRTÁ|PÁTÁ|ŠESTÁ|SEDMÁ|OSMÁ|DEVÁTÁ|DESÁTÁ';

export function slugifyChronicleHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function cleanHeading(text: string): string {
  return text.replace(/^__+|__+$/g, '').replace(/\*\*/g, '').trim();
}

function headingText(line: string): string | null {
  const m = /^(#{1,6})\s+(.+)$/.exec(line.trim());
  if (!m) return null;
  return cleanHeading(m[2]);
}

export function parseBookLabel(line: string): string | null {
  const t = line.trim().replace(/^#{1,6}\s+/, '');
  const kniha = new RegExp(`^KNIHA\\s+(${ORD_U})(?:\\s|$)`, 'i').exec(t);
  if (kniha) return `Kniha ${kniha[1].toLowerCase()}`;
  const knihaCs = new RegExp(`^Kniha\\s+(${ORD})(?:\\s|$)`, 'i').exec(t);
  if (knihaCs) return `Kniha ${knihaCs[1].toLowerCase()}`;
  const cast = new RegExp(
    `^(?:ČÁST\\s+(${ORD_U})\\s*·\\s*)?KAPITOLA\\s+(${ORD_U})`,
    'i',
  ).exec(t);
  if (cast) return `Kniha ${cast[2].toLowerCase()}`;
  const castCs = new RegExp(
    `^(?:Část\\s+(${ORD})\\s*·\\s*)?Kapitola\\s+(${ORD})`,
    'i',
  ).exec(t);
  if (castCs) return `Kniha ${castCs[2].toLowerCase()}`;
  return null;
}

function isChapterTitle(text: string): boolean {
  if (/^\d+\.\s/.test(text)) return false;
  if (/^(jak se to vykládá|jaké jsou interpretace\??|možné výklady)$/i.test(text)) return false;
  if (/^úvodem$/i.test(text)) return false;
  if (/^(epilog|přílohy|rozbor vyprávění)(?:\s|$)/i.test(text)) return false;
  return true;
}

export function extractChronicleToc(markdown: string): ChronicleTocEntry[] {
  const entries: ChronicleTocEntry[] = [];
  let pendingBook: string | null = null;
  let hasIntro = false;

  const flushBook = () => {
    if (!pendingBook) return;
    entries.push({
      id: slugifyChronicleHeading(pendingBook),
      label: pendingBook,
      kind: 'book',
    });
    pendingBook = null;
  };

  for (const raw of markdown.split('\n')) {
    const book = parseBookLabel(raw);
    if (book) {
      flushBook();
      pendingBook = book;
      continue;
    }

    const heading = headingText(raw);
    if (!heading) continue;

    if (/^Úvodem(?:\s|$)/i.test(heading)) {
      hasIntro = true;
      continue;
    }
    if (/^Epilog(?:\s|$)/i.test(heading)) {
      flushBook();
      entries.push({ id: slugifyChronicleHeading('Epilog'), label: 'Epilog', kind: 'section' });
      continue;
    }
    if (/^Přílohy(?:\s|$)/i.test(heading)) break;
    if (/^Rozbor vyprávění(?:\s|$)/i.test(heading)) break;

    if (pendingBook && isChapterTitle(heading)) {
      entries.push({
        id: slugifyChronicleHeading(pendingBook),
        label: pendingBook,
        title: heading,
        kind: 'book',
      });
      pendingBook = null;
    }
  }

  flushBook();
  if (hasIntro) {
    entries.unshift({
      id: slugifyChronicleHeading('Úvodem'),
      label: 'Úvodem',
      kind: 'section',
    });
  }
  return entries;
}

export function splitChronicleMarkdown(markdown: string): {
  narrative: string;
  appendices: string;
  analysis: string;
} {
  const lines = markdown.split('\n');
  let appendicesAt = -1;
  let analysisAt = -1;

  for (let i = 0; i < lines.length; i++) {
    const heading = headingText(lines[i]);
    if (!heading) continue;
    if (appendicesAt < 0 && /^Přílohy(?:\s|$)/i.test(heading)) appendicesAt = i;
    if (analysisAt < 0 && /^Rozbor vyprávění(?:\s|$)/i.test(heading)) analysisAt = i;
  }

  const endNarrative =
    appendicesAt >= 0 ? appendicesAt : analysisAt >= 0 ? analysisAt : lines.length;
  const narrative = lines.slice(0, endNarrative).join('\n').trim();

  if (appendicesAt >= 0) {
    const endAppendices = analysisAt >= 0 ? analysisAt : lines.length;
    return {
      narrative,
      appendices: lines.slice(appendicesAt, endAppendices).join('\n').trim(),
      analysis: analysisAt >= 0 ? lines.slice(analysisAt).join('\n').trim() : '',
    };
  }

  return {
    narrative,
    appendices: '',
    analysis: analysisAt >= 0 ? lines.slice(analysisAt).join('\n').trim() : '',
  };
}

export type TriadAnchor = 'originalSin' | 'centralDilemma' | 'ultimateMystery';

const TRIAD_HEADING: Record<TriadAnchor, RegExp> = {
  originalSin: /prvotní\s+hřích/i,
  centralDilemma: /ústřední\s+(otázka|dilema)/i,
  ultimateMystery: /nosná\s+mezera|hlavní\s+tajemství/i,
};

export function findAnalysisHeadingId(markdown: string, key: TriadAnchor): string | null {
  const match = TRIAD_HEADING[key];
  for (const raw of markdown.split('\n')) {
    const heading = headingText(raw);
    if (!heading || !match.test(heading)) continue;
    return slugifyChronicleHeading(heading);
  }
  return null;
}

export type ChronicleStats = {
  /** Kapitoly vyprávění (bez Úvodem, Epilogu a Odkazu). */
  chapters: number;
  /** Odhad doby čtení vyprávění v minutách (200 slov za minutu). */
  minutes: number;
  /** Oddíly Faktografie (podnadpisy Příloh). */
  appendices: number;
  /** Číslované části Anatomie vyprávění. */
  analysisParts: number;
};

const NOT_A_CHAPTER = /^(úvodem|epilog|odkaz|prolog)(?:\s|$)/i;

/** Obsah záložek světa: počty kapitol, oddílů a částí + doba čtení. Počítá se při sestavení stránky. */
export function chronicleStats(markdown: string): ChronicleStats {
  const { narrative, appendices, analysis } = splitChronicleMarkdown(markdown);
  const h2 = (text: string) =>
    text
      .split('\n')
      .filter((line) => /^##\s/.test(line))
      .map((line) => headingText(line) ?? '');
  const chapters = h2(narrative).filter((title) => title && !NOT_A_CHAPTER.test(title)).length;
  const words = narrative
    .replace(/[#>*_`|[\]()-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const appendixCount = appendices.split('\n').filter((line) => /^###\s/.test(line)).length;
  const analysisParts = h2(analysis).filter((title) => /^\d+\.\s/.test(title)).length;
  return {
    chapters,
    minutes: words > 0 ? Math.max(1, Math.round(words / 200)) : 0,
    appendices: appendixCount,
    analysisParts,
  };
}

/** Mota kapitol kronik: řádek *„…“* hned pod nadpisem kapitoly (bez citátů s uvedeným autorem). */
export function chronicleMottos(md: string): Array<{ text: string; heading: string }> {
  const out: Array<{ text: string; heading: string }> = [];
  let heading = '';
  for (const line of md.split('\n')) {
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h) {
      heading = h[1].replace(/\*\*/g, '').trim();
      continue;
    }
    const m = /^\*„(.+)“\*\s*$/.exec(line.trim());
    if (!m || !heading) continue;
    const text = m[1];
    if (text.includes('„') || text.includes('(') || text.length < 40 || text.length > 240) continue;
    out.push({ text, heading });
  }
  return out;
}

/**
 * Doba čtení jednotlivých zastávek kroniky (Úvodem, knihy, Epilog) v minutách, klíčem je stejná kotva jako
 * v `extractChronicleToc` (dávka J, 2026-12-09: obsah kroniky a pozvánka). 200 slov za minutu jako `chronicleStats`.
 */
export function chronicleStopMinutes(narrative: string): Record<string, number> {
  const words: Record<string, number> = {};
  let current: string | null = null;
  for (const raw of narrative.split('\n')) {
    const book = parseBookLabel(raw);
    if (book) {
      current = slugifyChronicleHeading(book);
      continue;
    }
    const heading = headingText(raw);
    if (heading) {
      if (/^Úvodem(?:\s|$)/i.test(heading)) current = slugifyChronicleHeading('Úvodem');
      else if (/^Epilog(?:\s|$)/i.test(heading)) current = slugifyChronicleHeading('Epilog');
      else if (/^(Přílohy|Rozbor vyprávění)(?:\s|$)/i.test(heading)) break;
      continue;
    }
    if (!current) continue;
    const n = raw.replace(/[#>*_`|[\]()-]+/g, ' ').split(/\s+/).filter(Boolean).length;
    words[current] = (words[current] ?? 0) + n;
  }
  return Object.fromEntries(Object.entries(words).map(([id, n]) => [id, Math.max(1, Math.round(n / 200))]));
}

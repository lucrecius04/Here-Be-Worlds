/**
 * Časová osa Faktografie (dávka C, bod 18, 2026-12-06): tabulka „Období / Událost“ z oddílu Přílohy
 * se kreslí jako svislá osa se značkami ze slovníku Hlubiny času. Tento soubor smí do prohlížeče
 * (bez dat): najde tabulky časové osy v markdownu kroniky a popisuje, co stránka posílá ke každému řádku.
 * Údaje k řádkům skládá při sestavení `timeline-axis-data.ts`.
 */
import type { LocalizedString } from '../schemas/world';

/** Nadpis oddílu s časovou osou (Časová osa …, Chronologický přehled …, Chronologie dvanácti dnů). */
export const TIMELINE_HEADING = /časov|chronolog|letopis/i;

export type TimelineTable = {
  heading: string;
  /** řádek záhlaví tabulky v markdownu (od 1, jako `position.start.line` v react-markdown) */
  line: number;
  header: string[];
  rows: string[][];
};

/** Rozdělí řádek tabulky na buňky (svislítko uvozené zpětným lomítkem patří do textu). */
export function splitRow(line: string): string[] {
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '\\' && body[i + 1] === '|') {
      cur += '|';
      i += 1;
    } else if (ch === '|') {
      cells.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

const isRule = (cells: string[]) => cells.every((c) => /^:?-{2,}:?$/.test(c.replace(/\s/g, '')));

/**
 * Tabulky časové osy v oddílu Přílohy (Faktografie): první tabulka pod nadpisem ###, který zní jako
 * časová osa. U Mass Effectu jsou dvě (Hluboký čas, Moderní éra).
 */
export function timelineTables(markdown: string): TimelineTable[] {
  const lines = markdown.split('\n');
  let from = lines.findIndex((l) => /^##\s+(Přílohy|Faktografie)\b/.test(l));
  if (from < 0) from = 0;
  const out: TimelineTable[] = [];
  for (let i = from; i < lines.length; i++) {
    const m = /^###\s+(.+)$/.exec(lines[i]);
    if (!m || !TIMELINE_HEADING.test(m[1])) continue;
    for (let j = i + 1; j < lines.length; j++) {
      if (/^#{1,6}\s/.test(lines[j])) break;
      if (!lines[j].trim().startsWith('|')) continue;
      const header = splitRow(lines[j]);
      const rows: string[][] = [];
      let k = j + 1;
      for (; k < lines.length && lines[k].trim().startsWith('|'); k++) {
        const cells = splitRow(lines[k]);
        if (!isRule(cells)) rows.push(cells);
      }
      out.push({ heading: m[1].trim(), line: j + 1, header, rows });
      i = k;
      break;
    }
  }
  return out;
}

/** Značky na ose: tušový zlom, prasklina, ryska dílu, mýtický kroužek, přítomnost, pozdější díl. */
export type AxisMark = 'fault' | 'crack' | 'game' | 'myth' | 'present' | 'later' | 'laterGame';

/** Úsek osy pod řádkem (k dalšímu řádku): stejné vrstvy jako sloupec v Hlubině času. */
export type AxisLine = 'myth' | 'gap' | 'history' | 'played' | 'later' | 'none';

export type TimelineRowMeta = {
  /** období z prvního sloupce (kontrola, že údaje sedí na tabulku v kronice) */
  p: string;
  marks: AxisMark[];
  /** stáří od přítomnosti světa („2 460 let nazpět“, „mýtický čas“) */
  age?: LocalizedString;
  /** odhad: šrafování */
  est?: boolean;
  line: AxisLine;
};

/** Údaje ke všem řádkům časových os kroniky v pořadí tabulek; když nesedí počet nebo období, osa se nekreslí. */
export type TimelineMeta = TimelineRowMeta[];

/**
 * Přiřadí tabulkám jejich řádky z `meta`. Vrátí null, když se tabulka v kronice změnila a údaje už nesedí
 * (stránka pak ukáže obyčejnou tabulku, nic se nepřiřadí špatně).
 */
export function matchTimeline(tables: TimelineTable[], meta: TimelineMeta | undefined): TimelineRowMeta[][] | null {
  if (!meta) return null;
  const total = tables.reduce((n, t) => n + t.rows.length, 0);
  if (total !== meta.length) return null;
  let at = 0;
  const out: TimelineRowMeta[][] = [];
  for (const t of tables) {
    const part = meta.slice(at, at + t.rows.length);
    if (part.some((r, i) => r.p !== (t.rows[i][0] ?? ''))) return null;
    out.push(part);
    at += t.rows.length;
  }
  return out;
}

/**
 * Pořadí na obrazovce (2026-12-06, majitel): jako v Hlubině času nejmladší nahoře a dolů do minulosti.
 * Údaje jsou v pořadí kroniky (od nejstaršího); úsek osy pod řádkem vede k řádku pod ním, tedy
 * k předchozímu řádku kroniky: obrácený řádek bere úsek, který v kronice vede od předchozího řádku k němu.
 */
export function newestFirst<T>(cells: T[], rows: TimelineRowMeta[]): Array<{ cells: T; meta: TimelineRowMeta }> {
  return rows
    .map((meta, k) => ({ cells: cells[k], meta: { ...meta, line: k === 0 ? ('none' as AxisLine) : rows[k - 1].line } }))
    .reverse();
}

/**
 * Obrázek časové osy (`fig_osa.png`, `fig_casova_osa.png`: Graf „Hlavní milníky…“, Schéma „Časová osa …“) a řádek
 * s jeho popiskem: osa ho nahrazuje. Platí pro celé Přílohy (u Planescape, Bloodborne, Warcraftu… stojí obrázek
 * v úvodu Příloh, u Elder Scrolls ve Slovníčku); jiné grafy (rok vydání a rok děje) zůstávají.
 */
export function stripTimelineFigures(md: string, pattern: RegExp = /\/fig_(casova_)?osa\.png$/): string {
  const lines = md.split('\n');
  const alts = new Set<string>();
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s*!\[([^\]]*)\]\(([^)]*)\)\s*$/.exec(lines[i]);
    if (m && pattern.test(m[2].trim())) {
      alts.add(m[1].trim());
      lines[i] = '';
    }
  }
  // popisek pod obrázkem kurzívou (*Graf 2: …*): počet řádků se nemění, aby seděla čísla řádků tabulek
  return lines.map((l) => (alts.has(l.trim().replace(/^\*(.*)\*$/, '$1').trim()) && /^\s*\*.*\*\s*$/.test(l) ? '' : l)).join('\n');
}

/**
 * Grafy her ve Faktografii (`fig_hry.png`: rok vydání × rok děje, studia v čase, cesty Pathologicu; 2026-12-10, majitel:
 * schémata ve Faktografii už nechceme). Hry s rokem děje nese časová osa a řádek Hry u pásu Hlubiny na kartě světa.
 * V textu kroniky obrázek zůstává, jen se ve Faktografii nekreslí.
 */
export const stripAppendixCharts = (md: string) => stripTimelineFigures(md, /\/fig_hry\.png$/);

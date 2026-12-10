/**
 * Výčet her ve Faktografii (2026-12-10). Část kronik má v Přílohách vlastní tabulku her
 * (Half-Life, DOOM, Horizon…), ostatním ji doplní atlas z `data/meta/games.json`.
 * Text kroniky se nemění: tabulka se vloží do Příloh až při načtení, před první oddíl
 * s postavami, místy nebo pojmy (tam, kde ji mají kroniky s vlastní tabulkou).
 */
import games from '../../data/meta/games.json';

type GamesEntry = { heading?: string; header?: string[]; rows: string[][] };

const DATA = games as unknown as Record<string, GamesEntry | string>;
const DEFAULT_HEADER = ['Hra', 'Rok', 'Studio', 'Obsah'];

export function gamesEntry(slug: string): GamesEntry | null {
  const e = DATA[slug];
  return e && typeof e === 'object' ? e : null;
}

const cell = (s: string) => s.replace(/\|/g, '\\|');

export function gamesTableMarkdown(entry: GamesEntry): string {
  const header = entry.header ?? DEFAULT_HEADER;
  const lines = [
    `### ${entry.heading ?? 'Hry série'}`,
    '',
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...entry.rows.map((r) => `| ${r.map(cell).join(' | ')} |`),
  ];
  return lines.join('\n');
}

const APPENDIX = /^## Přílohy[^\n]*$/m;
const BEFORE = /^###\s+.*(rejstřík|míst|slovníček|postav|pojm|koncept)/i;

/** Vloží tabulku her do Příloh kroniky, pokud ji kronika sama nemá a atlas ji pro svět vede. */
export function withGamesList(slug: string, markdown: string): string {
  const entry = gamesEntry(slug);
  if (!entry) return markdown;
  const head = APPENDIX.exec(markdown);
  if (!head) return markdown;
  const start = head.index + head[0].length;
  const rest = markdown.slice(start);
  const next = /^## /m.exec(rest);
  const end = start + (next ? next.index : rest.length);
  const block = markdown.slice(start, end);
  const lines = block.split('\n');
  let at = lines.findIndex((l) => BEFORE.test(l));
  if (at < 0) {
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    at = lines.length;
    lines.push('');
  }
  lines.splice(at, 0, gamesTableMarkdown(entry), '');
  let out = lines.join('\n');
  if (next) out = out.replace(/\n*$/, '\n\n');
  return markdown.slice(0, start) + out + markdown.slice(end);
}

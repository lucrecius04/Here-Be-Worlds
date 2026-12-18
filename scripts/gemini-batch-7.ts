/**
 * Podklady dávky 7 pro Gemini (texty pro nehráče a spory o zařazení, 2026-12-18). Skládá do
 * `bundles/gemini/davka-7-nehraci-a-spory/` (necommituje se):
 *
 *   ZADANI.md            – kopie `docs/pro-gemini/zadani/davka-7-nehraci-a-spory.md`
 *   7a-kopie-esej.md     – esej Kopie bez originálu s čísly řádků
 *   7b-kopie-svety.md    – šest světů eseje: karta a kapitoly kroniky, ze kterých esej čerpá
 *   7c-spory.md          – šest světů se dvěma typy triády: oba typy, triáda, úvod a rozbor kroniky
 *
 * Spuštění: `npx tsx scripts/gemini-batch-7.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-7-nehraci-a-spory');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');

const WORLDS: any[] = json('data/worlds.json').worlds;
const CHAPTERS: any[] = json('data/meta/chapters.json').chapters;
const TRIAD = json('data/meta/triad-types.json');
const world = (id: string) => WORLDS.find((w) => w.id === id);
const chapterName = (id?: string) => cs(CHAPTERS.find((c) => c.id === id)?.title) || id || '';
const chronicle = (w: any) => read(`content/chronicles/${w.chronicleSlug ?? w.id}.md`).replace(/^---\n[\s\S]*?\n---\s*/, '');

/** Kapitola kroniky podle nadpisu ## (celá, i s jejími ###). */
function chapter(md: string, title: string): string {
  const lines = md.split('\n');
  const at = lines.findIndex((l) => l.startsWith('## ') && l.slice(3).trim().startsWith(title));
  if (at < 0) return `[kapitola „${title}“ nenalezena]`;
  let end = at + 1;
  while (end < lines.length && !lines[end].startsWith('## ')) end++;
  return lines
    .slice(at, end)
    .filter((l) => !l.startsWith('!['))
    .join('\n')
    .replace(/^## /, '### ')
    .replace(/\n### /g, '\n#### ')
    .trim();
}

function card(w: any): string[] {
  const md = w.metadata ?? {};
  const L = [
    `- **Archetyp a profil:** ${chapterName(w.chapterId)} · ${cs(md.genreProfile)}${cs(md.genreProfile?.sub) ? ` (${cs(md.genreProfile.sub)})` : ''}`,
    `- **Jádro:** ${cs(w.core)}`,
    `- **Klíčoví aktéři:** ${cs(md.keyActors)}`,
    `- **Prvotní hřích:** ${cs(w.triad?.originalSin)}`,
    `- **Ústřední dilema:** ${cs(w.triad?.centralDilemma)}`,
    `- **Hlavní tajemství:** ${cs(w.triad?.ultimateMystery)}`,
  ];
  return L;
}

/* ---------- 7a esej ---------- */
const essay = read('content/trails/kopie-bez-originalu.md').split('\n');
const A = [
  '# Kopie bez originálu (esej putování)',
  '',
  'Celý text eseje, jak je dnes na webu. Na začátku řádku je jeho číslo (zadání a tabulka na ně odkazují). Bloky „> **Spoiler · …**“ jsou na webu zavřené rozbalovací spoilery; vysvětlivky do nich nesahají.',
  '',
  '```',
  ...essay.map((l, i) => `${String(i + 1).padStart(3, ' ')}  ${l}`),
  '```',
];

/* ---------- 7b světy eseje ---------- */
const KOPIE: Array<[string, string[]]> = [
  ['mass-effect', ['Příchod lidí', 'Hlas v prázdnotě', 'Sebevražedná mise']],
  ['halo', ['Úvodem', 'Projekt SPARTAN-II a Smlouva']],
  ['fallout', ['Úvodem', 'Stín Institutu']],
  ['horizon', ['Úvodem', 'Projekt Zero Dawn', 'Signál z neznáma', 'Zapovězený západ a Zenitové']],
  ['deus-ex', ['Úvodem', 'Lidstvo rozdělené', 'Šedá smrt a zrození boha']],
  ['cyberpunk-2077', ['Úvodem', 'Chrom, Duševrah a Mikoshi', 'Přízrak svobody a Mikoshi']],
];
const B = [
  '# Šest světů eseje Kopie bez originálu',
  '',
  'U každého světa karta z atlasu a kapitoly kroniky, ze kterých esej čerpá. Kroniky vyprávějí celý děj včetně konců: do vysvětlivek z nich ber jen to, kdo je kdo a co je kopie, ne zvraty a osudy.',
  '',
];
for (const [id, chapters] of KOPIE) {
  const w = world(id);
  const md = chronicle(w);
  B.push(`## ${cs(w.gameTitle)}`, '', ...card(w), '');
  for (const c of chapters) B.push(chapter(md, c), '');
}

/* ---------- 7c spory ---------- */
type Kind = 'sin' | 'dilemma';
const SPORY: Array<[string, Kind, string]> = [
  ['horizon', 'dilemma', 'B1 (velká ukázka na stránce O atlasu)'],
  ['cyberpunk-2077', 'dilemma', 'B2'],
  ['death-stranding', 'dilemma', 'B2'],
  ['elden-ring', 'dilemma', 'B2'],
  ['disco-elysium', 'sin', 'B2'],
  ['mass-effect', 'sin', 'B2'],
];
const typeOf = (kind: Kind, id: string) => (kind === 'sin' ? TRIAD.sinTypes : TRIAD.dilemmaTypes).find((t: any) => t.id === id);
const typeText = (t: any) =>
  `**${cs(t.label)}**${t.question ? `: ${cs(t.question)}` : ''}${t.desc ? ` ${cs(t.desc)}` : ''}${t.note ? ` ${cs(t.note)}` : ''}`;
const membersOf = (kind: Kind, typeId: string) =>
  Object.entries(TRIAD.worlds)
    .filter(([, v]: [string, any]) => v[kind] === typeId)
    .map(([id]) => cs(world(id)?.gameTitle))
    .filter(Boolean)
    .join(', ');
const C = [
  '# Spory o zařazení: šest světů',
  '',
  'U každého světa: o kterou část triády jde, hlavní a hraniční typ (s výkladem z Galerie triád a se světy, které ten typ mají hlavně), karta světa a z kroniky úvod, ústřední otázka a prvotní hřích. Zařazení se v této dávce nemění.',
  '',
];
for (const [id, kind, part] of SPORY) {
  const w = world(id);
  const v = TRIAD.worlds[id];
  const main = typeOf(kind, v[kind]);
  const also = typeOf(kind, v[`${kind}Also`]);
  const md = chronicle(w);
  C.push(
    `## ${cs(w.gameTitle)} · ${kind === 'sin' ? 'Prvotní hřích' : 'Ústřední dilema'} · ${part}`,
    '',
    `- **Hlavní typ:** ${typeText(main)} (hlavně ho mají: ${membersOf(kind, main.id)})`,
    `- **Hraniční typ:** ${typeText(also)} (hlavně ho mají: ${membersOf(kind, also.id)})`,
    ...card(w),
    '',
    // kronika bez Úvodem (Mass Effect) dá první kapitolu
    md.includes('\n## Úvodem') ? chapter(md, 'Úvodem') : chapter(md, md.match(/^## (.+)$/m)?.[1] ?? ''),
    '',
    chapter(md, '1. Ústřední otázka'),
    '',
    chapter(md, '2. Prvotní hřích'),
    '',
  );
}

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[]) =>
  fs.writeFileSync(path.join(OUT, name), `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`);
write('7a-kopie-esej.md', A);
write('7b-kopie-svety.md', B);
write('7c-spory.md', C);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-7-nehraci-a-spory.md'), path.join(OUT, 'ZADANI.md'));
for (const f of fs.readdirSync(OUT).sort()) console.log(f, fs.statSync(path.join(OUT, f)).size);

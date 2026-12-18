/**
 * Podklady dávky 8 pro Gemini (sedm sporných témat, 2026-12-18). Skládá do
 * `bundles/gemini/davka-8-temata/` (necommituje se):
 *
 *   ZADANI.md        – kopie `docs/pro-gemini/zadani/davka-8-temata.md`
 *   8a-temata.md     – 20 témat s otázkou, výkladem a světy, které je dnes mají
 *   8b-svety.md      – šest dotčených světů: karta a dnešní témata
 *   8c–8h-<svět>.md  – celé kroniky šesti světů
 *
 * Spuštění: `npx tsx scripts/gemini-batch-8.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-8-temata');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');

const WORLDS: any[] = json('data/worlds.json').worlds.filter((w: any) => !w.draft);
const THEMES: any[] = json('data/meta/theme-taxonomy.json').themes;
const CHAPTERS: any[] = json('data/meta/chapters.json').chapters;
const theme = (slug: string) => cs(THEMES.find((t) => t.slug === slug)?.label) || slug;
const chapterName = (id?: string) => cs(CHAPTERS.find((c) => c.id === id)?.title) || id || '';

const IDS = ['half-life', 'bioshock', 'xenoblade', 'mass-effect', 'warcraft', 'soma'];
const LETTERS = 'cdefgh';

/* ---------- 8a témata ---------- */
const A = ['# Dvacet témat atlasu', '', 'U každého tématu otázka, výklad a světy, které ho dnes mají (nejvýš šest témat na svět).', ''];
for (const t of THEMES) {
  const members = WORLDS.filter((w) => (w.themes ?? []).includes(t.slug)).map((w) => cs(w.gameTitle));
  A.push(`## ${cs(t.label)}`, '', `- **Otázka:** ${cs(t.question)}`, `- **Výklad:** ${cs(t.intro)}`, `- **Světy (${members.length}):** ${members.join(', ')}`, '');
}

/* ---------- 8b světy ---------- */
const B = ['# Šest dotčených světů', ''];
for (const id of IDS) {
  const w = WORLDS.find((x) => x.id === id);
  const md = w.metadata ?? {};
  B.push(
    `## ${cs(w.gameTitle)}`,
    '',
    `- **Dnešní témata (${w.themes.length}):** ${w.themes.map(theme).join(', ')}`,
    `- **Archetyp a profil:** ${chapterName(w.chapterId)} · ${cs(md.genreProfile)}`,
    `- **Jádro:** ${cs(w.core)}`,
    `- **Prvotní hřích:** ${cs(w.triad?.originalSin)}`,
    `- **Ústřední dilema:** ${cs(w.triad?.centralDilemma)}`,
    `- **Hlavní tajemství:** ${cs(w.triad?.ultimateMystery)}`,
    `- **Klíčoví aktéři:** ${cs(md.keyActors)}`,
    `- **Čím je svět charakteristický:** ${(w.signatureBullets ?? []).map(cs).join(' ')}`,
    '',
  );
}

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[] | string) =>
  fs.writeFileSync(path.join(OUT, name), `${(Array.isArray(lines) ? lines.join('\n') : lines).replace(/\n{3,}/g, '\n\n').trim()}\n`);
write('8a-temata.md', A);
write('8b-svety.md', B);
IDS.forEach((id, i) => {
  const w = WORLDS.find((x) => x.id === id);
  const md = read(`content/chronicles/${w.chronicleSlug ?? id}.md`)
    .replace(/^---\n[\s\S]*?\n---\s*/, '')
    .replace(/^!\[.*$/gm, '');
  write(`8${LETTERS[i]}-${id}.md`, `# Kronika: ${cs(w.gameTitle)}\n\n${md}`);
});
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-8-temata.md'), path.join(OUT, 'ZADANI.md'));
for (const f of fs.readdirSync(OUT).sort()) console.log(f, fs.statSync(path.join(OUT, f)).size);

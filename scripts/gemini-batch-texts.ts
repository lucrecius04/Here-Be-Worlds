/**
 * Podklady dávky 2 pro Gemini (redakce krátkých textů, 2026-12-16). Skládá do `bundles/gemini/davka-2-kratke-texty/`
 * (necommituje se):
 *
 *   ZADANI.md        – zadání dávky (kopie `docs/pro-gemini/zadani/davka-2-kratke-texty.md`)
 *   texty-svetu.md   – ke každému zveřejněnému světu jádro, upoutávku, podtitul kroniky, triádu, rysy,
 *                      náladu, aktéry a úvod kroniky (fakta, ze kterých smí Gemini čerpat)
 *   archetypy.md     – teze a úvodní odstavec sedmi archetypů s jejich světy
 *
 * Spuštění: `npx tsx scripts/gemini-batch-texts.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-2-kratke-texty');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : x.cs ?? x.en ?? '') : '');

const worldsRaw = json('data/worlds.json');
const WORLDS: any[] = (Array.isArray(worldsRaw) ? worldsRaw : worldsRaw.worlds).filter(
  (w: any) => !w.draft && !String(w.id).startsWith('vzorek'),
);
const chaptersRaw = json('data/meta/chapters.json');
const CHAPTERS: any[] = (Array.isArray(chaptersRaw) ? chaptersRaw : chaptersRaw.chapters)
  .slice()
  .sort((a: any, b: any) => a.order - b.order);
const chapterName = (id: string) => cs(CHAPTERS.find((c) => c.id === id)?.title) || id;

/** Úvod kroniky (oddíl „## Úvodem“) bez značek markdownu, nejvýš `max` slov. */
function chronicleIntro(slug: string, max = 260): string {
  const file = path.join(ROOT, 'content/chronicles', `${slug}.md`);
  if (!fs.existsSync(file)) return '';
  const md = fs.readFileSync(file, 'utf8').replace(/^---[\s\S]*?---\n/, '');
  const m = /^## Úvodem\s*\n([\s\S]*?)(?=\n## )/m.exec(md);
  const body = (m ? m[1] : md)
    .split('\n')
    .filter((l) => l.trim() && !/^(---|#|!\[|\|)/.test(l.trim()))
    .map((l) => l.replace(/\*\*|__|\*|_/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim())
    .join(' ');
  const words = body.split(/\s+/);
  return words.length > max ? `${words.slice(0, max).join(' ')} …` : body;
}

const ordered = WORLDS.slice().sort(
  (a, b) =>
    CHAPTERS.findIndex((c) => c.id === a.chapterId) - CHAPTERS.findIndex((c) => c.id === b.chapterId) ||
    cs(a.gameTitle).localeCompare(cs(b.gameTitle), 'cs'),
);

const lines: string[] = [
  '# Texty světů pro dávku 2',
  '',
  `Stav k ${new Date().toISOString().slice(0, 10)}, ${ordered.length} zveřejněných světů v pořadí archetypů. U každého světa jsou nahoře texty, které redigujeme (jádro, upoutávka, podtitul kroniky, hlavní tajemství), a pod nimi podklady, ze kterých smíš brát fakta (triáda, rysy, nálada, aktéři, úvod kroniky). Nic dalšího o hrách nepřidávej.`,
  '',
];
for (const w of ordered) {
  const md = w.metadata ?? {};
  lines.push(`## ${cs(w.gameTitle)}`, '');
  lines.push(`*${chapterName(w.chapterId)} · ${cs(md.genreProfile)} · ${w.yearRange ?? ''}*`, '');
  lines.push('**K redakci**', '');
  lines.push(`- Jádro: ${cs(w.core)}`);
  lines.push(`- Upoutávka kroniky: ${cs(w.chronicleTeaser)}`);
  lines.push(`- Podtitul kroniky: ${cs(w.subtitlePoetic)}`);
  lines.push(`- Hlavní tajemství: ${cs(w.triad?.ultimateMystery)}`, '');
  lines.push('**Podklady**', '');
  lines.push(`- Prvotní hřích: ${cs(w.triad?.originalSin)}`);
  lines.push(`- Ústřední dilema: ${cs(w.triad?.centralDilemma)}`);
  for (const b of w.signatureBullets ?? []) lines.push(`- Rys: ${cs(b)}`);
  lines.push(`- Nálada: ${cs(md.atmosphere)}`);
  lines.push(`- Klíčoví aktéři: ${cs(md.keyActors)}`);
  const intro = chronicleIntro(w.chronicleSlug ?? w.id);
  if (intro) lines.push('', `Úvod kroniky: ${intro}`);
  lines.push('');
}

const arch: string[] = ['# Archetypy pro dávku 2', '', 'Teze a úvodní odstavec stránky každého archetypu. Teze stojí pod názvem, úvod hned pod ní.', ''];
for (const c of CHAPTERS) {
  const members = ordered.filter((w) => w.chapterId === c.id).map((w) => cs(w.gameTitle));
  arch.push(`## ${cs(c.title)}`, '', `- Teze: ${cs(c.thesis)}`, `- Úvod: ${cs(c.lead)}`, `- Světy: ${members.join(', ')}`, '');
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'texty-svetu.md'), `${lines.join('\n').trim()}\n`);
fs.writeFileSync(path.join(OUT, 'archetypy.md'), `${arch.join('\n').trim()}\n`);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-2-kratke-texty.md'), path.join(OUT, 'ZADANI.md'));
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/05-statistika-opakovani.md'), path.join(OUT, 'statistika-opakovani.md'));
console.log(`${ordered.length} světů → ${path.relative(ROOT, OUT)}`);

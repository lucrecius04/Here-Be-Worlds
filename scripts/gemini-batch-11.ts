/**
 * Podklady dávky 11 pro Gemini (věta pro nehráče na stránce každého světa, Fable N-3, 2026-12-19).
 * Skládá do `bundles/gemini/davka-11-nehraci/` (necommituje se):
 *
 *   ZADANI.md        – kopie `docs/pro-gemini/zadani/davka-11-nehraci.md`
 *   11a-svety-1.md   – světy 1–22: údaje ze stránky světa, výčet her z Faktografie a oddíl Úvodem kroniky
 *   11b-svety-2.md   – světy 23–43 totéž
 *   11c-ukazka.md    – schválené vysvětlivky pro nehráče z eseje Kopie bez originálu (vzor tónu)
 *
 * Spuštění: `npx tsx scripts/gemini-batch-11.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { kinPublished } from '../src/lib/kin-worlds';
import { withGamesList } from '../src/lib/games-list';
import { uiT } from '../src/lib/i18n';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-11-nehraci');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');

const CHAPTERS: any[] = json('data/meta/chapters.json').chapters;
const AXES: any[] = json('data/meta/axes.json').axes;
const chapterName = (id?: string) => cs(CHAPTERS.find((c) => c.id === id)?.short ?? CHAPTERS.find((c) => c.id === id)?.title) || id || '';
const axisName = (id: string) => uiT(`map.name${id[0].toUpperCase()}${id.slice(1)}`, 'cs');

/** Oddíl ### s výčtem her v Přílohách (vlastní tabulka kroniky, nebo doplněná z games.json). */
function gamesSection(slug: string): string {
  const md = withGamesList(slug, read(`content/chronicles/${slug}.md`));
  const appendix = md.search(/^## Přílohy/m);
  const tail = appendix >= 0 ? md.slice(appendix) : md;
  const m = /^### .*(hry|díla|série|tituly|games).*$/im.exec(tail);
  if (!m) return '(Kronika nemá v Přílohách výčet her: svět stojí na jedné hře, kterou popisuje rozsah kánonu výš.)';
  const from = m.index;
  const next = tail.slice(from + 4).search(/^#{2,3} /m);
  return clean(tail.slice(from, next >= 0 ? from + 4 + next : undefined)).trim().replace(/^### /, '#### ');
}

/** Bez obrázků, jejich popisků a štítků kapitol (pro text dávky nic nenesou). */
const clean = (md: string) =>
  md
    .split('\n')
    .filter((l) => !/^!\[/.test(l) && !/^\*(Graf|Schéma|Obrázek) \d/.test(l) && !/^ČÁST .* · KAPITOLA/.test(l))
    .join('\n');

/** Oddíl Úvodem kroniky (Diablo a Mass Effect ho nemají). */
function intro(slug: string): string {
  const md = read(`content/chronicles/${slug}.md`).replace(/^---\n[\s\S]*?\n---\n/, '');
  const start = md.indexOf('## Úvodem');
  if (start < 0) return '(kronika oddíl Úvodem nemá)';
  const next = md.indexOf('\n## ', start + 4);
  return clean(md.slice(start, next > 0 ? next : undefined)).trim().replace(/^## /, '#### ');
}

const worlds = [...kinPublished].sort((a, b) => cs(a.gameTitle).localeCompare(cs(b.gameTitle), 'cs'));

function block(w: (typeof worlds)[number], n: number): string[] {
  const m = w.metadata;
  const sub = (f: any) => (f?.sub ? ` (${cs(f.sub)})` : '');
  const axes = AXES.map((ax: any) => {
    const v = (w.axes as any)[ax.id];
    return `  - ${axisName(ax.id)} ${v?.value} (1 = ${cs(ax.left)}, 5 = ${cs(ax.right)})${v?.comment ? `: ${cs(v.comment)}` : ''}`;
  });
  return [
    `## ${n}. ${cs(w.gameTitle)}`,
    '',
    `- **Klíč:** ${w.id}`,
    `- **Studio:** ${(w.studios ?? []).join(', ')}`,
    `- **Roky vydání:** ${w.yearRange ?? ''}`,
    `- **Rozsah kánonu (co atlas počítá):** ${cs(w.canonScope)}`,
    `- **Archetyp a profil:** ${chapterName(w.chapterId)} · ${cs(m.genreProfile)}${sub(m.genreProfile)}`,
    `- **Nálada:** ${cs(m.atmosphere)}${sub(m.atmosphere)}`,
    `- **Perspektiva hráče:** ${cs(m.protagonistPerspective)}${sub(m.protagonistPerspective)}${m.protagonistPerspective?.detail ? `. ${cs(m.protagonistPerspective.detail)}` : ''}`,
    `- **Prostorový dosah:** ${cs(m.spatialScope)}`,
    `- **Souřadnice:**`,
    ...axes,
    '',
    '**Texty, které na stránce světa stojí hned vedle (neopakovat):**',
    '',
    `- Jádro: ${cs(w.core)}`,
    `- Upoutávka kroniky: ${cs(w.chronicleTeaser)}`,
    '',
    gamesSection(w.chronicleSlug),
    '',
    intro(w.chronicleSlug),
    '',
  ];
}

const head = (part: string) => [
  `# Světy atlasu, ${part}`,
  '',
  'Ke každému světu: údaje ze stránky světa, texty, které stojí vedle nové věty, výčet her z Faktografie a oddíl Úvodem kroniky.',
  '',
];
const half = Math.ceil(worlds.length / 2);
const A = [...head('první část'), ...worlds.slice(0, half).flatMap((w, i) => block(w, i + 1))];
const B = [...head('druhá část'), ...worlds.slice(half).flatMap((w, i) => block(w, half + i + 1))];

const notes = json('data/meta/newcomer-notes.json')['kopie-bez-originalu'];
const C = [
  '# Vzor tónu: schválené vysvětlivky pro nehráče',
  '',
  'V eseji Kopie bez originálu si čtenář může zapnout krátké vysvětlivky „Pro toho, kdo hry nezná“. Majitel je schválil. Nová věta na stránce světa je jiný úkol (říká, co je to za hru, ne co se v ní děje k otázce eseje), ale tón a obyčejná slova mají být stejné.',
  '',
  `**Úvod:** ${notes.intro}`,
  '',
  ...Object.entries(notes.sections as Record<string, string>).flatMap(([k, v]) => [`**${k}:** ${v}`, '']),
];

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[]) =>
  fs.writeFileSync(path.join(OUT, name), `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`);
write('11a-svety-1.md', A);
write('11b-svety-2.md', B);
write('11c-ukazka.md', C);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-11-nehraci.md'), path.join(OUT, 'ZADANI.md'));
for (const f of fs.readdirSync(OUT)) console.log(f, fs.statSync(path.join(OUT, f)).size);
const missing = worlds.filter((w) => gamesSection(w.chronicleSlug).startsWith('('));
console.log('bez výčtu her:', missing.map((w) => w.id).join(', ') || 'žádný');

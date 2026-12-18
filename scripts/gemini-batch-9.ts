/**
 * Podklady dávky 9 pro Gemini (Překvapivé dvojice a věta v úvodu titulní strany, 2026-12-19).
 * Skládá do `bundles/gemini/davka-9-dvojice/` (necommituje se):
 *
 *   ZADANI.md      – kopie `docs/pro-gemini/zadani/davka-9-dvojice.md`
 *   9a-dvojice.md  – vybrané dvojice: co mají společné, v čem se liší, data obou světů
 *   9b-uvody.md    – úvody (oddíl Úvodem) kronik všech světů z dvojic
 *   9c-titulni.md  – dnešní nadpis a úvod titulní strany
 *
 * Dvojice vybírá index příbuznosti (`compare.ts`): různý hlavní archetyp, povaha aspoň Blízcí příbuzní,
 * podoba nejvýš Vzdálení příbuzní; každý svět nejvýš ve dvou dvojicích, nejvýš 20 dvojic.
 *
 * Spuštění: `npx tsx scripts/gemini-batch-9.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { kinPublished } from '../src/lib/kin-worlds';
import { kinshipHalves, kinshipLevel, affinityBreakdown } from '../src/lib/compare';
import { worldTechniques, techniqueOf } from '../src/lib/narrative-taxonomy';
import { uiT } from '../src/lib/i18n';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-9-dvojice');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');

const THEMES: any[] = json('data/meta/theme-taxonomy.json').themes;
const CHAPTERS: any[] = json('data/meta/chapters.json').chapters;
const AXES: any[] = json('data/meta/axes.json').axes;
const TRIAD = json('data/meta/triad-types.json');
const theme = (slug: string) => cs(THEMES.find((t) => t.slug === slug)?.label) || slug;
const chapterName = (id?: string) => cs(CHAPTERS.find((c) => c.id === id)?.short ?? CHAPTERS.find((c) => c.id === id)?.title) || id || '';
const typeName = (list: any[], id?: string) => cs(list.find((x) => x.id === id)?.label) || '';
const level = (n: number) => uiT(`compare.kinLevel${n}`, 'cs');

const MAX_PAIRS = 20;
const PER_WORLD = 2;

/* ---------- výběr dvojic ---------- */
const W = kinPublished;
const candidates: Array<{ a: (typeof W)[number]; b: (typeof W)[number]; nature: number; look: number; score: number }> = [];
for (let i = 0; i < W.length; i += 1) {
  for (let j = i + 1; j < W.length; j += 1) {
    const a = W[i];
    const b = W[j];
    if (a.chapterId === b.chapterId) continue;
    const h = kinshipHalves(a, b);
    if (h.nature < 4 || h.look > 2) continue;
    const br = affinityBreakdown(a, b);
    candidates.push({ a, b, nature: h.nature, look: h.look, score: br.nature - br.look * 0.3 });
  }
}
candidates.sort((x, y) => y.nature - x.nature || x.look - y.look || y.score - x.score);
const used = new Map<string, number>();
const pairs = candidates.filter((p) => {
  if ((used.get(p.a.id) ?? 0) >= PER_WORLD || (used.get(p.b.id) ?? 0) >= PER_WORLD) return false;
  used.set(p.a.id, (used.get(p.a.id) ?? 0) + 1);
  used.set(p.b.id, (used.get(p.b.id) ?? 0) + 1);
  return true;
}).slice(0, MAX_PAIRS);

/* ---------- 9a dvojice ---------- */
const triadOf = (id: string) => TRIAD.worlds[id] ?? {};
const A = [
  '# Překvapivé dvojice',
  '',
  `Celkem ${candidates.length} dvojic splňuje podmínku (různý archetyp, povahou aspoň Blízcí příbuzní, podobou nejvýš Vzdálení příbuzní). Vybráno ${pairs.length}, každý svět nejvýš dvakrát.`,
  '',
  '**Podoba** = archetyp, profil, souřadnice a charakter (jak svět vypadá). **Povaha** = témata, triáda a poetika (o čem a čím svět vypráví).',
  '',
];
pairs.forEach((p, i) => {
  const { a, b } = p;
  const ta = triadOf(a.id);
  const tb = triadOf(b.id);
  const sharedThemes = (a.themes ?? []).filter((t) => (b.themes ?? []).includes(t)).map(theme);
  const shared: string[] = [];
  if (sharedThemes.length) shared.push(`témata: ${sharedThemes.join(', ')}`);
  if (ta.sin && ta.sin === tb.sin) shared.push(`typ prvotního hříchu: ${typeName(TRIAD.sinTypes, ta.sin)}`);
  if (ta.dilemma && ta.dilemma === tb.dilemma) shared.push(`typ ústředního dilematu: ${typeName(TRIAD.dilemmaTypes, ta.dilemma)}`);
  if (ta.mystery && ta.mystery === tb.mystery) shared.push(`druh hlavního tajemství: ${typeName(TRIAD.mysteryKinds, ta.mystery)}`);
  const tech = worldTechniques(a.id).filter((t) => worldTechniques(b.id).includes(t)).map((t) => cs(techniqueOf(t)?.label));
  if (tech.length) shared.push(`způsoby vyprávění: ${tech.join(', ')}`);
  const axes = AXES.map((ax: any) => {
    const va = (a.axes as any)[ax.id]?.value;
    const vb = (b.axes as any)[ax.id]?.value;
    return `${uiT(`map.name${ax.id[0].toUpperCase()}${ax.id.slice(1)}`, 'cs')} ${va} × ${vb}`;
  });
  const row = (w: typeof a, t: any) => [
    `### ${cs(w.gameTitle)}`,
    '',
    `- **Archetyp a profil:** ${chapterName(w.chapterId)} · ${cs(w.metadata.genreProfile)}`,
    `- **Nálada:** ${cs(w.metadata.atmosphere)}`,
    `- **Jádro:** ${cs(w.core)}`,
    `- **Prvotní hřích** (${typeName(TRIAD.sinTypes, t.sin)}): ${cs(w.triad?.originalSin)}`,
    `- **Ústřední dilema** (${typeName(TRIAD.dilemmaTypes, t.dilemma)}): ${cs(w.triad?.centralDilemma)}`,
    `- **Hlavní tajemství** (${typeName(TRIAD.mysteryKinds, t.mystery)}): ${cs(w.triad?.ultimateMystery)}`,
    `- **Témata:** ${(w.themes ?? []).map(theme).join(', ')}`,
    `- **Čím je svět charakteristický:** ${(w.signatureBullets ?? []).map(cs).join(' ')}`,
    '',
  ];
  A.push(
    `## ${i + 1}. ${cs(a.gameTitle)} × ${cs(b.gameTitle)}`,
    '',
    `- **Stupeň příbuznosti:** ${level(kinshipLevel(a, b))} (podobou ${level(p.look).toLowerCase()}, povahou ${level(p.nature).toLowerCase()})`,
    `- **Co sdílejí:** ${shared.join('; ') || '—'}`,
    `- **V čem se liší podobou:** archetyp ${chapterName(a.chapterId)} × ${chapterName(b.chapterId)}; profil ${cs(a.metadata.genreProfile)} × ${cs(b.metadata.genreProfile)}; nálada ${cs(a.metadata.atmosphere)} × ${cs(b.metadata.atmosphere)}; souřadnice ${axes.join(', ')}`,
    '',
    ...row(a, ta),
    ...row(b, tb),
  );
});

/* ---------- 9b úvody kronik ---------- */
const intro = (slug: string) => {
  const md = read(`content/chronicles/${slug}.md`).replace(/^---\n[\s\S]*?\n---\n/, '');
  const start = md.indexOf('## Úvodem');
  const from = start >= 0 ? start : md.indexOf('## ');
  const next = md.indexOf('\n## ', from + 4);
  return md.slice(from, next > 0 ? next : undefined).trim();
};
const ids = [...new Set(pairs.flatMap((p) => [p.a, p.b]))];
const B = ['# Úvody kronik světů z dvojic', '', 'Oddíl Úvodem každé kroniky (bez spoilerů nad rámec úvodu).', ''];
for (const w of ids) B.push(`# ${cs(w.gameTitle)}`, '', intro(w.chronicleSlug), '');

/* ---------- 9c titulní strana ---------- */
const n = W.length;
const C = [
  '# Titulní strana dnes',
  '',
  `- **Nadpis:** ${uiT('home2.title', 'cs').replace(/\|/g, '')}`,
  `- **Úvod (první věta zůstává):** ${uiT('home2.lead', 'cs').replace('{n}', String(n))}`,
  '',
  'Pod úvodem je pole hledání, odkazy Náhodný svět, Projít všech 43 světů a O atlasu, otázka pro nehráče „Hry neznáš? Kdyby ti zkopírovali mozek, kdo z vás půjde domů?“ a pod tím Moře světů (mapa ostrovů).',
  '',
];

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[] | string) =>
  fs.writeFileSync(path.join(OUT, name), `${(Array.isArray(lines) ? lines.join('\n') : lines).replace(/\n{3,}/g, '\n\n').trim()}\n`);
write('9a-dvojice.md', A);
write('9b-uvody.md', B);
write('9c-titulni.md', C);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-9-dvojice.md'), path.join(OUT, 'ZADANI.md'));
console.log(`${pairs.length} dvojic z ${candidates.length}:`);
pairs.forEach((p, i) => console.log(`${i + 1}. ${cs(p.a.gameTitle)} × ${cs(p.b.gameTitle)}`));
for (const f of fs.readdirSync(OUT)) console.log(f, fs.statSync(path.join(OUT, f)).size);

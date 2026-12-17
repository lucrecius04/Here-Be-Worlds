/**
 * Podklady dávky 4 pro Gemini (kontrola kategorií, role C, 2026-12-17). Skládá do
 * `bundles/gemini/davka-4-kategorie/` (necommituje se):
 *
 *   ZADANI.md            – zadání dávky (kopie `docs/pro-gemini/zadani/davka-4-kategorie.md`)
 *   4a-prehled.md        – každá kategorie s hodnotami, počty a světy (rozložení atlasu)
 *   4b-svety-1.md … -4   – zařazení každého světa do všech kategorií s oporou z kroniky
 *   4c-poetika-1.md, -2  – všech 160 nástrojů vyprávění se způsobem, kruhem a režimem
 *
 * Spuštění: `npx tsx scripts/gemini-batch-categories.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-4-kategorie');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');

const WORLDS: any[] = json('data/worlds.json').worlds.filter((w: any) => !w.draft && !String(w.id).startsWith('vzorek'));
const CHAPTERS: any[] = json('data/meta/chapters.json').chapters.slice().sort((a: any, b: any) => a.order - b.order);
const TRIAD = json('data/meta/triad-types.json');
const NARR = json('data/meta/narrative-tools.json');
const THEMES: any[] = json('data/meta/theme-taxonomy.json').themes;
const AXES: any[] = json('data/meta/axes.json').axes;
const AXIS_NAMES: Record<string, string> = {
  hopeDespair: 'Vyhlídka',
  knownUnknown: 'Poznatelnost',
  intimateEpic: 'Měřítko',
  moralClarityAmbiguity: 'Morálka',
  realismMetaphysical: 'Realita',
};

const chapterName = (id?: string) => cs(CHAPTERS.find((c) => c.id === id)?.title) || id || '';
const themeName = (slug: string) => cs(THEMES.find((t) => t.slug === slug)?.label) || slug;
const findType = (list: any[], id?: string) => list.find((t: any) => t.id === id);
const label = (list: any[], id?: string) => cs(findType(list, id)?.label) || '';
const tech = (id: string) => NARR.techniques.find((t: any) => t.id === id);
const fam = (id: string) => NARR.families.find((f: any) => f.id === id);
const MODES: Record<string, string> = { V: 'Leží ve světě', I: 'Předvede ho hra', E: 'Vzniká až hraním' };

const ordered = WORLDS.slice().sort(
  (a, b) =>
    CHAPTERS.findIndex((c) => c.id === a.chapterId) - CHAPTERS.findIndex((c) => c.id === b.chapterId) ||
    cs(a.gameTitle).localeCompare(cs(b.gameTitle), 'cs'),
);
const title = (w: any) => cs(w.gameTitle);

const chronicle = (w: any) => {
  const f = path.join(ROOT, 'content/chronicles', `${w.chronicleSlug ?? w.id}.md`);
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
};
const plain = (s: string) =>
  s
    .split('\n')
    .filter((l) => l.trim() && !/^(---|#|!\[|\|)/.test(l.trim()))
    .map((l) => l.replace(/\*\*|__|\*|_/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim())
    .join(' ');
const cut = (s: string, max: number) => {
  const w = s.split(/\s+/);
  return w.length > max ? `${w.slice(0, max).join(' ')} …` : s;
};
function section(md: string, head: RegExp, max: number): string {
  const m = head.exec(md);
  if (!m) return '';
  const rest = md.slice(m.index + m[0].length);
  const end = rest.search(/\n## /);
  return cut(plain(end < 0 ? rest : rest.slice(0, end)), max);
}

/** Nástroje z oddílu „5. Hlavní nástroje vyprávění“ (stejně jako `chronicleTools` v narrative-tools.ts). */
function chronicleTools(md: string): Array<{ title: string; aside?: string; text: string }> {
  const start = md.search(/^##\s+5\.\s+Hlavní nástroje vyprávění\s*$/m);
  if (start < 0) return [];
  const rest = md.slice(start).split('\n').slice(1).join('\n');
  const end = rest.search(/^##\s/m);
  return (end < 0 ? rest : rest.slice(0, end))
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .map((p) => /^\*\*(.+?)\*\*\s*[:：]?\s*([\s\S]*)$/.exec(p))
    .filter((m): m is RegExpExecArray => Boolean(m))
    .map((m) => {
      const full = m[1].trim().replace(/[:：]$/, '');
      const paren = /^(.*\S)\s+\(([^()]+)\)$/.exec(full);
      return { title: paren ? paren[1] : full, aside: paren ? paren[2] : undefined, text: m[2].replace(/\s*\n\s*/g, ' ').trim() };
    });
}
const sentences = (s: string, n: number) => {
  const parts = s.replace(/\*\*|\*/g, '').split(/(?<=[.!?“])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„])/);
  return cut(parts.slice(0, n).join(' '), 70);
};

/* ---------- 4a přehled ---------- */
const A: string[] = [
  '# Přehled kategorií atlasu',
  '',
  `Stav k ${new Date().toISOString().slice(0, 10)}, ${ordered.length} zveřejněných světů. U každé kategorie hodnoty, kolik světů ji má a které. Definice kategorií jsou v příloze Skillu (AUDIT_CONTEXT, oddíl Pojmy a kategorie).`,
  '',
];
const group = (pairs: Array<[string, string]>) => {
  const m = new Map<string, string[]>();
  for (const [k, v] of pairs) if (k) m.set(k, [...(m.get(k) ?? []), v]);
  return [...m].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'cs'));
};
const listGroups = (head: string, pairs: Array<[string, string]>, note = '') => {
  A.push(`## ${head}`, '');
  if (note) A.push(note, '');
  for (const [k, ws] of group(pairs)) A.push(`- **${k}** (${ws.length}): ${ws.join(', ')}`);
  A.push('');
};
listGroups('Archetyp (hlavní)', ordered.map((w) => [chapterName(w.chapterId), title(w)]));
listGroups(
  'Přesah archetypu',
  ordered.filter((w) => w.secondaryChapterId).map((w) => [`${chapterName(w.chapterId)} → ${chapterName(w.secondaryChapterId)}`, title(w)]),
  `${ordered.filter((w) => w.secondaryChapterId).length} světů má přesah do druhého archetypu.`,
);
listGroups(
  'Profil archetypu',
  ordered.map((w) => [`${cs(w.metadata?.genreProfile)} (${chapterName(w.chapterId)})`, title(w)]),
);
A.push('## Pět souřadnic (1–5)', '');
for (const ax of AXES) {
  A.push(`### ${AXIS_NAMES[ax.id]}: ${cs(ax.left)} (1) ↔ ${cs(ax.right)} (5)`, '');
  for (let v = 1; v <= 5; v++) {
    const ws = ordered.filter((w) => w.axes?.[ax.id]?.value === v).map(title);
    A.push(`- **${v}** (${ws.length}): ${ws.join(', ') || '—'}`);
  }
  A.push('');
}
const moodMain = ordered.map((w) => [cs(w.metadata?.atmosphere), title(w)] as [string, string]);
listGroups('Nálada a estetika (hlavní)', moodMain);
listGroups(
  'Nálada a estetika (vedlejší)',
  ordered.flatMap((w) =>
    cs(w.metadata?.atmosphere?.sub)
      .replace(/^vedlejší:\s*/, '')
      .split(/,\s*/)
      .filter(Boolean)
      .map((m) => [m, title(w)] as [string, string]),
  ),
);
const field = (key: string, head: string) =>
  listGroups(head, ordered.map((w) => [cs(w.metadata?.[key]), title(w)]));
field('historicalDepth', 'Historická hloubka');
field('spatialScope', 'Prostorový dosah');
field('societalOrder', 'Struktura společnosti');
field('sourceOfPower', 'Původ moci');
field('protagonistPerspective', 'Perspektiva hráče');
listGroups('Témata', ordered.flatMap((w) => (w.themes ?? []).map((s: string) => [themeName(s), title(w)] as [string, string])));
const tw = (id: string) => TRIAD.worlds[id] ?? {};
listGroups('Typ prvotního hříchu', ordered.map((w) => [label(TRIAD.sinTypes, tw(w.id).sin), title(w)]));
listGroups('Typ prvotního hříchu, hraničně („také“)', ordered.filter((w) => tw(w.id).sinAlso).map((w) => [label(TRIAD.sinTypes, tw(w.id).sinAlso), title(w)]));
listGroups('Typ ústředního dilematu', ordered.map((w) => [label(TRIAD.dilemmaTypes, tw(w.id).dilemma), title(w)]));
listGroups('Typ ústředního dilematu, hraničně („také“)', ordered.filter((w) => tw(w.id).dilemmaAlso).map((w) => [label(TRIAD.dilemmaTypes, tw(w.id).dilemmaAlso), title(w)]));
listGroups('Druh hlavního tajemství', ordered.map((w) => [label(TRIAD.mysteryKinds, tw(w.id).mystery), title(w)]));
listGroups('Druh hlavního tajemství, hraničně („také“)', ordered.filter((w) => tw(w.id).mysteryAlso).map((w) => [label(TRIAD.mysteryKinds, tw(w.id).mysteryAlso), title(w)]));
listGroups('Podtyp tajemství', ordered.filter((w) => tw(w.id).mysterySub).map((w) => [label(TRIAD.mysterySubtypes, tw(w.id).mysterySub), title(w)]));
listGroups('Kdo drží mezeru', ordered.map((w) => [label(TRIAD.mysteryHolders, tw(w.id).holder), title(w)]));
const toolPairs: Array<[string, string]> = [];
for (const w of ordered)
  for (const a of NARR.assignments[w.id] ?? []) {
    const t = tech(a.t);
    if (t) toolPairs.push([`${cs(t.label)} (kruh ${cs(fam(t.family)?.label)})`, title(w)]);
  }
listGroups('Poetika: způsoby (kolik nástrojů, u kterých světů)', toolPairs, 'Svět se opakuje, když má víc nástrojů stejného způsobu.');

/* ---------- 4b světy ---------- */
const worldBlock = (w: any): string[] => {
  const md = w.metadata ?? {};
  const t = tw(w.id);
  const ch = chronicle(w);
  const L: string[] = [`## ${title(w)}`, ''];
  L.push(`- **Archetyp:** ${chapterName(w.chapterId)}${w.secondaryChapterId ? ` · přesah: ${chapterName(w.secondaryChapterId)}` : ''}`);
  L.push(`- **Profil archetypu:** ${cs(md.genreProfile)}${cs(md.genreProfile?.sub) ? ` · ${cs(md.genreProfile.sub)}` : ''}`);
  L.push(`- **Jádro:** ${cs(w.core)}`);
  L.push(
    `- **Souřadnice:** ${AXES.map((ax) => `${AXIS_NAMES[ax.id]} ${w.axes?.[ax.id]?.value ?? '?'}`).join(', ')} (1 = ${AXES.map((ax) => cs(ax.left)).join(' / ')}; 5 = ${AXES.map((ax) => cs(ax.right)).join(' / ')})`,
  );
  const f = (k: string, n: string) => {
    const v = md[k];
    if (!v) return;
    L.push(`- **${n}:** ${cs(v)}${cs(v.sub) ? ` (${cs(v.sub)})` : ''}`);
  };
  f('atmosphere', 'Nálada');
  f('historicalDepth', 'Historická hloubka');
  f('spatialScope', 'Prostorový dosah');
  f('societalOrder', 'Struktura společnosti');
  f('sourceOfPower', 'Původ moci');
  f('protagonistPerspective', 'Perspektiva hráče');
  L.push(`- **Témata:** ${(w.themes ?? []).map(themeName).join(', ')}`);
  L.push(
    `- **Prvotní hřích:** ${cs(w.triad?.originalSin)} → typ **${label(TRIAD.sinTypes, t.sin)}**${t.sinAlso ? `, hraničně ${label(TRIAD.sinTypes, t.sinAlso)}` : ''}`,
  );
  L.push(
    `- **Ústřední dilema:** ${cs(w.triad?.centralDilemma)} → typ **${label(TRIAD.dilemmaTypes, t.dilemma)}**${t.dilemmaAlso ? `, hraničně ${label(TRIAD.dilemmaTypes, t.dilemmaAlso)}` : ''}`,
  );
  L.push(
    `- **Hlavní tajemství:** ${cs(w.triad?.ultimateMystery)} → druh **${label(TRIAD.mysteryKinds, t.mystery)}**${t.mysterySub ? ` (${label(TRIAD.mysterySubtypes, t.mysterySub)})` : ''}${t.mysteryAlso ? `, hraničně ${label(TRIAD.mysteryKinds, t.mysteryAlso)}` : ''}; mezeru drží **${label(TRIAD.mysteryHolders, t.holder)}**`,
  );
  const ways = (NARR.assignments[w.id] ?? []).map((a: any) => cs(tech(a.t)?.label)).filter(Boolean);
  L.push(`- **Poetika (způsoby nástrojů v pořadí kroniky):** ${ways.join(', ')}`);
  L.push('');
  const q = section(ch, /^## 1\.[^\n]*\n/m, 110);
  const s = section(ch, /^## 2\.[^\n]*\n/m, 110);
  const m4 = section(ch, /^## 4\.[^\n]*\n/m, 140);
  if (q) L.push(`*Opora, rozbor kroniky, ústřední otázka:* ${q}`, '');
  if (s) L.push(`*Opora, prvotní hřích:* ${s}`, '');
  if (m4) L.push(`*Opora, nosná mezera:* ${m4}`, '');
  return L;
};
const parts = 4;
const per = Math.ceil(ordered.length / parts);
const worldFiles: Array<[string, string[]]> = [];
for (let i = 0; i < parts; i++) {
  const chunk = ordered.slice(i * per, (i + 1) * per);
  worldFiles.push([
    `4b-svety-${i + 1}.md`,
    [
      `# Zařazení světů (${i + 1}/${parts})`,
      '',
      'Každý svět ve všech kategoriích atlasu. Pod zařazením je opora: začátek oddílů 1, 2 a 4 rozboru kroniky (Anatomie vyprávění). Fakta ber odsud; když vycházíš z vlastní znalosti her, napiš to.',
      '',
      ...chunk.flatMap(worldBlock),
    ],
  ]);
}

/* ---------- 4c poetika ---------- */
const rings: any[] = NARR.families;
const byRing = new Map<string, string[]>();
for (const w of ordered) {
  const tools = chronicleTools(chronicle(w));
  (NARR.assignments[w.id] ?? []).forEach((a: any, i: number) => {
    const t = tech(a.t);
    const tool = tools[i];
    if (!t || !tool) return;
    const line = [
      `- **${title(w)}: ${tool.title}**${tool.aside ? ` (${tool.aside})` : ''}`,
      `  - Způsob: ${cs(t.label)}${a.m ? ` · režim: ${MODES[a.m]}` : ''}${a.also ? ` · také kruh ${cs(fam(a.also)?.label)}` : ''}`,
      `  - Z kroniky: ${sentences(tool.text, 2)}`,
    ].join('\n');
    byRing.set(t.family, [...(byRing.get(t.family) ?? []), line]);
  });
}
const ringBlock = (r: any): string[] => {
  const techs = NARR.techniques.filter((t: any) => t.family === r.id).map((t: any) => `${cs(t.label)}: ${cs(t.desc)}`);
  return [
    `## Kruh ${cs(r.label)}${r.outside ? ' (mimo kruhy)' : ''}`,
    '',
    cs(r.question) ? `*${cs(r.question)}*` : '',
    '',
    `Způsoby: ${techs.join(' · ')}`,
    '',
    ...(byRing.get(r.id) ?? []),
    '',
  ];
};
// Rozdělit kruhy do dvou souborů zhruba napůl podle počtu nástrojů.
const total = rings.reduce((s, r) => s + (byRing.get(r.id)?.length ?? 0), 0);
let half = 0;
for (let acc = 0; half < rings.length && acc + (byRing.get(rings[half].id)?.length ?? 0) / 2 < total / 2; half++)
  acc += byRing.get(rings[half].id)?.length ?? 0;
const poetFiles: Array<[string, string[]]> = [
  [
    '4c-poetika-1.md',
    [
      '# Poetika světů: nástroje (1/2)',
      '',
      'Každý nástroj z oddílu „5. Hlavní nástroje vyprávění“ kronik: svět, název, způsob, režim, případný druhý kruh a první dvě věty odstavce. Kruhy podle modelu v příloze Skillu.',
      '',
      ...rings.slice(0, half).flatMap(ringBlock),
    ],
  ],
  ['4c-poetika-2.md', ['# Poetika světů: nástroje (2/2)', '', ...rings.slice(half).flatMap(ringBlock)]],
];

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[]) => fs.writeFileSync(path.join(OUT, name), `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`);
write('4a-prehled.md', A);
for (const [n, l] of [...worldFiles, ...poetFiles]) write(n, l);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-4-kategorie.md'), path.join(OUT, 'ZADANI.md'));
for (const f of fs.readdirSync(OUT).sort()) console.log(f, fs.statSync(path.join(OUT, f)).size);

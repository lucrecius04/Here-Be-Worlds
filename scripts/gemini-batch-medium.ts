/**
 * Podklady dávky 2b pro Gemini (redakce středních textů, 2026-12-16). Skládá do
 * `bundles/gemini/davka-2b-stredni-texty/` (necommituje se):
 *
 *   ZADANI.md                – zadání dávky (kopie `docs/pro-gemini/zadani/davka-2b-stredni-texty.md`)
 *   triady.md                – prvotní hřích a ústřední dilema každého světa s typem z Galerie triád
 *                              a podklady z rozboru kroniky
 *   rysy.md                  – „Čím je svět charakteristický“ (signatureBullets) s podklady
 *   prisery.md               – schválené legendy příšer z Moře světů s motivem a triádami jejich světů
 *   temata.md                – otázka a výklad dvaceti témat se světy, které téma nesou
 *   statistika-opakovani.md  – opakované stavby, začátky a slova v těchto čtyřech druzích
 *
 * Spuštění: `npx tsx scripts/gemini-batch-medium.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-2b-stredni-texty');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');
const words = (s: string) => s.match(/[\p{L}\p{N}]+/gu) ?? [];

const WORLDS: any[] = json('data/worlds.json').worlds.filter((w: any) => !w.draft && !String(w.id).startsWith('vzorek'));
const CHAPTERS: any[] = json('data/meta/chapters.json').chapters.slice().sort((a: any, b: any) => a.order - b.order);
const TRIAD = json('data/meta/triad-types.json');
const LEGENDS: any[] = json('data/meta/sea-legends.json').legends.filter((l: any) => l.approved);
const THEMES: any[] = json('data/meta/theme-taxonomy.json').themes;

const chapterName = (id: string) => cs(CHAPTERS.find((c) => c.id === id)?.title) || id;
const byId = new Map(WORLDS.map((w) => [w.id, w]));
const title = (id: string) => cs(byId.get(id)?.gameTitle) || id;
const sinType = (id?: string) => TRIAD.sinTypes.find((t: any) => t.id === id);
const dilemmaType = (id?: string) => TRIAD.dilemmaTypes.find((t: any) => t.id === id);
const typeOfMotif = (m: any) =>
  m.kind === 'sin'
    ? sinType(m.type)
    : m.kind === 'dilemma'
      ? dilemmaType(m.type)
      : TRIAD.mysteryKinds.find((t: any) => t.id === m.type);
const motifKind: Record<string, string> = { sin: 'Prvotní hřích', dilemma: 'Ústřední dilema', mystery: 'Hlavní tajemství' };

const ordered = WORLDS.slice().sort(
  (a, b) =>
    CHAPTERS.findIndex((c) => c.id === a.chapterId) - CHAPTERS.findIndex((c) => c.id === b.chapterId) ||
    cs(a.gameTitle).localeCompare(cs(b.gameTitle), 'cs'),
);

/** Oddíl rozboru kroniky („## 1. …“, „## 2. …“) bez značek markdownu, nejvýš `max` slov. */
function analysisSection(slug: string, num: number, max = 170): string {
  const file = path.join(ROOT, 'content/chronicles', `${slug}.md`);
  if (!fs.existsSync(file)) return '';
  const md = fs.readFileSync(file, 'utf8');
  const m = new RegExp(`^## ${num}\\.[^\\n]*\\n([\\s\\S]*?)(?=\\n## )`, 'm').exec(md);
  if (!m) return '';
  const body = m[1]
    .split('\n')
    .filter((l) => l.trim() && !/^(---|#|!\[|\|)/.test(l.trim()))
    .map((l) => l.replace(/\*\*|__|\*|_/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim())
    .join(' ');
  const w = body.split(/\s+/);
  return w.length > max ? `${w.slice(0, max).join(' ')} …` : body;
}

/* ---------- triády ---------- */
const tri: string[] = [
  '# Prvotní hřích a ústřední dilema',
  '',
  `${ordered.length} světů v pořadí archetypů. U každého je typ z Galerie triád: nové znění musí na typ dál sedět, jinak by se rozbila Galerie triád i hádanky. Podklady jsou začátky oddílů 1 a 2 rozboru kroniky (Anatomie vyprávění); fakta ber jen odsud a z textů světa.`,
  '',
];
for (const w of ordered) {
  const t = TRIAD.worlds[w.id] ?? {};
  const s = sinType(t.sin);
  const d = dilemmaType(t.dilemma);
  tri.push(`## ${cs(w.gameTitle)}`, '', `*${chapterName(w.chapterId)}*`, '');
  tri.push(`- **Prvotní hřích:** ${cs(w.triad?.originalSin)}`);
  tri.push(`  - Typ: ${cs(s?.label)} (${cs(s?.desc)})${t.sinAlso ? `; hraničně i ${cs(sinType(t.sinAlso)?.label)}` : ''}`);
  tri.push(`- **Ústřední dilema:** ${cs(w.triad?.centralDilemma)}`);
  tri.push(`  - Typ: ${cs(d?.label)} (${cs(d?.desc)})${t.dilemmaAlso ? `; hraničně i ${cs(dilemmaType(t.dilemmaAlso)?.label)}` : ''}`);
  tri.push(`- Hlavní tajemství (jen pro souvislost, neměnit): ${cs(w.triad?.ultimateMystery)}`);
  tri.push(`- Jádro (jen pro souvislost, neměnit): ${cs(w.core)}`, '');
  const q = analysisSection(w.chronicleSlug ?? w.id, 1);
  const h = analysisSection(w.chronicleSlug ?? w.id, 2);
  if (q) tri.push(`Rozbor, ústřední otázka: ${q}`, '');
  if (h) tri.push(`Rozbor, prvotní hřích: ${h}`, '');
}

/* ---------- rysy ---------- */
const rys: string[] = [
  '# Čím je svět charakteristický',
  '',
  'Rysy stojí na stránce světa pod nadpisem „Čím je svět charakteristický“, čtyři u každého světa. Pod nimi jsou podklady (jádro, nálada, aktéři); fakta ber jen odsud.',
  '',
];
for (const w of ordered) {
  const md = w.metadata ?? {};
  rys.push(`## ${cs(w.gameTitle)}`, '', `*${chapterName(w.chapterId)} · ${cs(md.genreProfile)}*`, '');
  (w.signatureBullets ?? []).forEach((b: any, i: number) => rys.push(`${i + 1}. ${cs(b)}`));
  rys.push('', `- Jádro: ${cs(w.core)}`, `- Nálada: ${cs(md.atmosphere)}`, `- Klíčoví aktéři: ${cs(md.keyActors)}`, '');
}

/* ---------- příšery ---------- */
const pri: string[] = [
  '# Příšery z Moře světů',
  '',
  `${LEGENDS.length} schválených legend. Příšera stojí na Moři světů mezi dvěma nebo třemi blízkými ostrovy, které sdílejí jeden typ prvotního hříchu, ústředního dilematu nebo druh tajemství (motiv). Text má čtyři části: jméno tvora (přízvisko), úvod, větu pro každý svět a závěr. Motiv a světy se nemění. Pod legendou jsou triády jejích světů jako podklad.`,
  '',
];
for (const l of LEGENDS) {
  const t = typeOfMotif(l.motif);
  pri.push(`## ${cs(l.epithet)}`, '', `*Motiv: ${motifKind[l.motif.kind]} · ${cs(t?.label)} (${cs(t?.desc)}). Světy: ${l.worlds.map(title).join(', ')}*`, '');
  pri.push(`- Úvod: ${cs(l.lead)}`);
  for (const id of l.worlds) pri.push(`- ${title(id)}: ${cs(l.parts?.[id])}`);
  pri.push(`- Závěr: ${cs(l.close)}`, '');
  for (const id of l.worlds) {
    const w = byId.get(id);
    if (!w) continue;
    pri.push(`Podklad ${title(id)}: hřích „${cs(w.triad?.originalSin)}“ · dilema „${cs(w.triad?.centralDilemma)}“ · tajemství „${cs(w.triad?.ultimateMystery)}“`);
  }
  pri.push('');
}

/* ---------- témata ---------- */
const tem: string[] = [
  '# Témata',
  '',
  'Dvacet témat. Na stránce tématu stojí nahoře otázka a pod ní výklad: co pod téma patří a čím se liší od sousedního. Výklad napsal atlas 2026-12-12, majitel ho smí upravit. U každého tématu jsou světy, které ho nesou.',
  '',
];
for (const t of THEMES) {
  const ws = ordered.filter((w) => (w.themes ?? []).includes(t.slug)).map((w) => cs(w.gameTitle));
  tem.push(`## ${cs(t.label)}`, '', `- Otázka: ${cs(t.question)}`, `- Výklad: ${cs(t.intro)}`, `- Světy (${ws.length}): ${ws.join(', ')}`, '');
}

/* ---------- statistika ---------- */
const STOP = new Set(
  'a i v ve z ze do o k ke s se si na je to že jako za ale jen když už aby by jejich jeho její své svého svou které který která kde po pro jak tak než nebo přes při od ani u mezi tím pak sám sama co kdo jsou byl byla bylo být mají má jsou nikdy každý každá každé tu tam ten ta tě jí ji jim nás vás'.split(
    ' ',
  ),
);
function stats(label: string, texts: string[]): string[] {
  const out = [`## ${label} (${texts.length} textů)`, ''];
  const n = (re: RegExp) => texts.filter((t) => re.test(t)).length;
  out.push(
    `- Pomlčka s „a“ („… – a …“): ${n(/ – a /)}`,
    `- Dvojtečka: ${n(/:/)}`,
    `- Stavba „X jako Y.“ na začátku: ${n(/^[^.]{0,45} jako /)}`,
    `- „není / nejsou … ale“: ${n(/\b(není|nejsou|nebyl|nebyla)\b[^.]*\bale\b/)}`,
    `- Výčet po třech („A, B a C“): ${n(/[\p{L}]+, [\p{L}]+ (a|i|nebo) [\p{L}]+/u)}`,
    `- Otázka: ${n(/\?\s*$/)}`,
    `- Vykání (vy, vás, vám, váš): ${n(/\b(vy|vás|vám|váš|vaše|vaši)\b/i)}`,
    '',
  );
  const starts = new Map<string, number>();
  for (const t of texts) {
    const k = words(t).slice(0, 2).join(' ');
    starts.set(k, (starts.get(k) ?? 0) + 1);
  }
  const rep = [...starts].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 12);
  if (rep.length) out.push(`Opakované začátky: ${rep.map(([k, c]) => `„${k}…“ ${c}×`).join(', ')}`, '');
  const freq = new Map<string, number>();
  for (const t of texts) {
    for (const w of new Set(words(t.toLowerCase()).filter((w) => w.length > 3 && !STOP.has(w)).map((w) => w.slice(0, 5)))) {
      freq.set(w, (freq.get(w) ?? 0) + 1);
    }
  }
  const top = [...freq].sort((a, b) => b[1] - a[1]).slice(0, 18);
  out.push(`Nejčastější kmeny slov (v kolika textech): ${top.map(([k, c]) => `${k}… ${c}`).join(', ')}`, '');
  return out;
}
const st: string[] = [
  '# Statistika opakování ve středních textech',
  '',
  `Stav k ${new Date().toISOString().slice(0, 10)}. Počty říkají, v kolika textech daného druhu se stavba nebo slovo objeví. Kmen = prvních pět písmen slova, takže „věčný“ a „věčnost“ se počítají spolu.`,
  '',
  ...stats('Prvotní hřích', ordered.map((w) => cs(w.triad?.originalSin))),
  ...stats('Ústřední dilema', ordered.map((w) => cs(w.triad?.centralDilemma))),
  ...stats('Čím je svět charakteristický', ordered.flatMap((w) => (w.signatureBullets ?? []).map(cs))),
  ...stats('Příšery (úvod, věty a závěr)', LEGENDS.flatMap((l) => [cs(l.lead), ...l.worlds.map((id: string) => cs(l.parts?.[id])), cs(l.close)])),
  ...stats('Výklad tématu', THEMES.map((t) => cs(t.intro))),
  ...stats('Otázka tématu', THEMES.map((t) => cs(t.question))),
];

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[]) => fs.writeFileSync(path.join(OUT, name), `${lines.join('\n').trim()}\n`);
write('triady.md', tri);
write('rysy.md', rys);
write('prisery.md', pri);
write('temata.md', tem);
write('statistika-opakovani.md', st);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-2b-stredni-texty.md'), path.join(OUT, 'ZADANI.md'));
console.log(`${ordered.length} světů, ${LEGENDS.length} příšer, ${THEMES.length} témat → ${path.relative(ROOT, OUT)}`);

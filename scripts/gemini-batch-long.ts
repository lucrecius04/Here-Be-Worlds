/**
 * Podklady dávky 3 pro Gemini (dlouhé texty a výklady plaveb, 2026-12-16). Skládá do
 * `bundles/gemini/davka-3-dlouhe-texty/` (necommituje se):
 *
 *   ZADANI.md                – zadání dávky (kopie `docs/pro-gemini/zadani/davka-3-dlouhe-texty.md`)
 *   statistika-dlouhych-textu.md
 *                            – jak hustě se v kronikách, esejích a plavbách vyskytují znaky textu od AI
 *                              (pomlčková pointa, výčet po třech, antiteze „nejen…, ale“, dvojtečky,
 *                              nadužívaná slova, jednotvárný rytmus vět) a které texty jsou na tom nejhůř
 *   3a-plavby.md             – výklady všech scén plaveb po putováních a úvodní plavby (bez citací z esejí)
 *   3b-kroniky-N.md          – vybraná místa z kronik: v každé kronice první odstavec Úvodem a odstavce
 *                              s nejhustšími znaky AI, doslova v markdownu
 *   3c-eseje.md              – totéž z esejí putování, Anatomie herního lore a Teoretického zázemí
 *
 * Odstavce mají značku (např. `K-dark-souls-14`), podle které Claude návrh dohledá v textu.
 * Spuštění: `npx tsx scripts/gemini-batch-long.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-3-dlouhe-texty');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');
const WORLDS: any[] = json('data/worlds.json').worlds;
const nameOf = (id: string) => cs(WORLDS.find((w) => w.id === id)?.gameTitle) || id;

type Para = { id: string; doc: string; head: string; md: string; plain: string; words: number; first: boolean };
type Doc = { id: string; label: string; kind: 'kronika' | 'esej' | 'plavba'; paras: Para[] };

const plainOf = (md: string) =>
  md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const wordCount = (s: string) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;

const SKIP_SECTION = /^(Přílohy|Zdroje|Literatura|Prameny)/;

function parseMd(id: string, prefix: string, label: string, kind: Doc['kind'], md: string): Doc {
  const body = md.replace(/^---[\s\S]*?\n---\n/, '');
  const paras: Para[] = [];
  let head = '(začátek)';
  let skip = false;
  let inDetails = false;
  let buf: string[] = [];
  let seenIntro = false;
  const flush = () => {
    const text = buf.join(' ').trim();
    buf = [];
    if (!text || skip) return;
    const plain = plainOf(text);
    const words = wordCount(plain);
    if (words < 35) return;
    const first = !seenIntro && /Úvodem/.test(head);
    if (first) seenIntro = true;
    paras.push({ id: `${prefix}-${id}-${paras.length + 1}`, doc: label, head, md: text, plain, words, first });
  };
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    const h = /^(#{1,3})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      if (h[1].length <= 2) skip = SKIP_SECTION.test(h[2]);
      head = h[2].trim();
      continue;
    }
    if (/^<details/.test(line)) inDetails = true;
    if (/^<\/details/.test(line)) inDetails = false;
    if (!line) {
      flush();
      continue;
    }
    // Tabulky, citace, obrázky, HTML, předěly, motta kurzívou a štítky částí do redakce nepatří.
    if (/^(\||>|!\[|<|---|ČÁST |\*[^*].*\*$|_[^_].*_$)/.test(line)) {
      flush();
      continue;
    }
    if (/^[-*]\s|^\d+\.\s/.test(line)) {
      flush();
      continue;
    }
    void inDetails;
    buf.push(line);
  }
  flush();
  return { id, label, kind, paras };
}

function loadDocs(): Doc[] {
  const docs: Doc[] = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'content/chronicles')).filter((f) => f.endsWith('.md')).sort()) {
    const id = f.replace(/\.md$/, '');
    docs.push(parseMd(id, 'K', `Kronika ${nameOf(id)}`, 'kronika', read(`content/chronicles/${f}`)));
  }
  for (const f of fs.readdirSync(path.join(ROOT, 'content/trails')).filter((f) => f.endsWith('.md')).sort()) {
    const md = read(`content/trails/${f}`);
    const title = /^title:\s*"?(.+?)"?\s*$/m.exec(md)?.[1] ?? f;
    docs.push(parseMd(f.replace(/\.md$/, ''), 'E', `Esej ${title}`, 'esej', md));
  }
  docs.push(parseMd('anatomie-herniho-lore', 'E', 'Anatomie herního lore', 'esej', read('content/essays/anatomie-herniho-lore.md')));
  docs.push(parseMd('teoreticke-zazemi', 'E', 'Teoretické zázemí', 'esej', read('content/essays/teoreticke-zazemi.md')));
  return docs;
}

function loadVoyages(): Doc[] {
  const out: Doc[] = [];
  const files = fs.readdirSync(path.join(ROOT, 'data/meta/voyages')).filter((f) => f.endsWith('.json')).sort();
  const items: [string, string, any][] = [['jak-plout', 'Úvodní plavba Jak plout po Moři', json('data/meta/sea-intro.json')]];
  for (const f of files) {
    const slug = f.replace(/\.json$/, '');
    const md = read(`content/trails/${slug}.md`);
    const title = /^title:\s*"?(.+?)"?\s*$/m.exec(md)?.[1] ?? slug;
    items.push([slug, `Plavba ${title}`, json(`data/meta/voyages/${f}`)]);
  }
  for (const [slug, label, v] of items) {
    const paras: Para[] = [];
    (v.scenes ?? []).forEach((s: any, i: number) => {
      const text = cs(s.text);
      if (!text) return;
      paras.push({ id: `P-${slug}-${i + 1}`, doc: label, head: `${s.kind}${s.title ? ` · ${cs(s.title)}` : ''}`, md: text, plain: plainOf(text), words: wordCount(text), first: false });
    });
    out.push({ id: slug, label, kind: 'plavba', paras });
  }
  return out;
}

// ───────────────────────── Znaky textu od AI ─────────────────────────

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const WATCH = [
  'mistrn', 'mistrovsk', 'genialn', 'brilantn', 'fascinuj', 'podmaniv', 'strhuj', 'ikonick', 'epick', 'unikatn',
  'vyjimecn', 'pozoruhodn', 'nezapomenuteln', 'bezprecedentn', 'precizn', 'elegantn', 'subtiln', 'mraziv',
  'neuprosn', 'esenc', 'ztelesn', 'mozaik', 'tapiser', 'klicov', 'zasadn', 'fundamentaln', 'monumentaln', 'triumf',
  'pusobiv', 'mimoradn', 'neuveriteln', 'ohromuj', 'velkolep', 'hypnotick', 'nadcasov', 'kultovn', 'legendarn',
  'zneklidnuj', 'znepokojiv', 'tisniv', 'hlubok', 'hluboc',
];
type Rule = { key: string; label: string; weight: number; count: (p: Para, sentences: string[]) => number };
const sentencesOf = (plain: string) => plain.split(/(?<=[.!?…])\s+(?=[„"(\p{Lu}])/u).filter((s) => wordCount(s) > 0);
const RULES: Rule[] = [
  { key: 'pomlcka', label: 'Pomlčka uvnitř věty („… – a …“, vsuvka v pomlčkách)', weight: 1.2, count: (p) => (p.plain.match(/ – /g) ?? []).length },
  { key: 'dvojtecka', label: 'Dvojtečka uprostřed souvislého textu', weight: 0.8, count: (p) => (p.plain.match(/\p{L}: \p{L}/gu) ?? []).length },
  { key: 'tri', label: 'Výčet po třech („A, B a C“)', weight: 1, count: (p) => (p.plain.match(/\p{L}+(?: \p{L}+){0,2}, \p{L}+(?: \p{L}+){0,2},? (?:a|i|či|nebo) \p{L}+/gu) ?? []).length },
  { key: 'antiteze', label: 'Antiteze „nejen…, ale“, „není to X, ale Y“, „nejde jen o“, „nýbrž“', weight: 1.2, count: (p) => (fold(p.plain).match(/\bnejen\b|\bneni (to |jen )|\bnejde (jen |pouze )?o\b|\bnybrz\b|\bne jako\b[^.]{0,60}\bale\b/g) ?? []).length },
  { key: 'slova', label: 'Nadužívaná hodnoticí slova (mistrný, fascinující, monumentální, klíčový, mrazivý…)', weight: 1, count: (p) => (fold(p.plain).match(/[\p{L}]+/gu) ?? []).filter((w) => WATCH.some((s) => w.startsWith(s))).length },
  { key: 'obraty', label: 'Šablonové obraty („v jádru“, „právě proto“, „stává se“, „jinými slovy“, „v tom spočívá“)', weight: 1, count: (p) => (fold(p.plain).match(/\bv jadru\b|\bprave proto\b|\ba prave\b|\bstava se\b|\bjinymi slovy\b|\bv tom spociva\b|\bsvym zpusobem\b|\bv podstate\b|\bo to vic\b|\bhraje (klicovou|zasadni) roli\b/g) ?? []).length },
  { key: 'rytmus', label: 'Jednotvárný rytmus: čtyři a víc vět skoro stejně dlouhých', weight: 2, count: (_p, s) => {
    if (s.length < 4) return 0;
    const n = s.map(wordCount);
    const m = n.reduce((a, b) => a + b, 0) / n.length;
    const sd = Math.sqrt(n.reduce((a, b) => a + (b - m) ** 2, 0) / n.length);
    return sd / m < 0.28 ? 1 : 0;
  } },
  { key: 'dlouha', label: 'Věta delší než 45 slov', weight: 1, count: (_p, s) => s.filter((x) => wordCount(x) > 45).length },
  { key: 'zacatky', label: 'Dvě věty odstavce začínají stejným slovem', weight: 0.8, count: (_p, s) => {
    const f = s.map((x) => fold(x.match(/[\p{L}]+/u)?.[0] ?? ''));
    return f.length - new Set(f).size;
  } },
];

type Scored = Para & { score: number; density: number; hits: Record<string, number> };
function score(p: Para): Scored {
  const s = sentencesOf(p.plain);
  const hits: Record<string, number> = {};
  let score = 0;
  for (const r of RULES) {
    const n = r.count(p, s);
    if (n) hits[r.key] = n;
    score += n * r.weight;
  }
  return { ...p, score, density: (score / p.words) * 100, hits };
}
const hitText = (h: Record<string, number>) =>
  Object.entries(h)
    .map(([k, n]) => `${({ pomlcka: 'pomlčka', dvojtecka: 'dvojtečka', tri: 'výčet po třech', antiteze: 'antiteze', slova: 'hodnoticí slova', obraty: 'šablonové obraty', rytmus: 'jednotvárný rytmus', dlouha: 'dlouhá věta', zacatky: 'stejné začátky vět' } as any)[k]}${n > 1 ? ` ×${n}` : ''}`)
    .join(', ');

// ───────────────────────── Výstup ─────────────────────────

const docs = loadDocs();
const voyages = loadVoyages();
const scoredDocs = [...docs, ...voyages].map((d) => ({ d, paras: d.paras.map(score) }));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-3-dlouhe-texty.md'), path.join(OUT, 'ZADANI.md'));

// Statistika
{
  const L: string[] = [];
  const p = (s = '') => L.push(s);
  p('# Statistika dlouhých textů');
  p();
  p('Vygenerováno skriptem `npx tsx scripts/gemini-batch-long.ts`. Počítá znaky, podle kterých čtenář pozná text od AI, na 1 000 slov. Je to pomůcka, ne verdikt: pomlčka nebo výčet po třech jsou v pořádku, vadí, když se v jednom odstavci sejdou nebo když jimi celý text dýchá.');
  p();
  const kinds: [Doc['kind'], string][] = [['kronika', 'Kroniky'], ['esej', 'Eseje'], ['plavba', 'Výklady plaveb']];
  p('## Celkem podle druhu textu (výskytů na 1 000 slov)');
  p();
  p(`| Druh | Slov | ${RULES.map((r) => r.label.split(' (')[0].split(':')[0].split(' „')[0]).join(' | ')} |`);
  p(`| --- | --- | ${RULES.map(() => '---').join(' | ')} |`);
  for (const [k, lab] of kinds) {
    const ps = scoredDocs.filter((x) => x.d.kind === k).flatMap((x) => x.paras);
    const w = ps.reduce((a, b) => a + b.words, 0);
    p(`| ${lab} | ${w.toLocaleString('cs')} | ${RULES.map((r) => ((ps.reduce((a, b) => a + (b.hits[r.key] ?? 0), 0) / w) * 1000).toFixed(1)).join(' | ')} |`);
  }
  p();
  p('Co jednotlivé sloupce počítají:');
  p();
  for (const r of RULES) p(`- **${r.label}**`);
  p();
  p('## Texty seřazené podle hustoty znaků AI');
  p();
  p('Skóre = vážený součet znaků na 100 slov. Nahoře texty, které potřebují nejvíc péče.');
  p();
  p('| Text | Slov | Skóre | Nejčastější znaky |');
  p('| --- | --- | --- | --- |');
  const rank = scoredDocs
    .filter((x) => x.d.kind !== 'plavba')
    .map((x) => {
      const w = x.paras.reduce((a, b) => a + b.words, 0);
      const sc = x.paras.reduce((a, b) => a + b.score, 0);
      const tot: Record<string, number> = {};
      for (const q of x.paras) for (const [k, n] of Object.entries(q.hits)) tot[k] = (tot[k] ?? 0) + n;
      const top = Object.fromEntries(Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 3));
      return { label: x.d.label, w, density: (sc / w) * 100, top };
    })
    .sort((a, b) => b.density - a.density);
  for (const r of rank) p(`| ${r.label} | ${r.w.toLocaleString('cs')} | ${r.density.toFixed(1)} | ${hitText(r.top)} |`);
  p();
  fs.writeFileSync(path.join(OUT, 'statistika-dlouhych-textu.md'), L.join('\n') + '\n');
}

// Výběr míst: z každého textu první odstavec Úvodem a nejhustší odstavce (podle délky textu).
function pick(paras: Scored[], words: number): Scored[] {
  const n = Math.max(3, Math.min(8, Math.round(words / 900)));
  const chosen = new Set<string>();
  for (const q of paras) if (q.first) chosen.add(q.id);
  for (const q of [...paras].filter((q) => q.score >= 3).sort((a, b) => b.density - a.density).slice(0, n)) chosen.add(q.id);
  return paras.filter((q) => chosen.has(q.id));
}
function writePart(file: string, title: string, intro: string, groups: { label: string; paras: Scored[] }[]) {
  const L: string[] = [`# ${title}`, '', intro, ''];
  let count = 0;
  let words = 0;
  for (const g of groups) {
    if (!g.paras.length) continue;
    L.push(`## ${g.label}`, '');
    for (const q of g.paras) {
      L.push(`### ${q.id} · ${q.head}`, '');
      if (Object.keys(q.hits).length) L.push(`*Znaky: ${hitText(q.hits)}*`, '');
      L.push(q.md, '');
      count++;
      words += q.words;
    }
  }
  fs.writeFileSync(path.join(OUT, file), L.join('\n'));
  return { count, words };
}

const report: string[] = [];
{
  const groups = scoredDocs.filter((x) => x.d.kind === 'plavba').map((x) => ({ label: x.d.label, paras: x.paras }));
  const r = writePart('3a-plavby.md', 'Dávka 3a: výklady plaveb', 'Všechny výklady scén (pole `text`). Citace z esejí sem nepatří a neměníš je. U každé scény je druh (prolog, frame, island, sea, faces, medium, proof, epilog) a název.', groups);
  report.push(`3a-plavby.md: ${r.count} scén, ${r.words} slov`);
}
{
  const chron = scoredDocs.filter((x) => x.d.kind === 'kronika').map((x) => ({ label: x.d.label, paras: pick(x.paras, x.paras.reduce((a, b) => a + b.words, 0)) }));
  const per = Math.ceil(chron.length / 4);
  for (let i = 0; i < 4; i++) {
    const part = chron.slice(i * per, (i + 1) * per);
    const r = writePart(`3b-kroniky-${i + 1}.md`, `Dávka 3b: kroniky, část ${i + 1} ze 4`, 'Z každé kroniky první odstavec Úvodem a odstavce, kde se znaky textu od AI sejdou nejhustěji. Odstavce jsou doslova v markdownu, jak stojí v kronice.', part);
    report.push(`3b-kroniky-${i + 1}.md: ${part.map((g) => g.label.replace('Kronika ', '')).join(', ')} – ${r.count} odstavců, ${r.words} slov`);
  }
}
{
  const ess = scoredDocs.filter((x) => x.d.kind === 'esej').map((x) => ({ label: x.d.label, paras: pick(x.paras, x.paras.reduce((a, b) => a + b.words, 0)) }));
  const r = writePart('3c-eseje.md', 'Dávka 3c: eseje', 'Z každé eseje první odstavec Úvodem a odstavce, kde se znaky textu od AI sejdou nejhustěji. Odstavce jsou doslova v markdownu, jak stojí v eseji.', ess);
  report.push(`3c-eseje.md: ${ess.length} esejí – ${r.count} odstavců, ${r.words} slov`);
}
console.log(report.join('\n'));

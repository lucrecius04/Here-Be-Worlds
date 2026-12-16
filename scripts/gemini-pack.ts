/**
 * Podklady pro Gemini (redakce a posouzení webu, 2026-12-16; zadání v Claude Docs „Zadání pro Gemini —
 * posouzení webu a redakce textů“). Skládá z dat atlasu dva soubory do `docs/pro-gemini/`:
 *
 *   03-pojmy-a-kategorie.md  – pojmy a kategorie atlasu tak, jak je čtenář potká (z Vysvětlivek a dat)
 *   05-statistika-opakovani.md – kde se slova a obraty opakují tak hustě, že to čtenář postřehne
 *
 * a nakonec `AUDIT_CONTEXT.md`: soubory 01–04 v jednom jako referenční příloha Skillu v aplikaci Gemini
 * („Here Be Worlds – Auditor“; jádro Skillu je ruční `SKILL.md`). Statistika 05 se přikládá až k dávce textů.
 *
 * Ručně psané soubory (README, pravidla, mapa webu, stylová příručka) skript nemění.
 * Spuštění: `npm run gemini` (= `tsx scripts/gemini-pack.ts`). Po změně dat nebo textů spustit znovu.
 */
import fs from 'node:fs';
import path from 'node:path';
import { NOTE_SECTIONS, noteKinLevels, noteScale, valueGloss } from '../data/meta/notes';
import {
  atmosphereOptions,
  historicalDepthOptions,
  protagonistPerspectiveOptions,
  societalOrderOptions,
  sourceOfPowerOptions,
  spatialScopeOptions,
} from '../data/meta/field-options';
import { czStem } from '../src/lib/cz-stem';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'docs/pro-gemini');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : x.cs ?? x.en ?? '') : '');

const worldsRaw = json('data/worlds.json');
const WORLDS: any[] = (Array.isArray(worldsRaw) ? worldsRaw : worldsRaw.worlds).filter(
  (w: any) => !String(w.id).startsWith('vzorek'),
);
const nameOf = (id: string) => cs(WORLDS.find((w) => w.id === id)?.gameTitle) || id;
const chapters: any[] = (() => {
  const c = json('data/meta/chapters.json');
  return (Array.isArray(c) ? c : c.chapters).slice().sort((a: any, b: any) => a.order - b.order);
})();
const axes: any[] = json('data/meta/axes.json').axes;
const themes: any[] = json('data/meta/theme-taxonomy.json').themes;
const triad = json('data/meta/triad-types.json');
const narr = json('data/meta/narrative-tools.json');

// ───────────────────────── 03 Pojmy a kategorie ─────────────────────────

function pojmy(): string {
  const L: string[] = [];
  const p = (s = '') => L.push(s);
  p('# Pojmy a kategorie atlasu');
  p();
  p('Vygenerováno z dat atlasu skriptem `npm run gemini`. Texty pojmů jsou ty, které čtenář vidí ve Vysvětlivkách');
  p('(`/notes/`) a na stránkách kategorií. Jsou součástí webu, takže i ony se smějí redakčně ladit.');
  p();

  p('## Vysvětlivky (legenda atlasu)');
  p();
  for (const sec of NOTE_SECTIONS) {
    p(`### ${cs(sec.title)}`);
    if (sec.intro) p(cs(sec.intro));
    p();
    for (const b of sec.blocks) {
      if (b.kind === 'terms') {
        if (b.title) p(`**${cs(b.title)}**`), p();
        for (const t of b.terms) {
          const sub = t.sub ? ` (${cs(t.sub)})` : '';
          p(`- **${cs(t.term)}**${sub}: ${cs(t.help)}`);
          if (t.valuesText) p(`  Příklady: ${cs(t.valuesText)}`);
        }
        p();
      } else if (b.kind === 'axes') {
        for (const a of axes) p(`- **${cs(a.left)} ↔ ${cs(a.right)}**: ${cs(a.help)}`);
        p();
      } else if (b.kind === 'scale') {
        for (const s of noteScale) p(`- ${s.value}: ${cs(s.label)}`);
        p();
      } else if (b.kind === 'kinLevels') {
        const names = ['', 'Cizí', 'Vzdálení příbuzní', 'Spříznění', 'Blízcí příbuzní', 'Sourozenci'];
        for (const k of noteKinLevels.slice().sort((a, b) => b.level - a.level))
          p(`- **${names[k.level]}** (${k.level}): ${cs(k.help)}`);
        p();
      } else if (b.kind === 'canon') {
        p('(Autorský text o kánonu a metodě atlasu, beze změn.)');
        p();
      }
    }
  }

  p('## Archetypy');
  p();
  for (const c of chapters) {
    p(`- **${cs(c.title)}**: teze „${cs(c.thesis)}“`);
    if (c.lead) p(`  Úvod na stránce archetypu: ${cs(c.lead)}`);
  }
  p();

  p('## Pět souřadnic (stupnice 1–5)');
  p();
  const axisNames: Record<string, string> = {
    hopeDespair: 'Vyhlídka',
    knownUnknown: 'Poznatelnost',
    intimateEpic: 'Měřítko',
    moralClarityAmbiguity: 'Morálka',
    realismMetaphysical: 'Realita',
  };
  for (const a of axes) p(`- **${axisNames[a.id]}**: ${cs(a.left)} (1) ↔ ${cs(a.right)} (5). ${cs(a.help)}`);
  p();

  p('## Charakter světa: hodnoty polí');
  p();
  const fields: [string, any[]][] = [
    ['Nálada a estetika', atmosphereOptions],
    ['Historická hloubka', historicalDepthOptions],
    ['Prostorový dosah', spatialScopeOptions],
    ['Struktura společnosti', societalOrderOptions],
    ['Původ moci', sourceOfPowerOptions],
    ['Perspektiva hráče', protagonistPerspectiveOptions],
  ];
  for (const [name, opts] of fields) {
    p(
      `- **${name}**: ${opts
        .map((o: any) => (valueGloss[o.cs] ? `${o.cs} (${cs(valueGloss[o.cs])})` : o.cs))
        .join('; ')}`,
    );
  }
  p();

  const typeList = (title: string, list: any[], key: string) => {
    p(`### ${title}`);
    p();
    for (const t of list) {
      const worlds = Object.entries(triad.worlds)
        .filter(([, v]: any) => v[key] === t.id)
        .map(([id]) => nameOf(id));
      const q = t.question ? ` Otázka: „${cs(t.question)}“` : '';
      p(`- **${cs(t.label)}**: ${cs(t.desc)}${q} Světy: ${worlds.join(', ') || '–'}.`);
    }
    p();
  };
  p('## Triáda: typy (Galerie triád)');
  p();
  typeList('Prvotní hříchy', triad.sinTypes, 'sin');
  typeList('Ústřední dilemata', triad.dilemmaTypes, 'dilemma');
  typeList('Druhy hlavního tajemství', triad.mysteryKinds, 'mystery');
  p('### Kdo drží mezeru (u tajemství)');
  p();
  for (const h of triad.mysteryHolders) p(`- **${cs(h.label)}**: ${cs(h.desc)}`);
  p();
  if (triad.mysterySubtypes?.length) {
    p('### Podtypy tajemství');
    p();
    for (const s of triad.mysterySubtypes) p(`- **${cs(s.label)}** (${s.kind}): ${cs(s.desc)}`);
    p();
  }

  p('## Poetika světů: šest kruhů a způsoby');
  p();
  for (const f of narr.families) {
    p(`### ${cs(f.label)}${f.outside ? ' (mimo kruhy)' : ''}`);
    if (f.kin) p(`*${cs(f.kin)}.* `);
    if (f.question) p(`Otázka kruhu: ${cs(f.question)}`);
    p(cs(f.desc));
    p();
    for (const t of narr.techniques.filter((t: any) => t.family === f.id)) p(`- **${cs(t.label)}**: ${cs(t.desc)}`);
    p();
  }

  p('## Témata (20)');
  p();
  for (const t of themes) {
    p(`- **${cs(t.label)}** – otázka: „${cs(t.question)}“`);
    if (t.intro) p(`  Výklad: ${cs(t.intro)}`);
  }
  p();
  return L.join('\n');
}

// ───────────────────────── 05 Statistika opakování ─────────────────────────

type Doc = { id: string; label: string; kind: string; sections: { head: string; text: string }[] };

function stripMd(s: string): string {
  return s
    .replace(/^---[\s\S]*?\n---\n/, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\|.*\|$/gm, ' ') // tabulky (rejstříky Faktografie) nejsou souvislý text
    .replace(/[*_`#>]/g, ' ');
}

function splitSections(md: string): { head: string; text: string }[] {
  const out: { head: string; text: string }[] = [];
  let head = '(začátek)';
  let buf: string[] = [];
  for (const line of md.replace(/^---[\s\S]*?\n---\n/, '').split('\n')) {
    const m = /^##\s+(.*)$/.exec(line);
    if (m) {
      if (buf.length) out.push({ head, text: stripMd(buf.join('\n')) });
      head = m[1].trim();
      buf = [];
    } else buf.push(line);
  }
  if (buf.length) out.push({ head, text: stripMd(buf.join('\n')) });
  return out;
}

function loadDocs(): Doc[] {
  const docs: Doc[] = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'content/chronicles')).filter((f) => f.endsWith('.md'))) {
    const id = f.replace(/\.md$/, '');
    docs.push({ id, label: `Kronika ${nameOf(id)}`, kind: 'kronika', sections: splitSections(read(`content/chronicles/${f}`)) });
  }
  for (const f of fs.readdirSync(path.join(ROOT, 'content/trails')).filter((f) => f.endsWith('.md'))) {
    const md = read(`content/trails/${f}`);
    const title = /^title:\s*"?(.+?)"?\s*$/m.exec(md)?.[1] ?? f;
    docs.push({ id: f.replace(/\.md$/, ''), label: `Esej ${title}`, kind: 'esej', sections: splitSections(md) });
  }
  for (const f of ['anatomie-herniho-lore', 'teoreticke-zazemi']) {
    docs.push({ id: f, label: f === 'anatomie-herniho-lore' ? 'Anatomie herního lore' : 'Teoretické zázemí', kind: 'esej', sections: splitSections(read(`content/essays/${f}.md`)) });
  }
  return docs;
}

type Tok = { w: string; stem: string; sec: number };
const WORD = /[\p{L}]+/gu;

function tokens(doc: Doc): Tok[] {
  const out: Tok[] = [];
  doc.sections.forEach((s, i) => {
    for (const m of s.text.matchAll(WORD)) {
      const w = m[0];
      out.push({ w, stem: czStem(w), sec: i });
    }
  });
  return out;
}

/** Slova a obraty, které bývají v textech od AI nápadné (kmen nebo celé spojení bez diakritiky). */
const WATCH_STEMS = [
  'mistrn', 'mistrovsk', 'genialn', 'brilantn', 'fascinuj', 'podmaniv', 'strhuj', 'ikonick', 'epick', 'unikatn',
  'vyjimecn', 'pozoruhodn', 'nezapomenuteln', 'bezprecedentn', 'precizn', 'dokonal', 'elegantn', 'subtiln',
  'temn', 'osud', 'zrcadl', 'vecn', 'nekonecn', 'propast', 'stin', 'paradox', 'tih', 'ozven', 'mraziv', 'znepokoj',
  'neuprosn', 'brutaln', 'hlubok', 'hluboc', 'esenc', 'ztelesn', 'symbol', 'metafor', 'mozaik', 'tapiser',
  'klicov', 'zasadn', 'fundamentaln', 'existencialn', 'doslova', 'zaroven', 'skrz', 'nikol',
  'monumentaln', 'triumf', 'pusobiv', 'vyrazn', 'mimoradn', 'naprost', 'neuveriteln', 'ohromuj', 'velkolep',
  'hypnotick', 'atmosferick', 'nadcasov', 'kultovn', 'legendarn',
];
/** Přídavná jména a příslovce poznaná podle koncovky (u nich opakování bije do očí víc než u podstatných jmen). */
const STYLISH = /(ně|ivý|ivá|ivé|ivě|ivou|ivým|ující|ujícím|ující|ální|álním|álních|ický|ická|ické|ickým|ickou|ovitý|ovitá|ovité)$/;
const NOT_STYLE = new Set(['vlastně', 'zejména', 'zároveň', 'později', 'původně', 'nakonec', 'poprvé', 'stejně', 'nejprve', 'dodnes', 'nově', 'celkově', 'jedině', 'současně', 'postupně', 'konečně', 'předně', 'částečně', 'údajně', 'oficiálně', 'zřejmě', 'vzájemně', 'naopak', 'opět', 'ihned', 'okamžitě', 'přímo', 'nedávno', 'velmi', 'hlavně', 'dávno', 'definitivně', 'opakovaně', 'výslovně', 'přesně', 'navzájem', 'společně', 'teprve', 'úplně', 'zcela', 'snadno', 'podobně', 'jinak', 'samozřejmě', 'skutečně', 'tajně', 'veřejně']);
const stylish = (forms: Iterable<string>) => {
  const f = [...forms].filter((w) => !NOT_STYLE.has(w));
  return f.length > 0 && f.filter((w) => STYLISH.test(w)).length * 2 >= f.length;
};
const WATCH_PHRASES = [
  'v jadru', 'nejde jen o', 'neni to jen', 'neni jen', 'a prave', 'prave proto', 'jinymi slovy', 'jako by',
  'svym zpusobem', 'v podstate', 'do jiste miry', 'nejen', 'hraje klicovou roli', 'stava se', 'tim spis',
  'nikoli jako', 'ne jako', 'ale jako', 'v tom spociva', 'tady je', 'o to vic',
];

const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const stemMatches = (stem: string, watch: string) => stem.startsWith(watch);

function statistika(): string {
  const docs = loadDocs();
  const L: string[] = [];
  const p = (s = '') => L.push(s);
  p('# Statistika opakování');
  p();
  p('Vygenerováno skriptem `npm run gemini`. Ukazuje, kde se slova a obraty opakují **hustě**: celkový počet v atlasu');
  p('nevadí, vadí, když čtenář potká totéž slovo několikrát na krátkém prostoru nebo ve stejném oddílu několika kronik');
  p('za sebou. Seznam je pomůcka, ne příkaz: rozhodni, kde opakování bije do očí, a jen tam navrhni drobnou změnu.');
  p('Počítá se kmen slova (temný, temnota, temně = temn), takže jsou mezi výskyty i oprávněná použití a vlastní jména.');
  p();

  // 1) Hustota v jednom textu: okno 500 slov, aspoň 3 výskyty sledovaného kmene nebo jakéhokoli neběžného slova.
  const all = docs.map((d) => ({ d, t: tokens(d) }));
  const df = new Map<string, number>();
  for (const { t } of all) for (const s of new Set(t.map((x) => x.stem))) df.set(s, (df.get(s) ?? 0) + 1);
  const capRatio = new Map<string, [number, number]>();
  for (const { t } of all)
    for (const x of t) {
      const r = capRatio.get(x.stem) ?? [0, 0];
      r[0] += /^\p{Lu}/u.test(x.w) ? 1 : 0;
      r[1] += 1;
      capRatio.set(x.stem, r);
    }
  const isName = (stem: string) => {
    const r = capRatio.get(stem);
    return !!r && r[0] / r[1] > 0.5;
  };
  const common = new Set([...df.entries()].filter(([, n]) => n > docs.length * 0.55).map(([s]) => s));

  type Hit = { doc: Doc; stem: string; forms: string[]; n: number; head: string };
  const hits: Hit[] = [];
  const WIN = 500;
  for (const { d, t } of all) {
    const pos = new Map<string, number[]>();
    t.forEach((x, i) => {
      if (x.stem.length < 5 || common.has(x.stem) || isName(x.stem)) return;
      (pos.get(x.stem) ?? pos.set(x.stem, []).get(x.stem)!).push(i);
    });
    for (const [stem, ps] of pos) {
      const watched = WATCH_STEMS.some((w) => stemMatches(stem, w));
      const need = watched ? 3 : 4;
      if (!watched && !stylish(new Set(ps.map((i) => t[i].w.toLowerCase())))) continue;
      let best = 0;
      let at = 0;
      for (let a = 0, b = 0; b < ps.length; b++) {
        while (ps[b] - ps[a] > WIN) a++;
        if (b - a + 1 > best) (best = b - a + 1), (at = ps[a]);
      }
      if (best >= need && (watched || df.get(stem)! <= docs.length * 0.3)) {
        const forms = [...new Set(ps.map((i) => t[i].w.toLowerCase()))].slice(0, 4);
        hits.push({ doc: d, stem, forms, n: best, head: d.sections[t[at].sec]?.head ?? '' });
      }
    }
  }
  const watchedHits = hits.filter((h) => WATCH_STEMS.some((w) => stemMatches(h.stem, w)));
  const otherHits = hits
    .filter((h) => !WATCH_STEMS.some((w) => stemMatches(h.stem, w)))
    .filter((h) => stylish(h.forms));

  p('## 1. Totéž slovo na krátkém prostoru (do 500 slov)');
  p();
  p('### Sledovaná slova (typická pro AI nebo nadužívaná), aspoň 3× do 500 slov');
  p();
  p('| Text | Oddíl | Slovo | Výskytů do 500 slov |');
  p('| --- | --- | --- | --- |');
  for (const h of watchedHits.sort((a, b) => b.n - a.n || a.doc.label.localeCompare(b.doc.label)))
    p(`| ${h.doc.label} | ${h.head} | ${h.forms.join(', ')} | ${h.n} |`);
  p();
  p('### Ostatní přídavná jména a příslovce, aspoň 4× do 500 slov');
  p();
  p('Někdy jde o téma oddílu (pak opakování nevadí).');
  p();
  p('| Text | Oddíl | Slovo | Výskytů do 500 slov |');
  p('| --- | --- | --- | --- |');
  for (const h of otherHits.sort((a, b) => b.n - a.n).slice(0, 120))
    p(`| ${h.doc.label} | ${h.head} | ${h.forms.join(', ')} | ${h.n} |`);
  p();

  // 2) Stejný oddíl napříč kronikami.
  p('## 2. Stejné slovo ve stejném oddílu napříč kronikami');
  p();
  p('Čtenář, který čte víc kronik za sebou, potká oddíly Úvodem, Odkaz a Rozbor vyprávění znovu a znovu. Tady jsou');
  p('sledovaná slova, která se v témž oddílu objevují v aspoň třech kronikách, a jiná přídavná jména a příslovce');
  p('v aspoň pěti.');
  p();
  const norm = (h: string) => {
    const m = /^(\d)\./.exec(h);
    if (m) return `${m[1]}. ${h.replace(/^\d\.\s*/, '').split(/[(,]/)[0].trim()}`;
    return h;
  };
  const groups = new Map<string, Map<string, Set<string>>>();
  const groupForms = new Map<string, Map<string, Set<string>>>();
  for (const { d, t } of all.filter((x) => x.d.kind === 'kronika')) {
    for (const x of t) {
      const head = norm(d.sections[x.sec].head);
      if (!/^(Úvodem|Odkaz|Epilog|\d\.)/.test(head)) continue;
      if (x.stem.length < 5 || isName(x.stem)) continue;
      const watched = WATCH_STEMS.some((w) => stemMatches(x.stem, w));
      if (!watched && (common.has(x.stem) || df.get(x.stem)! > docs.length * 0.45)) continue;
      const g = groups.get(head) ?? groups.set(head, new Map()).get(head)!;
      (g.get(x.stem) ?? g.set(x.stem, new Set()).get(x.stem)!).add(d.id);
      const gf = groupForms.get(head) ?? groupForms.set(head, new Map()).get(head)!;
      (gf.get(x.stem) ?? gf.set(x.stem, new Set()).get(x.stem)!).add(x.w.toLowerCase());
    }
  }
  p('| Oddíl | Slovo | Ve kolika kronikách | Kde |');
  p('| --- | --- | --- | --- |');
  const rows: [string, string, number, string][] = [];
  for (const [head, g] of groups)
    for (const [stem, set] of g) {
      const watched = WATCH_STEMS.some((w) => stemMatches(stem, w));
      if (set.size >= (watched ? 3 : 5) && (watched || stylish(groupForms.get(head)!.get(stem)!)))
        rows.push([head, [...groupForms.get(head)!.get(stem)!].slice(0, 3).join(', '), set.size, [...set].map(nameOf).join(', ')]);
    }
  for (const r of rows.sort((a, b) => b[2] - a[2]).slice(0, 150)) p(`| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} |`);
  p();

  // 3) Sledované obraty.
  p('## 3. Sledované obraty v dlouhých textech');
  p();
  p('| Obrat | Eseje putování | Anatomie herního lore | Kroniky | Nejvíc v jednom textu |');
  p('| --- | --- | --- | --- | --- |');
  for (const ph of WATCH_PHRASES) {
    const re = new RegExp(`(^|[^a-z])${ph}([^a-z]|$)`, 'g');
    const per = all.map(({ d }) => ({ d, n: (fold(d.sections.map((s) => s.text).join(' ')).match(re) ?? []).length }));
    const sum = (k: (d: Doc) => boolean) => per.filter((x) => k(x.d)).reduce((a, x) => a + x.n, 0);
    const top = per.sort((a, b) => b.n - a.n)[0];
    p(
      `| ${ph} | ${sum((d) => d.kind === 'esej' && !['anatomie-herniho-lore', 'teoreticke-zazemi'].includes(d.id))} | ${sum((d) => d.id === 'anatomie-herniho-lore')} | ${sum((d) => d.kind === 'kronika')} | ${top.n ? `${top.d.label} (${top.n})` : '–'} |`,
    );
  }
  p();
  p('Stavba „není to X, ale Y“ a výčty po třech se strojově spolehlivě najít nedají; hledej je při čtení.');
  p();

  // 4) Sourodé krátké texty.
  p('## 4. Sourodé krátké texty');
  p();
  const sets: [string, string[]][] = [
    ['Jádra světů', WORLDS.map((w) => cs(w.core))],
    ['Upoutávky kronik', WORLDS.map((w) => cs(w.chronicleTeaser))],
    ['Prvotní hříchy', WORLDS.map((w) => cs(w.triad?.originalSin))],
    ['Ústřední dilemata', WORLDS.map((w) => cs(w.triad?.centralDilemma))],
    ['Hlavní tajemství', WORLDS.map((w) => cs(w.triad?.ultimateMystery))],
    ['Čím je svět charakteristický', WORLDS.flatMap((w) => (w.signatureBullets ?? []).map(cs))],
    ['Výklady témat', themes.map((t) => cs(t.intro))],
  ];
  p('| Soubor textů | Počet | S pomlčkou „ – a “ | S pomlčkou vůbec | Začíná „Od … po“ | S otazníkem | Nejčastější první slova |');
  p('| --- | --- | --- | --- | --- | --- | --- |');
  for (const [name, list0] of sets) {
    const list = list0.filter(Boolean);
    const n = (re: RegExp) => list.filter((s) => re.test(s)).length;
    const first = new Map<string, number>();
    for (const s of list) {
      const f = s.split(/\s+/)[0].replace(/[,.]/, '');
      first.set(f, (first.get(f) ?? 0) + 1);
    }
    const firsts = [...first.entries()].filter(([, c]) => c > 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w, c]) => `${w} ${c}×`).join(', ');
    p(`| ${name} | ${list.length} | ${n(/ – a /)} | ${n(/ – /)} | ${n(/^Od .* po /)} | ${n(/\?/)} | ${firsts || '–'} |`);
  }
  p();
  p('Nejčastější slova v jádrech světů (kmen, ve kolika jádrech):');
  p();
  const coreStems = new Map<string, Set<string>>();
  for (const w of WORLDS)
    for (const m of cs(w.core).matchAll(WORD)) {
      const s = czStem(m[0]);
      if (s.length < 4 || common.has(s)) continue;
      (coreStems.get(s) ?? coreStems.set(s, new Set()).get(s)!).add(m[0].toLowerCase());
    }
  const coreCount = [...coreStems.keys()].map((s) => [s, WORLDS.filter((w) => [...cs(w.core).matchAll(WORD)].some((m) => czStem(m[0]) === s)).length] as const);
  p(
    coreCount
      .filter(([, n]) => n >= 3)
      .sort((a, b) => b[1] - a[1])
      .map(([s, n]) => `${[...coreStems.get(s)!].slice(0, 2).join('/')} ${n}×`)
      .join(', '),
  );
  p();
  return L.join('\n');
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, '03-pojmy-a-kategorie.md'), pojmy());
fs.writeFileSync(path.join(OUT, '05-statistika-opakovani.md'), statistika());

// Referenční příloha Skillu v Gemini: pravidla, mapa webu, pojmy a stylová příručka za sebou.
const CONTEXT_PARTS = [
  '01-pravidla.md',
  '02-mapa-webu.md',
  '03-pojmy-a-kategorie.md',
  '04-stylova-prirucka.md',
  '../pravidla-psani.md',
];
const context = CONTEXT_PARTS.map((f) => fs.readFileSync(path.join(OUT, f), 'utf8').trim())
  // nadpisy vložených souborů o úroveň níž, ať má celek jediný nadpis první úrovně
  .map((t) => t.replace(/^(#{1,5}) /gm, '#$1 '))
  .join('\n\n---\n\n');
fs.writeFileSync(
  path.join(OUT, 'AUDIT_CONTEXT.md'),
  `<!-- Vygenerováno: npm run gemini (soubory 01–04 a pravidla psaní v jednom). Neupravovat ručně. -->\n\n# Here Be Worlds – podklady pro auditora\n\nReferenční příloha Skillu: pravidla, mapa webu, pojmy a kategorie, stylová příručka a pravidla psaní textů.\n\n${context}\n`,
);
for (const f of ['03-pojmy-a-kategorie.md', '05-statistika-opakovani.md'])
  console.log(f, fs.statSync(path.join(OUT, f)).size, 'B');

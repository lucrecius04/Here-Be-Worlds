/**
 * Podklady dávky 10 pro Gemini (závěrečné čtení textů rozhraní a plaveb, 2026-12-19).
 * Skládá do `bundles/gemini/davka-10-zaverecne-cteni/` (necommituje se):
 *
 *   ZADANI.md                 – kopie `docs/pro-gemini/zadani/davka-10-zaverecne-cteni.md`
 *   10a-rozhrani.md           – české texty rozhraní od šesti slov (bez autorských textů majitele)
 *   10b-plavby-1.md … 10e-…   – výklady scén plaveb a úvodní plavby, rozdělené na čtyři části
 *
 * U každého textu je řádek „Kontrola našla“ se zlozvyky, které najdou regulární výrazy níž
 * (obdoba `scripts/text-tics.py`). Spuštění: `npx tsx scripts/gemini-batch-10.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ui } from '../src/lib/i18n';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-10-zaverecne-cteni');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? '')) : '');

/** Autorské texty majitele, které se nepřepisují (O atlasu: úvodní text, Proč Here Be Worlds, poznámka k AI). */
const AUTHORED = new Set(['about.body', 'about.why1', 'about.why2', 'about.why3', 'about.why4', 'about.note']);

const TICS: [string, RegExp][] = [
  ['dvojtečka uprostřed věty', /[a-záčďéěíňóřšťúůýž)»“] ?: [a-záčďéěíňóřšťúůýž]/],
  ['pomlčka', / – /],
  ['ptá se', /\bpt(á|ají) se\b|klade otázku/i],
  ['navíc', /\bnavíc\b/i],
  ['právě', /\bprávě\b/i],
  ['nýbrž', /\bnýbrž\b/i],
  ['nejen …, ale', /\bnejen\b[^.]*\bale\b/i],
  ['nejde o …, ale', /\bnejde (tu )?o\b[^.]*\bale\b/i],
  ['hodnoticí slovo', /\b(fascinující|mraziv|dokonal|klíčov|jedinečn|geniáln|naprost)/i],
  ['řečnická otázka na konci', /\?\s*$/],
];
const tics = (t: string) => TICS.filter(([, re]) => re.test(t)).map(([n]) => n);
const ticLine = (t: string) => {
  const found = tics(t);
  return `Kontrola našla: ${found.length ? found.join(', ') : 'nic'}`;
};
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

fs.mkdirSync(OUT, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-10-zaverecne-cteni.md'), path.join(OUT, 'ZADANI.md'));

/* ---------- 10a: rozhraní ---------- */
const rows: [string, string][] = [];
const walk = (o: any, k: string) => {
  for (const [kk, v] of Object.entries(o)) {
    const key = k ? `${k}.${kk}` : kk;
    if (typeof v === 'string') rows.push([key, v]);
    else if (v && typeof v === 'object') walk(v, key);
  }
};
walk((ui as any).cs, '');
const uiRows = rows.filter(([k, v]) => !AUTHORED.has(k) && words(v) >= 6);
let a = `# 10a · Texty rozhraní\n\nČeské texty webu od šesti slov, po oblastech webu (první část klíče). ${uiRows.length} textů. Autorské texty majitele na stránce O atlasu tu nejsou.\n`;
let lastArea = '';
for (const [k, v] of uiRows) {
  const area = k.split('.')[0];
  if (area !== lastArea) { a += `\n## ${area}\n`; lastArea = area; }
  a += `\n**${k}**\n${v}\n_${ticLine(v)}_\n`;
}
fs.writeFileSync(path.join(OUT, '10a-rozhrani.md'), a);

/* ---------- 10b–10e: plavby ---------- */
type Voy = { slug: string; title: string; scenes: { key: string; title: string; text: string; quote: string }[] };
const voyages: Voy[] = [];
const intro = JSON.parse(read('data/meta/sea-intro.json'));
const addVoyage = (slug: string, d: any, title: string) => {
  voyages.push({
    slug,
    title,
    scenes: (d.scenes ?? []).map((s: any, i: number) => ({
      key: `${slug}#${i}`,
      title: cs(s.title),
      text: cs(s.text),
      quote: cs(s.quote),
    })),
  });
};
addVoyage('jak-plout', intro, 'Jak plout po Moři (úvodní plavba)');
for (const f of fs.readdirSync(path.join(ROOT, 'data/meta/voyages')).filter((f) => f.endsWith('.json')).sort()) {
  const d = JSON.parse(read(`data/meta/voyages/${f}`));
  if (d.approved === false) continue;
  const slug = f.replace(/\.json$/, '');
  const essay = path.join(ROOT, 'content/trails', `${slug}.md`);
  const title = fs.existsSync(essay) ? (read(`content/trails/${slug}.md`).match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? slug) : slug;
  addVoyage(slug, d, title);
}

const PARTS = 4;
const total = voyages.reduce((n, v) => n + v.scenes.reduce((m, s) => m + words(s.text), 0), 0);
const target = total / PARTS;
const parts: Voy[][] = [[]];
let acc = 0;
for (const v of voyages) {
  const w = v.scenes.reduce((m, s) => m + words(s.text), 0);
  if (acc >= target * parts.length && parts.length < PARTS) parts.push([]);
  parts[parts.length - 1].push(v);
  acc += w;
}
parts.forEach((part, i) => {
  const letter = 'bcde'[i];
  let s = `# 10${letter} · Plavby, část ${i + 1} ze ${PARTS}\n\nVýklady scén plaveb po Moři světů (nejvýš 100 slov). Citace jsou z esejí a nemění se.\n`;
  for (const v of part) {
    s += `\n## ${v.title} (\`${v.slug}\`)\n`;
    for (const sc of v.scenes) {
      if (!sc.text) continue;
      s += `\n**${sc.key}** · ${sc.title} (${words(sc.text)} slov)\n${sc.text}\n`;
      if (sc.quote) s += `> Citace (neměnit): ${sc.quote}\n`;
      s += `_${ticLine(sc.text)}_\n`;
    }
  }
  fs.writeFileSync(path.join(OUT, `10${letter}-plavby-${i + 1}.md`), s);
});

const count = (t: string[]) => t.reduce((n, x) => n + (tics(x).length ? 1 : 0), 0);
console.log(`10a: ${uiRows.length} textů, se zlozvykem ${count(uiRows.map((r) => r[1]))}`);
parts.forEach((p, i) => {
  const texts = p.flatMap((v) => v.scenes.map((s) => s.text)).filter(Boolean);
  console.log(`10${'bcde'[i]}: ${p.length} plaveb, ${texts.length} scén, ${texts.reduce((n, t) => n + words(t), 0)} slov, se zlozvykem ${count(texts)}`);
});

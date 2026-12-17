/**
 * Podklady dávky 5 pro Gemini (komentáře k souřadnicím, role B, 2026-12-17). Skládá do
 * `bundles/gemini/davka-5-souradnice/` (necommituje se):
 *
 *   ZADANI.md          – zadání dávky (kopie `docs/pro-gemini/zadani/davka-5-komentare-souradnic.md`)
 *   5a-souradnice.md   – pět souřadnic s výkladem a rozložením světů na stupnici 1–5
 *   5b-svety-1.md … -4 – každý svět: jeho hodnoty v kontextu atlasu, karta světa a opora z kroniky
 *
 * Spuštění: `npx tsx scripts/gemini-batch-axes.ts`.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'bundles/gemini/davka-5-souradnice');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p: string) => JSON.parse(read(p));
const cs = (x: any): string => (x ? (typeof x === 'string' ? x : (x.cs ?? x.en ?? '')) : '');

const WORLDS: any[] = json('data/worlds.json').worlds.filter((w: any) => !w.draft && !String(w.id).startsWith('vzorek'));
const CHAPTERS: any[] = json('data/meta/chapters.json').chapters.slice().sort((a: any, b: any) => a.order - b.order);
const AXES: any[] = json('data/meta/axes.json').axes;
const AXIS_NAMES: Record<string, string> = {
  hopeDespair: 'Vyhlídka',
  knownUnknown: 'Poznatelnost',
  intimateEpic: 'Měřítko',
  moralClarityAmbiguity: 'Morálka',
  realismMetaphysical: 'Realita',
};
const chapterName = (id?: string) => cs(CHAPTERS.find((c) => c.id === id)?.title) || id || '';
const title = (w: any) => cs(w.gameTitle);
const ordered = WORLDS.slice().sort(
  (a, b) =>
    CHAPTERS.findIndex((c) => c.id === a.chapterId) - CHAPTERS.findIndex((c) => c.id === b.chapterId) ||
    title(a).localeCompare(title(b), 'cs'),
);
const val = (w: any, id: string): number | undefined => w.axes?.[id]?.value;
const fmt = (n: number) => n.toFixed(1).replace('.', ',');
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / (xs.length || 1);

/** Slovní poloha hodnoty: 1 a 5 = pól, 2 a 4 = „k pólu“, 3 = uprostřed. */
const where = (ax: any, v: number) =>
  v === 1 ? cs(ax.left) : v === 5 ? cs(ax.right) : v === 2 ? `k pólu ${cs(ax.left)}` : v === 4 ? `k pólu ${cs(ax.right)}` : 'uprostřed';

const chronicle = (w: any) => {
  const f = path.join(ROOT, 'content/chronicles', `${w.chronicleSlug ?? w.id}.md`);
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
};
const plain = (s: string) =>
  s
    .split('\n')
    .filter((l) => l.trim() && !/^(---|#|!\[|\||>)/.test(l.trim()))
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

/* ---------- 5a souřadnice ---------- */
const A: string[] = [
  '# Pět souřadnic atlasu',
  '',
  `Stav k ${new Date().toISOString().slice(0, 10)}, ${ordered.length} světů. Každý svět má na každé souřadnici hodnotu 1 až 5. Hodnota 1 a 5 je pól, 2 a 4 se k pólu kloní, 3 je uprostřed. Hodnoty jsou dané a v této dávce se nemění.`,
  '',
];
for (const ax of AXES) {
  const vals = ordered.map((w) => val(w, ax.id)).filter((v): v is number => typeof v === 'number');
  A.push(`## ${AXIS_NAMES[ax.id]}: ${cs(ax.left)} (1) ↔ ${cs(ax.right)} (5)`, '');
  A.push(`*Co měří:* ${cs(ax.help)}${ax.notesExtra ? ` ${cs(ax.notesExtra)}` : ''}`, '');
  A.push(`Průměr atlasu ${fmt(mean(vals))}.`, '');
  for (let v = 1; v <= 5; v++) {
    const ws = ordered.filter((w) => val(w, ax.id) === v).map(title);
    A.push(`- **${v}** (${ws.length}): ${ws.join(', ') || 'žádný svět'}`);
  }
  A.push('');
}

/* ---------- 5b světy ---------- */
const worldBlock = (w: any): string[] => {
  const md = w.metadata ?? {};
  const ch = chronicle(w);
  const peers = ordered.filter((x) => x.chapterId === w.chapterId);
  const L: string[] = [`## ${title(w)}`, ''];
  L.push(
    `- **Archetyp a profil:** ${chapterName(w.chapterId)}${w.secondaryChapterId ? ` · přesah: ${chapterName(w.secondaryChapterId)}` : ''} · ${cs(md.genreProfile)}${cs(md.genreProfile?.sub) ? ` (${cs(md.genreProfile.sub)})` : ''}`,
  );
  L.push(`- **Jádro:** ${cs(w.core)}`);
  L.push(`- **Nálada:** ${cs(md.atmosphere)}${cs(md.atmosphere?.sub) ? ` (${cs(md.atmosphere.sub)})` : ''}`);
  const f = (k: string, n: string) => md[k] && L.push(`- **${n}:** ${cs(md[k])}${cs(md[k].sub) ? ` (${cs(md[k].sub)})` : ''}`);
  f('historicalDepth', 'Historická hloubka');
  f('spatialScope', 'Prostorový dosah');
  f('societalOrder', 'Struktura společnosti');
  f('sourceOfPower', 'Původ moci');
  f('protagonistPerspective', 'Perspektiva hráče');
  L.push(`- **Prvotní hřích:** ${cs(w.triad?.originalSin)}`);
  L.push(`- **Ústřední dilema:** ${cs(w.triad?.centralDilemma)}`);
  L.push(`- **Hlavní tajemství:** ${cs(w.triad?.ultimateMystery)}`);
  const bullets = (w.signatureBullets ?? []).map(cs).filter(Boolean);
  if (bullets.length) L.push(`- **Čím je svět charakteristický:** ${bullets.join(' / ')}`);
  L.push('', '**Souřadnice k okomentování:**', '');
  for (const ax of AXES) {
    const v = val(w, ax.id);
    if (typeof v !== 'number') continue;
    const same = ordered.filter((x) => x.id !== w.id && val(x, ax.id) === v).length;
    const avg = mean(peers.map((x) => val(x, ax.id)).filter((n): n is number => typeof n === 'number'));
    const old = cs(w.axes?.[ax.id]?.comment);
    L.push(
      `- **${AXIS_NAMES[ax.id]} ${v}** (${where(ax, v)}; stupnice ${cs(ax.left)} 1 – ${cs(ax.right)} 5). ${same === 0 ? 'Jiný svět tuto hodnotu nemá' : same === 1 ? 'Stejnou hodnotu má ještě jeden svět' : same < 5 ? `Stejnou hodnotu mají ještě ${same} světy` : `Stejnou hodnotu má dalších ${same} světů`}, průměr archetypu ${chapterName(w.chapterId)} ${fmt(avg)}.${old ? ` Dnešní komentář: ${old}` : ''}`,
    );
  }
  L.push('');
  const intro = section(ch, /^## Úvodem[^\n]*\n/m, 200);
  const q = section(ch, /^## 1\.[^\n]*\n/m, 110);
  const gap = section(ch, /^## 4\.[^\n]*\n/m, 150);
  if (intro) L.push(`*Opora, úvod kroniky:* ${intro}`, '');
  if (q) L.push(`*Opora, ústřední otázka (rozbor kroniky):* ${q}`, '');
  if (gap) L.push(`*Opora, nosná mezera (rozbor kroniky, k Poznatelnosti):* ${gap}`, '');
  return L;
};

const parts = 4;
const per = Math.ceil(ordered.length / parts);
const files: Array<[string, string[]]> = [['5a-souradnice.md', A]];
for (let i = 0; i < parts; i++) {
  const chunk = ordered.slice(i * per, (i + 1) * per);
  files.push([
    `5b-svety-${i + 1}.md`,
    [
      `# Světy a jejich souřadnice (${i + 1}/${parts})`,
      '',
      'U každého světa karta (jádro, nálada, charakter, triáda, rysy), pět hodnot k okomentování v kontextu atlasu a opora z kroniky. Fakta ber odsud.',
      '',
      ...chunk.flatMap(worldBlock),
    ],
  ]);
}

fs.mkdirSync(OUT, { recursive: true });
const write = (name: string, lines: string[]) =>
  fs.writeFileSync(path.join(OUT, name), `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`);
for (const [n, l] of files) write(n, l);
fs.copyFileSync(path.join(ROOT, 'docs/pro-gemini/zadani/davka-5-komentare-souradnic.md'), path.join(OUT, 'ZADANI.md'));
for (const f of fs.readdirSync(OUT).sort()) console.log(f, fs.statSync(path.join(OUT, f)).size);

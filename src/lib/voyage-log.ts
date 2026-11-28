/**
 * Lodní deník plavby po putování (Mapa známých světů, náhled 2026-11-28). Jen při sestavení.
 *
 * Zatím jen citace a výtahy (rozhodnutí majitele 2026-11-28; ručně psaný deník kartografa může přijít později):
 *   vyplutí  = úvodní citát eseje a jeho zdroj, otázka putování
 *   ostrov   = oddíl eseje o tomto světě (### Název: podtitul) – podtitul, první dvě věty, odkaz na oddíl;
 *              motto kapitoly z kroniky světa
 *   moře     = co si dva sousední světy předávají (společná témata, jinak nejsilnější pouto povahy)
 *              a střídavě hádanka (prvotní hřích příštího ostrova, název skrytý) nebo láhev se vzkazem
 *              (paměť příštího světa z Hlubiny času)
 *   přistání = odpověď eseje na otázku putování (první věty odstavce za otázkou)
 * Texty se neupravují, jen se zkracují na celé věty.
 */
import type { LocalizedString, World } from '../schemas/world';
import { themeTaxonomy, chapters } from './worlds';
import { kinLabels } from './kin-worlds';
import { natureBond, evidenceItems } from './kin-evidence';
import { chronicleMottos, redact } from './riddles';
import { slugifyChronicleHeading } from './chronicle-toc';
import { formatDuration } from './deep-time';
import type { TrailEssay } from './trail-pages';

const CHRONICLES = import.meta.glob('../../content/chronicles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export type LogStop = {
  /** podtitul oddílu eseje („kat z vlastního svědomí“), jinak null */
  heading: string | null;
  /** první věty oddílu eseje, jinak jádro světa */
  excerpt: string;
  /** kotva oddílu v eseji */
  anchor: string | null;
  motto: { text: string; chapter: string; anchor: string } | null;
};

export type LogSea = {
  /** `current` = společné téma (na mapě ho ukáže mořský proud podél úseku) */
  bridge: { label: string; text: string; current: string | null };
  event:
    | { kind: 'riddle'; clue: string }
    | { kind: 'bottle'; text: string };
};

export type VoyageLog = {
  intro: { quote: string; source: string } | null;
  stops: Record<string, LogStop>;
  /** moře mezi zastávkou k a k+1 */
  seas: LogSea[];
  outro: string | null;
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Prostý text z markdownu odstavce. */
function plain(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Prvních n celých vět, nejvýš ~max znaků (vždy aspoň jedna věta). */
function sentences(text: string, n = 2, max = 330): string {
  const parts = text.match(/[^.!?…]+[.!?…]+[“"»)]*\s*/g) ?? [text];
  let out = '';
  for (let i = 0; i < parts.length && i < n; i += 1) {
    if (i > 0 && (out + parts[i]).length > max) break;
    out += parts[i];
  }
  return out.trim();
}

/** Odstavce (bloky oddělené prázdným řádkem) bez citací, spoilerů a seznamů. */
function paragraphs(block: string): string[] {
  return block
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p && !/^(>|<|\||-|\*„|#|!\[)/.test(p));
}

function sectionsOf(md: string, level: '##' | '###') {
  const re = level === '##' ? /^## (.+)$/gm : /^### (.+)$/gm;
  const out: Array<{ title: string; body: string }> = [];
  const hits = [...md.matchAll(re)];
  hits.forEach((m, i) => {
    const start = (m.index ?? 0) + m[0].length;
    let end = i + 1 < hits.length ? hits[i + 1].index ?? md.length : md.length;
    // oddíl ### končí i na dalším ##
    if (level === '###') {
      const next2 = md.slice(start).search(/^## /m);
      if (next2 >= 0) end = Math.min(end, start + next2);
    }
    out.push({ title: m[1].replace(/\*\*/g, '').trim(), body: md.slice(start, end) });
  });
  return out;
}

const themeLabel = (slug: string) => {
  const th = themeTaxonomy.find((x) => x.slug === slug);
  return th ? th.label.cs ?? th.label.en : slug;
};

const ctx = {
  locale: 'cs' as const,
  chapterLabel: (id: string) => {
    const c = chapters.find((x) => x.id === id);
    return c ? c.title.cs ?? c.title.en : id;
  },
  themeLabel,
  kinLabels,
};

const cs = (s: LocalizedString) => s.cs ?? s.en;

export function voyageLog(essay: TrailEssay | undefined, stops: World[]): VoyageLog {
  const md = essay?.markdown ?? '';
  const h2 = sectionsOf(md, '##');
  const h3 = sectionsOf(md, '###');

  /* vyplutí: citát a zdroj z Úvodem */
  let intro: VoyageLog['intro'] = null;
  const opening = h2.find((s) => /úvodem/i.test(s.title))?.body ?? '';
  const q = /\*„(.+?)“\*\s*\n\s*\*\((.+?)\)\*/.exec(opening);
  if (q) intro = { quote: q[1], source: q[2] };

  /* ostrovy */
  const used = new Set<number>();
  const logStops: Record<string, LogStop> = {};
  for (const w of stops) {
    const names = [w.gameTitle.cs, w.gameTitle.en].filter(Boolean).map((s) => norm(s as string));
    const idx = h3.findIndex((s, i) => !used.has(i) && names.some((n) => norm(s.title).startsWith(n)));
    let heading: string | null = null;
    let excerpt = cs(w.core);
    let anchor: string | null = null;
    if (idx >= 0) {
      used.add(idx);
      const sec = h3[idx];
      const colon = sec.title.indexOf(':', (w.gameTitle.cs ?? w.gameTitle.en).length - 1);
      heading = colon >= 0 ? sec.title.slice(colon + 1).trim() : null;
      const first = paragraphs(sec.body)[0];
      if (first) excerpt = sentences(plain(first));
      anchor = slugifyChronicleHeading(sec.title);
    }
    const chronicle = CHRONICLES[`../../content/chronicles/${w.chronicleSlug}.md`] ?? '';
    const m = chronicleMottos(chronicle)[0];
    logStops[w.id] = {
      heading,
      excerpt,
      anchor,
      motto: m ? { text: m.text, chapter: m.heading, anchor: slugifyChronicleHeading(m.heading) } : null,
    };
  }

  /* moře mezi ostrovy */
  const seas: LogSea[] = [];
  for (let k = 0; k < stops.length - 1; k += 1) {
    const a = stops[k];
    const b = stops[k + 1];
    const sharedSlugs = a.themes.filter((s) => b.themes.includes(s));
    const shared = sharedSlugs.map(themeLabel);
    const bridge = shared.length
      ? {
          label: shared.length > 1 ? 'Společná témata' : 'Společné téma',
          text: shared.slice(0, 3).join(' · '),
          current: shared[0],
        }
      : (() => {
          const bond = natureBond(a, b, ctx);
          return { label: 'Co je pojí', text: evidenceItems(bond.evidence), current: null };
        })();
    const memory = b.kin?.memory ?? null;
    const sin = redact(cs(b.triad.originalSin), b);
    const event: LogSea['event'] =
      k % 2 === 1 && memory
        ? { kind: 'bottle', text: `Svět, ke kterému plujeme, si pamatuje ${formatDuration(memory, 'cs')}.` }
        : { kind: 'riddle', clue: sin };
    seas.push({ bridge, event });
  }

  /* přistání: odstavec za otázkou putování v posledním oddílu před Zdroji */
  let outro: string | null = null;
  const body = h2.filter((s) => !/^zdroje$/i.test(s.title));
  const last = body[body.length - 1]?.body ?? '';
  const paras = last.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const qi = paras.findIndex((p) => /^\*\*.+\?\*\*$/.test(p.replace(/^.*?(\*\*)/, '$1')) || (essay?.tagline && p.includes(essay.tagline.slice(0, 30))));
  const after = qi >= 0 ? paragraphs(paras.slice(qi + 1).join('\n\n'))[0] : paragraphs(last).slice(-1)[0];
  if (after) outro = sentences(plain(after), 2, 360);

  return { intro, stops: logStops, seas, outro };
}

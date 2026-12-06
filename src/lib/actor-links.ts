/**
 * Klíčoví aktéři na kartě světa jako odkazy na hesla Faktografie (dávka C, bod 10, 2026-12-06).
 * Jen při sestavení: z Příloh kroniky se složí hesla (stejně jako ve Faktografii, takže kotvy sedí)
 * a v každém aktérovi se najdou jména hesel (bez diakritiky, s jednoduchým ohýbáním: „bohové Anor Londa“
 * najde heslo „Anor Londo“). Kde se nic neshoduje, zůstane text.
 */
import type { World } from '../schemas/world';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { czStem, foldCz } from './cz-stem';
import { sectionTables, splitAppendix, type IndexKind } from './appendix-index';

export type ActorLink = { text: string; id: string; term: string; note: string };
/** Aktér rozdělený na kousky textu a odkazy na hesla. */
export type ActorSegments = Array<string | ActorLink>;

type Candidate = { id: string; term: string; note: string; stems: string[]; kind: IndexKind; len: number; alias?: string; proper?: boolean };

/** Tituly, které samy o sobě nejsou jméno postavy. */
const TITLES = new Set(
  ['kral', 'kralovna', 'pan', 'pani', 'buh', 'bohyne', 'doktor', 'doktorka', 'matka', 'otec', 'lord', 'lady', 'cisar', 'cisarovna', 'princ', 'princezna', 'velitel', 'kapitan', 'hrabe', 'knize', 'knezna', 'sestra', 'bratr', 'mistr', 'svaty', 'temny', 'velky', 'stary', 'mlady', 'prvni', 'posledni', 'agent', 'agentka', 'general', 'admiral', 'serzant', 'profesor', 'reditel', 'reditelka', 'prorok', 'mluvci', 'zastupkyne', 'zastupce'].map((w) => w.toLowerCase()),
);

/** Obecné slovo v čele nebo na konci hesla, bez kterého jméno pořád platí. */
const HEADS = new Set(['bratrstvo', 'rad', 'cisarstvi', 'projekt', 'mestecko', 'vesnice', 'kmen', 'koalice', 'opatstvi', 'akademie', 'skola']);
const TAILS = new Set(['corporation', 'science', 'industries', 'inc']);

const KIND_RANK: Partial<Record<IndexKind, number>> = { people: 0, factions: 1, places: 2, other: 3, terms: 4 };

const plain = (s: string) => s.replace(/\*\*|__|\*|_|`/g, '').replace(/\s+/g, ' ').trim();

/** Klíč slova pro porovnání: kmen, u krátkých slov celé slovo bez diakritiky. */
const key = (w: string) => czStem(w) || foldCz(w).replace(/[^a-z0-9]/g, '');

/** První věta výkladu (popisek při najetí); delší se zkrátí na hranici slova. */
export function firstSentence(text: string, max = 180): string {
  const t = plain(text);
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  let s = m && m[1].length >= 25 ? m[1] : t;
  if (s.length > max) s = `${s.slice(0, s.lastIndexOf(' ', max - 1))} …`;
  return s.replace(/\.$/, '');
}

function candidates(markdown: string): Candidate[] {
  const { sections } = splitAppendix(formatChronicleMarkdown(splitChronicleMarkdown(markdown).appendices));
  const used = new Set<string>();
  const out: Candidate[] = [];
  for (const s of sections) {
    const tables = sectionTables(s, used);
    if (s.kind === 'timeline' || s.kind === 'works') continue;
    for (const t of tables) {
      for (const e of t.entries) {
        const term = plain(e.term);
        const note = e.body[0]?.value ? firstSentence(e.body[0].value) : '';
        // hlavní jméno bez závorky a jména v závorce, varianty za lomítkem (Samuel Hayden / Samur Maykr),
        // jméno bez titulu (Doktorka Elisabet Sobecková) a s přezdívkou (Clifford „Cliff“ Unger)
        const main = term.replace(/\s*\(.*?\)\s*/g, ' ').trim();
        const variants = new Set<string>();
        // jednoslovné jméno vzaté ze složeného hesla platí jen jako vlastní jméno (velké písmeno v aktérovi:
        // „Věk hvězd“ nenajde „Temný měsíc a Hvězdy“)
        const partOf = new Set<string>();
        for (const part of [main, ...[...term.matchAll(/\(([^)]+)\)/g)].map((m) => m[1])]) {
          for (const v of part.split(/\s+\/\s+/)) {
            const name = v.trim();
            if (!name) continue;
            variants.add(name);
            const words = name.split(/\s+/);
            if (words.length > 2 && TITLES.has(foldCz(words[0]))) variants.add(words.slice(1).join(' '));
            const nick = /^\S+\s+„([^“]+)“\s+(.+)$/.exec(name);
            if (nick) variants.add(`${nick[1]} ${nick[2]}`);
          }
        }
        // složené heslo (2026-12-06, majitel: chyběly odkazy): „Daedalus, Icarus a Helios“, „Homo Demens a Duchařští
        // mechové“, „Militech a NUSA“ → i jednotlivá jména; anglický člen „The Covenant“ → „Covenant“; obecné slovo
        // v čele („Bratrstvo Asasínů“, „Projekt XCOM“, „Koalice ADVENT“) nebo na konci („Arasaka Corporation“) se smí vynechat
        for (const name of [...variants]) {
          const parts = name.split(/\s*,\s*|\s+(?:a|&|and)\s+/).map((x) => x.trim());
          if (parts.length > 1)
            for (const part of parts)
              if (part.length >= 3 && /^[\p{Lu}\p{N}]/u.test(part) && !variants.has(part)) {
                variants.add(part);
                partOf.add(part);
              }
        }
        for (const name of [...variants]) {
          const words = name.split(/\s+/);
          if (/^the$/i.test(words[0]) && words.length > 1) variants.add(words.slice(1).join(' '));
          if (words.length === 2 && HEADS.has(foldCz(words[0]))) variants.add(words[1]);
          if (words.length === 2 && TAILS.has(foldCz(words[1]))) variants.add(words[0]);
        }
        for (const name of variants) {
          const stems = name.split(/[\s,–-]+/).filter(Boolean).map(key).filter(Boolean);
          if (!stems.length || name.length < 3) continue;
          out.push({ id: e.id, term, note, stems, kind: s.kind, len: name.length, ...(partOf.has(name) && stems.length === 1 ? { proper: true } : {}) });
        }
        // u postav i samotné vlastní jméno z víceslovného hesla („Marika“ z „Královna Marika Věčná“),
        // jen když ho nemá žádné jiné heslo (níže) a není to titul
        if (s.kind === 'people') {
          for (const v of variants) {
            for (const w of v.split(/[\s,]+/)) {
              const bare = w.replace(/[„“"]/g, '');
              if (bare.length >= 4 && /^\p{Lu}/u.test(bare) && !TITLES.has(foldCz(bare)) && v !== bare) {
                out.push({ id: e.id, term, note, stems: [key(bare)], kind: s.kind, len: bare.length, alias: foldCz(bare) });
              }
            }
          }
        }
      }
    }
  }
  // vlastní jméno, které má víc hesel (dva Septimové), se nepoužije
  const owners = new Map<string, Set<string>>();
  for (const c of out) if (c.alias) owners.set(c.stems[0], (owners.get(c.stems[0]) ?? new Set()).add(c.id));
  const plainStems = new Set(out.filter((c) => !c.alias && c.stems.length === 1).map((c) => c.stems[0]));
  return out.filter((c) => !c.alias || ((owners.get(c.stems[0])?.size ?? 0) === 1 && !plainStems.has(c.stems[0])));
}

/** Rozdělí aktéra na text a odkazy: najde nejdelší jména hesel jako souvislou řadu slov. */
export function linkActor(actor: string, cands: Candidate[]): ActorSegments {
  const tokens = [...actor.matchAll(/[\p{L}\p{N}'’]+/gu)].map((m) => ({ text: m[0], at: m.index ?? 0, key: key(m[0]) }));
  type Hit = { from: number; to: number; c: Candidate };
  const hits: Hit[] = [];
  for (const c of cands) {
    for (let i = 0; i + c.stems.length <= tokens.length; i++) {
      if (!c.stems.every((s, k) => tokens[i + k].key === s)) continue;
      // samotné vlastní jméno: slovo aspoň o 4 písmenech a v heslu nesmí být ohnuté víc než v aktérovi
      // („ADVENT“ nenajde „Mluvčí ADVENTu“, „Far Zenith“ nenajde „Ted Faro“)
      if (c.alias) {
        const w = foldCz(tokens[i].text);
        if (w.length < 4 || c.alias.length > w.length || (c.alias.length === w.length && c.alias !== w)) continue;
      }
      if (c.proper && !/^[\p{Lu}\p{N}]/u.test(tokens[i].text)) continue;
      hits.push({ from: i, to: i + c.stems.length - 1, c });
    }
  }
  // nejdelší jména první, při stejné délce postavy před frakcemi, místy a pojmy; bez překryvů
  hits.sort((a, b) => b.c.len - a.c.len || (KIND_RANK[a.c.kind] ?? 9) - (KIND_RANK[b.c.kind] ?? 9));
  const taken: Hit[] = [];
  for (const h of hits) {
    if (taken.some((t) => !(h.to < t.from || h.from > t.to))) continue;
    // stejné heslo smí mít víc odkazů jen u složeného hesla („UI Helios a Daedalus“ → Daedalus, Icarus a Helios)
    if (taken.some((t) => t.c.id === h.c.id && t.c.term === h.c.term && !/,| a /.test(h.c.term))) continue;
    taken.push(h);
  }
  taken.sort((a, b) => a.from - b.from);
  const out: ActorSegments = [];
  let at = 0;
  for (const h of taken) {
    const start = tokens[h.from].at;
    const end = tokens[h.to].at + tokens[h.to].text.length;
    if (start > at) out.push(actor.slice(at, start));
    out.push({ text: actor.slice(start, end), id: h.c.id, term: h.c.term, note: h.c.note });
    at = end;
  }
  if (at < actor.length) out.push(actor.slice(at));
  return out;
}

/** Aktéři světa (české znění karty) rozdělení na text a odkazy na hesla Faktografie. */
export function actorLinks(world: World, markdown: string): ActorSegments[] | null {
  const actors = world.metadata.keyActors.cs ?? world.metadata.keyActors.en;
  if (!actors || !markdown) return null;
  const cands = candidates(markdown);
  return actors
    .split(/\s+·\s+/)
    .filter(Boolean)
    .map((a) => linkActor(a, cands));
}

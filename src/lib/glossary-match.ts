/**
 * Shoda jmen hesel Faktografie v textu (smí do prohlížeče): klíčoví aktéři na kartě (dávka C, bod 10)
 * a marginálie kroniky (dávka E, bod 15). Kandidáty skládá při sestavení `actor-links.ts` (`candidates`).
 */
import { czStem, foldCz } from './cz-stem';
import type { IndexKind } from './appendix-index';

export type ActorLink = { text: string; id: string; term: string; note: string };
/** Aktér rozdělený na kousky textu a odkazy na hesla. */
export type ActorSegments = Array<string | ActorLink>;

export type Candidate = { id: string; term: string; note: string; stems: string[]; kind: IndexKind; len: number; alias?: string; proper?: boolean };

const KIND_RANK: Partial<Record<IndexKind, number>> = { people: 0, factions: 1, places: 2, other: 3, terms: 4 };

/** Klíč slova pro porovnání: kmen, u krátkých slov celé slovo bez diakritiky. */
export const key = (w: string) => czStem(w) || foldCz(w).replace(/[^a-z0-9]/g, '');

type MatchOptions = {
  /** jméno musí začínat velkým písmenem (próza kroniky: „oheň“ není heslo Oheň) */
  capital?: boolean;
  /** hesla, která se už jednou označila (marginálie: jen první zmínka) */
  skip?: Set<string>;
  /** kandidáti podle prvního klíče (rychlejší hledání v dlouhém textu) */
  index?: Map<string, Candidate[]>;
};

/** Kandidáti podle klíče prvního slova (pro dlouhé texty). */
export function indexCandidates(cands: Candidate[]): Map<string, Candidate[]> {
  const out = new Map<string, Candidate[]>();
  for (const c of cands) {
    const list = out.get(c.stems[0]);
    if (list) list.push(c);
    else out.set(c.stems[0], [c]);
  }
  return out;
}

/** Rozdělí aktéra na text a odkazy: najde nejdelší jména hesel jako souvislou řadu slov. */
export function linkActor(actor: string, cands: Candidate[], opts: MatchOptions = {}): ActorSegments {
  const tokens = [...actor.matchAll(/[\p{L}\p{N}'’]+/gu)].map((m) => ({ text: m[0], at: m.index ?? 0, key: key(m[0]) }));
  type Hit = { from: number; to: number; c: Candidate };
  const hits: Hit[] = [];
  const tries: Array<[number, Candidate]> = [];
  if (opts.index) {
    tokens.forEach((tok, i) => {
      for (const c of opts.index!.get(tok.key) ?? []) tries.push([i, c]);
    });
  } else {
    for (const c of cands) for (let i = 0; i + c.stems.length <= tokens.length; i++) tries.push([i, c]);
  }
  for (const [i, c] of tries) {
    {
      if (i + c.stems.length > tokens.length) continue;
      if (opts.skip && (opts.skip.has(c.id) || opts.skip.has(`k:${c.stems.join(' ')}`) || opts.skip.has(`t:${c.term.toLowerCase()}`))) continue;
      if (!c.stems.every((s, k) => tokens[i + k].key === s)) continue;
      if (opts.capital && !/^[\p{Lu}\p{N}]/u.test(tokens[i].text)) continue;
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


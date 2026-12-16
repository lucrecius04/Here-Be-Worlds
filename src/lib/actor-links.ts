/**
 * Klíčoví aktéři na kartě světa jako odkazy na hesla Faktografie (dávka C, bod 10, 2026-12-06).
 * Jen při sestavení: z Příloh kroniky se složí hesla (stejně jako ve Faktografii, takže kotvy sedí)
 * a v každém aktérovi se najdou jména hesel (bez diakritiky, s jednoduchým ohýbáním: „bohové Anor Londa“
 * najde heslo „Anor Londo“). Kde se nic neshoduje, zůstane text.
 */
import type { World } from '../schemas/world';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { foldCz } from './cz-stem';
import { sectionTables, splitAppendix, type IndexKind } from './appendix-index';

import { linkActor, type ActorSegments, type Candidate } from './glossary-match';
export { linkActor, type ActorLink, type ActorSegments, type Candidate } from './glossary-match';

/** Tituly, které samy o sobě nejsou jméno postavy. */
const TITLES = new Set(
  ['kral', 'kralovna', 'pan', 'pani', 'buh', 'bohyne', 'doktor', 'doktorka', 'matka', 'otec', 'lord', 'lady', 'cisar', 'cisarovna', 'princ', 'princezna', 'velitel', 'kapitan', 'hrabe', 'knize', 'knezna', 'sestra', 'bratr', 'mistr', 'svaty', 'temny', 'velky', 'stary', 'mlady', 'prvni', 'posledni', 'agent', 'agentka', 'general', 'admiral', 'serzant', 'profesor', 'reditel', 'reditelka', 'prorok', 'mluvci', 'zastupkyne', 'zastupce'].map((w) => w.toLowerCase()),
);

/** Obecné slovo v čele nebo na konci hesla, bez kterého jméno pořád platí. */
const HEADS = new Set(['bratrstvo', 'rad', 'cisarstvi', 'projekt', 'mestecko', 'vesnice', 'kmen', 'koalice', 'opatstvi', 'akademie', 'skola']);
const TAILS = new Set(['corporation', 'science', 'industries', 'inc']);

const plain = (s: string) => s.replace(/\*\*|__|\*|_|`/g, '').replace(/\s+/g, ' ').trim();

import { key } from './glossary-match';

/** První věta výkladu (popisek při najetí); delší se zkrátí na hranici slova. */
export function firstSentence(text: string, max = 180): string {
  const t = plain(text);
  // konec věty jen před velkým písmenem nebo uvozovkou; „ve 3. díle“ větu nekončí
  const m = /^(.+?[.!?])(?=\s+[„"\p{Lu}]|$)/u.exec(t);
  let s = m && m[1].length >= 25 ? m[1] : t;
  if (s.length > max) s = `${s.slice(0, s.lastIndexOf(' ', max - 1))} …`;
  return s.replace(/\.$/, '');
}

/** Hesla Faktografie (postavy, frakce, místa, pojmy) jako kandidáti na shodu jmen; jen při sestavení. */
export function candidates(markdown: string, noteMax = 180): Candidate[] {
  const { sections } = splitAppendix(formatChronicleMarkdown(splitChronicleMarkdown(markdown).appendices));
  const used = new Set<string>();
  const out: Candidate[] = [];
  for (const s of sections) {
    const tables = sectionTables(s, used);
    if (s.kind === 'timeline' || s.kind === 'works') continue;
    for (const t of tables) {
      for (const e of t.entries) {
        const term = plain(e.term);
        const note = e.body[0]?.value ? firstSentence(e.body[0].value, noteMax) : '';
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

/**
 * Marginálie kroniky (dávka E, bod 15): hesla Faktografie jako kandidáti pro první zmínku v textu kroniky
 * (bez díla a časové osy, s kratší první větou; název hry s rokem v závorce označí remark-glossary jako dílo). Skládá se v prohlížeči z už načtené kroniky. Jednoslovná
 * část složeného hesla se vynechá: v próze bývá dvojznačná („Lothricu“ = království, ne princ z hesla
 * „Lothric a Lorian“); aktérům na kartě dál pomáhá.
 */
export function chronicleGlossary(markdown: string, exclude: string[] = []): Candidate[] {
  if (!markdown) return [];
  // název hry v próze bývá série, ne heslo („Mass Effect“ ≠ Efekt hmotnosti)
  const titles = new Set(
    exclude.map((x) => x.replace(/^the\s+/i, '').split(/[\s,:–-]+/).filter(Boolean).map(key).join(' ')),
  );
  return candidates(markdown, 120).filter((c) => !c.proper && !titles.has(c.stems.join(' ')));
}

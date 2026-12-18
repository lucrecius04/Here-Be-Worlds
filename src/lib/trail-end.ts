/**
 * Podklady pro konec eseje putování „Kam dál“ a pro marginálie eseje (rozbor Putování, dávka A, 2026-12-09).
 * Jen při sestavení: stránka putování pošle do prohlížeče hotová čísla a texty.
 */
import { TRAILS, trailSlug, type TrailDef } from './trails';
import { worlds, chapters } from './worlds';
import { publishedEssayFor, ARCHETYPE_SHORT } from './trail-pages';
import { trailImages, type TrailImage } from './trail-images';
import { chronicleStats } from './chronicle-toc';
import { seaGeo, seaIslandBase, seaPlan } from './sea-geo';
import { seaVoyages } from './sea-voyages';
import { voyageLegs, depthReach } from './sea-chart';
import theoryRaw from '../../content/essays/teoreticke-zazemi.md?raw';
import { theoryPath } from './theory-paths';
import { slugifyChronicleHeading } from './chronicle-toc';
import type { LocalizedString } from '../schemas/world';
import { worldPath } from './paths';

type Accent = { light: string; dark: string };
const published = worlds.filter((w) => !w.draft);
const accentOf = (chapterId: string): Accent =>
  chapters.find((c) => c.id === chapterId)?.accent ?? { light: '#57534d', dark: '#c9ceda' };

const CHRONICLES = import.meta.glob('../../content/chronicles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/* ---------- Další putování ---------- */

export type TrailNeighbour = {
  slug: string;
  nameKey: string;
  descKey: string;
  tagline?: string;
  minutes: number | null;
  image?: TrailImage;
  /** světy, které s tímto putováním sdílí (česky) */
  shared: string[];
};

/**
 * Dvě putování, která mají k tomuto nejblíž: společné světy vážou víc než společná témata.
 * Jen putování se schválenou esejí a s kresbou (pás Kam dál stojí na kresbách).
 */
export function trailNeighbours(trail: TrailDef, base: string, count = 2): TrailNeighbour[] {
  return TRAILS.filter((tr) => tr.id !== trail.id && publishedEssayFor(tr.id) && trailImages(base, tr.id).length)
    .map((tr, i) => {
      const shared = tr.members.filter((id) => trail.members.includes(id));
      const themes = tr.themes.filter((th) => trail.themes.includes(th)).length;
      return { tr, i, shared, score: shared.length * 3 + themes * 2 };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, count)
    .map(({ tr, shared }) => {
      const essay = publishedEssayFor(tr.id);
      return {
        slug: trailSlug(tr.id),
        nameKey: tr.nameKey,
        descKey: tr.descKey,
        tagline: essay?.tagline,
        minutes: essay?.minutes ?? null,
        image: trailImages(base, tr.id)[0],
        shared: shared.map((id) => {
          const w = published.find((x) => x.id === id);
          return w ? w.gameTitle.cs ?? w.gameTitle.en : id;
        }),
      };
    });
}

/* ---------- Police kronik ---------- */

export type TrailShelfBook = { id: string; chronicle: LocalizedString; title: LocalizedString; accent: Accent; minutes: number };

export function trailShelf(trail: TrailDef): TrailShelfBook[] {
  return trail.members
    .map((id) => published.find((w) => w.id === id))
    .filter((w): w is (typeof published)[number] => Boolean(w))
    .map((w) => {
      const raw = CHRONICLES[`../../content/chronicles/${w.chronicleSlug}.md`] ?? '';
      return {
        id: w.id,
        chronicle: w.chronicleTitle,
        title: w.gameTitle,
        accent: accentOf(w.chapterId),
        minutes: chronicleStats(raw.replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, '')).minutes,
      };
    });
}

/* ---------- Plavba: výřez Moře se zlatou trasou ---------- */

export type TrailVoyageChart = {
  view: [number, number, number, number];
  islands: Array<{
    id: string;
    x: number;
    y: number;
    r: number;
    arch: boolean;
    depth: number;
    myth: boolean;
    harbours: number[];
    lit: boolean;
    accent: Accent;
    title: LocalizedString;
  }>;
  /** úseky plavby (cesty SVG), v pořadí scénáře */
  route: string[];
  /** pořadí přístavů (id světů) */
  stops: string[];
};

const ASPECT = 2.2;

export function trailVoyageChart(trail: TrailDef): TrailVoyageChart | null {
  const voyage = seaVoyages('/').find((v) => v.id === trail.id);
  if (!voyage || voyage.stops.length < 2) return null;
  const lit = new Set(voyage.stops);
  const islands = seaIslandBase.map((b) => {
    const w = published.find((x) => x.id === b.id)!;
    return { ...b, lit: lit.has(b.id), accent: accentOf(w.chapterId), title: w.gameTitle };
  });
  const own = islands.filter((i) => i.lit);
  const reach = (i: (typeof islands)[number]) => (i.arch ? i.r * 1.32 : i.r) + depthReach(i.depth, i.myth) + 8;
  let x0 = Math.min(...own.map((i) => i.x - reach(i))) - 30;
  let x1 = Math.max(...own.map((i) => i.x + reach(i))) + 30;
  let y0 = Math.min(...own.map((i) => i.y - reach(i))) - 26;
  let y1 = Math.max(...own.map((i) => i.y + reach(i))) + 44;
  let w = Math.max(x1 - x0, 520);
  let h = Math.max(y1 - y0, w / ASPECT);
  w = Math.max(w, h * ASPECT);
  // výřez vystředěný na ostrovech putování (moře za okrajem mapy je prázdné, nevadí, okraje se ztrácejí do noci)
  x0 = (x0 + x1) / 2 - w / 2;
  y0 = (y0 + y1) / 2 - h / 2;
  const route = voyageLegs({ id: voyage.id, stops: voyage.stops }, seaGeo, seaPlan).map((leg) => leg.d);
  const r = (v: number) => Math.round(v);
  return {
    view: [r(x0), r(y0), r(w), r(h)],
    islands: islands.filter((i) => i.x + i.r * 1.5 > x0 && i.x - i.r * 1.5 < x0 + w && i.y + i.r * 1.5 > y0 && i.y - i.r * 1.5 < y0 + h),
    route,
    stops: voyage.stops,
  };
}

/* ---------- Marginálie eseje: světy a prameny ---------- */

export type EssayNote = {
  /** klíč noty (svět: id světa, pramen: kotva v Teoretickém zázemí) */
  key: string;
  kind: 'world' | 'source';
  /** tvary jména, které se v textu hledají (přesně, s velkým písmenem) */
  forms: string[];
  kicker: string;
  term: string;
  href: string;
  text: string;
  accent?: Accent;
  /** jen odkaz v textu, bez poznámky na okraji (2026-12-10, majitel: v Anatomii a Teoretickém zázemí světy na okraji zahlcovaly) */
  inline?: boolean;
};

/** První věta (nejvýš kolem 150 znaků) bez značek markdownu. */
function firstSentence(text: string, max = 150): string {
  // tučné pryč, *kurzíva* (názvy knih) zůstává, poznámka ji vykreslí
  const plain = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
  // konec věty: tečka za slovem aspoň ze tří písmen nebo za číslicí (iniciály „J. R. R.“ a „St.“ nekončí větu)
  const m = /^(.+?(?:[\p{L}]{3,}|\d|\)))[.!?](?=\s+[„\p{Lu}]|$)/u.exec(plain);
  let s = m ? `${m[1]}.` : plain;
  if (s.length > max) s = `${s.slice(0, max).replace(/\s+\S*$/, '')}…`;
  // zkrácení uprostřed kurzívy: osiřelou hvězdičku pryč
  if ((s.match(/\*/g) ?? []).length % 2) s = s.replace(/\*(?=[^*]*$)/, '');
  return s;
}

/** Tvary jmen autorů, jak je eseje skloňují. Hledá se přesně, aby Wolf nenašel Wolfganga a Ryanová Andrewa Ryana. */
export const SOURCE_FORMS: Record<string, string[]> = {
  Tolkien: ['Tolkien', 'Tolkiena', 'Tolkienovi', 'Tolkienova', 'Tolkienovo', 'Tolkienův'],
  Suvin: ['Suvin', 'Suvina', 'Suvinovi', 'Suvinovy', 'Suvinovu', 'Suvinův', 'Suvinova'],
  Wolf: ['Wolf', 'Wolfa', 'Wolfovu', 'Wolfův'],
  Doležel: ['Doležel', 'Doležela', 'Doleželova', 'Doleželovu', 'Doleželův'],
  Ryanová: ['Ryanová', 'Ryanové', 'Ryanovou'],
  Iser: ['Iser', 'Isera', 'Iserův'],
  Todorov: ['Todorov', 'Todorova', 'Todorovův', 'Todorovovo', 'Todorovovy'],
  Clute: ['Clute', 'Cluta', 'Clutovo', 'Clutova', 'Clutův', 'Clutovu', 'Clutovou', 'Clutově'],
  Mendlesohn: ['Mendlesohn', 'Mendlesohnová', 'Mendlesohnové'],
  Jenkins: ['Jenkins', 'Jenkinse', 'Jenkinsův'],
  Aarseth: ['Aarseth', 'Aarsetha', 'Aarsethova', 'Aarsethův', 'Aarsethovu'],
  Murrayová: ['Murrayová', 'Murrayové'],
  Calleja: ['Calleja', 'Callejy', 'Callejovy'],
  Juul: ['Juul', 'Juula', 'Juulův'],
  Bogost: ['Bogost', 'Bogosta', 'Bogostův'],
  Hocking: ['Hocking', 'Hockinga'],
  Švelch: ['Švelch', 'Švelcha', 'Švelche', 'Švelchova', 'Švelchův'],
  Otto: ['Otto', 'Otta', 'Ottovy', 'Ottově', 'Ottův'],
  Douglasová: ['Douglasová', 'Douglasové'],
  Carroll: ['Carroll', 'Carrolla', 'Carrollovy', 'Carrollova', 'Carrollovu', 'Carrollově', 'Carrollových'],
  Freud: ['Freud', 'Freuda', 'Freudův', 'Freudova', 'Freudovo'],
  Lovecraft: ['Lovecraft', 'Lovecrafta', 'Lovecraftův'],
  Fisher: ['Fisher', 'Fishera', 'Fisherovo', 'Fisherova', 'Fisherův', 'Fisherových', 'Fisherově'],
  Eliade: ['Eliade', 'Eliadeho', 'Eliademu', 'Eliadem', 'Eliada', 'Eliadovy', 'Eliadův', 'Eliadova', 'Eliadových', 'Eliadovými'],
  Girard: ['Girard', 'Girarda', 'Girardovy', 'Girardových', 'Girardův', 'Girardova', 'Girardově', 'Girardovu'],
  Turner: ['Turner', 'Turnera', 'Turnerově', 'Turnerův'],
  Camus: ['Camus', 'Camuse', 'Camusových', 'Camusův'],
  Cassirer: ['Cassirer', 'Cassirera', 'Cassirerova', 'Cassirerovu'],
  'Jan Assmann': ['Jan Assmann', 'Jana Assmanna', 'Assmann', 'Assmanna'],
  'Aleida Assmannová': ['Aleida Assmannová', 'Aleidy Assmannové', 'Assmannová', 'Assmannové', 'Assmannovou'],
  Bachelard: ['Bachelard', 'Bachelarda', 'Bachelardova', 'Bachelardův', 'Bachelardovy', 'Bachelardovu', 'Bachelardově'],
  Boym: ['Boym', 'Boymová', 'Boymina', 'Boyminým'],
  Parfit: ['Parfit', 'Parfita', 'Parfitův', 'Parfitova', 'Parfitovo', 'Parfitem', 'Parfitových', 'Parfitovy', 'Parfitovu'],
  Foucault: ['Foucault', 'Foucaultově', 'Foucaultův', 'Foucaultovu', 'Foucaultova', 'Foucaultovy', 'Foucaultovo', 'Foucaultovým'],
  Goffman: ['Goffman', 'Goffmana', 'Goffmanovo', 'Goffmanových'],
  Sanderson: ['Sanderson', 'Sandersona', 'Sandersonův'],
};

/** Prameny z Teoretického zázemí: jeden oddíl ### na autora, první věta oddílu jako poznámka. */
export const sourceNotes: EssayNote[] = [...theoryRaw.matchAll(/^### (.+)\n\n(.+)/gm)]
  .map((m): EssayNote | null => {
    const heading = m[1].trim();
    const who = heading.split(':')[0].trim();
    const forms = SOURCE_FORMS[who];
    if (!forms) return null;
    return {
      key: slugifyChronicleHeading(heading),
      kind: 'source',
      forms,
      kicker: 'Pramen atlasu',
      term: heading,
      href: theoryPath(slugifyChronicleHeading(heading)),
      text: firstSentence(m[2], 170),
    };
  })
  .filter((n): n is EssayNote => Boolean(n));

/** Světy atlasu: archetyp · profil, jádro a odkaz na stránku světa. */
export const worldNotes: EssayNote[] = published
  .filter((w) => !w.id.startsWith('vzorek-'))
  .map((w) => {
    const titles = [...new Set([w.gameTitle.cs, w.gameTitle.en].filter(Boolean) as string[])];
    return {
      key: w.id,
      kind: 'world' as const,
      forms: titles,
      kicker: `${ARCHETYPE_SHORT[w.chapterId] ?? ''} · ${w.metadata.genreProfile.cs ?? w.metadata.genreProfile.en}`,
      term: w.gameTitle.cs ?? w.gameTitle.en,
      href: worldPath(w.id),
      text: firstSentence(w.core.cs ?? w.core.en, 160),
      accent: accentOf(w.chapterId),
    };
  });

/* ---------- Mapa plaveb v rejstříku putování (2026-12-09) ---------- */

export type VoyagesChart = {
  islands: TrailVoyageChart['islands'];
  routes: Array<{ id: string; slug: string; d: string[]; stops: string[] }>;
};

/** Celé Moře se všemi plavbami: ostrovy (bez cest, pobřeží se počítá v prohlížeči) a úseky každé plavby. */
export function voyagesChart(): VoyagesChart {
  const islands = seaIslandBase.map((b) => {
    const w = published.find((x) => x.id === b.id)!;
    return { ...b, lit: false, accent: accentOf(w.chapterId), title: w.gameTitle };
  });
  const routes = seaVoyages('/')
    .filter((v) => v.stops.length > 1 && TRAILS.some((tr) => tr.id === v.id))
    .map((v) => ({
      id: v.id,
      slug: v.slug,
      d: voyageLegs({ id: v.id, stops: v.stops }, seaGeo, seaPlan).map((leg) => leg.d),
      stops: v.stops,
    }));
  return { islands, routes };
}

/**
 * Poznámky na okraj pro jednu esej: jen ty, jejichž jméno v textu (před Zdroji) opravdu stojí, aby do prohlížeče
 * nešla zbytečná data. Teoretické zázemí prameny na okraji nemá (odkazovalo by samo na sebe); `inlineWorlds` nechá
 * u světů jen odkaz v textu bez poznámky na okraji.
 */
export function notesFor(markdown: string, opts: { sources?: boolean; inlineWorlds?: boolean } = {}): EssayNote[] {
  const text = markdown.split(/^## (?:Zdroje|Na čem putování stojí)\s*$/m)[0] ?? '';
  const worlds = opts.inlineWorlds ? worldNotes.map((n) => ({ ...n, inline: true })) : worldNotes;
  const pool = opts.sources === false ? worlds : [...worlds, ...sourceNotes];
  return pool.filter((n) =>
    n.forms.some((f) => {
      const w = f.split(' ')[0];
      return text.includes(w.slice(0, Math.max(4, w.length - 2)));
    }),
  );
}

/**
 * Podklady stránek světa (dávka 4, 2026-12-18): domov světa (Charakter světa) a tři stránky ke čtení
 * (Kronika, Faktografie, Anatomie vyprávění) se skládají při sestavení odsud. Každá stránka si vezme jen to,
 * co ukazuje, takže kronika nenese data karty a karta nenese text kroniky.
 */
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { lastEdited, formatEditedCs } from './revisions';
import { timelineMeta } from './timeline-axis-data';
import { actorLinks, chronicleGlossary } from './actor-links';
import { isFresh } from './atlas-news';
import { worlds, getChapterById, chapters, themeTaxonomy, resolveRelatedWorlds, scheduledWorlds } from './worlds';
import { kinWorlds, relatedBonds, kinPublished } from './kin-worlds';
import { t } from './i18n';
import { TRAILS, trailSlug } from './trails';
import { publishedEssayFor } from './trail-pages';
import { trailImages } from './trail-images';
import { chronicleImageSizes } from './chronicle-images';
import { formatDuration } from './deep-time';
import { kinshipRanking } from './compare';
import { WORLD_TRIAD_TYPES, SIN_TYPES, DILEMMA_TYPES, MYSTERY_KINDS } from './triad-types';
import {
  chronicleStats,
  chronicleMottos,
  chronicleStopMinutes,
  extractChronicleToc,
  findAnalysisHeadingId,
  splitChronicleMarkdown,
  type TriadAnchor,
} from './chronicle-toc';
import { loadChronicleMarkdown } from './chronicles';
import { formatChronicleMarkdown } from './chronicle-format';
import { glossaryMentions } from './remark-glossary';
import seaLegends from '../../data/meta/sea-legends.json';
import { seaExcerpt, deepBand, kinRow } from './world-visuals';
import { worldImages } from './world-images';
import type { World } from '../schemas/world';
import { WORLD_PART_SLUGS, type WorldPart } from './paths';

/** Světy, které mají stránku: zveřejněné, drafty a vzorky (náhled); čekající na odkrytí ne. */
/**
 * Společný hlavní typ ústředního dilematu a prvotního hříchu dvou světů (dávka 10). Druh tajemství se nepočítá,
 * jsou jen čtyři a sdílí je skoro každá dvojice.
 */
function triadBond(aId: string, bId: string): { label: { cs: string; en: string }; text: { cs: string; en: string } } | null {
  const a = WORLD_TRIAD_TYPES[aId];
  const b = WORLD_TRIAD_TYPES[bId];
  if (!a || !b) return null;
  const dilemma = a.dilemma === b.dilemma ? DILEMMA_TYPES.find((x) => x.id === a.dilemma) : undefined;
  const sin = a.sin === b.sin ? SIN_TYPES.find((x) => x.id === a.sin) : undefined;
  if (!dilemma && !sin) return null;
  const label = dilemma && sin
    ? { cs: 'Ústřední dilema a prvotní hřích', en: 'Central dilemma and original sin' }
    : dilemma
      ? { cs: 'Ústřední dilema', en: 'Central dilemma' }
      : { cs: 'Prvotní hřích', en: 'Original sin' };
  const names = [dilemma, sin].filter((x): x is NonNullable<typeof x> => Boolean(x));
  return {
    label,
    text: {
      cs: names.map((x) => x.label.cs ?? x.label.en).join('; '),
      en: names.map((x) => x.label.en).join('; '),
    },
  };
}

export function worldPageParams() {
  const waiting = new Set(scheduledWorlds.map((w) => w.id));
  return worlds.filter((w) => !waiting.has(w.id)).map((w) => ({ params: { slug: w.id } }));
}

const RAW = import.meta.glob('../../content/chronicles/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const accentOf = (id: string) => chapters.find((c) => c.id === id)?.accent ?? { light: 'currentColor', dark: 'currentColor' };

/** Společné pro všechny čtyři stránky: hlavička, záložky, akce. */
export function worldPageBase(world: World, base: string) {
  const chapter = getChapterById(world.chapterId);
  const overlapChapter = world.secondaryChapterId ? getChapterById(world.secondaryChapterId) : undefined;
  const kinFacts = kinWorlds.find((w) => w.id === world.id)?.kin;
  const memory = kinFacts
    ? {
        span: kinFacts.memory ? { cs: formatDuration(kinFacts.memory, 'cs'), en: formatDuration(kinFacts.memory, 'en') } : null,
        myth: Boolean(kinFacts.myth),
      }
    : null;
  return {
    base,
    baseUrl: base.replace(/\/$/, ''),
    world,
    chapterTitle: chapter?.title,
    overlapTitle: overlapChapter ? overlapChapter.short ?? overlapChapter.title : undefined,
    chapterAccent: chapter?.accent,
    memory,
    fresh: isFresh(world),
    // obrázek světa: karta ho kreslí, ostatní stránky ho potřebují pro Uložit obrázek
    images: worldImages(base, world.id),
  };
}

/** Putování, kterými svět prochází (oddíl Putování na kartě, Kam dál na konci kroniky). */
export function worldJourneys(world: World, base: string) {
  return TRAILS.filter((tr) => tr.members.includes(world.id)).map((tr) => {
    const essay = publishedEssayFor(tr.id);
    return {
      id: tr.id,
      slug: trailSlug(tr.id),
      nameKey: tr.nameKey,
      descKey: tr.descKey,
      tagline: essay?.tagline,
      minutes: essay?.minutes ?? null,
      members: tr.members
        .map((id) => worlds.find((w) => w.id === id))
        .filter((w): w is NonNullable<typeof w> => Boolean(w && !w.draft))
        .map((w) => ({ id: w.id, title: w.gameTitle, accent: accentOf(w.chapterId) })),
      image: essay ? trailImages(base, tr.id)[0] : undefined,
    };
  });
}

function relatedOf(world: World, baseUrl: string) {
  const themeLabels = Object.fromEntries(themeTaxonomy.map((th) => [th.slug, th.label]));
  return resolveRelatedWorlds(world, kinWorlds, themeLabels, baseUrl).map((item) => ({
    ...item,
    ...(item.id ? relatedBonds(world.id, item.id) ?? {} : {}),
  }));
}

function chronicleRawOf(world: World): string {
  return (RAW[`../../content/chronicles/${world.chronicleSlug}.md`] ?? '').replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, '');
}

/** Domov světa: karta, pozvánka do kroniky, putování, příbuzenstvo. */
export function worldCardData(world: World, base: string) {
  const baseUrl = base.replace(/\/$/, '');
  const chapter = getChapterById(world.chapterId);
  const themeLabels = Object.fromEntries(themeTaxonomy.map((th) => [th.slug, th.label]));
  const related = relatedOf(world, baseUrl);
  const chapterAccents = Object.fromEntries(chapters.map((c) => [c.id, { ...c.accent, title: c.title, short: c.short }]));

  const chronicleRaw = chronicleRawOf(world);
  const actors = chronicleRaw ? actorLinks(world, chronicleRaw) : null;
  const split = chronicleRaw ? splitChronicleMarkdown(chronicleRaw) : null;
  const narrativeRaw = split?.narrative ?? '';
  const stopMinutes = narrativeRaw ? chronicleStopMinutes(narrativeRaw) : {};
  const invite = chronicleRaw
    ? {
        minutes: chronicleStats(chronicleRaw).minutes,
        stops: extractChronicleToc(narrativeRaw).map((e) => ({ id: e.id, label: e.title ?? e.label, minutes: stopMinutes[e.id] })),
        motto: chronicleMottos(narrativeRaw)[0]?.text ?? null,
      }
    : null;
  // triáda na kartě vede na svůj oddíl Anatomie vyprávění (dřív přepnutí záložky)
  const triadAnchors = split?.analysis
    ? (Object.fromEntries(
        (['originalSin', 'centralDilemma', 'ultimateMystery'] as TriadAnchor[]).map((k) => [k, findAnalysisHeadingId(split.analysis, k)]),
      ) as Record<TriadAnchor, string | null>)
    : null;

  const kinSelf = kinWorlds.find((w) => w.id === world.id) ?? world;
  const kinOrder = world.draft ? [] : kinshipRanking(kinSelf, kinPublished, kinPublished.length).map((r) => r.world);
  const myTypes = WORLD_TRIAD_TYPES[world.id];
  const peersBy = (pick: (id: string) => string | undefined) => {
    const mine = pick(world.id);
    return mine ? kinOrder.filter((w) => pick(w.id) === mine).slice(0, 3).map((w) => ({ id: w.id, title: w.gameTitle })) : [];
  };
  const triadPeers = myTypes
    ? {
        originalSin: peersBy((id) => WORLD_TRIAD_TYPES[id]?.sin),
        centralDilemma: peersBy((id) => WORLD_TRIAD_TYPES[id]?.dilemma),
        ultimateMystery: peersBy((id) => WORLD_TRIAD_TYPES[id]?.mystery),
      }
    : null;

  type Legend = { id: string; approved?: boolean; worlds: string[]; creature: string; epithet: { cs: string; en: string }; motif: { kind: string; type: string } };
  const published = new Set(kinPublished.map((w) => w.id));
  const typeLabel = (kind: string, id: string) =>
    (kind === 'sin' ? SIN_TYPES : kind === 'dilemma' ? DILEMMA_TYPES : MYSTERY_KINDS).find((x) => x.id === id)?.label ?? { en: id };
  const monsters = (seaLegends as unknown as { legends: Legend[] }).legends
    .filter((l) => l.approved && l.worlds.includes(world.id) && l.worlds.every((id) => published.has(id)))
    .map((l) => ({
      id: l.id,
      creature: l.creature,
      epithet: l.epithet,
      kind: l.motif.kind as 'sin' | 'dilemma' | 'mystery',
      motif: typeLabel(l.motif.kind, l.motif.type),
      others: l.worlds
        .filter((id) => id !== world.id)
        .map((id) => worlds.find((w) => w.id === id)!)
        .map((w) => ({ id: w.id, title: w.gameTitle, accent: accentOf(w.chapterId) })),
    }));

  const relLevels = related.filter((r) => r.id && r.level).map((r) => ({ id: r.id!, level: r.level as 1 | 2 | 3 | 4 | 5 }));
  const archetypeWorlds = kinPublished.filter((w) => w.chapterId === world.chapterId);
  const archetypeAvg =
    archetypeWorlds.length > 1
      ? Object.fromEntries(
          (Object.keys(world.axes) as Array<keyof typeof world.axes>).map((k) => [
            k,
            Math.round((archetypeWorlds.reduce((sum, w) => sum + w.axes[k].value, 0) / archetypeWorlds.length) * 10) / 10,
          ]),
        )
      : null;

  return {
    themeLabels,
    related,
    chapterAccents,
    journeys: worldJourneys(world, base),
    invite,
    actors,
    triadAnchors,
    triadPeers,
    monsters,
    sea: world.draft ? null : seaExcerpt(kinSelf, relLevels, kinPublished),
    seaNarrow: world.draft ? null : seaExcerpt(kinSelf, relLevels, kinPublished, 1.45, 300),
    deep: deepBand(world),
    kinDots: world.draft ? [] : kinRow(kinSelf, kinPublished),
    archetypeAvg,
    archetypeShort: chapter ? (('short' in chapter ? chapter.short : undefined) ?? chapter.title) : undefined,
    themeCounts: Object.fromEntries(world.themes.map((slug) => [slug, kinPublished.filter((w) => w.themes.includes(slug)).length])),
  };
}

export type ReadingPart = Exclude<WorldPart, 'card'>;

/** Stránky ke čtení: jen jejich část markdownu a to, co k ní patří. */
export async function worldReadingData(world: World, base: string, part: ReadingPart) {
  const doc = await loadChronicleMarkdown(world.chronicleSlug);
  const parts = splitChronicleMarkdown(doc.markdown);
  const editedIso = lastEdited(`content/chronicles/${world.chronicleSlug}.md`);
  const common = {
    imageSizes: chronicleImageSizes(world.chronicleSlug),
    edited: editedIso ? formatEditedCs(editedIso) : undefined,
  };
  if (part === 'chronicle') {
    const baseUrl = base.replace(/\/$/, '');
    const related = relatedOf(world, baseUrl);
    const chronicleRelatives = related
      .flatMap((r) => {
        const w = r.id && r.level ? kinWorlds.find((k) => k.id === r.id) : undefined;
        if (!w) return [];
        return [{ id: w.id, title: w.gameTitle, chronicle: w.chronicleTitle, level: r.level as number, accent: accentOf(w.chapterId) }];
      })
      .slice(0, 3)
      // u nejbližšího příbuzného jeden důvod, proč otevřít jeho kroniku (Astra D7); archetyp je vidět sám, ten důvodem není
      .map((rel, i) => {
        if (i > 0) return rel;
        // nejdřív společný typ triády (dávka 10, třetí průchod Astry): po dočtení připomene volbu příběhu líp
        // než výčet témat, která sdílí spousta světů; bez společného typu nejsilnější pouto příbuznosti
        const triad = triadBond(world.id, rel.id);
        if (triad) return { ...rel, bond: triad };
        const bond = relatedBonds(world.id, rel.id)?.bond;
        return bond && bond.label.en !== 'Archetype' ? { ...rel, bond } : rel;
      });
    return {
      ...common,
      markdown: parts.narrative,
      cover: { title: doc.coverTitle, tagline: doc.coverTagline, range: doc.coverRange },
      // marginálie: hesla Faktografie se skládají při sestavení, stránka nenese celou Faktografii
      glossary: doc.markdown ? chronicleGlossary(doc.markdown, [world.gameTitle.cs ?? '', world.gameTitle.en]) : [],
      journeys: worldJourneys(world, base).filter((j) => j.image).slice(0, 2),
      chronicleRelatives,
    };
  }
  if (part === 'appendices') {
    const glossary = doc.markdown ? chronicleGlossary(doc.markdown, [world.gameTitle.cs ?? '', world.gameTitle.en]) : [];
    // „V kronice“ u hesla: jen hesla, která mají v kronice první zmínku (stejná pravidla jako marginálie)
    let mentionIds: string[] = [];
    if (glossary.length && parts.narrative) {
      const tree = unified().use(remarkParse).use(remarkGfm).parse(formatChronicleMarkdown(parts.narrative));
      mentionIds = [...glossaryMentions(tree, glossary)];
    }
    return { ...common, markdown: parts.appendices, timeline: timelineMeta(world.id), mentionIds };
  }
  return { ...common, markdown: parts.analysis };
}

/** Titulek okna: „Dark Souls: Kronika Popela — Here Be Worlds“. */
export function worldPageTitle(world: World, part: WorldPart): string {
  const name = t(world.gameTitle, 'cs');
  const label: Record<WorldPart, string | null> = {
    card: null,
    chronicle: t(world.subtitlePoetic, 'cs'),
    appendices: 'Faktografie',
    analysis: 'Anatomie vyprávění',
  };
  return label[part] ? `${name}: ${label[part]} — Here Be Worlds` : `${name} — Here Be Worlds`;
}

export const READING_SLUGS = WORLD_PART_SLUGS.cs;

/** Popis stránky ke čtení pro vyhledávače a sdílení. */
export function readingDescription(world: World, part: ReadingPart): string {
  const name = t(world.gameTitle, 'cs');
  if (part === 'chronicle') {
    const teaser = world.chronicleTeaser ? t(world.chronicleTeaser, 'cs') : '';
    return teaser || `${t(world.chronicleTitle, 'cs')}: příběh světa ${name} v atlasu Here Be Worlds.`;
  }
  if (part === 'appendices') return `Faktografie světa ${name}: časová osa, postavy, místa, frakce a pojmy z kroniky.`;
  return `Anatomie vyprávění světa ${name}: jak svět vypráví, jeho prvotní hřích, ústřední dilema a hlavní tajemství.`;
}

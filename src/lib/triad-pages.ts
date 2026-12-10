/**
 * Podklady Galerie triád (sestavení): publikované světy s triádou, barvou archetypu, profilem archetypu
 * a kotvami oddílů triády v Anatomii vyprávění; ke každému typu mosty jinam (příšera z Moře světů,
 * putování, která typ nesou, nejvzdálenější dvojice světů téhož typu podle indexu příbuznosti).
 */
import { worlds, chapters } from './worlds';
import { findAnalysisHeadingId, splitChronicleMarkdown } from './chronicle-toc';
import { kinPublished } from './kin-worlds';
import { affinityPercent } from './compare';
import { TRAILS, trailSlug } from './trails';
import { publishedEssayFor } from './trail-pages';
import { DILEMMA_TYPES, MYSTERY_KINDS, SIN_TYPES, WORLD_TRIAD_TYPES, type TriadPart } from './triad-types';
import seaLegends from '../../data/meta/sea-legends.json';
import type { GalleryLegend, TriadChapter, TriadWorld, TypeFacts } from '../components/triads/shared';

const CHRONICLES = import.meta.glob('../../content/chronicles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/* krátké názvy archetypů pro filtr a štítky galerie (záměrně kratší než `short` v chapters.json, který nese jména krajů) */
const SHORT: Record<string, { cs: string; en: string }> = {
  fantasy: { cs: 'Fantasy', en: 'Fantasy' },
  'science-fiction': { cs: 'Sci-fi', en: 'Sci-fi' },
  'post-apocalypse': { cs: 'Postapokalypsa', en: 'Post-apocalypse' },
  horror: { cs: 'Horor', en: 'Horror' },
  dystopia: { cs: 'Dystopie', en: 'Dystopia' },
  historical: { cs: 'Historie', en: 'Historical' },
  metaphysical: { cs: 'Metafyzika', en: 'Metaphysical' },
};

export const triadChapters: TriadChapter[] = chapters.map((c) => ({
  id: c.id,
  title: c.title,
  short: SHORT[c.id],
  accent: c.accent,
}));

export const triadWorlds: TriadWorld[] = worlds
  .filter((w) => !w.draft)
  .map((w) => {
    const raw = CHRONICLES[`../../content/chronicles/${w.chronicleSlug}.md`] ?? '';
    const analysis = splitChronicleMarkdown(raw.replace(/^---\r?\n[\s\S]*?\r?\n---\s*/, '')).analysis;
    const chapter = chapters.find((c) => c.id === w.chapterId);
    const anchor = (key: 'originalSin' | 'centralDilemma' | 'ultimateMystery') => (analysis ? findAnalysisHeadingId(analysis, key) : null);
    return {
      id: w.id,
      title: w.gameTitle,
      chapterId: w.chapterId,
      profile: { en: w.metadata.genreProfile.en, ...(w.metadata.genreProfile.cs ? { cs: w.metadata.genreProfile.cs } : {}) },
      accent: chapter?.accent ?? { light: '#57534d', dark: '#c9ceda' },
      originalSin: w.triad.originalSin,
      centralDilemma: w.triad.centralDilemma,
      ultimateMystery: w.triad.ultimateMystery,
      sinAnchor: anchor('originalSin'),
      dilemmaAnchor: anchor('centralDilemma'),
      mysteryAnchor: anchor('ultimateMystery'),
    };
  });

const published = new Set(triadWorlds.map((w) => w.id));

type RawLegend = {
  id: string;
  approved?: boolean;
  worlds: string[];
  creature: string;
  epithet: { cs: string; en: string };
  motif: { kind: string; type: string };
};

/** Schválené příšery z Moře světů, jejichž světy jsou všechny zveřejněné. */
export const galleryLegends: GalleryLegend[] = (seaLegends as unknown as { legends: RawLegend[] }).legends
  .filter((l) => l.approved && l.worlds.every((id) => published.has(id)))
  .map((l) => ({ id: l.id, creature: l.creature, epithet: l.epithet, part: l.motif.kind as TriadPart, type: l.motif.type, worlds: l.worlds }));

const kinById = new Map(kinPublished.map((w) => [w.id, w]));

/** Putování nese typ, když v něm leží aspoň tři jeho světy a aspoň polovina putování. */
const TRAIL_MIN = 3;

function factsFor(part: TriadPart, typeId: string): TypeFacts {
  const members = triadWorlds.filter((w) => WORLD_TRIAD_TYPES[w.id]?.[part] === typeId).map((w) => w.id);
  // nejvzdálenější dvojice téhož typu (index příbuznosti řadí, stupeň se ukáže až na Srovnání)
  let far: TypeFacts['far'] = null;
  let low = Infinity;
  for (let i = 0; i < members.length; i += 1)
    for (let j = i + 1; j < members.length; j += 1) {
      const a = kinById.get(members[i]);
      const b = kinById.get(members[j]);
      if (!a || !b) continue;
      const p = affinityPercent(a, b);
      if (p < low) {
        low = p;
        far = { a: a.id, b: b.id };
      }
    }
  const trails = TRAILS.filter((tr) => publishedEssayFor(tr.id))
    .map((tr) => ({ tr, shared: tr.members.filter((id) => members.includes(id)).length }))
    .filter(({ tr, shared }) => shared >= TRAIL_MIN && shared * 2 >= tr.members.length)
    .sort((x, y) => y.shared / y.tr.members.length - x.shared / x.tr.members.length || y.shared - x.shared)
    .slice(0, 3)
    .map(({ tr, shared }) => ({ slug: trailSlug(tr.id), nameKey: tr.nameKey, shared, size: tr.members.length }));
  return { far, trails };
}

/** Mosty ke každému typu, klíč `část:typ` (např. `sin:zadrzeny-konec`). */
export const triadFacts: Record<string, TypeFacts> = Object.fromEntries([
  ...SIN_TYPES.map((x) => [`sin:${x.id}`, factsFor('sin', x.id)]),
  ...DILEMMA_TYPES.map((x) => [`dilemma:${x.id}`, factsFor('dilemma', x.id)]),
  ...MYSTERY_KINDS.map((x) => [`mystery:${x.id}`, factsFor('mystery', x.id)]),
]);

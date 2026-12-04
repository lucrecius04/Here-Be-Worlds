/**
 * Plavby Moře světů při sestavení (2026-12-04): seznam plaveb pro stránku a scénáře pro statické soubory.
 * Stránka posílá do prohlížeče jen to, co potřebuje mapa a rejstřík plaveb (jméno, otázka, ostrovy v pořadí,
 * kresby); scénář (výklad scén, citace) si prohlížeč stáhne až po vyplutí z `/more-svetu/plavby/<slug>.json`
 * (src/pages/more-svetu/plavby/[slug].json.ts). Dřív šlo všech 22 scénářů v datech stránky (zhruba 40 % dat ostrova).
 * Jen při sestavení (čte eseje).
 */
import { kinWorlds as worlds } from './kin-worlds';
import chart from '../../data/meta/sea-chart.json';
import { INTRO_SLUG, INTRO_VOYAGE, VOYAGES, buildScript, voyageScript } from './voyage-scenes';
import type { VoyageScript } from './voyage-scenes';
import { trailImages } from './trail-images';
import { TRAILS, trailSlug } from './trails';
import { publishedEssayFor } from './trail-pages';
import { windingPath } from './sky';
import { uiT } from './i18n';

type LocalizedString = { cs?: string; en: string };

export type SeaVoyage = {
  id: string;
  slug: string;
  title: LocalizedString;
  question: LocalizedString;
  minutes: number | null;
  stops: string[];
  images: ReturnType<typeof trailImages>;
  script: VoyageScript | null;
  draft: { script: VoyageScript; stops: string[] } | null;
  intro?: boolean;
};

const positions = chart.worlds as unknown as Record<string, [number, number]>;
const published = () => worlds.filter((w) => !w.draft);

/** Putování jako plavby: loď pluje v pořadí scénáře (= pořadí eseje); plout jde jen putování se scénářem. */
export function seaVoyages(base: string): SeaVoyage[] {
  const pub = published();
  return TRAILS.map((trail) => {
    const members = trail.members.filter((id) => positions[id] && pub.some((w) => w.id === id));
    const essay = publishedEssayFor(trail.id);
    const script = voyageScript(trail.id, essay);
    const order = script
      ? script.stops.map((id) => members.indexOf(id)).filter((k) => k >= 0)
      : windingPath(members.map((id) => positions[id]));
    return {
      id: trail.id,
      slug: trailSlug(trail.id),
      title: { cs: uiT(trail.nameKey, 'cs'), en: uiT(trail.nameKey, 'en') },
      question: { cs: essay?.tagline ?? uiT(trail.descKey, 'cs'), en: uiT(trail.descKey, 'en') },
      minutes: essay?.minutes ?? null,
      stops: order.map((k) => members[k]),
      /* kresby putování pro vinětky deníku; jen u schválené eseje */
      images: essay ? trailImages(base, trail.id) : [],
      script,
      /* neschválený scénář: v prohlížeči jen s ?navrh (náhled pro majitele) */
      draft: (() => {
        const raw = VOYAGES[trail.id];
        if (!raw || raw.approved || !essay) return null;
        const draftScript = buildScript(raw);
        return { script: draftScript, stops: draftScript.stops.filter((id) => members.includes(id)) };
      })(),
    };
  }).filter((trail) => trail.stops.length >= 2 && (trail.script || trail.draft));
}

/** Úvodní plavba „Jak plout po Moři“ (2026-12-04): průvodce mapou ve scénách. */
export function seaIntro(): SeaVoyage | null {
  const script = INTRO_VOYAGE.approved ? buildScript(INTRO_VOYAGE) : null;
  const pub = published();
  if (!script || !script.stops.every((id) => positions[id] && pub.some((w) => w.id === id))) return null;
  return {
    id: 'intro',
    slug: INTRO_SLUG,
    title: { cs: 'Jak plout po Moři', en: 'How to sail the Sea' },
    question: { cs: 'Co znamenají ostrovy, hloubky, pohledy a plavby?', en: 'What do the islands, depths, views and voyages mean?' },
    minutes: null,
    stops: script.stops,
    images: [],
    script,
    draft: null,
    intro: true,
  };
}

/** Adresa scénáře (bez základu webu); neschválený scénář má vlastní soubor, aby se nepletl se schváleným. */
export const scriptPath = (slug: string, draft = false) => `/more-svetu/plavby/${draft ? 'navrh-' : ''}${slug}.json`;

/** Všechny scénáře k vydání jako soubory: schválené, neschválené (jen pro ?navrh) a úvodní plavba. */
export function scriptFiles(): Array<{ file: string; script: VoyageScript }> {
  const out: Array<{ file: string; script: VoyageScript }> = [];
  for (const v of seaVoyages('')) {
    if (v.script) out.push({ file: v.slug, script: v.script });
    if (v.draft) out.push({ file: `navrh-${v.slug}`, script: v.draft.script });
  }
  const intro = seaIntro();
  if (intro?.script) out.push({ file: intro.slug, script: intro.script });
  return out;
}

/** Plavba pro stránku: místo scénáře jen adresa, scénář si prohlížeč stáhne po vyplutí. */
export function liteVoyage(v: SeaVoyage, base: string) {
  const { script, draft, ...rest } = v;
  return {
    ...rest,
    scriptUrl: script ? base + scriptPath(v.slug) : null,
    draft: draft ? { stops: draft.stops, scriptUrl: base + scriptPath(v.slug, true) } : null,
  };
}

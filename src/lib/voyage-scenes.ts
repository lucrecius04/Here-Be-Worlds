/**
 * Plavby ve scénách (Moře světů, 2026-12-02): scénář plavby po putování podle eseje. Jen při sestavení.
 *
 * Každá scéna má výklad (autorský text, fakta zkontrolovaná proti kronikám) a nejvýš jednu doslovnou citaci
 * z eseje jako pointu. Loď pluje v pořadí eseje a v každé scéně mapa ukáže nejvýš jeden pohled. Scénáře jsou
 * v `data/meta/voyages/<slug putování>.json`; na webu jen s `approved: true` (neschválený scénář jen s `?navrh`,
 * putování bez scénáře se na Moři plout nedá). Kontroly (citace doslova, bez spoilerů, délka výkladu, pořadí) hlídá `voyage-scenes.test.ts`.
 */
import type { LensId } from './sea-signs';
import { slugifyChronicleHeading } from './chronicle-toc';
import type { TrailEssay } from './trail-pages';
import { worlds } from './worlds';
import type { AxisKey } from './axes';
import introRaw from '../../data/meta/sea-intro.json';

export type SceneKind = 'prolog' | 'frame' | 'island' | 'sea' | 'faces' | 'medium' | 'proof' | 'epilog';

type RawStep = { face?: number | 'all'; text: string; quote?: string };
type RawScene = {
  kind: SceneKind;
  title?: string;
  world?: string;
  /** Nadpis oddílu eseje (Číst v eseji); úvodní plavba Jak plout po Moři esej nemá. */
  section?: string;
  lens?: LensId;
  lensWorlds?: string[];
  flow?: string;
  sailFlow?: string;
  wreck?: string;
  /** Příšera: id legendy z `sea-legends.json`, jejíž list se po připlutí otevře (scéna s pohledem Příšery). */
  legend?: string;
  image?: number;
  /** Pořadí, v jakém ostrovy scény naskočí (důkaz): od nejnižší hodnoty souřadnice po nejvyšší. */
  orderBy?: AxisKey;
  /** Motto scény; `world` = svět, jehož kroniku cituje (zdroj se stane odkazem na kroniku). */
  motto?: { text: string; source: string; world?: string };
  link?: { label: string; href: string };
  text?: string;
  quote?: string;
  steps?: RawStep[];
};
export type RawVoyage = {
  trail: string;
  approved: boolean;
  faces?: Array<{ label: string; worlds: string[] }>;
  scenes: RawScene[];
};

/** Jedna stránka plavby (scéna, u scény s kroky jeden krok). */
export type ScenePage = {
  scene: number;
  step: number | null;
  kind: SceneKind;
  title: string | null;
  /** Ostrov, u kterého loď stojí (index v pořadí plavby), nebo úsek, uprostřed kterého stojí (`sea`). */
  stop: number | null;
  sea: number | null;
  /** Kamera: celá trasa, nebo ostrov či místo lodi. */
  wide: boolean;
  lens: LensId | null;
  /** Ostrovy, u kterých pohled pracuje (ostatní ostrovy plavby tiše). */
  lensWorlds: string[];
  flow: string | null;
  /** Mořský proud, který nese loď na úseku k tomuto ostrovu. */
  sailFlow: string | null;
  wreck: string | null;
  /** Příšera, jejíž list legendy se otevře (pohled Příšery). */
  legend: string | null;
  /** Pohled Tři tváře: které tváře svítí (indexy), null = pohled vypnutý. */
  faces: number[] | null;
  image: number | null;
  /** Ostrovy scény v pořadí, v jakém naskočí (jen s `orderBy`). */
  order: string[] | null;
  /** Důkaz: souřadnice, kterou scéna dokládá, a její hodnota 1–5 u každého ostrova scény (pruh u ostrova). */
  measure: { axis: AxisKey; values: Record<string, number> } | null;
  motto: { text: string; source: string; world?: string } | null;
  link: { label: string; href: string } | null;
  text: string;
  quote: string | null;
  /** Kotva oddílu eseje (Číst v eseji). */
  anchor: string;
};

export type VoyageScript = {
  stops: string[];
  faces: Array<{ label: string; worlds: string[] }>;
  pages: ScenePage[];
};

const FILES = import.meta.glob('../../data/meta/voyages/*.json', { eager: true, import: 'default' }) as Record<string, RawVoyage>;

/** Všechny scénáře podle id putování (i neschválené, pro test). */
export const VOYAGES: Record<string, RawVoyage & { slug: string }> = Object.fromEntries(
  Object.entries(FILES).map(([path, v]) => [v.trail, { ...v, slug: path.replace(/^.*\/|\.json$/g, '') }]),
);

/** Počet scén schválené plavby po putování (u výzvy Proplout, Astra D8); bez schváleného scénáře null. */
export function voyageScenes(trailId: string): number | null {
  const v = VOYAGES[trailId];
  return v && v.approved ? v.scenes.length : null;
}

/** Ostrovy v pořadí plavby: jak je scénář navštěvuje. */
function stopsOf(v: RawVoyage): string[] {
  const out: string[] = [];
  for (const s of v.scenes) if ((s.kind === 'island' || s.kind === 'sea') && s.world && !out.includes(s.world)) out.push(s.world);
  return out;
}

/** Souřadnice, kterou důkaz dokládá: `orderBy`, jinak ta, kterou ukazuje pohled scény (Kompas = Realita,
 *  Vody = Morálka). Pohled Počasí a Ostrovy souřadnici nemají, bez `orderBy` tedy bez pruhu. */
function measureOf(s: RawScene, ids: string[]): ScenePage['measure'] {
  if (s.kind !== 'proof') return null;
  const axis: AxisKey | null = s.orderBy ?? (s.lens === 'kompas' ? 'realismMetaphysical' : s.lens === 'vody' ? 'moralClarityAmbiguity' : null);
  if (!axis) return null;
  const values: Record<string, number> = {};
  for (const id of ids) {
    const w = worlds.find((x) => x.id === id);
    if (w) values[id] = w.axes[axis].value;
  }
  return { axis, values };
}

/** Ostrovy seřazené podle souřadnice (stejná hodnota: pořadí plavby). */
function orderOf(ids: string[], key: AxisKey): string[] {
  const value = (id: string) => worlds.find((w) => w.id === id)?.axes[key].value ?? 0;
  return ids.map((id, k) => ({ id, k })).sort((a, b) => value(a.id) - value(b.id) || a.k - b.k).map((x) => x.id);
}

export function buildScript(v: RawVoyage): VoyageScript {
  const stops = stopsOf(v);
  const faces = v.faces ?? [];
  const pages: ScenePage[] = [];
  let at: number | null = null;
  v.scenes.forEach((s, k) => {
    const idx = s.world ? stops.indexOf(s.world) : -1;
    if (s.kind === 'island' && idx >= 0) at = idx;
    const measure = measureOf(s, s.lensWorlds ?? stops);
    const base = {
      scene: k,
      kind: s.kind,
      title: s.title ?? null,
      stop: s.kind === 'island' ? idx : s.kind === 'sea' ? null : s.kind === 'prolog' || s.kind === 'frame' ? null : at,
      sea: s.kind === 'sea' && idx > 0 ? idx - 1 : null,
      wide: s.kind !== 'island' && s.kind !== 'sea',
      lens: s.lens ?? null,
      lensWorlds: s.lensWorlds ?? (s.kind === 'island' && s.world ? [s.world] : stops),
      flow: s.flow ?? null,
      sailFlow: s.sailFlow ?? null,
      wreck: s.wreck ?? null,
      legend: s.legend ?? null,
      image: s.image ?? null,
      // důkaz se souřadnicí: ostrovy naskočí od nejnižší hodnoty (i bez `orderBy`, podle souřadnice pohledu)
      order: s.orderBy ? orderOf(s.lensWorlds ?? stops, s.orderBy) : measure ? orderOf(s.lensWorlds ?? stops, measure.axis) : null,
      measure,
      motto: s.motto ?? null,
      link: s.link ?? null,
      anchor: s.section ? slugifyChronicleHeading(s.section) : '',
    };
    if (s.steps?.length) {
      s.steps.forEach((st, j) => {
        pages.push({
          ...base,
          step: j,
          faces: st.face === undefined ? [] : st.face === 'all' ? faces.map((_, f) => f) : [st.face],
          text: st.text,
          quote: st.quote ?? null,
          motto: j === 0 ? base.motto : null,
        });
      });
    } else {
      pages.push({ ...base, step: null, faces: null, text: s.text ?? '', quote: s.quote ?? null });
    }
  });
  return { stops, faces, pages };
}

/**
 * Úvodní plavba „Jak plout po Moři“ (2026-12-04, majitel): průvodce mapou ve scénách, bez eseje a bez citací.
 * Spouští se z legendy pohledu Ostrovy, z velké nápovědy a z rejstříku plaveb, nikdy sama (`data/meta/sea-intro.json`).
 */
export const INTRO_VOYAGE = introRaw as RawVoyage;
export const INTRO_SLUG = 'jak-plout';

/** Scénář plavby pro web: jen schválený a jen se schválenou esejí. */
export function voyageScript(trailId: string, essay: TrailEssay | undefined): VoyageScript | null {
  const v = VOYAGES[trailId];
  if (!v?.approved || !essay) return null;
  return buildScript(v);
}

/* ---------- kontroly pro test ---------- */

/** Text eseje bez markdownu (odkazy, zvýraznění), mezery sjednocené. */
export function plainEssay(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Text spoilerových bloků eseje (rozklikávací bloky „> **Spoiler · …**“). */
export function spoilerText(md: string): string {
  const out: string[] = [];
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (!/^> \*\*Spoiler/.test(lines[i])) continue;
    const buf: string[] = [];
    for (i += 1; i < lines.length && lines[i].startsWith('>'); i += 1) buf.push(lines[i]);
    out.push(buf.join(' '));
  }
  return plainEssay(out.join('\n'));
}

/** Nadpisy oddílů ### v pořadí eseje. */
export function essaySections(md: string): string[] {
  return [...md.matchAll(/^###? (.+)$/gm)].map((m) => m[1].replace(/\*\*/g, '').trim());
}

export const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

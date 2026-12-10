/**
 * Podklady katalogu atlasu (/atlas/, přestavba 2026-12-10 podle rozboru „Atlas — rozbor a návrhy“ v Claude Docs):
 * náhled obrázku světa, typy triády, paměť světa, rok prvního dílu a ostrov na Moři světů.
 * Jen při sestavení (čte soubory a data); stránka pošle do prohlížeče hotová čísla a texty.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import chart from '../../data/meta/sea-chart.json';
import type { LocalizedString, World } from '../schemas/world';
import { withBase } from './base-url';
import { formatDuration } from './deep-time';
import { kinPublished } from './kin-worlds';
import { regionLines } from './sea-chart';
import { seaIslandBase } from './sea-geo';
import type { TrailImage } from './trail-images';
import { DILEMMA_TYPES, MYSTERY_KINDS, SIN_TYPES, WORLD_TRIAD_TYPES } from './triad-types';
import { chapters } from './worlds';

export type AtlasType = { id: string; label: LocalizedString };

export type AtlasWorld = {
  id: string;
  image: TrailImage | null;
  sin: AtlasType | null;
  sinAlso: string | null;
  dilemma: AtlasType | null;
  dilemmaAlso: string | null;
  mystery: string | null;
  mysteryAlso: string | null;
  /** Paměť světa v letech (nejhlubší datovaná událost), null = bez letopočtu. */
  memory: number | null;
  myth: boolean;
  memoryLabel: LocalizedString | null;
  /** Rok vydání prvního dílu (z `yearRange`). */
  year: number | null;
  studio: string;
};

export type AtlasIsland = {
  id: string;
  x: number;
  y: number;
  r: number;
  arch: boolean;
  depth: number;
  myth: boolean;
  harbours: number[];
  accent: { light: string; dark: string };
};

export type AtlasRegion = {
  id: string;
  x: number;
  y: number;
  cs: string[];
  en: string[];
  accent: { light: string; dark: string };
};

const THUMBS = 'svety-obrazky/nahled';

function versioned(base: string, path: string): string {
  const v = createHash('md5').update(readFileSync(`public/${path}`)).digest('hex').slice(0, 8);
  return `${withBase(base, `/${path}`)}?v=${v}`;
}

/** Náhled obrázku světa (scripts/world-thumbs.py): menší kresba a masky podle tuše. */
function thumb(base: string, id: string): TrailImage | null {
  const src = `${THUMBS}/${id}.jpg`;
  if (!existsSync(`public/${src}`)) return null;
  const ink = `${THUMBS}/maska/${id}.png`;
  const inkLight = `${THUMBS}/maska/${id}-light.png`;
  return {
    src: versioned(base, src),
    ink: existsSync(`public/${ink}`) ? versioned(base, ink) : undefined,
    inkLight: existsSync(`public/${inkLight}`) ? versioned(base, inkLight) : undefined,
    mask: withBase(base, '/putovani-obrazky/maska/freska.png'),
  };
}

const typeOf = (list: Array<{ id: string; label: LocalizedString }>, id: string | undefined): AtlasType | null => {
  const hit = id ? list.find((x) => x.id === id) : undefined;
  return hit ? { id: hit.id, label: hit.label } : null;
};

/** První rok z `yearRange` („1998–2023“, „od 1987“, „2015“). */
export function firstYear(range: string | undefined): number | null {
  const m = range?.match(/\d{4}/);
  return m ? Number(m[0]) : null;
}

export function atlasWorlds(base: string, worlds: World[]): Record<string, AtlasWorld> {
  const kin = new Map(kinPublished.map((w) => [w.id, w.kin]));
  return Object.fromEntries(
    worlds.map((w) => {
      const tt = WORLD_TRIAD_TYPES[w.id];
      const k = kin.get(w.id);
      const memory = k?.memory ?? null;
      return [
        w.id,
        {
          id: w.id,
          image: thumb(base, w.id),
          sin: typeOf(SIN_TYPES, tt?.sin),
          sinAlso: tt?.sinAlso ?? null,
          dilemma: typeOf(DILEMMA_TYPES, tt?.dilemma),
          dilemmaAlso: tt?.dilemmaAlso ?? null,
          mystery: tt?.mystery ?? null,
          mysteryAlso: tt?.mysteryAlso ?? null,
          memory,
          myth: Boolean(k?.myth),
          memoryLabel: memory ? { cs: formatDuration(memory, 'cs'), en: formatDuration(memory, 'en') } : null,
          year: firstYear(w.yearRange),
          studio: w.studios.join(', '),
        } satisfies AtlasWorld,
      ];
    }),
  );
}

export const atlasTriadOptions = {
  sin: SIN_TYPES.map((x) => ({ id: x.id, label: x.label })),
  dilemma: DILEMMA_TYPES.map((x) => ({ id: x.id, label: x.label })),
  mystery: MYSTERY_KINDS.map((x) => ({ id: x.id, label: x.label })),
};

/** Ostrovy Moře světů pro pohled Na Moři: stejné polohy, velikosti a linky hloubky jako na mapě. */
export function atlasSea(worlds: World[]): { islands: AtlasIsland[]; regions: AtlasRegion[] } {
  const byId = new Map(worlds.map((w) => [w.id, w]));
  const accentOf = (w: World) => chapters.find((c) => c.id === w.chapterId)?.accent ?? { light: '#888', dark: '#aaa' };
  const islands = seaIslandBase
    .filter((b) => byId.has(b.id))
    .map((b) => ({ id: b.id, x: b.x, y: b.y, r: b.r, arch: b.arch, depth: b.depth, myth: b.myth, harbours: b.harbours, accent: accentOf(byId.get(b.id)!) }));
  const regions = chapters
    .map((c) => {
      const pos = (chart.regions as unknown as Record<string, [number, number]>)[c.id];
      if (!pos) return null;
      const short = (c as { short?: { cs?: string; en?: string } }).short;
      return {
        id: c.id,
        x: pos[0],
        y: pos[1],
        cs: regionLines(short?.cs ?? c.title.cs ?? c.title.en),
        en: regionLines(short?.en ?? c.title.en),
        accent: c.accent,
      };
    })
    .filter((r): r is AtlasRegion => Boolean(r));
  return { islands, regions };
}

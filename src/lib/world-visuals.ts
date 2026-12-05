/**
 * Obrazy pro stránku světa (dávka B, 2026-12-05): ostrov světa jako znak, výřez Moře s příbuznými,
 * pás Hlubiny světa a řada příbuzných. Počítá se jen při sestavení: do prohlížeče jdou hotové cesty SVG
 * a polohy, ne data Moře ani Hlubiny.
 */
import type { LocalizedString, World } from '../schemas/world';
import seaChart from '../../data/meta/sea-chart.json';
import { depthLines, depthReach, islandRadius, islandShape, isArchipelago } from './sea-chart';
import {
  DEEP_TIME,
  SCALE,
  agoMid,
  breakZone,
  depthY,
  formatAgo,
  formatDuration,
  gameParts,
  isRange,
  measuredHeight,
  summarize,
} from './deep-time';
import { worldWrecks } from './sea-wrecks';
import { climateOf, landmarkOf, type Climate, type Landmark } from './sea-signs';
import { chapters } from './worlds';
import { kinshipRanking, type KinshipLevel } from './compare';

type Accent = { light: string; dark: string };
const accentOf = (chapterId: string): Accent =>
  chapters.find((c) => c.id === chapterId)?.accent ?? { light: 'currentColor', dark: 'currentColor' };
const both = (fn: (l: 'cs' | 'en') => string): LocalizedString => ({ cs: fn('cs'), en: fn('en') });
const r1 = (v: number) => Math.round(v * 10) / 10;

const POSITIONS = (seaChart as unknown as { worlds: Record<string, [number, number]> }).worlds;

/* ---------- ostrov jako znak ---------- */

/** Ostrov světa: jen parametry, pobřeží a linky hloubky dopočítá `islandShape` (na serveru i v prohlížeči stejně). */
export type IslandEmblem = {
  id: string;
  r: number;
  arch: boolean;
  lines: number;
  myth: boolean;
  /** rytá dominanta podle původu moci a počasí podle Vyhlídky (stejné značky jako pohledy Moc a Počasí na Moři) */
  landmark: Landmark | null;
  climate: Climate | null;
};

export function islandEmblem(world: World): IslandEmblem | null {
  const scope = world.metadata.spatialScope.en;
  return {
    id: world.id,
    r: islandRadius(scope),
    arch: isArchipelago(scope),
    lines: depthLines(world.kin?.memory ?? null),
    myth: Boolean(world.kin?.myth),
    landmark: landmarkOf(world.metadata.sourceOfPower.en),
    climate: climateOf(world.axes.hopeDespair.value),
  };
}

/** Kresba ostrova pro znak: viewBox kolem ostrova i s linkami hloubky. */
export function emblemShape(e: IslandEmblem) {
  const sh = islandShape(e.id, 0, 0, e.r, e.arch, { depth: e.lines, myth: e.myth });
  const reach = (e.arch ? e.r * 1.42 : e.r * 1.12) + depthReach(e.lines, e.myth) + 3;
  return {
    box: [-reach, -reach, reach * 2, reach * 2] as const,
    reach,
    coast: sh.coast,
    depths: sh.depths,
    myth: sh.myth,
    crest: sh.crest,
    crestSize: sh.crestSize,
    foot: sh.foot,
  };
}

/* ---------- výřez Moře s příbuznými ---------- */

export type SeaIsland = {
  id: string;
  title: LocalizedString;
  accent: Accent;
  x: number;
  y: number;
  /** poloměr a souostroví: pobřeží si dopočítá prohlížeč (`islandShape`), aby stránka nenesla cesty dvakrát */
  r: number;
  arch: boolean;
  /** 0 = tento svět, 1–3 = nejbližší příbuzní, null = okolní ostrov */
  rank: number | null;
};

export type SeaView = {
  box: [number, number, number, number];
  islands: SeaIsland[];
  links: Array<{ to: string; level: KinshipLevel; x1: number; y1: number; x2: number; y2: number }>;
};

export function seaExcerpt(
  world: World,
  relatives: Array<{ id: string; level: KinshipLevel }>,
  all: World[],
  ratio = 3.4,
  minWidth = 560,
): SeaView | null {
  const placed = all.filter((w) => !w.draft && POSITIONS[w.id]);
  const geo = new Map(
    placed.map((w) => {
      const scope = w.metadata.spatialScope.en;
      return [w.id, { w, x: POSITIONS[w.id][0], y: POSITIONS[w.id][1], r: islandRadius(scope), arch: isArchipelago(scope) }];
    }),
  );
  const me = geo.get(world.id);
  if (!me) return null;
  const chosen = [me, ...relatives.map((rel) => geo.get(rel.id)).filter((g): g is NonNullable<typeof g> => Boolean(g))];
  let x0 = Math.min(...chosen.map((g) => g.x - g.r)) - 70;
  let x1 = Math.max(...chosen.map((g) => g.x + g.r)) + 70;
  let y0 = Math.min(...chosen.map((g) => g.y - g.r)) - 40;
  let y1 = Math.max(...chosen.map((g) => g.y + g.r)) + 60;
  let w = Math.max(x1 - x0, minWidth, (y1 - y0) * ratio);
  let h = w / ratio;
  if (h < y1 - y0) {
    h = y1 - y0;
    w = h * ratio;
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  x0 = cx - w / 2;
  y0 = cy - h / 2;
  x1 = x0 + w;
  y1 = y0 + h;
  const rankOf = new Map(chosen.map((g, i) => [g.w.id, i]));
  const islands: SeaIsland[] = [...geo.values()]
    .filter((g) => g.x + g.r > x0 && g.x - g.r < x1 && g.y + g.r > y0 && g.y - g.r < y1)
    .map((g) => ({
      id: g.w.id,
      title: g.w.gameTitle,
      accent: accentOf(g.w.chapterId),
      x: g.x,
      y: g.y,
      r: g.r,
      arch: g.arch,
      rank: rankOf.has(g.w.id) ? rankOf.get(g.w.id)! : null,
    }));
  const links = relatives
    .map((rel) => {
      const b = geo.get(rel.id);
      if (!b) return null;
      const dx = b.x - me.x;
      const dy = b.y - me.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const ga = me.r * (me.arch ? 1.35 : 1.05) + 8;
      const gb = b.r * (b.arch ? 1.35 : 1.05) + 8;
      return { to: rel.id, level: rel.level, x1: r1(me.x + ux * ga), y1: r1(me.y + uy * ga), x2: r1(b.x - ux * gb), y2: r1(b.y - uy * gb) };
    })
    .filter((l): l is NonNullable<typeof l> => Boolean(l));
  return { box: [r1(x0), r1(y0), r1(w), r1(h)], islands, links };
}

/* ---------- pás Hlubiny světa ---------- */

export type DeepMark = {
  /** poloha 0–1 na společné stupnici (0 = hladina) */
  x: number;
  /** odhad: od–do */
  x2?: number;
  kind: 'origin' | 'turn' | 'catastrophe' | 'game';
  when: string;
  text: string;
  age: LocalizedString;
  /** vrak z Moře: výňatek a kotva do kroniky */
  wreck?: { title: string; excerpt: string; view: 'chronicle' | 'appendices'; anchor: string };
};

export type DeepBand = {
  deepest: number;
  played: number;
  /** nejhlubší událost je odhad: od této polohy se ztrácí do ztracena */
  fadeFrom: number | null;
  parts: number[];
  marks: DeepMark[];
  myth: DeepMark[];
  cycle: string | null;
  present: string;
  breakAt: [number, number];
  ticks: Array<{ x: number; label: LocalizedString }>;
  memory: LocalizedString | null;
  playedSpan: LocalizedString | null;
};

export function deepBand(world: World): DeepBand | null {
  const d = DEEP_TIME[world.id];
  if (!d) return null;
  const H = measuredHeight();
  const u = (years: number) => Math.round((depthY(years) / H) * 10000) / 10000;
  const s = summarize(d);
  const wrecks = new Map(worldWrecks(world.id).map((w) => [w.key, w]));
  const toMark = (e: (typeof d.events)[number]): DeepMark => {
    const wr = wrecks.get(e.when);
    const [lo, hi] = isRange(e.ago) ? e.ago : [null, null];
    return {
      x: lo !== null ? u(hi!) : u(agoMid(e.ago) ?? 0),
      ...(lo !== null ? { x2: u(lo) } : {}),
      kind: e.kind,
      when: e.when,
      text: e.text,
      age: both((l) => formatAgo(e, l)),
      ...(wr && wr.excerpt && wr.anchor
        ? { wreck: { title: wr.title, excerpt: wr.excerpt, view: wr.source === 'faktografie' ? 'appendices' : 'chronicle', anchor: wr.anchor } }
        : {}),
    } as DeepMark;
  };
  const placed = d.events.filter((e) => e.after === undefined && agoMid(e.ago) !== null && (agoMid(e.ago) ?? 0) > 0);
  const deepEv = s.deepestEvent;
  const [b0, b1] = breakZone();
  return {
    deepest: u(s.deepest),
    played: u(s.played),
    fadeFrom: deepEv && isRange(deepEv.ago) ? u(deepEv.ago[0]) : null,
    parts: [...new Set(gameParts(d).map((p) => u(p.ago)))],
    marks: placed.map(toMark),
    myth: d.events.filter((e) => e.ago === 'myth').map(toMark),
    cycle: d.cycle ?? null,
    present: d.present,
    breakAt: [Math.round((b0 / H) * 10000) / 10000, Math.round((b1 / H) * 10000) / 10000],
    ticks: [
      { x: u(1), label: { cs: '1 rok', en: '1 year' } },
      { x: u(100), label: { cs: '100 let', en: '100 years' } },
      { x: u(10000), label: { cs: '10 000 let', en: '10,000 years' } },
      { x: u(1e6), label: { cs: '1 mil.', en: '1 m' } },
      { x: u(1e9), label: { cs: '1 mld. let', en: '1 bn years' } },
    ],
    memory: s.deepest > 0 ? both((l) => formatDuration(s.deepest, l)) : null,
    playedSpan: s.played > 0 ? both((l) => formatDuration(s.played, l)) : null,
  };
}
/** Podíl mýtického pásma za měřitelnou stupnicí (pro kresbu pásu). */
export const MYTH_SHARE = SCALE.myth / measuredHeight();

/* ---------- řada příbuzných ---------- */

/** Tečka řady příbuzných: `ch` = archetyp (barvu dá mapa archetypů stránky). */
export type KinDot = { id: string; title: LocalizedString; level: KinshipLevel; ch: string };

export function kinRow(world: World, all: World[]): KinDot[] {
  return kinshipRanking(world, all, all.length).map((r) => ({
    id: r.world.id,
    title: r.world.gameTitle,
    level: r.level,
    ch: r.world.chapterId,
  }));
}

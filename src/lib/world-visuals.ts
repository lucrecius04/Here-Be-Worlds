/**
 * Obrazy pro stránku světa (dávka B, 2026-12-05): výřez Moře s příbuznými,
 * pás Hlubiny světa a řada příbuzných. Počítá se jen při sestavení: do prohlížeče jdou hotové cesty SVG
 * a polohy, ne data Moře ani Hlubiny.
 */
import type { LocalizedString, World } from '../schemas/world';
import seaChart from '../../data/meta/sea-chart.json';
import { islandRadius, islandShape, isArchipelago } from './sea-chart';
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
  shareBucket,
  summarize,
} from './deep-time';
import { worldWrecks } from './sea-wrecks';
import { chapters } from './worlds';
import { kinshipRanking, type KinshipLevel } from './compare';

type Accent = { light: string; dark: string };
const accentOf = (chapterId: string): Accent =>
  chapters.find((c) => c.id === chapterId)?.accent ?? { light: 'currentColor', dark: 'currentColor' };
const both = (fn: (l: 'cs' | 'en') => string): LocalizedString => ({ cs: fn('cs'), en: fn('en') });
const r1 = (v: number) => Math.round(v * 10) / 10;

const POSITIONS = (seaChart as unknown as { worlds: Record<string, [number, number]> }).worlds;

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
  /** rok našeho letopočtu, když ho datum z kroniky neuvádí (u světů s naším letopočtem, 2026-12-09) */
  year?: string;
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
  /** zlom stupnice 100 000 let – milion; u světů, kterým stupnice skončí dřív, chybí */
  breakAt: [number, number] | null;
  /** stupnice je oříznutá pod nejhlubší událostí (dávka I): vlevo jen úzký zlom, stupnice by pokračovala */
  cropped: LocalizedString | null;
  /** popsané rysky; u světů s naším letopočtem i rok (`year`), `phone` = popisek zůstane i na telefonu */
  ticks: Array<{ x: number; label: LocalizedString; year?: number; phone: boolean }>;
  /** rok přítomnosti světa u světů s naším letopočtem (pod „teď“) */
  presentYear: number | null;
  /** hry kánonu v pořadí kroniky, rok děje a poloha rysky (u dílu bez data a pozdějších dílů bez polohy) */
  games: Array<{ name: string; when: string | null; x: number | null }>;
  /** rysky stupnice po řádech bez popisku (10, 1 000, 100 000, 10 mil., 100 mil. let) */
  minor: number[];
  memory: LocalizedString | null;
  playedSpan: LocalizedString | null;
  /** jak velký kus dějin hraješ (přípona klíče `deepTime.shareShort…`), jako na stránce Hlubina času */
  share: string | null;
};

export function deepBand(world: World): DeepBand | null {
  const d = DEEP_TIME[world.id];
  if (!d) return null;
  const s = summarize(d);
  /* Stupnice podle hloubky světa (dávka I, 2026-12-09): končí na nejbližším řádu nad nejhlubší událostí, takže
     mělký svět (Cyberpunk 87 let) nemá dvě třetiny pásu prázdné. Nejhlubší světy (od milionu let) mají stupnici
     celou i se zlomem jako dřív. */
  const reach = Math.max(s.deepest, s.played, 0.5);
  const limitLog = Math.min(SCALE.maxLog, Math.max(0, Math.ceil(Math.log10(reach * 1.12))));
  const full = limitLog > SCALE.detailLog;
  const H = full ? measuredHeight() : depthY(10 ** limitLog);
  const u = (years: number) => Math.min(1, Math.round((depthY(years) / H) * 10000) / 10000);
  const wrecks = new Map(worldWrecks(world.id).map((w) => [w.key, w]));
  const toMark = (e: (typeof d.events)[number]): DeepMark => {
    const wr = wrecks.get(e.when);
    const [lo, hi] = isRange(e.ago) ? e.ago : [null, null];
    // rok jen tam, kde datum z kroniky rok nemá („70. léta“, „Konec 90. let“) a do 1 000 let nazpět
    const py = typeof d.presentYear === 'number' ? d.presentYear : null;
    const nearEnough = lo !== null ? hi! <= 1000 : typeof e.ago === 'number' && e.ago <= 1000;
    const year =
      py !== null && nearEnough && !/\d{3,}/.test(e.when)
        ? lo !== null
          ? `${yearLabel(py - hi!)}–${yearLabel(py - lo)}`
          : yearLabel(py - (e.ago as number))
        : undefined;
    return {
      x: lo !== null ? u(hi!) : u(agoMid(e.ago) ?? 0),
      ...(lo !== null ? { x2: u(lo) } : {}),
      kind: e.kind,
      when: e.when,
      text: e.text,
      // „23–13 let nazpět“: samotné číslo čtenář nepoznal (majitel 2026-12-06); měří se od přítomnosti světa (Teď na pásu)
      age: both((l) => (typeof e.ago === 'number' || isRange(e.ago) ? `${formatAgo(e, l)} ${l === 'cs' ? 'nazpět' : 'ago'}` : formatAgo(e, l))),
      ...(year ? { year } : {}),
      ...(wr && wr.excerpt && wr.anchor
        ? { wreck: { title: wr.title, excerpt: wr.excerpt, view: wr.source === 'faktografie' ? 'appendices' : 'chronicle', anchor: wr.anchor } }
        : {}),
    } as DeepMark;
  };
  const placed = d.events.filter((e) => e.after === undefined && agoMid(e.ago) !== null && (agoMid(e.ago) ?? 0) > 0);
  const deepEv = s.deepestEvent;
  const [b0, b1] = breakZone();
  const TICKS: Array<[number, LocalizedString]> = [
    [1, { cs: '1 rok', en: '1 year' }],
    [10, { cs: '10 let', en: '10 years' }],
    [100, { cs: '100 let', en: '100 years' }],
    [1000, { cs: '1 000 let', en: '1,000 years' }],
    [10000, { cs: '10 000 let', en: '10,000 years' }],
    [1e5, { cs: '100 000 let', en: '100,000 years' }],
    [1e6, { cs: '1 mil.', en: '1 m' }],
    [1e9, { cs: '1 mld. let', en: '1 bn years' }],
  ];
  /* popsané rysky (2026-12-09, majitel: chyběly popisky 10 a 1 000 let): u oříznuté stupnice každý řád, u celé
     všechny kromě 100 000 let (stojí těsně u zlomu); na telefonu všechny, když jsou nejvýš tři, jinak každý druhý od konce stupnice, u celé 100 a 10 000 let */
  const limit = 10 ** limitLog;
  const labelled = full ? [1, 10, 100, 1000, 10000, 1e6, 1e9] : TICKS.map(([y]) => y).filter((y) => y <= limit);
  const presentYear = typeof d.presentYear === 'number' ? d.presentYear : null;
  /* popisek těsně u „teď“ by se s ním srazil: na počítači pryč pod 5 % šířky pásu, na telefonu pod 14 % (2026-12-10) */
  const ticks = TICKS.filter(([y]) => labelled.includes(y) && u(y) >= 0.05).map(([y, label]) => ({
    x: u(y),
    label,
    // u našeho letopočtu i rok, dokud je čitelný (do 10 000 let nazpět)
    ...(presentYear !== null && y <= 10000 ? { year: presentYear - y } : {}),
    phone: u(y) >= 0.14 && (full ? y === 100 || y === 10000 : labelled.length <= 3 || Math.round(Math.log10(y)) % 2 === limitLog % 2),
  }));
  const minor = (full ? [1e5, 1e7, 1e8] : []).map(u);
  // hry kánonu: řádek pod pásem (najetí rozsvítí rysku dílu)
  const games: DeepBand['games'] = [];
  for (const e of d.events) {
    if (!e.game || games.some((g) => g.name === e.game)) continue;
    const mid = agoMid(e.ago);
    games.push({
      name: e.game,
      when: e.when && e.when !== e.game ? e.when.replace(/\s*·.*$/, '') : null,
      x: e.after === undefined && mid !== null ? u(mid) : null,
    });
  }
  return {
    deepest: u(s.deepest),
    played: u(s.played),
    fadeFrom: deepEv && isRange(deepEv.ago) ? u(deepEv.ago[0]) : null,
    parts: [...new Set(gameParts(d).map((p) => u(p.ago)))],
    marks: placed.map(toMark),
    myth: d.events.filter((e) => e.ago === 'myth').map(toMark),
    cycle: d.cycle ?? null,
    present: d.present,
    breakAt: full ? [Math.round((b0 / H) * 10000) / 10000, Math.round((b1 / H) * 10000) / 10000] : null,
    cropped: full ? null : both((l) => formatDuration(10 ** limitLog, l)),
    ticks,
    presentYear,
    minor,
    games,
    memory: s.deepest > 0 ? both((l) => formatDuration(s.deepest, l)) : null,
    playedSpan: s.played > 0 ? both((l) => formatDuration(s.played, l)) : null,
    share: s.deepest > 0 ? (s.played > 0 ? shareBucket(Math.min(1, s.played / s.deepest)) : 'Moment') : null,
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

/** Rok našeho letopočtu v popisku: 1975, před naším letopočtem „49 př. n. l.“ */
function yearLabel(y: number): string {
  return y > 0 ? String(y) : `${1 - y} př. n. l.`;
}

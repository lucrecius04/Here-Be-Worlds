/**
 * Moře světů na titulní straně (2026-12-08, majitel: „cesta dvě“, jeden jazyk; svět je všude ostrov).
 *
 * Noční mapa bez rámu, která se rozpouští do noci titulní strany. Polohy, pobřeží, linky hloubky, kraje
 * a trasy plaveb jsou stejné jako na Moři světů (`sea-chart.ts`, `sea-chart.json`), takže čtenář tu poprvé
 * uvidí obraz, který pak potká všude. Kreslí se jedno SVG (ostrovy a značky) a nad ním dvě vrstvy HTML,
 * které stojí jen skladatele prohlížeče: paprsek majáku Světa dne a lucerna u kurzoru.
 *
 * Živé je jen to, co nese údaj: loď pluje po Putování dne a v každém přístavu rozsvítí jméno ostrova,
 * maják svítí na Svět dne, bóje plave u nově zmapovaných světů. Najetí na ostrov ukáže kartu a linky ke třem
 * nejbližším příbuzným (příbuznost počítá jen `compare.ts`, sem jde hotové pořadí). Tři poznámky kartografa
 * vysvětlí, jak mapě rozumět; při prvním najetí na ostrov ustoupí.
 *
 * Obloha (`buildSky`) zůstává v kódu skrytá, ukáže ji `?obloha` (HomeIntro).
 */
import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { useRoving } from '../../lib/use-roving';
import type { LocalizedString } from '../../schemas/world';
import { joinList } from '../../lib/list-join';
import { BOAT_TRANSFORM, FEATHER, HULL, WAVE, WAVE_TRANSFORM } from '../../lib/brand-mark';
import { beaconSpot, buoySpot, depthReach, islandShape, type Harbour, type IslandShape } from '../../lib/sea-chart';
import '../../styles/home-sea.css';
import '../../styles/view-transition.css';
import { worldPath } from '../../lib/paths';

export type HomeSeaIsland = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  genre: LocalizedString;
  core: LocalizedString;
  x: number;
  y: number;
  r: number;
  arch: boolean;
  depth: number;
  myth: boolean;
  harbours: number[];
  kin: string[];
};

export type HomeSeaData = {
  islands: HomeSeaIsland[];
  regions: Array<{ id: string; linesCs: string[]; linesEn: string[]; x: number; y: number }>;
  voyages: Array<{ id: string; slug: string; stops: string[]; d: string[] }>;
  rose: [number, number];
  waves: Array<[number, number]>;
  charting: { x: number; y: number; r: number; coast: string; foot: number; chapterId: string } | null;
};

type Chapter = { id: string; title: LocalizedString; short?: LocalizedString; accent: { light: string; dark: string } };

type Props = {
  sea: HomeSeaData;
  chapters: Chapter[];
  locale: Locale;
  base: string;
  /** Svět dne (maják) a dva naposledy zmapované světy (bóje); obojí až po načtení v prohlížeči. */
  featuredId?: string;
  newIds: string[];
  /** Putování dne (loď po něm pluje) a putování, které se čtenáři zrovna ukazuje (najetí na název pod mapou). */
  dailyVoyage?: string;
  /** Jméno Putování dne: plave s lodí jako štítek pod ní (2026-12-15 večer, místo živého řádku na počítači). */
  dailyVoyageName?: string;
  shownVoyage: string | null;
  /** Cesta na velké Moře světů: tichý odkaz pod růžicí (na počítači; na telefonu stojí pod mapou). */
  go?: { href: string; label: string };
};

/** Výřez mapy 1600 × 1000: ostrovy s linkami hloubky, kraje a růžice, bez prázdného okraje. */
const VB = { x: 70, y: 88, w: 1460, h: 846 };
const NAME = 13.5;
const REGION = 26;
const TOWER = 30;
/** Rychlost lodi (jednotky mapy za sekundu) a zastávka v přístavu. */
const SPEED = 46;
const MOOR_MS = 1900;

const fx = (v: number) => Math.round(v * 10) / 10;
const pct = (v: number, axis: 'x' | 'y') => `${(((v - VB[axis]) / (axis === 'x' ? VB.w : VB.h)) * 100).toFixed(3)}%`;
const hue = (accent?: { light: string; dark: string }) => (accent ? ({ '--hue': accent.dark } as CSSProperties) : undefined);

/* ---------- ozdoby, které se kreslí jednou ---------- */

/** Loxodromy z růžice: jemná síť portolánu přes celé moře. */
const Rhumbs = memo(function Rhumbs({ rose }: { rose: [number, number] }) {
  const major: string[] = [];
  const minor: string[] = [];
  for (let k = 0; k < 32; k += 1) {
    const a = (k / 32) * Math.PI * 2;
    const d = `M${rose[0]} ${rose[1]}L${fx(rose[0] + Math.cos(a) * 2200)} ${fx(rose[1] + Math.sin(a) * 2200)}`;
    (k % 2 ? minor : major).push(d);
  }
  return (
    <g className="hs-rhumbs" mask="url(#hs-rhumb-fade)" aria-hidden="true">
      <path d={major.join('')} />
      <path className="hs-rhumbs__minor" d={minor.join('')} />
    </g>
  );
});

/** Růžice se šestnácti cípy (stejná kresba jako na Moři, menší). */
const Rose = memo(function Rose({ at }: { at: [number, number] }) {
  const [cx, cy] = at;
  const s = 0.62;
  const pts: Array<{ k: number; dark: string; light: string }> = [];
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2 - Math.PI / 2;
    const len = (k % 4 === 0 ? 96 : k % 2 === 0 ? 70 : 50) * s;
    const wide = (k % 4 === 0 ? 11 : k % 2 === 0 ? 8 : 5.5) * s;
    const tip = [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
    const l = [cx + Math.cos(a - Math.PI / 2) * wide, cy + Math.sin(a - Math.PI / 2) * wide];
    const r = [cx + Math.cos(a + Math.PI / 2) * wide, cy + Math.sin(a + Math.PI / 2) * wide];
    const f = (p: number[]) => `${fx(p[0])} ${fx(p[1])}`;
    pts.push({ k, dark: `M${cx} ${cy}L${f(l)}L${f(tip)}Z`, light: `M${cx} ${cy}L${f(r)}L${f(tip)}Z` });
  }
  const rank = (k: number) => (k % 4 === 0 ? 0 : k % 2 === 0 ? 1 : 2);
  pts.sort((a, b) => rank(b.k) - rank(a.k));
  return (
    <g className="hs-rose" aria-hidden="true">
      <circle cx={cx} cy={cy} r={82 * s} className="hs-rose__ring" />
      <circle cx={cx} cy={cy} r={76 * s} className="hs-rose__ring hs-rose__ring--thin" />
      {pts.map((p) => (
        <g key={p.k}>
          <path d={p.dark} className="hs-rose__dark" />
          <path d={p.light} className="hs-rose__light" />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={10} className="hs-rose__pivot" />
      <circle cx={cx} cy={cy} r={2.2} className="hs-rose__pin" />
      <text x={cx} y={cy - 70} className="hs-rose__n">
        N
      </text>
    </g>
  );
});

/** Vlnky na volném moři ve třech sadách. Každá sada je vlastní SVG ve vlastní vrstvě a pohupuje se jen
    transformací celé vrstvy, takže mapu pod sebou nikdy nepřekreslují (stejně jako na Moři světů). */
const Waves = memo(function Waves({ waves }: { waves: Array<[number, number]> }) {
  const sets: string[][] = [[], [], []];
  waves.forEach(([x, y], k) => sets[k % 3].push(`M${x - 7} ${y}q3.5 -3.6 7 0q3.5 3.6 7 0`));
  return (
    <>
      {sets.map((d, k) => (
        <svg key={k} className={`hs-layer hs-waves hs-waves--${k}`} viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden="true">
          <path d={d.join('')} />
        </svg>
      ))}
    </>
  );
});

/** Maják Světa dne: rytá věž na skalce (kresba z Moře, `Beacon.tsx`). */
function Lighthouse({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g className="hs-beacon" transform={`translate(${fx(x)} ${fx(y)}) scale(${h})`} aria-hidden="true">
      <path className="hs-beacon__rock" d="M-.46.04C-.4-.05-.29-.07-.2-.05-.14-.11-.05-.12.02-.08.1-.13.22-.11.3-.04.37-.05.44-.01.47.04Z" />
      <path className="hs-beacon__tower" d="M-.14-.06L-.085-.6H.085L.14-.06Z" />
      <path className="hs-beacon__band" d="M-.125-.2L-.115-.29H.115L.125-.2ZM-.103-.4L-.095-.48H.095L.103-.4Z" />
      <path className="hs-beacon__line" d="M-.15-.6H.15M-.13-.6V-.65M0-.6V-.65M.13-.6V-.65M-.14-.65H.14" />
      <rect className="hs-beacon__lamp" x="-.07" y="-.79" width=".14" height=".14" />
      <path className="hs-beacon__roof" d="M-.1-.79Q0-.93.1-.79ZM0-.89V-.97" />
    </g>
  );
}

/** Loď ze znaku atlasu (`brand-mark.ts`); pluje doleva, na cestě doprava se otočí. */
function Ship() {
  return (
    <g transform={BOAT_TRANSFORM}>
      <path d={FEATHER} className="hs-ship__edge" />
      <path d={HULL} className="hs-ship__edge" />
      <path d={FEATHER} className="hs-ship__body" fillRule="evenodd" />
      <path d={HULL} className="hs-ship__body" fillRule="evenodd" />
      <g transform={WAVE_TRANSFORM}>
        <path d={WAVE} className="hs-ship__wave" fillRule="evenodd" />
      </g>
    </g>
  );
}

/* ---------- poznámky kartografa ---------- */

type Note = { key: string; text: { cs: string; en: string }; x: number; y: number; anchor: 'start' | 'middle' | 'end'; to: [number, number]; from: [number, number] };

/** Kam poznámky patří: do prázdného moře, s vlasovou linkou k věci, kterou vysvětlují. Místo se hledá kolem cíle
 *  (2026-12-16 po přepočtu Moře: dřív stály poznámky na pevných souřadnicích a po přepočtu ležely přes ostrovy a jména). */
function notesFor(
  byId: Map<string, HomeSeaIsland>,
  names: Map<string, { x: number; y: number }>,
  regions: HomeSeaData['regions'],
  marks: Array<[number, number]>,
  locale: Locale,
): Note[] {
  const FS = 16;
  const islands = [...byId.values()];
  const taken: Box[] = regions.map((r) => {
    const lines = locale === 'cs' ? r.linesCs : r.linesEn;
    const w = Math.max(...lines.map((l) => l.length)) * REGION * 0.86;
    const h = lines.length * REGION * 1.25;
    return [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2];
  });
  for (const i of islands) {
    const n = names.get(i.id);
    if (!n) continue;
    const w = t(i.title, locale).length * NAME * 0.5;
    taken.push([n.x - w / 2, n.y - NAME, n.x + w / 2, n.y + NAME * 0.3]);
  }
  for (const [mx, my] of marks) taken.push([mx - 40, my - 30, mx + 60, my + 12]);
  const clear = (b: Box) =>
    b[0] > VB.x + 18 && b[2] < VB.x + VB.w - 18 && b[1] > VB.y + 14 && b[3] < VB.y + VB.h - 14 &&
    !taken.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) &&
    islands.every((i) => {
      const rr = (i.arch ? i.r * 1.32 : i.r) + depthReach(i.depth, i.myth) + 4;
      const cx = Math.max(b[0], Math.min(b[2], i.x));
      const cy = Math.max(b[1], Math.min(b[3], i.y));
      return Math.hypot(i.x - cx, i.y - cy) > rr;
    });
  const place = (key: string, text: { cs: string; en: string }, to: [number, number]): Note | null => {
    const lines = text[locale === 'cs' ? 'cs' : 'en'].split('\n');
    const w = Math.max(...lines.map((l) => l.length)) * FS * 0.46;
    const h = lines.length * FS * 1.25;
    for (let d = 40; d < 520; d += 14) {
      for (let k = 0; k < 24; k += 1) {
        const a = (k / 24) * Math.PI * 2;
        const cx = to[0] + Math.cos(a) * d;
        const cy = to[1] + Math.sin(a) * d * 0.8;
        const box: Box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
        if (!clear(box)) continue;
        taken.push(box);
        // vlasová linka od bližšího okraje poznámky k cíli
        const fromX = to[0] < box[0] ? box[0] - 6 : to[0] > box[2] ? box[2] + 6 : cx;
        const fromY = to[1] < box[1] ? box[1] - 4 : to[1] > box[3] ? box[3] + 2 : cy;
        return { key, text, x: fx(box[0]), y: fx(box[1] + FS * 0.95), anchor: 'start', from: [fx(fromX), fx(fromY)], to };
      }
    }
    return null;
  };
  const out: Note[] = [];
  const shore = (id: string, angle: number, extra = 3) => {
    const i = byId.get(id);
    if (!i) return null;
    const rr = (i.arch ? i.r * 1.3 : i.r * 0.98) + extra;
    return [fx(i.x + Math.cos(angle) * rr), fx(i.y + Math.sin(angle) * rr)] as [number, number];
  };
  // ostrov = svět: u Resident Evil
  const re = shore('resident-evil', Math.PI * 0.42, 4);
  const n1 = re ? place('island', { cs: 'Každý ostrov je jeden herní svět.', en: 'Every island is one game world.' }, re) : null;
  if (n1) out.push(n1);
  // příbuznost = blízkost: Elden Ring a Dark Souls, sourozenci
  const er = byId.get('elden-ring');
  const ds = byId.get('dark-souls');
  if (er && ds) {
    const n2 = place('kin', { cs: 'Čím jsou si světy příbuznější\npodobou i povahou, tím blíž leží.', en: 'The closer two worlds are\nin look and nature, the nearer they lie.' }, [fx((er.x + ds.x) / 2), fx((er.y + ds.y) / 2)]);
    if (n2) out.push(n2);
  }
  // linky hloubky = paměť světa: Warhammer 40 000 (paměť přes deset tisíc let)
  const wh = byId.get('warhammer-40k');
  if (wh) {
    const reach = wh.r + depthReach(wh.depth, wh.myth);
    const n3 = place('depth', { cs: 'Linky kolem břehu: jak hluboko sahá paměť světa.', en: 'Lines around the shore: how deep a world’s memory runs.' }, [fx(wh.x - reach * 0.66), fx(wh.y - reach * 0.7)]);
    if (n3) out.push(n3);
  }
  return out;
}

/* ---------- jména ostrovů ---------- */

type Box = [number, number, number, number];

function placeNames(islands: HomeSeaIsland[], shapes: Map<string, IslandShape>, regions: HomeSeaData['regions'], locale: Locale) {
  const boxes: Box[] = regions.map((r) => {
    const lines = locale === 'cs' ? r.linesCs : r.linesEn;
    const w = Math.max(...lines.map((l) => l.length)) * REGION * 0.86;
    const h = lines.length * REGION * 1.25;
    return [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2];
  });
  const hit = (b: Box) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const lands = islands.map((i) => [i.x, i.y, i.r * (i.arch ? 1.32 : 1.02)] as const);
  const onLand = (b: Box, self: string) =>
    islands.some((o, k) => o.id !== self && lands[k][0] > b[0] - lands[k][2] && lands[k][0] < b[2] + lands[k][2] && lands[k][1] > b[1] - lands[k][2] && lands[k][1] < b[3] + lands[k][2]);
  const out = new Map<string, { x: number; y: number }>();
  [...islands]
    .sort((a, b) => b.r - a.r)
    .forEach((i) => {
      const title = t(i.title, locale);
      const w = title.length * NAME * 0.5;
      const foot = shapes.get(i.id)!.foot;
      const top = i.y - i.r * (i.arch ? 1.32 : 1.04);
      const at = (x: number, y: number): Box => [x - w / 2, y - NAME, x + w / 2, y + NAME * 0.3];
      const tries: Array<[number, number]> = [
        [i.x, foot + NAME * 1.2],
        [i.x, foot + NAME * 2],
        [i.x, top - NAME * 0.5],
        [i.x + i.r + w / 2 + 6, i.y + NAME * 0.35],
        [i.x - i.r - w / 2 - 6, i.y + NAME * 0.35],
      ];
      const pick = tries.find(([x, y]) => !hit(at(x, y)) && !onLand(at(x, y), i.id)) ?? tries.find(([x, y]) => !hit(at(x, y))) ?? tries[0];
      boxes.push(at(pick[0], pick[1]));
      out.set(i.id, { x: fx(pick[0]), y: fx(pick[1]) });
    });
  return out;
}

/* ---------- hlavní komponenta ---------- */

export default function HomeSea({ sea, chapters, locale, base, featuredId, newIds, dailyVoyage, dailyVoyageName, shownVoyage, go }: Props) {
  const { islands, regions, voyages, rose, waves, charting } = sea;
  const rootRef = useRef<HTMLDivElement>(null);
  const shipRef = useRef<SVGGElement>(null);
  const shipLabelRef = useRef<SVGGElement>(null);
  const turnRef = useRef<SVGGElement>(null);
  const wakeRef = useRef<SVGPathElement>(null);
  const legRefs = useRef<Array<SVGPathElement | null>>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [litRegion, setLitRegion] = useState<string | null>(null);
  const [moored, setMoored] = useState<string | null>(null);
  const [notesGone, setNotesGone] = useState(false);
  // poznámky kartografa vydrží půl minuty od chvíle, kdy se mapa objeví, pak samy zmizí (nebo dřív, s prvním ostrovem)
  useEffect(() => {
    const timer = window.setTimeout(() => setNotesGone(true), 30000);
    return () => window.clearTimeout(timer);
  }, []);
  const touchRef = useRef(false);
  // Mapa se kreslí až v prohlížeči: pobřeží a linky hloubky by do HTML přidaly přes megabajt cest
  // (stránka nese jen prázdné místo se správným poměrem stran, takže nic neposkočí).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Telefon: mapa je širší než displej a dá se posouvat do stran; začíná uprostřed. Karta ostrova je pod mapou.
  const scrollRef = useRef<HTMLDivElement>(null);
  // mapa je jedna zastávka tabulátoru, mezi ostrovy a kraji se chodí šipkami (audit Astra T-4)
  const svgRef = useRef<SVGSVGElement>(null);
  useRoving(svgRef, '.hs-island, .hs-region');
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  useEffect(() => {
    const el = scrollRef.current;
    if (el && narrow) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.5;
  }, [narrow, mounted]);

  const chapterById = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);
  const byId = useMemo(() => new Map(islands.map((i) => [i.id, i])), [islands]);
  const shapes = useMemo(
    () =>
      mounted
        ? new Map(islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours })]))
        : new Map<string, IslandShape>(),
    [islands, mounted],
  );
  const names = useMemo(() => (mounted ? placeNames(islands, shapes, regions, locale) : new Map<string, { x: number; y: number }>()), [islands, shapes, regions, locale, mounted]);
  // moře mělčích ostrovů přes moře hlubších, aby se linky sousedů nekřížily
  const seaOrder = useMemo(() => [...islands].sort((a, b) => b.depth - a.depth || Number(b.myth) - Number(a.myth)), [islands]);
  const geo = useMemo(() => islands.map((i) => ({ id: i.id, x: i.x, y: i.y, r: i.r, arch: i.arch })), [islands]);

  // maják Světa dne a bóje nově zmapovaných světů (místo počítá sea-chart.ts stejně jako na Moři)
  const beacon = useMemo(() => {
    const isl = featuredId ? geo.find((g) => g.id === featuredId) : undefined;
    if (!isl) return null;
    const harbours = (byId.get(isl.id)?.harbours ?? []).map((angle) => ({ angle }) as Harbour);
    return beaconSpot(isl, geo, harbours);
  }, [featuredId, geo, byId]);
  const buoys = useMemo(
    () =>
      newIds
        .map((id) => {
          const isl = geo.find((g) => g.id === id);
          if (!isl) return null;
          const harbours = (byId.get(id)?.harbours ?? []).map((angle) => ({ angle }) as Harbour);
          // místo vybere buoySpot jako na Moři, ale bóje stojí těsně u břehu, aby bylo jasné, ke kterému ostrovu patří
          const spot = buoySpot(isl, geo, harbours, beacon && beacon.id === id ? beacon.angle : null);
          const pull = 16;
          return { id, angle: spot.angle, x: spot.x - Math.cos(spot.angle) * pull, y: spot.y - Math.sin(spot.angle) * pull };
        })
        .filter((b): b is { id: string; x: number; y: number; angle: number } => Boolean(b)),
    [newIds, geo, byId, beacon],
  );
  const notes = useMemo(
    () => (mounted ? notesFor(byId, names, regions, [...buoys.map((b) => [b.x, b.y] as [number, number]), ...(beacon ? [[beacon.x, beacon.y] as [number, number]] : [])], locale) : []),
    [byId, names, regions, buoys, beacon, locale, mounted],
  );

  const voyageId = shownVoyage ?? dailyVoyage ?? null;
  const voyage = voyages.find((v) => v.id === voyageId) ?? null;

  const active = picked ?? hovered;
  const activeIsland = active ? byId.get(active) : undefined;
  // ostrovy, které zůstanou rozsvícené: vybraný a jeho příbuzní · kraj · putování pod kurzorem
  const focus = useMemo(() => {
    if (activeIsland) return new Set([activeIsland.id, ...activeIsland.kin]);
    if (litRegion) return new Set(islands.filter((i) => i.chapterId === litRegion).map((i) => i.id));
    if (shownVoyage && voyage) return new Set(voyage.stops);
    return null;
  }, [activeIsland, litRegion, islands, shownVoyage, voyage]);
  const dim = (id: string) => (focus ? !focus.has(id) : false);

  /* ---------- loď po plavbě ---------- */
  useEffect(() => {
    const ship = shipRef.current;
    const turn = turnRef.current;
    const wake = wakeRef.current;
    if (!ship || !turn || !voyage) return undefined;
    const legs = legRefs.current.slice(0, voyage.d.length).filter((p): p is SVGPathElement => Boolean(p));
    if (!legs.length) return undefined;
    const lengths = legs.map((p) => p.getTotalLength());
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const label = shipLabelRef.current;
    const place = (x: number, y: number, right: boolean) => {
      ship.setAttribute('transform', `translate(${fx(x - 12)} ${fx(y - 15.5)}) scale(1.35)`);
      if (label) label.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
      turn.classList.toggle('is-right', right);
    };
    const start = legs[0].getPointAtLength(0);
    place(start.x, start.y, legs[0].getPointAtLength(Math.min(lengths[0], 6)).x > start.x);
    setMoored(voyage.stops[0]);
    if (still) return () => setMoored(null);

    let raf = 0;
    let leg = 0;
    let s = 0;
    let wait = 900;
    let last = performance.now();
    let onScreen = true;
    let right = false;
    const trail: Array<[number, number]> = [];
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    });
    io.observe(ship.ownerSVGElement ?? ship);
    function step(now: number) {
      raf = 0;
      if (!onScreen) return;
      const dt = Math.min(64, now - last);
      last = now;
      if (!document.hidden) {
        if (wait > 0) {
          wait -= dt;
          if (trail.length) trail.shift();
        } else {
          s += (SPEED * dt) / 1000;
          if (s >= lengths[leg]) {
            s = 0;
            leg += 1;
            if (leg >= legs.length) {
              // konec plavby: znovu od prvního přístavu
              leg = 0;
              trail.length = 0;
              wait = 3200;
              const p0 = legs[0].getPointAtLength(0);
              place(p0.x, p0.y, legs[0].getPointAtLength(6).x > p0.x);
              setMoored(voyage!.stops[0]);
              raf = requestAnimationFrame(step);
              return;
            }
            wait = MOOR_MS;
            setMoored(voyage!.stops[leg]);
          } else if (s > 4 && wait <= 0) setMoored(null);
          const p = legs[leg].getPointAtLength(s);
          const q = legs[leg].getPointAtLength(Math.min(lengths[leg], s + 3));
          if (Math.abs(q.x - p.x) > 0.4) right = q.x > p.x;
          place(p.x, p.y, right);
          trail.push([p.x, p.y]);
          if (trail.length > 46) trail.shift();
        }
        if (wake) wake.setAttribute('d', trail.length > 1 ? `M${trail.map((p) => `${fx(p[0])} ${fx(p[1])}`).join('L')}` : 'M0 0');
      }
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      setMoored(null);
      if (wake) wake.setAttribute('d', 'M0 0');
    };
  }, [voyage, mounted]);

  /* ---------- vynoření při první návštěvě v relaci (třídu `hs-intro` dává skript v index.astro) ---------- */
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('hs-intro')) return undefined;
    const done = () => {
      root.classList.remove('hs-intro');
      try {
        sessionStorage.setItem('hbw_home_sea', '1');
      } catch {
        /* soukromé okno */
      }
    };
    const timer = window.setTimeout(done, 4600);
    const skip = () => done();
    rootRef.current?.addEventListener('pointerdown', skip, { once: true });
    return () => window.clearTimeout(timer);
  }, []);

  /* ---------- lucerna u kurzoru ---------- */
  const lamp = useRef(0);
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (lamp.current) return;
    lamp.current = requestAnimationFrame(() => {
      lamp.current = 0;
      el.style.setProperty('--mx', `${x}px`);
      el.style.setProperty('--my', `${y}px`);
    });
  };

  // klepnutí mimo ostrov zavře kartu na dotyku
  useEffect(() => {
    if (!picked) return undefined;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('[data-island], .hs-card')) setPicked(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [picked]);

  // jméno z karty přeletí do nadpisu stránky světa (view-transition.css); po návratu zpět se jméno uvolní
  const flyName = () => {
    const name = rootRef.current?.querySelector<HTMLElement>('.hs-card__name');
    if (name) name.style.viewTransitionName = 'hbw-world-title';
  };
  useEffect(() => {
    const clear = () => rootRef.current?.querySelectorAll<HTMLElement>('.hs-card__name').forEach((n) => (n.style.viewTransitionName = ''));
    window.addEventListener('pageshow', clear);
    return () => window.removeEventListener('pageshow', clear);
  }, []);

  const enter = (id: string) => {
    if (touchRef.current) return;
    setHovered(id);
    setNotesGone(true);
  };

  const card = activeIsland ? (() => {
    const shape = shapes.get(activeIsland.id)!;
    const ch = chapterById.get(activeIsland.chapterId);
    const reach = (activeIsland.arch ? activeIsland.r * 1.32 : activeIsland.r) + depthReach(activeIsland.depth, activeIsland.myth);
    // Karta stojí tam, kde nezakryje příbuzné ani okraj mapy: zkusí vpravo, vlevo, pod a nad ostrovem.
    const W = 360;
    const H = 190;
    const gap = 14;
    const kinIsl = activeIsland.kin.map((id) => byId.get(id)).filter((i): i is HomeSeaIsland => Boolean(i));
    const cx = activeIsland.x;
    const cy = activeIsland.y;
    const options: Array<{ side: string; box: [number, number, number, number] }> = [
      { side: 'right', box: [cx + reach + gap, cy - H / 2, cx + reach + gap + W, cy + H / 2] },
      { side: 'left', box: [cx - reach - gap - W, cy - H / 2, cx - reach - gap, cy + H / 2] },
      { side: 'below', box: [cx - W / 2, Math.max(shape.foot + NAME * 1.6, cy + reach) + gap, cx + W / 2, Math.max(shape.foot + NAME * 1.6, cy + reach) + gap + H] },
      { side: 'above', box: [cx - W / 2, cy - reach - gap - H, cx + W / 2, cy - reach - gap] },
    ];
    const overlap = (b: [number, number, number, number], x: number, y: number, rr: number) =>
      Math.max(0, Math.min(b[2], x + rr) - Math.max(b[0], x - rr)) * Math.max(0, Math.min(b[3], y + rr) - Math.max(b[1], y - rr));
    const score = (b: [number, number, number, number]) => {
      let sc = 0;
      for (const k of kinIsl) sc += overlap(b, k.x, k.y, k.r * 1.2 + 20) * 3;
      sc += Math.max(0, VB.x + 10 - b[0]) * H * 4 + Math.max(0, b[2] - (VB.x + VB.w - 10)) * H * 4;
      sc += Math.max(0, VB.y + 6 - b[1]) * W * 4 + Math.max(0, b[3] - (VB.y + VB.h - 6)) * W * 4;
      return sc;
    };
    const best = options.reduce((a, o) => (score(o.box) < score(a.box) ? o : a));
    const left = best.box[0];
    const top = best.box[1];
    const kin = kinIsl;
    return (
      <div
        className={`hs-card is-${best.side}`}
        style={{ left: pct(left, 'x'), top: pct(top, 'y'), width: `${((W / VB.w) * 100).toFixed(2)}%`, ...hue(ch?.accent) }}
        role="status"
      >
        <p className="hs-card__kick">
          {[ch ? t(ch.short ?? ch.title, locale) : '', t(activeIsland.genre, locale)].filter(Boolean).join(' · ')}
          {newIds.includes(activeIsland.id) ? <span className="hs-card__new">{locale === 'cs' ? 'Nově zmapováno' : 'Newly charted'}</span> : null}
          {featuredId === activeIsland.id ? <span className="hs-card__new">{locale === 'cs' ? 'Svět dne' : 'World of the day'}</span> : null}
        </p>
        <p className="hs-card__name">{t(activeIsland.title, locale)}</p>
        <p className="hs-card__core">{t(activeIsland.core, locale)}</p>
        {kin.length ? (
          <p className="hs-card__kin">
            <span>{locale === 'cs' ? 'Nejbližší příbuzní' : 'Closest kin'}</span> {joinList(kin.map((k) => t(k.title, locale)), locale)}
          </p>
        ) : null}
        <a className="hs-card__go" href={withBase(base, worldPath(activeIsland.id))} onClick={flyName}>
          {locale === 'cs' ? 'Prozkoumat svět' : 'Explore the world'}
        </a>
      </div>
    );
  })() : null;

  const kinLines = activeIsland
    ? activeIsland.kin
        .map((id) => byId.get(id))
        .filter((i): i is HomeSeaIsland => Boolean(i))
        .map((k) => {
          const a = Math.atan2(k.y - activeIsland.y, k.x - activeIsland.x);
          const ra = (activeIsland.arch ? activeIsland.r * 1.3 : activeIsland.r) + 4;
          const rb = (k.arch ? k.r * 1.3 : k.r) + 4;
          return { id: k.id, x1: activeIsland.x + Math.cos(a) * ra, y1: activeIsland.y + Math.sin(a) * ra, x2: k.x - Math.cos(a) * rb, y2: k.y - Math.sin(a) * rb };
        })
    : [];

  const lantern = beacon ? { x: beacon.x, y: beacon.y - TOWER * 0.72 } : null;
  // Štítky u značek (Svět dne, Nově zmapováno): vedle značky, na straně, kde nepřekryjí jméno ani ostrov.
  const regionBoxes = regions.map((r) => {
    const lines = locale === 'cs' ? r.linesCs : r.linesEn;
    const w = Math.max(...lines.map((l) => l.length)) * REGION * 0.86;
    const h = lines.length * REGION * 1.25;
    return [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2] as const;
  });
  const taken: Array<[number, number, number, number]> = [];
  const sideLabel = (x: number, y: number, text: string, gap: number, preferRight: boolean) => {
    const w = text.length * 13.5 * 0.48;
    const box = (x0: number, yy: number): [number, number, number, number] => [x0, yy - 11, x0 + w, yy + 3];
    const area = (a: readonly number[], b: readonly number[]) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    // čím víc štítek něco překrývá, tím hůř: jména a štítky nejvíc, pak kraje a ostrovy, okraj mapy vůbec
    const cost = (b: [number, number, number, number]) => {
      let c = 0;
      for (const i of islands) {
        const n = names.get(i.id);
        if (n) {
          const nw = t(i.title, locale).length * NAME * 0.25;
          c += area(b, [n.x - nw, n.y - NAME, n.x + nw, n.y + 3]) * 6;
        }
        const rr = i.r * (i.arch ? 1.3 : 1);
        c += area(b, [i.x - rr, i.y - rr, i.x + rr, i.y + rr]) * 2;
      }
      for (const o of regionBoxes) c += area(b, o) * 3;
      for (const o of taken) c += area(b, o) * 6;
      c += (Math.max(0, VB.x + 6 - b[0]) + Math.max(0, b[2] - (VB.x + VB.w - 6))) * 2000;
      return c;
    };
    const opts = [
      { x: x + gap, y, anchor: 'start' as const, b: box(x + gap, y), pref: preferRight ? 0 : 1 },
      { x: x - gap, y, anchor: 'end' as const, b: box(x - gap - w, y), pref: preferRight ? 1 : 0 },
      { x: x + gap - 4, y: y - 14, anchor: 'start' as const, b: box(x + gap - 4, y - 14), pref: 2 },
      { x: x - gap + 4, y: y - 14, anchor: 'end' as const, b: box(x - gap + 4 - w, y - 14), pref: 2 },
      { x: x + gap - 4, y: y + 14, anchor: 'start' as const, b: box(x + gap - 4, y + 14), pref: 3 },
      { x: x - gap + 4, y: y + 14, anchor: 'end' as const, b: box(x - gap + 4 - w, y + 14), pref: 3 },
      { x, y: y - gap - 6, anchor: 'middle' as const, b: box(x - w / 2, y - gap - 6), pref: 4 },
      { x, y: y + gap + 12, anchor: 'middle' as const, b: box(x - w / 2, y + gap + 12), pref: 4 },
    ];
    const pick = opts.reduce((a, o) => (cost(o.b) + o.pref < cost(a.b) + a.pref ? o : a));
    taken.push(pick.b);
    return { x: pick.x, y: pick.y, anchor: pick.anchor, text };
  };
  const todayLabel = mounted && beacon ? sideLabel(beacon.x, beacon.y - TOWER * 0.42, locale === 'cs' ? 'Svět dne' : 'World of the day', 11, Math.cos(beacon.angle) >= 0) : null;
  const buoyLabels = mounted
    ? new Map(buoys.map((b) => [b.id, sideLabel(b.x, b.y + 4, locale === 'cs' ? 'Nově zmapováno' : 'Newly charted', 13, Math.cos(b.angle) >= 0)]))
    : new Map<string, ReturnType<typeof sideLabel>>();
  const featured = featuredId ? byId.get(featuredId) : undefined;
  const chartingHue = charting ? chapterById.get(charting.chapterId)?.accent : undefined;

  return (
    <div
      ref={rootRef}
      className={`hs${focus ? ' has-focus' : ''}${notesGone ? ' notes-gone' : ''}`}
      onPointerMove={onMove}
      onPointerDown={(e) => {
        touchRef.current = e.pointerType !== 'mouse';
      }}
      onPointerLeave={() => setHovered(null)}
    >
      <div className="hs-scroll" ref={scrollRef}>
      <div className="hs-stage" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
        {mounted ? <Waves waves={waves} /> : null}
        <svg
          ref={svgRef}
          className="hs-svg"
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          role="group"
          aria-label={locale === 'cs' ? 'Moře světů: každý ostrov je jeden herní svět, čím jsou si světy příbuznější, tím blíž leží, a kraje jsou archetypy. Mezi ostrovy se chodí šipkami.' : 'Sea of Worlds: every island is one game world, close kin lie together and regions are archetypes. Use the arrow keys to move between islands.'}
        >
          <defs>
            {/* plocha moře pod ostrovy kopíruje měsíční svit pozadí (.hs-stage), aby vnitřky linek hloubky
                nebyly v tmavém motivu černé díry (2026-12-15, majitel) */}
            <radialGradient
              id="hs-sea-grad"
              gradientUnits="userSpaceOnUse"
              cx={VB.x + 0.42 * VB.w}
              cy={VB.y + 0.55 * VB.h}
              r={0.62 * VB.w}
              gradientTransform={`translate(${VB.x + 0.42 * VB.w} ${VB.y + 0.55 * VB.h}) scale(1 ${((0.64 * VB.h) / (0.62 * VB.w)).toFixed(4)}) translate(${-(VB.x + 0.42 * VB.w)} ${-(VB.y + 0.55 * VB.h)})`}
            >
              <stop offset="0" className="hs-sea-stop hs-sea-stop--0" />
              <stop offset="0.55" className="hs-sea-stop hs-sea-stop--1" />
              <stop offset="1" className="hs-sea-stop hs-sea-stop--2" />
            </radialGradient>
            {/* loxodromy se od růžice ztrácejí do noci, aby síť nekončila tvrdě na okraji výřezu */}
            <radialGradient id="hs-rhumb-grad" gradientUnits="userSpaceOnUse" cx={rose[0]} cy={rose[1]} r="1250">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.6" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id="hs-rhumb-fade" maskUnits="userSpaceOnUse" x={VB.x} y={VB.y} width={VB.w} height={VB.h}>
              <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} fill="url(#hs-rhumb-grad)" />
            </mask>
          </defs>
          {mounted ? (
          <>
          <Rhumbs rose={rose} />
          <Rose at={rose} />

          {/* linky hloubky (paměť světa) a tečkovaná linka mýtického času */}
          <g className="hs-seas" aria-hidden="true">
            {seaOrder.map((i) => {
              const sh = shapes.get(i.id)!;
              if (!sh.depths.length && !sh.myth) return null;
              return (
                <g key={i.id} className={`hs-sea-of${dim(i.id) ? ' is-dim' : ''}`} style={{ ...hue(chapterById.get(i.chapterId)?.accent), '--d': `${(Math.hypot(i.x - 800, i.y - 500) / 900).toFixed(2)}s` } as CSSProperties}>
                  {sh.myth ? <path d={sh.myth} className="hs-water hs-water--myth" /> : null}
                  {sh.depths
                    .map((d, k) => <path key={k} d={d} className="hs-water" style={{ '--k': k } as CSSProperties} />)
                    .reverse()}
                </g>
              );
            })}
          </g>

          {/* ostrov, který právě mapujeme: obrys v mlze */}
          {charting ? (
            <g className="hs-charting" style={hue(chartingHue)} aria-hidden="true">
              <path d={charting.coast} className="hs-charting__coast" />
              <text x={charting.x} y={charting.foot + NAME * 1.3} className="hs-charting__label">
                {locale === 'cs' ? 'Právě mapujeme' : 'Being charted'}
              </text>
            </g>
          ) : null}

          {/* trasa plavby a brázda lodi */}
          {voyage ? (
            <g className={`hs-route${shownVoyage ? ' is-shown' : ''}`} aria-hidden="true" key={voyage.id}>
              {voyage.d.map((d, k) => (
                <path
                  key={k}
                  ref={(el) => {
                    legRefs.current[k] = el;
                  }}
                  d={d}
                />
              ))}
            </g>
          ) : null}

          {/* ostrovy: odkaz na stránku světa (funguje i bez skriptu) */}
          <g className="hs-islands">
            {islands.map((i) => {
              const sh = shapes.get(i.id)!;
              const delay = `${(Math.hypot(i.x - 800, i.y - 500) / 900).toFixed(2)}s`;
              return (
                <a
                  key={i.id}
                  href={withBase(base, worldPath(i.id))}
                  className={`hs-island${dim(i.id) ? ' is-dim' : ''}${active === i.id ? ' is-active' : ''}${moored === i.id ? ' is-moored' : ''}`}
                  style={{ ...hue(chapterById.get(i.chapterId)?.accent), '--d': delay } as CSSProperties}
                  data-island={i.id}
                  aria-label={t(i.title, locale)}
                  onPointerEnter={() => enter(i.id)}
                  onPointerLeave={() => !touchRef.current && setHovered(null)}
                  onFocus={() => setHovered(i.id)}
                  onBlur={() => setHovered(null)}
                  onClick={(e) => {
                    // na dotyku první klepnutí ukáže kartu, druhé otevře svět
                    if (touchRef.current && picked !== i.id) {
                      e.preventDefault();
                      setPicked(i.id);
                      setNotesGone(true);
                      return;
                    }
                    flyName();
                  }}
                >
                  <path d={sh.coast} className="hs-cast" transform="translate(5 7)" />
                  <path d={sh.coast} className="hs-glow" />
                  <path d={sh.coast} className="hs-land" pathLength={1} />
                  <circle cx={i.x} cy={i.y} r={(i.arch ? i.r * 1.35 : i.r * 1.05) + 8} className="hs-hit" />
                </a>
              );
            })}
          </g>

          {/* linky k nejbližším příbuzným vybraného ostrova */}
          {kinLines.length ? (
            <g className="hs-kin" aria-hidden="true" key={active ?? ''}>
              {kinLines.map((l) => (
                <line key={l.id} x1={fx(l.x1)} y1={fx(l.y1)} x2={fx(l.x2)} y2={fx(l.y2)} pathLength={1} />
              ))}
            </g>
          ) : null}

          {/* kraje = archetypy (písmo krajů jako na Moři) */}
          <g className="hs-regions">
            {regions.map((r) => {
              const lines = locale === 'cs' ? r.linesCs : r.linesEn;
              const ch = chapterById.get(r.id);
              // jméno kraje celé uvnitř výřezu (audit Fable T-8: na telefonu větším písmem přetékalo okraj mapy);
              // odhad šířky pro Cinzel 30 px s prostrkáním 0,2 em
              const half = (Math.max(...lines.map((l) => l.length)) * 25) / 2 + 10;
              const rx = Math.min(Math.max(r.x, VB.x + half), VB.x + VB.w - half);
              return (
                <a
                  key={r.id}
                  href={`#rejstrik-${r.id}`}
                  className={`hs-region${litRegion === r.id ? ' is-lit' : ''}${litRegion && litRegion !== r.id ? ' is-dim' : ''}${activeIsland ? ' is-quiet' : ''}`}
                  style={hue(ch?.accent)}
                  aria-label={lines.join(' ')}
                  onPointerEnter={() => !touchRef.current && setLitRegion(r.id)}
                  onPointerLeave={() => setLitRegion(null)}
                  onFocus={() => setLitRegion(r.id)}
                  onBlur={() => setLitRegion(null)}
                >
                  <text x={rx} y={r.y - ((lines.length - 1) * REGION * 1.25) / 2 + REGION * 0.36}>
                    {lines.map((l, k) => (
                      <tspan key={k} x={rx} dy={k === 0 ? 0 : REGION * 1.25}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                </a>
              );
            })}
          </g>

          {/* jména ostrovů */}
          <g className="hs-names" aria-hidden="true">
            {islands.map((i) => {
              const n = names.get(i.id)!;
              const strong = active === i.id || moored === i.id || (activeIsland?.kin.includes(i.id) ?? false) || featuredId === i.id;
              return (
                <text
                  key={i.id}
                  x={n.x}
                  y={n.y}
                  className={`hs-name${dim(i.id) ? ' is-dim' : ''}${strong ? ' is-strong' : ''}${moored === i.id ? ' is-moored' : ''}${featuredId === i.id ? ' is-today' : ''}`}
                  style={{ ...hue(chapterById.get(i.chapterId)?.accent), '--d': `${(Math.hypot(i.x - 800, i.y - 500) / 900 + 0.5).toFixed(2)}s` } as CSSProperties}
                >
                  {t(i.title, locale)}
                </text>
              );
            })}
          </g>

          {/* maják Světa dne */}
          {beacon && featured ? (
            <g className="hs-today">
              <Lighthouse x={beacon.x} y={beacon.y} h={TOWER} />
              {todayLabel ? (
                <text x={fx(todayLabel.x)} y={fx(todayLabel.y)} style={{ textAnchor: todayLabel.anchor }} className="hs-today__label">
                  {todayLabel.text}
                </text>
              ) : null}
            </g>
          ) : null}

          {/* poznámky kartografa: jak mapě rozumět */}
          <g className="hs-notes" aria-hidden="true">
            {notes.map((n) => (
              <g key={n.key} className={`hs-note hs-note--${n.key}`}>
                <path d={`M${n.from[0]} ${n.from[1]}Q${fx((n.from[0] + n.to[0]) / 2 + (n.to[1] - n.from[1]) * 0.18)} ${fx((n.from[1] + n.to[1]) / 2 - (n.to[0] - n.from[0]) * 0.18)} ${n.to[0]} ${n.to[1]}`} className="hs-note__lead" />
                <circle cx={n.to[0]} cy={n.to[1]} r={2} className="hs-note__dot" />
                <text x={n.x} y={n.y} style={{ textAnchor: n.anchor }} className="hs-note__text">
                  {(locale === 'cs' ? n.text.cs : n.text.en).split('\n').map((line, k) => (
                    <tspan key={k} x={n.x} dy={k === 0 ? 0 : 20}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            ))}
          </g>
          </>
          ) : null}
        </svg>

        {/* loď, brázda a bóje ve vlastní vrstvě: pohyb nepřekresluje mapu pod nimi */}
        <svg className="hs-layer hs-fly" viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} aria-hidden="true">
          <path ref={wakeRef} className="hs-wake" d="M0 0" />
          {/* bóje u nově zmapovaných světů */}
          {buoys.map((b) => (
            <g key={b.id} className="hs-buoy" aria-hidden="true">
              <circle cx={fx(b.x)} cy={fx(b.y)} r={9} className="hs-buoy__ring" />
              <circle cx={fx(b.x)} cy={fx(b.y)} r={3.6} className="hs-buoy__dot" />
              <path d={`M${fx(b.x)} ${fx(b.y - 3.6)}V${fx(b.y - 13)}`} className="hs-buoy__mast" />
              {buoyLabels.get(b.id) ? (
                <text x={fx(buoyLabels.get(b.id)!.x)} y={fx(buoyLabels.get(b.id)!.y)} style={{ textAnchor: buoyLabels.get(b.id)!.anchor }} className="hs-buoy__label">
                  {buoyLabels.get(b.id)!.text}
                </text>
              ) : null}
            </g>
          ))}

          {/* loď */}
          <g ref={shipRef} className={`hs-ship${voyage ? '' : ' is-off'}`} aria-hidden="true" transform="translate(-100 -100)">
            <g ref={turnRef} className="hs-ship__turn">
              <g className="hs-ship__bob">
                <Ship />
              </g>
            </g>
          </g>

          {/* Putování dne pluje s lodí jako štítek pod ní (2026-12-15 večer, majitel: věta o lodi patří k lodi); zůstává i
              v přístavu (majitel 2026-12-15 v noci) */}
          {dailyVoyageName && voyage && voyage.id === dailyVoyage ? (
            <g ref={shipLabelRef} className="hs-ship-label" transform="translate(-100 -100)">
              <a href={withBase(base, `/putovani/${voyage.slug}/`)} tabIndex={-1}>
                <text x={0} y={34} className="hs-ship-label__text">
                  {uiT('home2.shipLabel', locale).replace('{trail}', dailyVoyageName)}
                </text>
              </a>
            </g>
          ) : null}

          {/* jméno ostrova, ve kterém loď kotví, leží nad lodí */}
          {moored && names.get(moored) ? (
            <text x={names.get(moored)!.x} y={names.get(moored)!.y} className="hs-name is-strong is-moored hs-name--top">
              {t(byId.get(moored)!.title, locale)}
            </text>
          ) : null}
        </svg>
        {/* paprsek majáku a lucerna: vrstvy HTML, které se jen otáčejí a posouvají (skladatel, bez překreslení SVG) */}
        {lantern ? <div className="hs-beam" style={{ left: pct(lantern.x, 'x'), top: pct(lantern.y, 'y') }} aria-hidden="true" /> : null}
        <div className="hs-lamp" aria-hidden="true" />
        {go ? (
          <a className="hs-go" href={go.href} style={{ left: `max(${pct(rose[0], 'x')}, 7.5rem)`, top: pct(rose[1] + 78, 'y') }}>
            {go.label}
          </a>
        ) : null}
        {card && !narrow ? card : null}
      </div>
      </div>
      {/* telefon: poznámky kartografa by byly drobné, tak jedna věta pod mapou (po klepnutí ji vystřídá karta) */}
      {card && narrow ? card : (
      <p className="hs-hint">
        {locale === 'cs'
          ? 'Každý ostrov je jeden herní svět. Čím jsou si světy příbuznější, tím blíž leží. Mapu posuneš do stran, klepnutím na ostrov se o něm dozvíš víc.'
          : 'Every island is one game world. The more closely two worlds are related, the nearer they lie. Swipe the map sideways and tap an island to learn more.'}
      </p>
      )}
    </div>
  );
}

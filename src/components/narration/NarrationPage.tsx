import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useRoving } from '../../lib/use-roving';
import ViewLead from '../i18n/ViewLead';
import { NightChapter } from '../i18n/NightChapter';
import { joinList } from '../../lib/list-join';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT, worldCountLabel, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { featuredWorldIndex } from '../../lib/calendar';
import { dayList } from '../../lib/narr-day';
import { RingGlyph, ShareGlyph, SignatureGlyph } from './glyphs';
import { archetypePoetics, atlasShares, overRings } from '../../lib/archetype-poetics';
import NarrSheet from './NarrSheet';
import PoeticsCompass from './PoeticsCompass';
import type { TrailImage } from '../../lib/trail-images';
import '../../styles/narration.css';
import { zPrep } from '../../lib/cz-prep';
import { safeHash } from '../../lib/safe-hash';
import { worldPath } from '../../lib/paths';

export type NarrPageFamily = {
  id: string;
  short: LocalizedString;
  label: LocalizedString;
  kin: LocalizedString;
  question: LocalizedString;
  desc: LocalizedString;
  own: boolean;
};
export type NarrPageTechnique = {
  id: string;
  family: string;
  label: LocalizedString;
  desc: LocalizedString;
  trail?: { slug: string; label: LocalizedString };
};
export type NarrPageTool = {
  world: string;
  index: number;
  technique: string;
  /** Kruh (nebo skupina mimo kruhy), do kterého nástroj patří. */
  ring: string;
  mode?: 'V' | 'I' | 'E';
  also?: string;
  title: string;
  aside?: string;
  /** První věta odstavce kroniky. */
  lead: string;
  /** Celý odstavec; prázdný u nástrojů, jejichž text se stáhne až při rozbalení. */
  text: string;
};
export type NarrPageWorld = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  accent: { light: string; dark: string };
  anchor: string;
  counts: number[];
};
export type NarrPageChapter = { id: string; title: LocalizedString; short?: LocalizedString };

export type NarrInsight =
  | { kind: 'home'; chapter: string; c: number; n: number }
  | { kind: 'spread'; k: number; total: number }
  | { kind: 'emergent'; c: number; n: number }
  | { kind: 'partner'; technique: string; c: number };
export type NarrTechFacts = { insights: NarrInsight[]; far: { a: string; b: string } | null };

type Props = {
  base: string;
  /** Šest kruhů od slova k hráči. */
  rings: NarrPageFamily[];
  /** Skupina mimo kruhy (vlastnosti světa). */
  outside: NarrPageFamily;
  techniques: NarrPageTechnique[];
  tools: NarrPageTool[];
  worlds: NarrPageWorld[];
  chapters: NarrPageChapter[];
  /** Věty z dat a nejvzdálenější dvojice u každého způsobu. */
  facts: Record<string, NarrTechFacts>;
  /** Ukázka u každého způsobu (`svět:pořadí`), na stránce rozbalená. */
  samples: Record<string, string>;
  /** Nástroj dne v den sestavení (pořadí v `dayList`); prohlížeč přepočítá dnešek. */
  dayIndex: number;
  /** Viněty kruhů (id kruhu → obrázek), jen kruhy, které obrázek mají. */
  ringImages?: Record<string, TrailImage>;
  /** Stránka kruhu (id kruhu), nebo rozcestník (null). Od 2026-12-18 má každý kruh vlastní stránku. */
  ring?: string | null;
  /** Adresy stránek kruhů (id kruhu → slug, např. cin → cin-a-pravidla). */
  ringSlugs: Record<string, string>;
};

type Sort = 'archetype' | 'alpha' | number;
type Mode = 'V' | 'I' | 'E';
const MODES: Mode[] = ['V', 'I', 'E'];
/** Režim v adrese (?rezim=) */
const MODE_SLUG: Record<Mode, string> = { V: 'vlozeno', I: 'inscenovano', E: 'vznika' };

const hue = (accent: { light: string; dark: string }) =>
  ({ '--nv-hue-l': accent.light, '--nv-hue-d': accent.dark }) as CSSProperties;

function plural(n: number, locale: Locale, one: string, few: string, many: string): string {
  const key = locale === 'en' ? (n === 1 ? one : many) : n === 1 ? one : n >= 2 && n <= 4 ? few : many;
  return `${n} ${uiT(`narrPage.${key}`, locale)}`;
}
const toolsLabel = (n: number, locale: Locale) => plural(n, locale, 'toolOne', 'toolFew', 'toolMany');
const techLabel = (n: number, locale: Locale) => plural(n, locale, 'techOne', 'techFew', 'techMany');
const ringLabel = (n: number, locale: Locale) => plural(n, locale, 'ringOne', 'ringFew', 'ringMany');
/** „z“ nebo „ze“ před číslovkou (ze dvou, ze sedmi, ze sedmnácti). */
// z / ze před číslem: sdílené pravidlo celého webu (cz-prep.ts)

const SPECTRUM_ID = 'od-slova-k-hraci';
const RINGS_ID = 'kruhy';
/** Telefon: kolik chvil, které nikdo nenapsal, ukázat napoprvé. */
const MOMENTS_FIRST = 3;
const WORLDS_ID = 'svety';
const ARCH_ID = 'archetypy';
const PHONE_QUERY = '(max-width: 720px)';
const toolId = (tool: { world: string; index: number }) => `n-${tool.world}-${tool.index}`;
const toolKey = (tool: { world: string; index: number }) => `${tool.world}:${tool.index}`;
const fill = (s: string, values: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');

/* ---------- geometrie mapy kruhů ---------- */
const W = 1000;
const CX = 500;
const CY = 508;
const R0 = 92;
const BAND = 68;
const rIn = (k: number) => R0 + k * BAND;
const rOut = (k: number) => rIn(k) + BAND;
const pt = (r: number, a: number) => [CX + r * Math.cos(a), CY - r * Math.sin(a)] as const;
const f1 = (n: number) => Math.round(n * 10) / 10;
/** Horní půlkruh poloměru r zleva doprava (pro popisek po oblouku). */
const arcPath = (r: number) => `M ${f1(CX - r)} ${CY} A ${r} ${r} 0 0 1 ${f1(CX + r)} ${CY}`;
/** Půlmezikruží kruhu k (plocha pro najetí a podklad). */
const bandPath = (k: number) => {
  const a = rOut(k);
  const b = rIn(k);
  return `M ${CX - a} ${CY} A ${a} ${a} 0 0 1 ${CX + a} ${CY} L ${CX + b} ${CY} A ${b} ${b} 0 0 0 ${CX - b} ${CY} Z`;
};

type Placed = { tool: NarrPageTool; x: number; y: number; rot: number };
type Tick = { x1: number; y1: number; x2: number; y2: number };

/**
 * Čtverečky nástrojů po oblouku kruhu: shluky po způsobech, uprostřed nahoře. Mezi způsoby je mezera
 * a v ní radiální ryska přes pás (2026-11-28: samotná mezera vypadala jako chybějící čtvereček).
 */
function placeRing(list: NarrPageTool[], k: number): { tools: Placed[]; ticks: Tick[] } {
  const r = rOut(k) - 15;
  const groups = list.reduce((n, tool, i) => n + (i > 0 && tool.technique !== list[i - 1].technique ? 1 : 0), 0);
  let step = 11.5;
  const gap = 11;
  const need = (s: number) => list.length * s + groups * gap;
  const room = Math.PI * r * 0.94;
  if (need(step) > room) step = (room - groups * gap) / list.length;
  let a = Math.PI / 2 + need(step) / 2 / r - step / 2 / r;
  const ticks: Tick[] = [];
  const tools = list.map((tool, i) => {
    if (i > 0) {
      const boundary = tool.technique !== list[i - 1].technique;
      const prev = a;
      a -= (step + (boundary ? gap : 0)) / r;
      if (boundary) {
        const mid = (prev + a) / 2;
        const [x1, y1] = pt(r - 8, mid);
        const [x2, y2] = pt(r + 8, mid);
        ticks.push({ x1: f1(x1), y1: f1(y1), x2: f1(x2), y2: f1(y2) });
      }
    }
    const [x, y] = pt(r, a);
    return { tool, x: f1(x), y: f1(y), rot: f1(90 - (a * 180) / Math.PI) };
  });
  return { tools, ticks };
}

/**
 * Hvězdy v nočních kruzích z hraní (2026-12-11, majitel: tři herní kruhy výrazněji): jen po stranách, kam čtverečky
 * nástrojů nedosáhnou, na pevných pseudonáhodných místech (stejně při sestavení i v prohlížeči).
 */
function ringStars(placed: { tools: Placed[] }[], from: number): { x: number; y: number; r: number; o: number }[] {
  let seed = 20261211;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const stars: { x: number; y: number; r: number; o: number }[] = [];
  placed.forEach((ring, k) => {
    if (k < from || !ring.tools.length) return;
    const angles = ring.tools.map(({ x, y }) => Math.atan2(CY - y, x - CX));
    const hi = Math.max(...angles) + 0.09;
    const lo = Math.min(...angles) - 0.09;
    const spans = [
      [0.035, lo],
      [hi, Math.PI - 0.035],
    ];
    for (const [a0, a1] of spans) {
      if (a1 <= a0) continue;
      const mid = rIn(k) + BAND / 2;
      const count = Math.round(((a1 - a0) * mid) / 26);
      for (let i = 0; i < count; i++) {
        const a = a0 + rnd() * (a1 - a0);
        const r = rIn(k) + 9 + rnd() * (BAND - 18);
        const [x, y] = pt(r, a);
        const big = rnd();
        stars.push({ x: f1(x), y: f1(y), r: big > 0.9 ? 1.7 : big > 0.6 ? 1.15 : 0.75, o: f1(0.35 + rnd() * 0.55) });
      }
    }
  });
  return stars;
}

/** Viněta kruhu tuší (jako ilustrace typů v Galerii triád): světlý motiv multiply s tónovou křivkou, tmavý mlhou do ztracena. */
function RingArt({ image }: { image: TrailImage }) {
  return (
    <span className="nv-art" aria-hidden="true">
      <img
        src={image.src}
        alt=""
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className={image.ink ? 'has-ink' : undefined}
        style={
          {
            '--pv-mask': `url("${image.mask}")`,
            ...(image.ink ? { '--pv-mask-ink': `url("${image.ink}")`, '--pv-mask-ink-light': `url("${image.inkLight ?? image.ink}")` } : {}),
          } as CSSProperties
        }
      />
    </span>
  );
}

type Tip = { x: number; y: number; below?: boolean } & ({ kind: 'tool'; tool: NarrPageTool } | { kind: 'ring'; ring: string });

export default function NarrationPage({
  base,
  rings,
  outside,
  techniques,
  tools,
  worlds,
  chapters,
  facts,
  samples,
  dayIndex,
  ringImages = {},
  ring: pageRing = null,
  ringSlugs,
}: Props) {
  const locale = useLocale();
  const isHub = !pageRing;
  const byWorld = useMemo(() => new Map(worlds.map((w) => [w.id, w])), [worlds]);
  const techById = useMemo(() => new Map(techniques.map((x) => [x.id, x])), [techniques]);
  const chapterOrder = useMemo(() => new Map(chapters.map((c, i) => [c.id, i])), [chapters]);
  const ringIndex = useMemo(() => new Map(rings.map((r, i) => [r.id, i])), [rings]);
  const ownFrom = rings.findIndex((f) => f.own);
  const chapterName = (id: string) => {
    const c = chapters.find((x) => x.id === id);
    return c ? t(c.short ?? c.title, locale) : id;
  };
  const ringName = (id: string) => {
    const r = rings.find((x) => x.id === id);
    return r ? t(r.label, locale) : id;
  };
  const techName = (id: string) => t(techById.get(id)?.label ?? { en: id }, locale);
  const worldName = (id: string) => t(byWorld.get(id)?.title ?? { en: id }, locale);

  // Nástroje v pořadí atlasu (archetyp, název světa), aby byl rejstřík v každém způsobu stejně řazený.
  const orderedTools = useMemo(
    () =>
      [...tools].sort((a, b) => {
        const wa = byWorld.get(a.world);
        const wb = byWorld.get(b.world);
        return (
          (chapterOrder.get(wa?.chapterId ?? '') ?? 0) - (chapterOrder.get(wb?.chapterId ?? '') ?? 0) ||
          t(wa?.title ?? { en: '' }, locale).localeCompare(t(wb?.title ?? { en: '' }, locale), locale) ||
          a.index - b.index
        );
      }),
    [tools, byWorld, chapterOrder, locale],
  );

  const familyTools = (familyId: string) => orderedTools.filter((tool) => tool.ring === familyId);
  // Nástroje světa po kruzích (pro čtverečky v tabulce Podpis světů: popisek a odkaz na nástroj).
  const worldRingTools = useMemo(() => {
    const map = new Map<string, NarrPageTool[]>();
    for (const tool of [...tools].sort((a, b) => a.index - b.index)) {
      const key = `${tool.world}|${tool.ring}`;
      map.set(key, [...(map.get(key) ?? []), tool]);
    }
    return map;
  }, [tools]);
  const worldsInFamily = (familyId: string) => new Set(familyTools(familyId).map((x) => x.world)).size;
  const ringToolCount = rings.reduce((n, r) => n + familyTools(r.id).length, 0);

  // celé odstavce nese stránka kruhu (u svých nástrojů) a rozcestník (u vlastností světa)
  const textOf = (tool: NarrPageTool) => tool.text;

  /* ---------- kam vede kotva: stránka kruhu, nebo rozcestník (od 2026-12-18) ---------- */
  const hubPath = '/poetika-svetu/';
  const ringPathOf = (id: string) => `${hubPath}${ringSlugs[id] ?? id}/`;
  /** Kruh, do kterého kotva patří (kruh, způsob nebo nástroj); u ostatních kotev null. */
  const familyOf = (anchor: string): string | null => {
    if (anchor === outside.id || rings.some((r) => r.id === anchor)) return anchor;
    const tech = techById.get(anchor);
    if (tech) return tech.family;
    return tools.find((x) => toolId(x) === anchor)?.ring ?? null;
  };
  /** Leží kotva na této stránce? Stránka kruhu nese svůj kruh, rozcestník všechno ostatní. */
  const isLocal = (anchor: string) => {
    const fam = familyOf(anchor);
    if (pageRing) return fam === pageRing;
    return !fam || fam === outside.id;
  };
  /** Zvýraznění a podoba se nesou mezi stránkami Poetiky. */
  const carry = (keepView = true) => {
    const q = new URLSearchParams();
    if (hlArch) q.set('archetyp', hlArch);
    if (hlMode) q.set('rezim', MODE_SLUG[hlMode]);
    if (keepView && view) q.set('zobrazeni', view);
    const qs = q.toString();
    return qs ? `?${qs}` : '';
  };
  const pathOf = (anchor: string) => {
    const fam = familyOf(anchor);
    if (fam && fam !== outside.id) return anchor === fam ? ringPathOf(fam) : `${ringPathOf(fam)}#${anchor}`;
    return `${hubPath}#${anchor}`;
  };
  /** Odkaz na kotvu: na této stránce jen kotva, jinak celá adresa se zvýrazněním. */
  const hrefOf = (anchor: string) => {
    if (isLocal(anchor)) return `#${anchor}`;
    const [path, hash] = pathOf(anchor).split('#');
    return withBase(base, path) + carry() + (hash ? `#${hash}` : '');
  };
  const hubHref = (anchor = '') => withBase(base, hubPath) + carry(false) + (anchor ? `#${anchor}` : '');

  /* ---------- telefon: sbalené bloky (hraniční nástroje, vlastnosti světa) ---------- */
  const [folds, setFolds] = useState<Set<string>>(new Set());
  const toggleFold = (id: string) =>
    setFolds((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /* ---------- podoba stránky: Obrazy, nebo hustý Rejstřík (druhé kolo rozboru, A1); bez volby počítač Obrazy, telefon Rejstřík ---------- */
  const [view, setViewState] = useState<'obrazy' | 'rejstrik' | null>(null);
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const on = () => setIsPhone(mq.matches);
    on();
    mq.addEventListener('change', on);
    const v = new URLSearchParams(window.location.search).get('zobrazeni');
    if (v === 'obrazy' || v === 'rejstrik') setViewState(v);
    return () => mq.removeEventListener('change', on);
  }, []);
  const indexView = (view ?? (isPhone ? 'rejstrik' : 'obrazy')) === 'rejstrik';
  const setView = (v: 'obrazy' | 'rejstrik') => {
    setViewState(v);
    const url = new URL(window.location.href);
    url.searchParams.set('zobrazeni', v);
    window.history.replaceState(null, '', url);
  };

  /* ---------- telefon: vždy jen jeden rozbalený způsob ---------- */
  const [open, setOpen] = useState<string | null>(null);
  const [restOpen, setRestOpen] = useState<Set<string>>(() => new Set());
  const settleOn = (id: string) =>
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el || !window.matchMedia(PHONE_QUERY).matches) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ block: 'start' });
    });
  const toggleTech = (id: string) => {
    const opening = open !== id;
    setOpen(opening ? id : null);
    if (opening && open) settleOn(id);
  };

  /* ---------- zvýraznit archetyp a režim (druhé kolo rozboru, A2 a A3): ztlumí ostatní, nic neskryje ---------- */
  const [hlArch, setHlArch] = useState<string | null>(null);
  const [hlMode, setHlMode] = useState<Mode | null>(null);
  const filtering = Boolean(hlArch || hlMode);
  const setHighlight = useCallback((arch: string | null, mode: Mode | null) => {
    setHlArch(arch);
    setHlMode(mode);
    const url = new URL(window.location.href);
    if (arch) url.searchParams.set('archetyp', arch);
    else url.searchParams.delete('archetyp');
    if (mode) url.searchParams.set('rezim', MODE_SLUG[mode]);
    else url.searchParams.delete('rezim');
    window.history.replaceState(null, '', url);
  }, []);
  const matches = (tool: NarrPageTool) =>
    (!hlArch || byWorld.get(tool.world)?.chapterId === hlArch) && (!hlMode || tool.mode === hlMode);
  const fade = (tool: NarrPageTool) => (filtering && !matches(tool) ? ' is-faded' : '');
  const modeLabel = (m: Mode) => uiT(`narrPage.mode${m}`, locale);
  const modeHelp = (m: Mode) => uiT(m === 'E' ? 'narrPage.emergentTitle' : `narrPage.mode${m}Help`, locale);
  const alsoHelp = (home: string, other: string) =>
    fill(uiT('narrPage.alsoHelp', locale), { home: ringName(home), other: ringName(other) });
  const modeTag = (m?: string) =>
    m === 'V' || m === 'I' || m === 'E' ? (
      <span className={`nv-tool__tag nv-tool__mode is-${m}`} title={modeHelp(m)}>
        <i aria-hidden="true" />
        {modeLabel(m)}
      </span>
    ) : null;

  /* ---------- list poetiky světa: ?svet=<id> ---------- */
  const [sheet, setSheet] = useState<string | null>(null);
  const openWorld = useCallback((id: string) => {
    setSheet(id);
    const url = new URL(window.location.href);
    url.searchParams.set('svet', id);
    window.history.replaceState(null, '', url);
  }, []);
  const closeSheet = useCallback(() => {
    setSheet(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('svet');
    window.history.replaceState(null, '', url);
  }, []);
  useEffect(() => {
    if (!sheet || !window.matchMedia(PHONE_QUERY).matches) return;
    document.documentElement.classList.add('nv-sheet-open');
    return () => document.documentElement.classList.remove('nv-sheet-open');
  }, [sheet]);

  /** Skok na kruh, způsob nebo nástroj: na telefonu rozbalí způsob, nástroj se rozbalí a dočte. */
  const goTo = useCallback(
    (id: string, behavior: ScrollBehavior = 'auto') => {
      // kruh, způsob nebo nástroj jiného kruhu: na jeho stránku
      if (!isLocal(id)) {
        window.location.assign(hrefOf(id));
        return;
      }
      const tool = tools.find((x) => toolId(x) === id);
      const techId = tool ? tool.technique : techById.has(id) ? id : null;
      if (tool) setRestOpen((cur) => (cur.has(tool.technique) ? cur : new Set(cur).add(tool.technique)));
      if (techId) setOpen(techId);
      if (tool || techId) {
        const url = new URL(window.location.href);
        url.hash = id;
        window.history.replaceState(null, '', url);
      }
      if (window.matchMedia(PHONE_QUERY).matches) setSheet((cur) => (cur ? null : cur));
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = document.getElementById(id);
          if (!el) return;
          const details = el.querySelector('details');
          if (details) details.open = true;
          el.scrollIntoView({ block: tool ? 'center' : 'start', behavior });
          if (tool) {
            el.classList.remove('is-flash');
            void el.offsetWidth;
            el.classList.add('is-flash');
          }
        }),
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tools, techById, pageRing, hlArch, hlMode, view],
  );

  // adresa: ?svet= otevře list světa, kotva na způsob (#postavy-a-rozhovory z karty světa) nebo nástroj (#n-svet-2)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('svet');
    if (id && worlds.some((w) => w.id === id)) setSheet(id);
    const arch = params.get('archetyp');
    const mode = MODES.find((m) => MODE_SLUG[m] === params.get('rezim')) ?? null;
    if ((arch && chapters.some((c) => c.id === arch)) || mode) {
      setHlArch(arch && chapters.some((c) => c.id === arch) ? arch : null);
      setHlMode(mode);
    }
    const fromHash = () => {
      const hash = safeHash(window.location.hash);
      if (hash) goTo(hash);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- Nástroj dne ---------- */
  const days = useMemo(() => dayList(tools, rings.map((r) => r.id)), [tools, rings]);
  const [dayIdx, setDayIdx] = useState(dayIndex);
  useEffect(() => setDayIdx(featuredWorldIndex(days.length)), [days.length]);
  const dayTool = days[dayIdx % Math.max(days.length, 1)];
  /** Náhodný nástroj: rozbalí a ukáže jiný nástroj než ten dnešní. */
  const randomTool = () => {
    const pool = days.filter((x) => x !== dayTool);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) goTo(toolId(pick), 'smooth');
  };

  /* ---------- mapa kruhů ---------- */
  const placed = useMemo(
    () =>
      rings.map((ring, k) => {
        const order = techniques.filter((x) => x.family === ring.id).map((x) => x.id);
        const list = order.flatMap((id) => orderedTools.filter((tool) => tool.technique === id));
        return placeRing(list, k);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rings, techniques, orderedTools],
  );
  const stars = useMemo(() => ringStars(placed, ownFrom), [placed, ownFrom]);
  const [hover, setHover] = useState<NarrPageTool | null>(null);
  const [hoverRing, setHoverRing] = useState<string | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  /* dotyk (tablet s mapou): první klepnutí na čtvereček ukáže popisek, druhé otevře list světa */
  const lastPointer = useRef('mouse');
  const armed = useRef<string | null>(null);
  const [armedTool, setArmedTool] = useState<string | null>(null);
  /* klávesnice: do mapy se vstoupí jedním tabulátorem, šipky přecházejí mezi čtverečky */
  const flatPlaced = useMemo(() => placed.flatMap((ring, k) => ring.tools.map((p) => ({ ...p, k }))), [placed]);
  const [focusIdx, setFocusIdx] = useState(0);
  const mapRef = useRef<SVGSVGElement>(null);
  // tabulka Podpis světů je jedna zastávka tabulátoru, mezi nástroji se chodí šipkami (audit Astra K-12)
  const matrixRef = useRef<HTMLTableElement>(null);
  useRoving(matrixRef, '.nv-matrix__mark');
  const moveFocus = (i: number) => {
    const n = flatPlaced.length;
    const next = ((i % n) + n) % n;
    setFocusIdx(next);
    requestAnimationFrame(() => mapRef.current?.querySelectorAll<SVGAElement>('.nv-map__tool')[next]?.focus());
  };
  const onMapKey = (e: React.KeyboardEvent, i: number) => {
    const cur = flatPlaced[i];
    if (!cur) return;
    if (e.key === 'ArrowRight') moveFocus(i + 1);
    else if (e.key === 'ArrowLeft') moveFocus(i - 1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      // o kruh výš nebo níž, na čtvereček v podobném místě oblouku
      const k = cur.k + (e.key === 'ArrowUp' ? 1 : -1);
      const ring = flatPlaced.map((p, j) => ({ p, j })).filter(({ p }) => p.k === k);
      if (!ring.length) return;
      const own = flatPlaced.filter((p) => p.k === cur.k);
      const frac = own.length > 1 ? own.indexOf(cur) / (own.length - 1) : 0.5;
      moveFocus(ring[Math.round(frac * (ring.length - 1))].j);
    } else if (e.key === 'Home') moveFocus(0);
    else if (e.key === 'End') moveFocus(flatPlaced.length - 1);
    else return;
    e.preventDefault();
  };
  const figure = useRef<HTMLElement>(null);
  /* popisek nad kurzorem, jen když se nad ním vejde pod lepivý pruh oddílů; jinak pod kurzor (majitel 2026-12-11) */
  const roomAbove = (y: number) => y - (document.querySelector('.nv-sticky')?.getBoundingClientRect().bottom ?? 0) > 190;
  const tipAt = (el: Element) => {
    const f = figure.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!f) return { x: 0, y: 0 };
    const below = !roomAbove(r.top);
    return { x: r.left + r.width / 2 - f.left, y: (below ? r.bottom : r.top) - f.top, below };
  };
  const tipAtPointer = (e: React.MouseEvent) => {
    const f = figure.current?.getBoundingClientRect();
    if (!f) return { x: 0, y: 0 };
    const below = !roomAbove(e.clientY);
    return { x: e.clientX - f.left, y: e.clientY - f.top + (below ? 18 : -14), below };
  };
  // svět, jehož nástroje svítí: pod kurzorem, jinak vybraný v listu (když není pod kurzorem kruh)
  const litWorld = hover?.world ?? (hoverRing ? null : sheet);

  // Oddíl, který právě čteš: zvýrazní se v lepivém pruhu.
  const jumpIds = useMemo(() => (isHub ? [SPECTRUM_ID, RINGS_ID, outside.id, ARCH_ID, WORLDS_ID] : []), [isHub, outside]);
  const [current, setCurrent] = useState(SPECTRUM_ID);
  useEffect(() => {
    const els = jumpIds.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let id = els[0]?.id ?? SPECTRUM_ID;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      setCurrent(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [jumpIds]);

  // Na telefonu je pruh posuvný do strany: zvýrazněný oddíl se v něm posune do zorného pole.
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.nv-jump');
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    const left = link.offsetLeft - nav.offsetLeft;
    if (left < nav.scrollLeft || left + link.offsetWidth > nav.scrollLeft + nav.clientWidth)
      nav.scrollTo({ left: Math.max(0, left - 16), behavior: 'smooth' });
  }, [current]);

  /* ---------- Podpis světů: řazení podle archetypu, abecedy nebo počtu nástrojů v kruhu ---------- */
  const [sort, setSort] = useState<Sort>('archetype');
  const sortedWorlds = useMemo(() => {
    const name = (w: NarrPageWorld) => t(w.title, locale);
    const list = [...worlds];
    if (sort === 'alpha') return list.sort((a, b) => name(a).localeCompare(name(b), locale));
    if (typeof sort === 'number') {
      const total = (w: NarrPageWorld) => w.counts.reduce((n, c) => n + c, 0);
      return list.sort((a, b) => b.counts[sort] - a.counts[sort] || total(b) - total(a) || name(a).localeCompare(name(b), locale));
    }
    return list.sort(
      (a, b) => (chapterOrder.get(a.chapterId) ?? 0) - (chapterOrder.get(b.chapterId) ?? 0) || name(a).localeCompare(name(b), locale),
    );
  }, [worlds, sort, chapterOrder, locale]);

  /* ---------- podobný podpis: nejmenší rozdíl v počtech nástrojů po kruzích, pak víc společných způsobů ---------- */
  const techsOf = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const tool of tools) if (tool.ring !== outside.id) map.set(tool.world, (map.get(tool.world) ?? new Set()).add(tool.technique));
    return map;
  }, [tools, outside.id]);
  const similarTo = (id: string): NarrPageWorld[] => {
    const me = byWorld.get(id);
    if (!me) return [];
    const mine = techsOf.get(id) ?? new Set<string>();
    const dist = (w: NarrPageWorld) => w.counts.reduce((n, c, k) => n + Math.abs(c - me.counts[k]), 0);
    const shared = (w: NarrPageWorld) => [...(techsOf.get(w.id) ?? [])].filter((x) => mine.has(x)).length;
    return worlds
      .filter((w) => w.id !== id)
      .sort((a, b) => dist(a) - dist(b) || shared(b) - shared(a) || t(a.title, locale).localeCompare(t(b.title, locale), locale))
      .slice(0, 3);
  };

  const insightText = (ins: NarrInsight): ReactNode => {
    if (ins.kind === 'home')
      return fill(uiT('narrPage.insightHome', locale), { arch: chapterName(ins.chapter), c: String(ins.c), z: zPrep(ins.n, locale), n: String(ins.n) });
    if (ins.kind === 'spread')
      return fill(uiT('narrPage.insightSpread', locale), { k: String(ins.k), z: zPrep(ins.total, locale), total: String(ins.total) });
    if (ins.kind === 'emergent')
      return ins.c === ins.n
        ? uiT('narrPage.insightEmergentAll', locale)
        : fill(uiT('narrPage.insightEmergent', locale), { c: String(ins.c), z: zPrep(ins.n, locale), n: String(ins.n) });
    const [before, after] = uiT('narrPage.insightPartner', locale).split('{x}');
    return (
      <>
        {before}
        <a href={hrefOf(ins.technique)} onClick={(e) => (e.preventDefault(), goTo(ins.technique, 'smooth'))}>
          {techName(ins.technique)}
        </a>
        {after.replace('{c}', worldCountLabel(ins.c, locale))}
      </>
    );
  };

  /* ---------- nástroj jako rozbalovací záznam ---------- */
  const renderTool = (tool: NarrPageTool, isSample: boolean) => {
    const w = byWorld.get(tool.world);
    if (!w) return null;
    const text = textOf(tool);
    return (
      <li key={toolId(tool)} id={toolId(tool)} className={`nv-tool${isSample ? ' is-sample' : ''}${fade(tool)}`} style={hue(w.accent)}>
        <details open={isSample || undefined}>
          <summary>
            <span className="nv-tool__world">
              <i className="nv-tool__dot" aria-hidden="true" />
              <span className="nv-tool__name">{t(w.title, locale)}</span>
              <span className="nv-tool__arch">{chapterName(w.chapterId)}</span>
            </span>
            <span className="nv-tool__title">
              {tool.title}
              {tool.aside ? <span className="nv-tool__aside"> ({tool.aside})</span> : null}
            </span>
            <span className="nv-tool__tags">
              {modeTag(tool.mode)}
              {tool.also ? (
                <span className="nv-tool__tag nv-tool__also" title={alsoHelp(tool.ring, tool.also)}>
                  {uiT('narrPage.also', locale)}: {ringName(tool.also)}
                </span>
              ) : null}
            </span>
          </summary>
          <div className="nv-tool__body">
            {text ? <p>{text}</p> : <p className="nv-tool__loading">{tool.lead}</p>}
            <p className="nv-tool__go">
              <button type="button" className="nv-tool__world-link" onClick={() => openWorld(w.id)}>
                {fill(uiT('narrPage.openSheet', locale), { name: t(w.title, locale) })}
              </button>
              <a href={withBase(base, worldPath(w.id, 'analysis', { hash: w.anchor }))}>{uiT('narrPage.readAnalysis', locale)}</a>
            </p>
          </div>
        </details>
      </li>
    );
  };

  const renderTechnique = (tech: NarrPageTechnique) => {
    const list = orderedTools.filter((tool) => tool.technique === tech.id);
    const sample = list.find((x) => toolKey(x) === samples[tech.id]);
    const rest = list.filter((x) => x !== sample);
    // na počítači jen ukázka a ostatní nástroje pod „Dalších N nástrojů“ (dávka 1 Gemini, 2026-12-16);
    // při zvýraznění archetypu nebo režimu a po skoku na nástroj je způsob celý
    const folded = Boolean(sample) && rest.length > 0 && !filtering && !restOpen.has(tech.id);
    const fact = facts[tech.id];
    const isOpen = open === tech.id;
    return (
      <section key={tech.id} className={`nv-tech${isOpen ? ' is-open' : ''}`} id={tech.id} aria-labelledby={`${tech.id}-h`}>
        <div className="nv-tech__card">
          <button
            type="button"
            className="nv-tech__toggle"
            aria-expanded={isOpen}
            aria-controls={`${tech.id}-body`}
            onClick={() => toggleTech(tech.id)}
          >
            <span className="visually-hidden">{uiT('narrPage.toggle', locale)}</span>
          </button>
          <div className="nv-tech__head">
            <h3 className="nv-tech__name" id={`${tech.id}-h`}>
              {t(tech.label, locale)}
            </h3>
            <p className="nv-tech__desc">{t(tech.desc, locale)}</p>
            <p className="nv-tech__count">
              <span className="nv-tech__squares" aria-hidden="true">
                {list.map((tool) => {
                  const w = byWorld.get(tool.world);
                  return w ? <i key={toolId(tool)} className={fade(tool) || undefined} style={hue(w.accent)} /> : null;
                })}
              </span>
              {toolsLabel(list.length, locale)}
              {filtering ? <span className="nv-tech__hl">{fill(uiT('narrPage.hlCount', locale), { n: String(list.filter(matches).length) })}</span> : null}
            </p>
            {(() => {
              // vzácný způsob: jen dva nebo tři světy v atlasu
              const n = new Set(list.map((x) => x.world)).size;
              return n <= 3 ? <p className="nv-tech__rare">{uiT(n <= 2 ? 'narrPage.rareTwo' : 'narrPage.rareThree', locale)}</p> : null;
            })()}
          </div>
          {fact?.insights.length || tech.trail || fact?.far ? (
            <div className="nv-tech__more">
              {fact?.insights.length ? (
                <section className="nv-sec">
                  <p className="nv-sec__label">{uiT('narrPage.factsLabel', locale)}</p>
                  <ul className="nv-facts">
                    {fact.insights.map((ins, i) => (
                      <li key={i}>{insightText(ins)}</li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {tech.trail ? (
                <section className="nv-sec">
                  <p className="nv-sec__label">{uiT('narrPage.trail', locale)}</p>
                  <a className="nv-bridge" href={withBase(base, `/putovani/${tech.trail.slug}/`)}>
                    {t(tech.trail.label, locale)}
                  </a>
                </section>
              ) : null}
              {fact?.far ? (
                <section className="nv-sec">
                  <p className="nv-sec__label">{uiT('narrPage.farLabel', locale)}</p>
                  <a className="nv-bridge" href={withBase(base, `/srovnani/?w=${fact.far.a},${fact.far.b}`)}>
                    {joinList([worldName(fact.far.a), worldName(fact.far.b)], locale)} <i>{uiT('narrPage.farCompare', locale)}</i>
                  </a>
                </section>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="nv-tech__body" id={`${tech.id}-body`}>
          <ul className={`nv-tools${folded ? ' is-folded' : ''}`}>
            {sample ? renderTool(sample, true) : null}
            {rest.map((tool) => renderTool(tool, false))}
          </ul>
          {folded ? (
            <button
              type="button"
              className="nv-tools__more"
              onClick={() => setRestOpen((cur) => new Set(cur).add(tech.id))}
            >
              <span className="nv-tools__plus" aria-hidden="true" />
              {uiT('narrPage.moreTools', locale).replace('{n}', toolsLabel(rest.length, locale))}
            </button>
          ) : null}
          <button
            type="button"
            className="nv-tech__close"
            aria-controls={`${tech.id}-body`}
            onClick={() => {
              setOpen(null);
              requestAnimationFrame(() => {
                const el = document.getElementById(tech.id);
                if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
              });
            }}
          >
            {uiT('narrPage.collapse', locale)}
          </button>
        </div>
      </section>
    );
  };

  /* ---------- Rejstřík: způsob jako hlavička a nástroje po řádcích ---------- */
  const renderTechniqueIndex = (tech: NarrPageTechnique) => {
    const list = orderedTools.filter((tool) => tool.technique === tech.id);
    const worldsN = new Set(list.map((x) => x.world)).size;
    const isOpen = open === tech.id;
    return (
      <section key={tech.id} className={`nv-ix${isOpen ? ' is-open' : ''}`} id={tech.id} aria-labelledby={`${tech.id}-h`}>
        <header className="nv-ix__head">
          <button
            type="button"
            className="nv-ix__toggle"
            aria-expanded={isOpen}
            aria-controls={`${tech.id}-rows`}
            onClick={() => toggleTech(tech.id)}
          >
            <span className="visually-hidden">{uiT('narrPage.toggle', locale)}</span>
          </button>
          <h3 className="nv-ix__name" id={`${tech.id}-h`}>
            {t(tech.label, locale)}
          </h3>
          <p className="nv-ix__count">
            <span className="nv-tech__squares" aria-hidden="true">
              {list.map((tool) => {
                const w = byWorld.get(tool.world);
                return w ? <i key={toolId(tool)} className={fade(tool) || undefined} style={hue(w.accent)} /> : null;
              })}
            </span>
            {toolsLabel(list.length, locale)}
            {worldsN <= 3 ? <span className="nv-ix__rare">{uiT(worldsN <= 2 ? 'narrPage.rareTwo' : 'narrPage.rareThree', locale)}</span> : null}
            {filtering ? <span className="nv-tech__hl">{fill(uiT('narrPage.hlCount', locale), { n: String(list.filter(matches).length) })}</span> : null}
          </p>
          <p className="nv-ix__desc">{t(tech.desc, locale)}</p>
        </header>
        <ol className="nv-ix__rows" id={`${tech.id}-rows`}>
          {list.map((tool) => {
            const w = byWorld.get(tool.world);
            if (!w) return null;
            const text = textOf(tool);
            return (
              <li key={toolId(tool)} id={toolId(tool)} className={`nv-ix__row${fade(tool)}`} style={hue(w.accent)}>
                <details>
                  <summary>
                    <span className="nv-ix__world">
                      <i className="nv-tool__dot" aria-hidden="true" />
                      {t(w.title, locale)}
                    </span>
                    <span className="nv-ix__title">
                      {tool.title}
                      {tool.aside ? <span className="nv-tool__aside"> ({tool.aside})</span> : null}
                    </span>
                    <span className="nv-ix__tags">
                      {modeTag(tool.mode)}
                      {tool.also ? (
                        <span className="nv-tool__tag nv-tool__also" title={alsoHelp(tool.ring, tool.also)}>
                          {uiT('narrPage.also', locale)}: {ringName(tool.also)}
                        </span>
                      ) : null}
                    </span>
                  </summary>
                  <div className="nv-ix__body">
                    {text ? <p>{text}</p> : <p className="nv-tool__loading">{tool.lead}</p>}
                    <p className="nv-tool__go">
                      <button type="button" className="nv-tool__world-link" onClick={() => openWorld(w.id)}>
                        {fill(uiT('narrPage.openSheet', locale), { name: t(w.title, locale) })}
                      </button>
                      <a href={withBase(base, worldPath(w.id, 'analysis', { hash: w.anchor }))}>{uiT('narrPage.readAnalysis', locale)}</a>
                    </p>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
        {isOpen ? (
          <button
            type="button"
            className="nv-tech__close nv-ix__close"
            aria-controls={`${tech.id}-rows`}
            onClick={() => {
              setOpen(null);
              requestAnimationFrame(() => {
                const el = document.getElementById(tech.id);
                if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
              });
            }}
          >
            {uiT('narrPage.collapse', locale)}
          </button>
        ) : null}
      </section>
    );
  };

  /** Režim nástrojů v kruhu: kdo napsal výsledek a kdy (pomocná značka, ne druhá osa); klik zvýrazní režim. */
  const renderModes = (familyId: string) => {
    const own = familyTools(familyId);
    const counts = MODES.map((m) => own.filter((x) => x.mode === m).length);
    return (
      <div className="nv-modes">
        <span className="nv-modes__bar" aria-hidden="true">
          {MODES.map((m, i) => (counts[i] ? <i key={m} className={`is-${m}`} style={{ flexGrow: counts[i] }} /> : null))}
        </span>
        <span className="nv-modes__keys">
          {MODES.map((m, i) =>
            counts[i] ? (
              <button
                key={m}
                type="button"
                className={`nv-modes__key is-${m}`}
                aria-pressed={hlMode === m}
                title={modeHelp(m)}
                onClick={() => setHighlight(hlArch, hlMode === m ? null : m)}
              >
                <i aria-hidden="true" />
                {modeLabel(m)} <b>{counts[i]}</b>
              </button>
            ) : null,
          )}
          <a className="nv-modes__what" href={withBase(base, '/vysvetlivky/#rezim')}>
            {uiT('narrPage.modesWhat', locale)}
          </a>
        </span>
      </div>
    );
  };

  /** Počty kruhu: nástroje, světy a způsoby. */
  const ringCounts = (familyId: string) => {
    const n = techniques.filter((x) => x.family === familyId).length;
    return joinList(
      [toolsLabel(familyTools(familyId).length, locale), worldCountLabel(worldsInFamily(familyId), locale), n > 1 ? techLabel(n, locale) : null],
      locale,
    );
  };

  /* ---------- stránka kruhu: noční titulní list s vinětou, způsoby a hraniční nástroje ---------- */
  const renderRingHead = (f: NarrPageFamily, k: number) => (
    <header
      id={f.id}
      className={`atlas-page__head page-band is-night nv-ringhead${f.own ? ' is-own' : ''}${ringImages[f.id] ? ' has-art' : ''}`}
      aria-labelledby={`${f.id}-h`}
    >
      {ringImages[f.id] ? <RingArt image={ringImages[f.id]} /> : null}
      <div className="nv-ringhead__lead">
        <p className="nv-ringhead__kicker">
          <span>{uiT(`narrPage.ordinal${k + 1}`, locale)}</span>
          <span className="nv-ringhead__kin">{t(f.kin, locale)}</span>
        </p>
        <h1 className="atlas-page__title display nv-ringhead__title" id={`${f.id}-h`}>
          {t(f.label, locale)}
        </h1>
        {t(f.question, locale) ? <p className="nv-ringhead__question">{t(f.question, locale)}</p> : null}
      </div>
      <div className="nv-ringhead__aside">
        <RingGlyph active={k} own={ownFrom} />
        <p className="nv-family__desc">{t(f.desc, locale)}</p>
        <p className="nv-family__count">{ringCounts(f.id)}</p>
        {renderModes(f.id)}
      </div>
    </header>
  );

  const renderRingBody = (f: NarrPageFamily) => {
    const famTechniques = techniques.filter((x) => x.family === f.id);
    // hraniční nástroje z jiných kruhů, které sahají i sem (vedou na stránku svého kruhu)
    const reach = orderedTools.filter((tool) => tool.also === f.id);
    return (
      <section className={`nv-family nv-family--page${f.own ? ' is-own' : ''}`} aria-labelledby={`${f.id}-h`}>
        {famTechniques.map(indexView ? renderTechniqueIndex : renderTechnique)}

        {reach.length ? (
          <div className={`nv-reach${folds.has(`reach-${f.id}`) ? ' is-open' : ''}`}>
            <button type="button" className="nv-fold" aria-expanded={folds.has(`reach-${f.id}`)} onClick={() => toggleFold(`reach-${f.id}`)}>
              <span className="visually-hidden">{uiT('narrPage.toggle', locale)}</span>
            </button>
            <p className="nv-reach__title">
              {uiT('narrPage.alsoRingTitle', locale)} <span className="nv-reach__n">{reach.length}</span>
            </p>
            <p className="nv-reach__note">{uiT('narrPage.alsoRingNote', locale)}</p>
            <ul className="nv-reach__list">
              {reach.map((tool) => {
                const w = byWorld.get(tool.world);
                if (!w) return null;
                return (
                  <li key={toolId(tool)} className={fade(tool) || undefined} style={hue(w.accent)}>
                    <a href={hrefOf(toolId(tool))} onClick={(e) => (e.preventDefault(), goTo(toolId(tool), 'smooth'))}>
                      <span className="nv-reach__world">{t(w.title, locale)}</span>
                      <span className="nv-reach__tool">{tool.title}</span>
                      <span className="nv-reach__where">
                        {ringName(tool.ring)} · {techName(tool.technique)}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>
    );
  };

  /** Předchozí a další kruh na konci stránky kruhu (od slova k hráči). */
  const renderRingNav = (k: number) => {
    const step = (j: number, dir: 'prev' | 'next') => {
      const r = rings[j];
      if (!r) return <span className={`nv-ringnav__${dir} is-empty`} />;
      return (
        <a className={`nv-ringnav__${dir}${r.own ? ' is-own' : ''}`} href={withBase(base, ringPathOf(r.id)) + carry()}>
          {ringImages[r.id] ? <RingArt image={ringImages[r.id]} /> : null}
          <span className="nv-ringnav__text">
            <span className="nv-ringnav__label">{uiT(dir === 'prev' ? 'narrPage.prevRing' : 'narrPage.nextRing', locale)}</span>
            <span className="nv-ringnav__name">{t(r.label, locale)}</span>
            <span className="nv-ringnav__q">{t(r.question, locale)}</span>
          </span>
        </a>
      );
    };
    return (
      <nav className="nv-ringnav" aria-label={uiT('narrPage.ringNavLabel', locale)}>
        {step(k - 1, 'prev')}
        {step(k + 1, 'next')}
      </nav>
    );
  };

  /* ---------- rozcestník: šest kruhů jako karty, tři z tradičních umění na papíře, tři z hraní na noci ---------- */
  const renderRingCard = (f: NarrPageFamily, k: number) => {
    const list = familyTools(f.id);
    const famTechniques = techniques.filter((x) => x.family === f.id);
    const href = withBase(base, ringPathOf(f.id)) + carry();
    return (
      <li key={f.id} id={`kruh-${f.id}`} className={`nv-rcard${f.own ? ' is-own' : ''}`}>
        {ringImages[f.id] ? (
          <a className="nv-rcard__art" href={href} tabIndex={-1} aria-hidden="true">
            <RingArt image={ringImages[f.id]} />
          </a>
        ) : null}
        <p className="nv-rcard__kicker">
          <span>{uiT(`narrPage.ordinal${k + 1}`, locale)}</span>
          <span className="nv-ringhead__kin">{t(f.kin, locale)}</span>
        </p>
        <h3 className="nv-rcard__name">
          <a href={href}>{t(f.label, locale)}</a>
        </h3>
        {t(f.question, locale) ? <p className="nv-rcard__q">{t(f.question, locale)}</p> : null}
        <p className="nv-rcard__count">
          <span className="nv-tech__squares" aria-hidden="true">
            {list.map((tool) => {
              const w = byWorld.get(tool.world);
              return w ? <i key={toolId(tool)} className={fade(tool) || undefined} style={hue(w.accent)} /> : null;
            })}
          </span>
          {ringCounts(f.id)}
          {filtering ? <span className="nv-tech__hl">{fill(uiT('narrPage.hlCount', locale), { n: String(list.filter(matches).length) })}</span> : null}
        </p>
        <ul className="nv-rcard__techs">
          {famTechniques.map((tech) => (
            <li key={tech.id}>
              <a href={hrefOf(tech.id)}>{t(tech.label, locale)}</a>
              <span className="nv-rcard__n">{orderedTools.filter((tool) => tool.technique === tech.id).length}</span>
            </li>
          ))}
        </ul>
      </li>
    );
  };

  /* ---------- chvíle, které nikdo nenapsal (B2) a poetika archetypů (B1) ---------- */
  const moments = rings.flatMap((r) => familyTools(r.id).filter((x) => x.mode === 'E'));
  const archPoetics = useMemo(
    () =>
      archetypePoetics(
        tools,
        (id) => byWorld.get(id)?.chapterId,
        rings.map((r) => r.id),
        chapters.map((c) => c.id),
      ),
    [tools, byWorld, rings, chapters],
  );
  const archAtlas = useMemo(() => atlasShares(archPoetics), [archPoetics]);

  /* ---------- mimo kruhy: vlastní pás, čtyři vlastnosti světa rozbalené ---------- */
  const outsideTools = familyTools(outside.id);
  const outsideTechs = techniques.filter((x) => x.family === outside.id);

  const dayWorld = dayTool ? byWorld.get(dayTool.world) : undefined;
  const sheetWorld = sheet ? byWorld.get(sheet) : undefined;

  /* ---------- lepivý pruh: rozcestník, šest stránek kruhů a oddíly rozcestníku ---------- */
  const jumpLink = (anchor: string, label: string, here: boolean) =>
    isHub ? (
      <a href={`#${anchor}`} aria-current={current === anchor ? 'location' : undefined}>
        {label}
      </a>
    ) : (
      <a href={hubHref(anchor)} aria-current={here ? 'page' : undefined}>
        {label}
      </a>
    );
  const sticky = (
    <div className="nv-sticky">
      <nav className="nv-jump" aria-label={uiT(isHub ? 'narrPage.onPage' : 'narrPage.pagesLabel', locale)}>
        {isHub ? jumpLink(SPECTRUM_ID, uiT('narrPage.spectrumTitle', locale), false) : (
          <a href={hubHref()}>{uiT('narrPage.title', locale)}</a>
        )}
        {/* šest kruhů jako jeden blok na tónu pásu, uvnitř hranice před Činem; každý vede na svou stránku */}
        <span className={`nv-jump__group${isHub && current === RINGS_ID ? ' is-current' : ''}`}>
          {rings.map((f, i) => (
            <a
              key={f.id}
              href={withBase(base, ringPathOf(f.id)) + carry()}
              className={i === ownFrom ? 'is-own-start' : undefined}
              aria-current={pageRing === f.id ? 'page' : undefined}
            >
              {t(f.short, locale)}
            </a>
          ))}
        </span>
        <span className="nv-jump__tail">
          {jumpLink(outside.id, uiT('narrPage.outsideJump', locale), false)}
          {jumpLink(ARCH_ID, uiT('narrPage.archsJump', locale), false)}
          {jumpLink(WORLDS_ID, uiT('narrPage.worldsJump', locale), false)}
        </span>
        {filtering ? (
          <button type="button" className="nv-jump__hl" onClick={() => setHighlight(null, null)} aria-label={uiT('narrPage.hlClear', locale)}>
            {joinList([hlArch ? chapterName(hlArch) : null, hlMode ? modeLabel(hlMode) : null].filter(Boolean) as string[], locale)}
            <span aria-hidden="true"> ×</span>
          </button>
        ) : null}
      </nav>
    </div>
  );

  const ringK = pageRing ? rings.findIndex((r) => r.id === pageRing) : -1;
  const pageFamily = ringK >= 0 ? rings[ringK] : null;

  return (
    <div className={`nv-page${isHub ? ' is-hub' : ' is-ring'}${filtering ? ' has-hl' : ''}${indexView ? ' is-index' : ''}`}>
      <svg className="nv-art-tone" focusable="false" aria-hidden="true">
        <filter id="nv-art-tone" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
            <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
            <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
          </feComponentTransfer>
        </filter>
      </svg>
      {pageFamily ? renderRingHead(pageFamily, ringK) : (
      <header className="atlas-page__head page-band nv-head is-night">
        <div className="nv-head__text">
          <h1 className="atlas-page__title display">{uiT('narrPage.title', locale)}</h1>
          <p className="atlas-page__lead">
            <ViewLead id="poetics" base={base}>{uiT('narrPage.lead', locale)}</ViewLead>
          </p>
          <p className="nv-head__meta">
            {toolsLabel(ringToolCount, locale)}, {worldCountLabel(worlds.length, locale)}, {ringLabel(rings.length, locale)}{' '}
            {locale === 'cs' ? 'a' : 'and'} {techLabel(techniques.filter((x) => x.family !== outside.id).length, locale)}
          </p>
          <p className="nv-head__links">
            <a href={withBase(base, '/vysvetlivky/#poetika')}>{uiT('narrPage.whatIs', locale)}</a>
            <span className="nv-head__sep" aria-hidden="true">
              ·
            </span>
            <a href={withBase(base, '/anatomie-herniho-lore/#poetika-svetu')}>{uiT('narrPage.method', locale)}</a>
            <span className="nv-head__sep" aria-hidden="true">
              ·
            </span>
            <a href={withBase(base, '/teoreticke-zazemi/herni-studia/#herni-vypraveni-sest-kruhu')}>{uiT('narrPage.theory', locale)}</a>
          </p>
        </div>

        {dayTool && dayWorld ? (
          <aside className="nv-day" style={hue(dayWorld.accent)} aria-labelledby="nv-day-h">
            <p className="nv-day__label" id="nv-day-h">
              {uiT('narrPage.dayLabel', locale)}
            </p>
            <p className="nv-day__world">
              <button type="button" onClick={() => openWorld(dayWorld.id)}>
                {t(dayWorld.title, locale)}
              </button>
              <span className="nv-tool__arch">{chapterName(dayWorld.chapterId)}</span>
            </p>
            {/* název nástroje je sám odkazem na celý nástroj (tlačítko Celý nástroj zvedalo pás, majitel 2026-12-11) */}
            <p className="nv-day__title">
              <a href={hrefOf(toolId(dayTool))} onClick={(e) => (e.preventDefault(), goTo(toolId(dayTool), 'smooth'))}>
                {dayTool.title}
              </a>
              {dayTool.aside ? <span className="nv-tool__aside"> ({dayTool.aside})</span> : null}
            </p>
            {/* kruh = celý oddíl, způsob = typ uvnitř něj: dvě úrovně pod sebou, každá se svým popiskem */}
            <dl className="nv-day__where">
              <div>
                <dt>{uiT('narrPage.dayRing', locale)}</dt>
                <dd>
                  <a href={hrefOf(dayTool.ring)} onClick={(e) => (e.preventDefault(), goTo(dayTool.ring, 'smooth'))}>
                    {ringName(dayTool.ring)}
                  </a>
                </dd>
              </div>
              <div>
                <dt>{uiT('narrPage.dayTechnique', locale)}</dt>
                <dd>
                  <a href={hrefOf(dayTool.technique)} onClick={(e) => (e.preventDefault(), goTo(dayTool.technique, 'smooth'))}>
                    {techName(dayTool.technique)}
                  </a>
                </dd>
              </div>
            </dl>
            <button type="button" className="nv-day__random" onClick={randomTool}>
              <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M6 0.6l1.5 3.9 3.9 1.5-3.9 1.5L6 11.4 4.5 7.5 0.6 6l3.9-1.5z" />
              </svg>
              {uiT('narrPage.randomTool', locale)}
            </button>
          </aside>
        ) : null}
      </header>
      )}

      {sticky}

      {pageFamily ? (
        <>
          {/* ovládání na vlastní ploše: vybrat svět, zvýraznit archetyp a režim, podoba stránky */}
          <div className="nv-console">
        {/* ovládání pod mapou: vybrat svět, zvýraznit archetyp a režim */}
        <div className="nv-controls">
          <label className={`nv-pick${sheetWorld ? ' is-active' : ''}`} style={sheetWorld ? hue(sheetWorld.accent) : undefined}>
            <span className="nv-pick__label">{uiT('narrPage.pickWorld', locale)}</span>
            <select value={sheet ?? ''} onChange={(e) => (e.target.value ? openWorld(e.target.value) : closeSheet())}>
              <option value="">{uiT('narrPage.pickWorldNone', locale)}</option>
              {[...worlds]
                .sort((a, b) => t(a.title, locale).localeCompare(t(b.title, locale), locale))
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {t(w.title, locale)}
                  </option>
                ))}
            </select>
          </label>
          <label className={`nv-pick${hlArch ? ' is-active' : ''}`}>
            <span className="nv-pick__label">{uiT('narrPage.hlArch', locale)}</span>
            <select value={hlArch ?? ''} onChange={(e) => setHighlight(e.target.value || null, hlMode)}>
              <option value="">{uiT('narrPage.hlArchNone', locale)}</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.short ?? c.title, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className={`nv-pick${hlMode ? ' is-active' : ''}`}>
            <span className="nv-pick__label">{uiT('narrPage.hlMode', locale)}</span>
            <select value={hlMode ?? ''} onChange={(e) => setHighlight(hlArch, (e.target.value || null) as Mode | null)}>
              <option value="">{uiT('narrPage.hlModeNone', locale)}</option>
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {modeLabel(m)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="nv-controls__clear"
            onClick={() => setHighlight(null, null)}
            hidden={!filtering}
          >
            {uiT('narrPage.hlClear', locale)}
          </button>
        </div>
        {/* podoba stránky na vlastním řádku pod filtrem, aby neposkakovala */}
        <div className="nv-controls nv-controls--view">
          <div className="nv-view" role="group" aria-label={uiT('narrPage.viewLabel', locale)}>
            {(['obrazy', 'rejstrik'] as const).map((v) => (
              <button
                key={v}
                type="button"
                className={`nv-view__btn${(v === 'rejstrik') === indexView ? ' is-on' : ''}`}
                aria-pressed={(v === 'rejstrik') === indexView}
                onClick={() => setView(v)}
              >
                {uiT(v === 'obrazy' ? 'narrPage.viewCards' : 'narrPage.viewIndex', locale)}
              </button>
            ))}
          </div>
        </div>
          </div>
          {renderRingBody(pageFamily)}
          {renderRingNav(ringK)}
        </>
      ) : (
        <>
      {/* ---------- Od slova k hráči: mapa šesti kruhů ---------- */}
      <section className="nv-rings" id={SPECTRUM_ID} aria-labelledby={`${SPECTRUM_ID}-h`}>
        <h2 className="nv-rings__title" id={`${SPECTRUM_ID}-h`}>
          {uiT('narrPage.spectrumTitle', locale)}
        </h2>

        <figure className="nv-rings__figure" ref={figure}>
          <a className="nv-skip" href={`#${RINGS_ID}`} onClick={(e) => (e.preventDefault(), goTo(RINGS_ID, 'auto'))}>
            {uiT('narrPage.skipMap', locale)}
          </a>
          <svg
            ref={mapRef}
            className={`nv-map${litWorld ? ' has-hover' : ''}${hoverRing ? ' has-ring' : ''}`}
            viewBox={`0 0 ${W} 540`}
            role="group"
            aria-label={uiT('narrPage.ringsAria', locale)}
            onMouseLeave={() => {
              setHover(null);
              setHoverRing(null);
              setTip(null);
            }}
          >
            <defs>
              {rings.map((r, k) => (
                <path key={r.id} id={`nv-arc-${r.id}`} d={arcPath(rIn(k) + 23)} />
              ))}
            </defs>

            {/* kruhy od vnějšího: podklad, popisek po oblouku s počtem nástrojů */}
            {[...rings].reverse().map((r) => {
              const k = ringIndex.get(r.id)!;
              return (
                <a
                  key={r.id}
                  href={hrefOf(r.id)}
                  className={`nv-map__ring${r.own ? ' is-own' : ''}${hoverRing === r.id ? ' is-hover' : ''}`}
                  data-k={k}
                  onMouseEnter={() => {
                    setHover(null);
                    setHoverRing(r.id);
                  }}
                  onMouseMove={(e) => setTip({ ...tipAtPointer(e), kind: 'ring', ring: r.id })}
                  onFocus={() => {
                    setHover(null);
                    setHoverRing(r.id);
                  }}
                  onBlur={() => setHoverRing((cur) => (cur === r.id ? null : cur))}
                  onClick={(e) => (e.preventDefault(), goTo(r.id, 'smooth'))}
                  aria-label={`${t(r.label, locale)} ${toolsLabel(familyTools(r.id).length, locale)}`}
                >
                  <path className="nv-map__band" d={bandPath(k)} />
                  <text className="nv-map__label">
                    <textPath href={`#nv-arc-${r.id}`} startOffset="50%" textAnchor="middle">
                      {t(r.label, locale)}{' '}
                      <tspan className="nv-map__n" dx="3">
                        {familyTools(r.id).length}
                      </tspan>
                    </textPath>
                  </text>
                </a>
              );
            })}

            {/* noční kruhy z hraní: hvězdy po stranách, zlatý okraj a zlatá hranice „z hraní“ */}
            <g className="nv-map__stars" aria-hidden="true">
              {stars.map((st, i) => (
                <circle key={i} cx={st.x} cy={st.y} r={st.r} opacity={st.o} />
              ))}
            </g>
            <path className="nv-map__rim" d={arcPath(rOut(rings.length - 1))} />
            <path className="nv-map__threshold" d={arcPath(rOut(ownFrom - 1))} />
            <line className="nv-map__base" x1={CX - rOut(rings.length - 1)} y1={CY} x2={CX + rOut(rings.length - 1)} y2={CY} />

            {/* najetí na kruh: ostatní kruhy zastře závoj, vybraný zůstane ve svých barvách s obrysem v akcentu
                (2026-12-11, majitel: stupňované podklady dělaly z podbarvení hádanku, který kruh je označený) */}
            {hoverRing && ringIndex.has(hoverRing) ? (
              <path
                className="nv-map__veil"
                fillRule="evenodd"
                d={`${arcPath(rOut(rings.length - 1))} Z ${bandPath(ringIndex.get(hoverRing)!)}`}
              />
            ) : null}

            {/* rysky mezi způsoby */}
            {placed.map((ring, k) =>
              ring.ticks.map((tick, i) => (
                <line
                  key={`${rings[k].id}-t${i}`}
                  className={`nv-map__tick${k >= ownFrom ? ' is-own' : ''}${hoverRing && hoverRing !== rings[k].id ? ' is-off' : ''}`}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                />
              )),
            )}

            {/* nástroje: čtvereček v barvě archetypu světa; klik otevře list poetiky světa */}
            {placed.map((ring, k) =>
              ring.tools.map(({ tool, x, y, rot }) => {
                const w = byWorld.get(tool.world);
                if (!w) return null;
                const idx = flatPlaced.findIndex((p) => p.tool === tool);
                const isHover = hover === tool;
                const dim = litWorld && litWorld !== tool.world;
                // jiný kruh pod kurzorem: čtverečky jen ustoupí, aby kruhy zůstaly čitelné (majitel 2026-12-11)
                const off = hoverRing && hoverRing !== rings[k].id;
                return (
                  <a
                    key={toolId(tool)}
                    href={hrefOf(toolId(tool))}
                    className={`nv-map__tool${k >= ownFrom ? ' is-own' : ''}${isHover ? ' is-hover' : ''}${dim ? ' is-dim' : ''}${off ? ' is-off' : ''}${litWorld && !isHover && litWorld === tool.world ? ' is-kin' : ''}${fade(tool)}`}
                    style={hue(w.accent)}
                    tabIndex={idx === focusIdx ? 0 : -1}
                    onKeyDown={(e) => onMapKey(e, idx)}
                    onPointerDown={(e) => {
                      lastPointer.current = e.pointerType;
                    }}
                    onMouseEnter={(e) => {
                      setHover(tool);
                      setHoverRing(null);
                      setTip({ ...tipAt(e.currentTarget), kind: 'tool', tool });
                    }}
                    /* po odjetí z čtverečku se nástroj zapomene: pod kurzorem je zase kruh, ne poslední svět */
                    onMouseLeave={() => {
                      setHover((cur) => (cur === tool ? null : cur));
                      setTip(null);
                    }}
                    onFocus={(e) => {
                      setFocusIdx(idx);
                      setHover(tool);
                      setHoverRing(null);
                      setTip({ ...tipAt(e.currentTarget), kind: 'tool', tool });
                    }}
                    onBlur={() => {
                      setHover((cur) => (cur === tool ? null : cur));
                      setTip(null);
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setFocusIdx(idx);
                      if (lastPointer.current === 'touch' && armed.current !== toolId(tool)) {
                        armed.current = toolId(tool);
                        setArmedTool(toolId(tool));
                        setHover(tool);
                        setHoverRing(null);
                        setTip({ ...tipAt(e.currentTarget), kind: 'tool', tool });
                        return;
                      }
                      armed.current = null;
                      setArmedTool(null);
                      openWorld(tool.world);
                    }}
                    aria-label={`${t(w.title, locale)}: ${tool.title}`}
                  >
                    <rect x={-4.5} y={-4.5} width={9} height={9} transform={`translate(${x} ${y}) rotate(${rot})`} />
                  </a>
                );
              }),
            )}

            {hoverRing && ringIndex.has(hoverRing) ? (
              <path className={`nv-map__focus${rings[ringIndex.get(hoverRing)!].own ? ' is-own' : ''}`} d={bandPath(ringIndex.get(hoverRing)!)} />
            ) : null}

            <text className="nv-map__core" x={CX} y={CY - 26} textAnchor="middle">
              {uiT('narrPage.core', locale)}
            </text>
            <text className="nv-map__caption" x={CX} y={CY + 22} textAnchor="middle">
              {uiT('narrPage.borrowed', locale)}
            </text>
            {[-1, 1].map((side) => (
              <text
                key={side}
                className="nv-map__caption is-own"
                x={CX + side * ((rOut(ownFrom - 1) + rOut(rings.length - 1)) / 2)}
                y={CY + 22}
                textAnchor="middle"
              >
                {uiT('narrPage.ownOnly', locale)}
              </text>
            ))}
          </svg>

          {/* popisek u kurzoru: nástroj (svět, název, kruh a způsob) nebo kruh (otázka a způsoby s počty) */}
          {tip ? (
            <div className={`nv-tip${tip.kind === 'ring' ? ' is-ring' : ''}${tip.below ? ' is-below' : ''}`} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
              {tip.kind === 'tool'
                ? (() => {
                    const w = byWorld.get(tip.tool.world);
                    return w ? (
                      <>
                        <span className="nv-tip__world" style={hue(w.accent)}>
                          {t(w.title, locale)}
                        </span>
                        <span className="nv-tip__title">{tip.tool.title}</span>
                        <span className="nv-tip__where">
                          {ringName(tip.tool.ring)} · {techName(tip.tool.technique)}
                        </span>
                        {armedTool === toolId(tip.tool) ? <span className="nv-tip__tap">{uiT('narrPage.tapAgain', locale)}</span> : null}
                      </>
                    ) : null;
                  })()
                : (() => {
                    const r = rings.find((x) => x.id === tip.ring);
                    if (!r) return null;
                    return (
                      <>
                        <span className="nv-tip__world">{t(r.label, locale)}</span>
                        <span className="nv-tip__title">{t(r.question, locale)}</span>
                        <span className="nv-tip__techs">
                          {techniques
                            .filter((x) => x.family === r.id)
                            .map((x) => (
                              <span key={x.id}>
                                {t(x.label, locale)} <b>{orderedTools.filter((tool) => tool.technique === x.id).length}</b>
                              </span>
                            ))}
                        </span>
                      </>
                    );
                  })()}
            </div>
          ) : null}

          <figcaption className="nv-rings__readout">
            <span className="visually-hidden" aria-live="polite">
              {hover ? `${worldName(hover.world)}: ${hover.title}` : hoverRing ? ringName(hoverRing) : ''}
            </span>
          </figcaption>
        </figure>

        {/* telefon: kruhy jako seznam */}
        <ol className="nv-ringlist">
          {rings.map((r, k) => {
            const list = familyTools(r.id);
            return (
              <li key={r.id} className={`${r.own ? 'is-own' : ''}${k === ownFrom ? ' is-own-start' : ''}`}>
                <a href={hrefOf(r.id)}>
                  <span className="nv-ringlist__kin">{t(r.kin, locale)}</span>
                  <span className="nv-ringlist__name">{t(r.label, locale)}</span>
                  <span className="nv-ringlist__n">{list.length}</span>
                  <span className="nv-ringlist__squares" aria-hidden="true">
                    {list.map((tool) => {
                      const w = byWorld.get(tool.world);
                      return w ? <i key={toolId(tool)} className={fade(tool) || undefined} style={hue(w.accent)} /> : null;
                    })}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>

        {/* ovládání pod mapou: vybrat svět, zvýraznit archetyp a režim */}
        <div className="nv-controls">
          <label className={`nv-pick${sheetWorld ? ' is-active' : ''}`} style={sheetWorld ? hue(sheetWorld.accent) : undefined}>
            <span className="nv-pick__label">{uiT('narrPage.pickWorld', locale)}</span>
            <select value={sheet ?? ''} onChange={(e) => (e.target.value ? openWorld(e.target.value) : closeSheet())}>
              <option value="">{uiT('narrPage.pickWorldNone', locale)}</option>
              {[...worlds]
                .sort((a, b) => t(a.title, locale).localeCompare(t(b.title, locale), locale))
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {t(w.title, locale)}
                  </option>
                ))}
            </select>
          </label>
          <label className={`nv-pick${hlArch ? ' is-active' : ''}`}>
            <span className="nv-pick__label">{uiT('narrPage.hlArch', locale)}</span>
            <select value={hlArch ?? ''} onChange={(e) => setHighlight(e.target.value || null, hlMode)}>
              <option value="">{uiT('narrPage.hlArchNone', locale)}</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.short ?? c.title, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className={`nv-pick${hlMode ? ' is-active' : ''}`}>
            <span className="nv-pick__label">{uiT('narrPage.hlMode', locale)}</span>
            <select value={hlMode ?? ''} onChange={(e) => setHighlight(hlArch, (e.target.value || null) as Mode | null)}>
              <option value="">{uiT('narrPage.hlModeNone', locale)}</option>
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {modeLabel(m)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="nv-controls__clear"
            onClick={() => setHighlight(null, null)}
            hidden={!filtering}
          >
            {uiT('narrPage.hlClear', locale)}
          </button>
        </div>
      </section>

      {/* ---------- Šest kruhů: rozcestník na stránky kruhů ---------- */}
      <section className="nv-rcards" id={RINGS_ID} aria-labelledby={`${RINGS_ID}-h`}>
        <NightChapter titleId={`${RINGS_ID}-h`} title={uiT('narrPage.ringsTitle', locale)} sub={uiT('narrPage.ringsSub', locale)} />
        <ol className="nv-rcards__list">{rings.slice(0, ownFrom).map((f, i) => renderRingCard(f, i))}</ol>
        <div className="nv-threshold nv-rcards__own">
          <p className="nv-threshold__title">{uiT('narrPage.threshold', locale)}</p>
          <p className="nv-threshold__sub">{uiT('narrPage.thresholdSub', locale)}</p>
          <ol className="nv-rcards__list">{rings.slice(ownFrom).map((f, i) => renderRingCard(f, i + ownFrom))}</ol>
              {moments.length ? (
                <div className={`nv-moments${folds.has('moments') ? ' is-open' : ''}`}>
                  <p className="nv-moments__title">{uiT('narrPage.momentsTitle', locale)}</p>
                  <ul className="nv-moments__list">
                    {moments.map((tool) => {
                      const w = byWorld.get(tool.world);
                      if (!w) return null;
                      return (
                        <li key={toolId(tool)} className={fade(tool) || undefined} style={hue(w.accent)}>
                          <a href={hrefOf(toolId(tool))} onClick={(e) => (e.preventDefault(), goTo(toolId(tool), 'smooth'))}>
                            <span className="nv-moments__world">{t(w.title, locale)}</span>
                            <span className="nv-moments__tool">{tool.title}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                  {/* telefon: napoprvé tři chvíle, ostatní po rozbalení */}
                  {moments.length > MOMENTS_FIRST ? (
                    <button type="button" className="nv-moments__more" aria-expanded={folds.has('moments')} onClick={() => toggleFold('moments')}>
                      {folds.has('moments')
                        ? uiT('narrPage.collapse', locale)
                        : fill(uiT('narrPage.momentsAll', locale), { n: String(moments.length) })}
                    </button>
                  ) : null}
                </div>
              ) : null}
        </div>
      </section>

      {/* ---------- Mimo kruhy: vlastní pás ---------- */}
      <section className="nv-outside" id={outside.id} aria-labelledby={`${outside.id}-h`}>
        <div className="nv-outside__head">
          <p className="nv-family__kin">{t(outside.kin, locale)}</p>
          <h2 className="nv-outside__name" id={`${outside.id}-h`}>
            {t(outside.label, locale)}
          </h2>
          <p className="nv-outside__desc">{t(outside.desc, locale)}</p>
          <p className="nv-family__count">{joinList([toolsLabel(outsideTools.length, locale), worldCountLabel(new Set(outsideTools.map((x) => x.world)).size, locale)], locale)}</p>
        </div>
        <ul className="nv-outside__list">
          {outsideTechs.flatMap((tech) =>
            orderedTools
              .filter((tool) => tool.technique === tech.id)
              .map((tool) => {
                const w = byWorld.get(tool.world);
                if (!w) return null;
                return (
                  <li
                    key={toolId(tool)}
                    id={toolId(tool)}
                    className={`nv-outside__tool${folds.has(toolId(tool)) ? ' is-open' : ''}${fade(tool)}`}
                    style={hue(w.accent)}
                  >
                    <button type="button" className="nv-fold" aria-expanded={folds.has(toolId(tool))} onClick={() => toggleFold(toolId(tool))}>
                      <span className="visually-hidden">{uiT('narrPage.toggle', locale)}</span>
                    </button>
                    <p className="nv-outside__world">
                      <button type="button" onClick={() => openWorld(w.id)}>
                        {t(w.title, locale)}
                      </button>
                      <span className="nv-tool__arch">{chapterName(w.chapterId)}</span>
                    </p>
                    <p className="nv-outside__title">
                      {tool.title}
                      {tool.aside ? <span className="nv-tool__aside"> ({tool.aside})</span> : null}
                    </p>
                    <p className="nv-outside__text">{textOf(tool)}</p>
                    <a className="nv-outside__read" href={withBase(base, worldPath(w.id, 'analysis', { hash: w.anchor }))}>
                      {uiT('narrPage.readAnalysis', locale)}
                    </a>
                  </li>
                );
              }),
          )}
        </ul>
        {/* kotva způsobu „Zákony světa“ z karty světa a dřívějších odkazů */}
        {outsideTechs.map((tech) => (
          <span key={tech.id} id={tech.id} className="nv-outside__anchor" aria-hidden="true" />
        ))}
      </section>

      {/* ---------- Poetika archetypů (druhé kolo rozboru, B1) ---------- */}
      <section className="nv-archs" id={ARCH_ID} aria-labelledby={`${ARCH_ID}-h`}>
        <NightChapter titleId={`${ARCH_ID}-h`} title={uiT('narrPage.archsTitle', locale)} />
        <ul className="nv-archs__list">
          {archPoetics.map((a) => {
            const c = chapters.find((x) => x.id === a.id);
            const accent = worlds.find((w) => w.chapterId === a.id)?.accent;
            const over = overRings(a.counts, archAtlas);
            const own = a.counts.slice(ownFrom).reduce((n, x) => n + x, 0);
            const titles = rings.map((r, k) => `${t(r.label, locale)}: ${a.counts[k]} ${zPrep(a.total, locale)} ${a.total}`);
            return (
              <li
                key={a.id}
                className={`nv-arch${hlArch === a.id ? ' is-active' : ''}${hlArch && hlArch !== a.id ? ' is-faded' : ''}`}
                style={accent ? hue(accent) : undefined}
              >
                <a className="nv-arch__name" href={withBase(base, `/archetypy/${a.id}/`)}>
                  {c ? t(c.short ?? c.title, locale) : a.id}
                </a>
                <ShareGlyph counts={a.counts} own={ownFrom} titles={titles} atlas={archAtlas} />
                <p className="nv-arch__line">
                  {over.length
                    ? fill(uiT(over.length > 1 ? 'narrPage.archOverMany' : 'narrPage.archOver', locale), { rings: joinList(over.map((k) => ringName(rings[k].id)), locale) })
                    : uiT('narrPage.archOverNone', locale)}
                </p>
                <p className="nv-arch__line">
                  {fill(uiT('narrPage.archOwn', locale), { c: String(own), z: zPrep(a.total, locale), n: String(a.total) })}
                </p>
                <button
                  type="button"
                  className="nv-arch__hl"
                  aria-pressed={hlArch === a.id}
                  onClick={() => {
                    setHighlight(hlArch === a.id ? null : a.id, hlMode);
                    if (hlArch !== a.id) goTo(SPECTRUM_ID, 'smooth');
                  }}
                >
                  {uiT(hlArch === a.id ? 'narrPage.archHlOff' : 'narrPage.archHl', locale)}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------- Podpis světů ---------- */}
      <section className="nv-worlds" id={WORLDS_ID} aria-labelledby={`${WORLDS_ID}-h`}>
        <NightChapter
          titleId={`${WORLDS_ID}-h`}
          title={uiT('narrPage.worldsTitle', locale)}
          side={
            <div className="nv-sort" role="group" aria-label={uiT('narrPage.sortLabel', locale)}>
              {(['archetype', 'alpha'] as const).map((s) => (
                <button key={s} type="button" aria-pressed={sort === s} onClick={() => setSort(s)}>
                  {uiT(`narrPage.sort${s[0].toUpperCase()}${s.slice(1)}`, locale)}
                </button>
              ))}
            </div>
          }
        />

        {/* telefon: místo tabulky světy se znakem podpisu; klepnutí otevře list poetiky světa */}
        {/* klíč podpisu (dávka 1 Gemini, 2026-12-16): který půlkruh je který kruh */}
        <p className="nv-siglist__key">
          <SignatureGlyph counts={rings.map(() => 1)} own={ownFrom} className="nv-sig nv-sig--key" />
          <span>
            {uiT('narrPage.sigKey', locale).replace('{rings}', joinList(rings.map((r) => t(r.short, locale)), locale))}
          </span>
        </p>
        <ul className="nv-siglist">
          {sortedWorlds.flatMap((w, row) => {
            const prev = row > 0 ? sortedWorlds[row - 1] : null;
            const out = [];
            if (sort === 'archetype' && w.chapterId !== prev?.chapterId)
              out.push(
                <li key={`g-${w.chapterId}`} className="nv-siglist__group">
                  {chapterName(w.chapterId)}
                </li>,
              );
            out.push(
              <li key={w.id} style={hue(w.accent)} className={hlArch && w.chapterId !== hlArch ? 'is-faded' : undefined}>
                <button type="button" onClick={() => openWorld(w.id)}>
                  <SignatureGlyph counts={w.counts} own={ownFrom} />
                  <span>{t(w.title, locale)}</span>
                </button>
              </li>,
            );
            return out;
          })}
        </ul>

        <table ref={matrixRef} className="nv-matrix">
          <colgroup>
            <col className="nv-matrix__c-world" />
            <col className="nv-matrix__c-sig" />
            {rings.map((f) => (
              <col key={f.id} />
            ))}
          </colgroup>
          <thead>
            <tr className="nv-matrix__bands" aria-hidden="true">
              <th colSpan={2} />
              <th colSpan={ownFrom} className="nv-matrix__band">
                {uiT('narrPage.borrowed', locale)}
              </th>
              <th colSpan={rings.length - ownFrom} className="nv-matrix__band nv-matrix__band--own">
                {uiT('narrPage.ownOnly', locale)}
              </th>
            </tr>
            <tr>
              <th scope="col" className="nv-matrix__corner">
                {uiT('narrPage.world', locale)}
              </th>
              <th scope="col" className="nv-matrix__corner nv-matrix__corner--sig">
                {uiT('narrPage.signature', locale)}
              </th>
              {rings.map((f, i) => (
                <th
                  key={f.id}
                  scope="col"
                  className={`nv-matrix__fam${f.own ? ' is-own' : ''}${i === ownFrom ? ' is-own-start' : ''}${sort === i ? ' is-sorted' : ''}`}
                  aria-sort={sort === i ? 'descending' : undefined}
                >
                  <button
                    type="button"
                    onClick={() => setSort(sort === i ? 'archetype' : i)}
                    aria-label={fill(uiT('narrPage.sortByRing', locale), { ring: t(f.label, locale) })}
                  >
                    {t(f.short, locale)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedWorlds.flatMap((w, row) => {
              const prev = row > 0 ? sortedWorlds[row - 1] : null;
              const rowsOut = [];
              if (sort === 'archetype' && w.chapterId !== prev?.chapterId) {
                const n = worlds.filter((x) => x.chapterId === w.chapterId).length;
                rowsOut.push(
                  <tr key={`g-${w.chapterId}`} className="nv-matrix__group">
                    <th scope="rowgroup" colSpan={rings.length + 2}>
                      <span className="nv-matrix__group-name">{chapterName(w.chapterId)}</span>
                      <span className="nv-matrix__group-meta">{worldCountLabel(n, locale)}</span>
                    </th>
                  </tr>,
                );
              }
              rowsOut.push(
                <tr
                  key={w.id}
                  style={hue(w.accent)}
                  className={`${sheet === w.id ? 'is-selected' : ''}${hlArch && w.chapterId !== hlArch ? ' is-faded' : ''}` || undefined}
                >
                  <th scope="row" className="nv-matrix__world">
                    <button type="button" onClick={() => openWorld(w.id)}>
                      {t(w.title, locale)}
                    </button>
                  </th>
                  <td className="nv-matrix__sig">
                    <SignatureGlyph counts={w.counts} own={ownFrom} />
                  </td>
                  {rings.map((f, i) => {
                    const n = w.counts[i];
                    return (
                      <td
                        key={f.id}
                        className={`nv-matrix__cell${f.own ? ' is-own' : ''}${i === ownFrom ? ' is-own-start' : ''}${sort === i ? ' is-sorted' : ''}`}
                        aria-label={`${t(f.label, locale)}: ${n}`}
                      >
                        {n > 0 ? (
                          <span className="nv-matrix__marks">
                            {(worldRingTools.get(`${w.id}|${f.id}`) ?? []).map((tool) => (
                              <a
                                key={toolId(tool)}
                                href={hrefOf(toolId(tool))}
                                className={`nv-matrix__mark${hlMode && tool.mode !== hlMode ? ' is-faded' : ''}`}
                                onClick={(e) => (e.preventDefault(), goTo(toolId(tool), 'smooth'))}
                                aria-label={`${tool.title} (${uiT('narrPage.tipTechnique', locale)}: ${techName(tool.technique)})`}
                              >
                                <span className="nv-matrix__tip" aria-hidden="true">
                                  <span className="nv-matrix__tip-name">{tool.title}</span>
                                  <span className="nv-matrix__tip-tech">
                                    {uiT('narrPage.tipTechnique', locale)}: <em>{techName(tool.technique)}</em>
                                  </span>
                                </span>
                              </a>
                            ))}
                          </span>
                        ) : (
                          <span className="nv-matrix__none" aria-hidden="true" />
                        )}
                      </td>
                    );
                  })}
                </tr>,
              );
              return rowsOut;
            })}
          </tbody>
        </table>
      </section>

      <PoeticsCompass
        base={base}
        locale={locale}
        rings={rings}
        techniques={techniques}
        tools={tools}
        worlds={worlds}
        chapterName={chapterName}
        onOpenWorld={openWorld}
      />

        </>
      )}

      {sheetWorld ? (
        <NarrSheet
          base={base}
          world={sheetWorld}
          chapterName={chapterName(sheetWorld.chapterId)}
          tools={tools.filter((x) => x.world === sheetWorld.id).sort((a, b) => a.index - b.index)}
          rings={rings}
          outside={outside}
          ownFrom={ownFrom}
          techById={techById}
          similar={similarTo(sheetWorld.id)}
          onClose={closeSheet}
          onOpenWorld={openWorld}
          hrefOf={hrefOf}
          onGo={(anchor) => {
            // nástroj leží pod listem: list se zavře, aby byl nástroj vidět
            if (anchor.startsWith('n-')) closeSheet();
            goTo(anchor, 'smooth');
          }}
        />
      ) : null}
    </div>
  );
}

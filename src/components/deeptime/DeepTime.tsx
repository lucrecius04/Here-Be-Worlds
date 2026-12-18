import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import ViewLead from '../i18n/ViewLead';
import { joinList } from '../../lib/list-join';
import { t, uiT, worldsCountLabel, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import {
  DECADES,
  SCALE,
  measuredHeight,
  mythTop,
  breakZone,
  agoMid,
  depthY,
  formatAgo,
  formatDuration,
  isRange,
  summarize,
  gameParts,
  laterParts,
  roundYears,
  yearsAt,
  type DeepEvent,
  type DeepKind,
  type GamePart,
  type LaterPart,
} from '../../lib/deep-time';
import type { DeepTimeWorld } from '../../lib/deep-time-pages';
import type { ThemeChapter } from '../../lib/theme-pages';
import OurTimeline from './OurTimeline';
import PartTip, { markOf, tipFor, type PartMark, type TipState } from './PartTip';
import { CrackV, PartV } from './marks';
import AnatomyKey from './AnatomyKey';
import DeepIndex from './DeepIndex';
import PlayedShare from './PlayedShare';
import '../../styles/deep-time.css';

type Props = { base: string; worlds: DeepTimeWorld[]; chapters: ThemeChapter[]; now: number };
type Sort = 'depth' | 'archetype';
type View = 'auto' | 'chart' | 'index';
/** Řez napříč světy: hloubka v jednotkách grafu a strana stupnice, ze které čtenář řez vede. */
type Slice = { y: number; side: 'l' | 'r'; pinned?: boolean };

const hue = (accent: { light: string; dark: string }) =>
  ({ '--dt-hue-l': accent.light, '--dt-hue-d': accent.dark }) as CSSProperties;

/**
 * Rozměry grafu: na počítači se jmény světů, na telefonu úzké vrty bez jmen.
 * Na telefonu s jediným archetypem (`focusCount`) širší vrty a jména jako na počítači.
 * `lz` = pásmo nad hladinou pro pozdější díly (pod jmény), `ear` = přesah rysky dílu, `ring` = kroužek pozdějšího dílu.
 */
function geometry(compact: boolean, focusCount = 0, longestName = 0, hasLater = true) {
  if (compact && focusCount) {
    // Nejvýš o kousek širší než u Fantasy (12 světů), aby se málo světů nezvětšilo přes celý displej.
    const pitch = Math.min(40, (390 - 80 - 8) / focusCount);
    const lz = hasLater ? 34 : 0;
    // Nad hladinou jen tolik místa, kolik potřebuje nejdelší jméno (a pozdější díly).
    const top = Math.round(18 + longestName * 7.4) + lz;
    return { gutter: 80, right: 0, pitch, col: Math.round(pitch * 0.5), top, groupGap: 0, label: 12.5, decade: 68, lz, ear: 3, ring: 2.6 };
  }
  // Na telefonu (od 2026-12-10) graf ve čitelném měřítku se jmény, posouvá se do stran; `right` = stupnice i vpravo.
  return compact
    ? { gutter: 62, right: 50, pitch: 14, col: 8, top: 150, groupGap: 8, label: 10, decade: 62, lz: 26, ear: 2, ring: 2.2 }
    : { gutter: 132, right: 76, pitch: 19, col: 11, top: 200, groupGap: 14, label: 10.5, decade: SCALE.decade, lz: 50, ear: 3, ring: 3 };
}

/**
 * Výšky kroužků pozdějších dílů nad hladinou: logaritmicky podle odstupu od přítomnosti
 * (malé měřítko jen pro pořadí a řád), kroužky se nepřekrývají.
 */
function laterHeights(afters: number[], lz: number, ring: number) {
  const out: number[] = [];
  let last = -Infinity;
  for (const a of afters) {
    let h = Math.min(lz - ring - 2, lz * 0.18 + lz * 0.22 * Math.log10(1 + a));
    if (h < last + 2 * ring + 1.5) h = last + 2 * ring + 1.5;
    out.push(h);
    last = h;
  }
  return out;
}

const DECADE_KEYS = [
  'deepTime.d0',
  'deepTime.d1',
  'deepTime.d2',
  'deepTime.d3',
  'deepTime.d4',
  'deepTime.d5',
  'deepTime.d6',
  'deepTime.d7',
  'deepTime.d8',
  'deepTime.d9',
  'deepTime.d10',
];

function useCompact() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const on = () => setCompact(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return compact;
}

/** Střední šířka okna (761–1239 px, audit Fable 10.12, 2026-12-17): graf by se zmenšil pod čitelné písmo (9–10 px),
 *  proto zůstává v plné velikosti a posouvá se do stran ve vlastním rámu; naše časová osa bere podobu telefonu. */
function useMid() {
  const [mid, setMid] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 761px) and (max-width: 1239px)');
    const on = () => setMid(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mid;
}

/** Šířka jména v jednotkách grafu (odhad podle počtu znaků, Public Sans). */
const nameLen = (name: string, size: number) => name.length * size * 0.56;

function useTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia('(hover: none)').matches), []);
  return touch;
}

/** Nejhlubší umístěná událost slovy (u odhadu „řádově tisíce let“). */
function deepLabel(sum: ReturnType<typeof summarize>, locale: Locale) {
  return sum.deepestEvent ? formatAgo(sum.deepestEvent, locale, true) : formatDuration(sum.deepest, locale);
}

/** Ikona cyklických dějin: stejný tvar jako v grafu (kruh se šipkou). */
function CycleIcon() {
  return (
    <svg className="dt-cycle-icon" viewBox="-6 -7 12 12" aria-hidden="true">
      <path d="M-4 0a4 4 0 1 0 4-4m0 0l-1.8-1.6M0-4l-1.8 1.6" />
    </svg>
  );
}

function KindMark({ kind }: { kind: DeepKind }) {
  return <span className={`dt-kind dt-kind--${kind}`} aria-hidden="true" />;
}

export default function DeepTime({ base, worlds, chapters, now }: Props) {
  const locale = useLocale();
  const compact = useCompact();
  const mid = useMid();
  const [sort, setSort] = useState<Sort>('depth');
  // Na telefonu: jen jeden archetyp, aby byly vrty širší a se jmény.
  const [only, setOnly] = useState<string | null>(null);
  // ?archetyp=<id> (odkaz ze stránky archetypu, 2026-12-12): řazení podle archetypu a jeho sloupce zvýrazněné
  const [arch, setArch] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [view, setView] = useState<View>('auto');
  const [slice, setSlice] = useState<Slice | null>(null);
  const touch = useTouch();
  // Na telefonu je výchozí Rejstřík hlubin, na počítači graf.
  const listView = view === 'index' || (view === 'auto' && compact);
  const panelRef = useRef<HTMLElement>(null);
  // Odkaz s ?svet=<id> (např. z vraku na Moři světů) rovnou otevře průřez světa.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('svet');
    if (id && worlds.some((w) => w.id === id)) setPicked(id);
    const a = new URLSearchParams(window.location.search).get('archetyp');
    if (a && chapters.some((c) => c.id === a)) {
      setArch(a);
      setSort('archetype');
      setOnly(a);
    }
  }, [worlds, chapters]);
  // Na užším displeji je průřez pod grafem: po výběru světa na něj sjeď.
  useEffect(() => {
    if (!picked || !window.matchMedia('(max-width: 1100px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const panel = panelRef.current;
    if (!panel) return;
    // Zakotvit přesně pod lepivý pruh s řazením (a hlavičku webu, je-li vidět).
    const bar = document.querySelector('.dt-sticky');
    const barTop = bar ? parseFloat(getComputedStyle(bar).top) || 0 : 0;
    const cover = barTop + (bar ? bar.getBoundingClientRect().height : 0) + 12;
    window.scrollTo({ top: panel.getBoundingClientRect().top + window.scrollY - cover, behavior: reduce ? 'auto' : 'smooth' });
  }, [picked]);

  const items = useMemo(
    () => worlds.map((w) => ({ ...w, sum: summarize(w.deep), parts: gameParts(w.deep), later: laterParts(w.deep) })),
    [worlds],
  );
  const focusOn = compact && sort === 'archetype' && only ? only : null;
  const shown = useMemo(() => (focusOn ? items.filter((w) => w.chapterId === focusOn) : items), [items, focusOn]);
  const longestName = focusOn ? Math.max(...shown.map((w) => t(w.title, locale).length)) : 0;
  const hasLater = shown.some((w) => w.later.length > 0);
  const g = useMemo(
    () => geometry(compact, focusOn ? shown.length : 0, longestName, hasLater),
    [compact, focusOn, shown.length, longestName, hasLater],
  );
  const svgRef = useRef<SVGSVGElement>(null);
  const figRef = useRef<HTMLElement>(null);
  // Popisek dílu u kurzoru (jen myš; na dotyku otevře klepnutí průřez se všemi díly).
  const [tip, setTip] = useState<TipState | null>(null);
  const chapterOrder = useMemo(() => new Map(chapters.map((c, i) => [c.id, i])), [chapters]);

  // Pořadí a vodorovné polohy vrtů (při přeřazení se vrty přesunou plynule).
  const layout = useMemo(() => {
    const sorted = [...shown].sort((a, b) =>
      sort === 'depth'
        ? b.sum.deepest - a.sum.deepest || b.sum.deepestMid - a.sum.deepestMid || Number(b.sum.hasMyth) - Number(a.sum.hasMyth) || a.number - b.number
        : (chapterOrder.get(a.chapterId) ?? 0) - (chapterOrder.get(b.chapterId) ?? 0) || b.sum.deepest - a.sum.deepest || b.sum.deepestMid - a.sum.deepestMid,
    );
    const xs = new Map<string, number>();
    const groups: Array<{ id: string; x1: number; x2: number }> = [];
    let x = g.gutter;
    let prev: string | null = null;
    for (const w of sorted) {
      if (sort === 'archetype' && prev !== null && prev !== w.chapterId) x += g.groupGap;
      if (sort === 'archetype' && prev !== w.chapterId) groups.push({ id: w.chapterId, x1: x, x2: x });
      xs.set(w.id, x);
      if (sort === 'archetype') groups[groups.length - 1].x2 = x + g.pitch;
      x += g.pitch;
      prev = w.chapterId;
    }
    // Na telefonu s jedním archetypem drží graf šířku displeje, takže se nezvětšuje.
    const colsEnd = compact && focusOn ? Math.max(x + 8, 390) : x + 8;
    return { sorted, xs, groups, colsEnd, width: colsEnd + g.right };
  }, [shown, sort, g, chapterOrder, compact, focusOn]);

  const MEASURED_HEIGHT = measuredHeight(g.decade);
  const MYTH_TOP = mythTop(g.decade);
  const height = g.top + MYTH_TOP + SCALE.myth + 6;
  const Y = (years: number) => g.top + depthY(years, g.decade);
  const mythY = (i: number) => g.top + MYTH_TOP + 16 + i * 17;
  const cycleY = g.top + MYTH_TOP + SCALE.myth - 10;

  const focus = picked ?? hover;
  const active = items.find((w) => w.id === focus) ?? null;

  // Řez napříč: události všech světů, které leží v hloubce řezu (± 7 jednotek grafu).
  const sliceYears = slice ? yearsAt(slice.y - g.top, g.decade) : null;
  const sliceHits = useMemo(() => {
    if (!slice || sliceYears === null) return [];
    const out: Array<{ w: (typeof items)[number]; e: DeepEvent; y: number }> = [];
    for (const w of layout.sorted) {
      for (const e of w.deep.events) {
        const m = agoMid(e.ago);
        if (e.after !== undefined || m === null || m <= 0) continue;
        const y = g.top + depthY(m, g.decade);
        if (Math.abs(y - slice.y) <= 7) out.push({ w, e, y });
      }
    }
    return out;
  }, [slice, sliceYears, layout.sorted, g]);
  const sliceIds = new Set(sliceHits.map((h) => h.w.id));
  // Řez vede najetí na stupnici; klik (na dotyku klepnutí) ho zastaví, aby šel v klidu prohlédnout (2026-12-10).
  const sliceAt = (ev: { clientY: number }, side: 'l' | 'r', pinned = false) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const y = ((ev.clientY - r.top) * height) / r.height;
    const max = g.top + MEASURED_HEIGHT;
    setSlice(y < g.top + 1 || y > max ? null : { y, side, pinned });
  };
  // Zastavený řez zavře klepnutí mimo stupnici a rámeček, nebo Esc.
  useEffect(() => {
    if (!slice) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element).closest('.dt-gutter, .dt-slicebox')) setSlice(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSlice(null);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [slice]);
  // Poznámky kartografa zmizí po prvním najetí na sloupec, výběru, řezu, nebo samy po 30 s (2026-12-10, majitel).
  const [notesGone, setNotesGone] = useState(false);
  useEffect(() => {
    if (focus || slice) setNotesGone(true);
  }, [focus, slice]);
  useEffect(() => {
    const id = window.setTimeout(() => setNotesGone(true), 30000);
    return () => window.clearTimeout(id);
  }, []);
  const showNotes = !compact && !listView && sort === 'depth' && !notesGone;

  // Jméno u dna sloupce (dávka A): pod nejhlubší událostí, svisle jako jméno nahoře; vynechá se, kde by
  // narazilo na mýtické kroužky nebo spodek grafu.
  const footSize = g.label - 0.5;
  const footOf = (w: (typeof items)[number]) => {
    const yEnd = w.sum.deepest > 0 ? Y(w.sum.deepest) : g.top;
    const y0 = yEnd + (w.sum.deepest > 0 ? 7 : 8);
    const len = nameLen(t(w.title, locale), footSize);
    const limit = w.deep.events.some((e) => e.ago === 'myth') ? mythY(0) - 8 : g.top + MYTH_TOP + SCALE.myth - 4;
    return y0 + len > limit ? null : { y0, len };
  };

  // Poznámky kartografa (dávka E): jen na počítači, při řazení podle hloubky a bez výběru.
  const notes = useMemo(() => {
    if (compact || sort !== 'depth') return [];
    const xOf = (id: string) => layout.xs.get(id);
    const out: Array<{ key: string; name: string; text: string; x: number; y: number; anchor: 'start' | 'end'; leader: string | null }> = [];
    const width = 34; // znaků na řádek
    const me = items.find((w) => w.id === 'mass-effect');
    const xm = xOf('mass-effect');
    const leftmostShallow = layout.sorted.findIndex((w) => w.sum.deepest < 10 ** SCALE.abyssLog);
    if (me && xm !== undefined && leftmostShallow > 0) {
      const tx = g.gutter + (leftmostShallow + 1) * g.pitch + 6;
      const ty = Y(10 ** 6.45);
      out.push({ key: 'me', name: t(me.title, locale), text: uiT('deepTime.noteMass', locale), x: tx, y: ty, anchor: 'start', leader: null });
    }
    const nier = items.find((w) => w.id === 'nier-automata');
    const xn = xOf('nier-automata');
    if (nier && xn !== undefined && leftmostShallow > 0) {
      const tx = g.gutter + (leftmostShallow + 15) * g.pitch + 6;
      const ty = Y(10 ** 6.45);
      out.push({ key: 'nier', name: t(nier.title, locale), text: uiT('deepTime.noteNier', locale), x: tx, y: ty, anchor: 'start', leader: null });
    }
    const pat = items.find((w) => w.id === 'pathologic');
    const xp = xOf('pathologic');
    if (pat && xp !== undefined) {
      const tx = xp + g.col + 3;
      const ty = Y(2.2e4);
      out.push({ key: 'pat', name: t(pat.title, locale), text: uiT('deepTime.notePatho', locale), x: tx, y: ty, anchor: 'end', leader: `M${tx},${g.top + 4} V${ty - 15}` });
    }
    return out.map((n) => {
      const words = n.text.split(' ');
      const lines: string[] = [];
      let line = '';
      for (const wd of words) {
        if ((line + ' ' + wd).trim().length > width && line) {
          lines.push(line);
          line = wd;
        } else line = (line + ' ' + wd).trim();
      }
      if (line) lines.push(line);
      return { ...n, lines };
    });
  }, [compact, sort, layout, items, locale, g]);

  const records = useMemo(() => {
    const deepest = Math.max(...items.map((w) => w.sum.deepest));
    const placedWorlds = items.filter((w) => w.sum.deepest > 0 && !w.sum.noDates);
    const shallow = Math.min(...placedWorlds.map((w) => w.sum.deepest));
    return {
      deepest,
      deepestWorlds: items.filter((w) => w.sum.deepest === deepest),
      shallow,
      shallowWorlds: placedWorlds.filter((w) => w.sum.deepest === shallow),
      noDates: items.filter((w) => w.sum.noDates),
    };
  }, [items]);

  const names = (list: typeof items) => joinList(list.map((w) => t(w.title, locale)), locale);

  return (
    <div className="dt-page">
      <header className="atlas-page__head page-band dt-head is-night">
        <h1 className="atlas-page__title display">{uiT('deepTime.title', locale)}</h1>
        <p className="atlas-page__lead">
          <ViewLead id="deep" base={base}>{uiT('deepTime.lead', locale)}</ViewLead>
        </p>
      </header>

      <dl className="dt-records">
        <div>
          <dt>{uiT('deepTime.deepest', locale)}</dt>
          <dd className="dt-records__value">{formatDuration(records.deepest, locale)}</dd>
          <dd className="dt-records__who">{names(records.deepestWorlds)}</dd>
        </div>
        <div>
          <dt>{uiT('deepTime.shallowest', locale)}</dt>
          <dd className="dt-records__value">{formatDuration(records.shallow, locale)}</dd>
          <dd className="dt-records__who">{names(records.shallowWorlds)}</dd>
        </div>
        <div>
          <dt>{uiT('deepTime.noDates', locale)}</dt>
          <dd className="dt-records__value">{worldsCountLabel(records.noDates.length, locale)}</dd>
          <dd className="dt-records__who">{names(records.noDates)}</dd>
          <dd className="dt-records__note">{uiT('deepTime.noDatesNote', locale)}</dd>
        </div>
      </dl>

      <div className="dt-sticky">
      <div className="dt-toolbar">
        <div className="dt-sort" role="group" aria-label={uiT('deepTime.sort', locale)}>
          <span className="dt-sort__label" aria-hidden="true">
            {uiT('deepTime.sort', locale)}
          </span>
          {(['depth', 'archetype'] as const).map((key) => (
            <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
              {uiT(key === 'depth' ? 'deepTime.sortDepth' : 'deepTime.sortArchetype', locale)}
            </button>
          ))}
        </div>
        <div className="dt-view" role="group" aria-label={uiT('deepTime.viewLabel', locale)}>
          {(['chart', 'index'] as const).map((key) => (
            <button key={key} type="button" aria-pressed={(key === 'index') === listView} onClick={() => setView(key)}>
              {uiT(key === 'chart' ? 'deepTime.viewChart' : 'deepTime.viewIndex', locale)}
            </button>
          ))}
        </div>
        <div className="dt-pickrow">
        <label className="dt-pick">
          <span className="visually-hidden">{uiT('deepTime.pick', locale)}</span>
          <select value={picked ?? ''} onChange={(e) => setPicked(e.target.value || null)}>
            <option value="">{uiT('deepTime.pick', locale)}</option>
            {[...items]
              .sort((a, b) => t(a.title, locale).localeCompare(t(b.title, locale), locale))
              .map((w) => (
                <option key={w.id} value={w.id}>
                  {t(w.title, locale)}
                </option>
              ))}
          </select>
        </label>
        {picked ? (
          <button type="button" className="dt-clear" onClick={() => setPicked(null)}>
            {uiT('deepTime.clearPick', locale)}
          </button>
        ) : null}
        {arch && !picked ? (
          <button
            type="button"
            className="dt-clear"
            onClick={() => {
              setArch(null);
              const url = new URL(window.location.href);
              url.searchParams.delete('archetyp');
              window.history.replaceState(null, '', url);
            }}
          >
            {uiT('deepTime.clearArch', locale).replace('{x}', t(chapters.find((c) => c.id === arch)?.short ?? { en: arch }, locale))}
          </button>
        ) : null}
        </div>
      </div>
      {compact && sort === 'archetype' && !listView ? (
        <div className="dt-only" role="group" aria-label={uiT('deepTime.onlyLabel', locale)}>
          <button type="button" aria-pressed={!only} onClick={() => setOnly(null)}>
            {uiT('deepTime.onlyAll', locale)}
          </button>
          {chapters.map((c) => (
            <button key={c.id} type="button" aria-pressed={only === c.id} style={hue(c.accent)} onClick={() => setOnly(only === c.id ? null : c.id)}>
              <span className="dt-only__dot" aria-hidden="true" />
              {t(c.short, locale)}
            </button>
          ))}
        </div>
      ) : null}
      </div>
      <AnatomyKey locale={locale} base={base} compact={compact} touch={touch} list={listView} />

      <div className={`dt-layout${active && picked ? ' has-panel' : ''}`}>
        <div className="dt-main">
        {listView ? (
          <DeepIndex
            items={layout.sorted}
            chapters={chapters}
            locale={locale}
            picked={picked}
            hover={hover}
            onPick={setPicked}
            onHover={setHover}
            mythLabel={uiT('deepTime.myth', locale)}
            noDatesLabel={uiT('deepTime.noDatesShort', locale)}
          />
        ) : (
        <>
        {mid ? <p className="dt-ours__hint dt-chart-hint">{uiT('deepTime.chartSwipe', locale)}</p> : null}
        <div className={`dt-scroll${compact && !focusOn ? ' is-wide' : ''}${mid ? ' is-mid' : ''}`}>
        <figure
          className="dt-chart"
          ref={figRef}
          style={compact && !focusOn ? { width: `${layout.width}px` } : undefined}
          onMouseLeave={() => {
            setHover(null);
            setTip(null);
          }}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${layout.width} ${height}`}
            className={slice ? 'has-slice' : focus ? 'has-focus' : arch ? 'has-arch' : undefined}
            role="group"
            aria-label={uiT('deepTime.chartLabel', locale)}
          >
            <defs>
              <linearGradient id="dt-abyss" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="dt-abyss-0" />
                <stop offset="1" className="dt-abyss-1" />
              </linearGradient>
              <pattern id="dt-fog" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="6" className="dt-fog-line" />
              </pattern>
              <pattern id="dt-unsure" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <line x1="0" y1="0" x2="0" y2="4" className="dt-unsure-line" />
              </pattern>
              {items.map((w) => (
                <linearGradient key={w.id} id={`dt-fade-${w.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" className="dt-fade-0" style={hue(w.accent)} />
                  <stop offset="1" className="dt-fade-1" style={hue(w.accent)} />
                </linearGradient>
              ))}
            </defs>

            {/* hlubina: tmavne dolů, pod ní mýtický čas v mlze */}
            <rect x={g.gutter - 6} y={g.top} width={layout.colsEnd - g.gutter + 6} height={MEASURED_HEIGHT} fill="url(#dt-abyss)" />
            {/* pásy po řádech jako vrstvy horniny: každý druhý řád o tón tmavší */}
            {DECADES.filter((d) => d % 2 === 1 && d !== SCALE.detailLog).map((d) => {
              const a = Y(10 ** d);
              const b = Y(10 ** Math.min(d + 1, SCALE.maxLog));
              return <rect key={`s${d}`} className="dt-stratum" x={g.gutter - 6} y={a} width={layout.colsEnd - g.gutter + 6} height={b - a} />;
            })}
            <rect className="dt-myth-band" x={g.gutter - 6} y={g.top + MYTH_TOP} width={layout.colsEnd - g.gutter + 6} height={SCALE.myth} />
            <rect x={g.gutter - 6} y={g.top + MYTH_TOP} width={layout.colsEnd - g.gutter + 6} height={SCALE.myth} fill="url(#dt-fog)" />

            {/* stupnice */}
            <g className="dt-scale" aria-hidden="true">
              <rect className="dt-subyear" x={g.gutter - 6} y={g.top} width={layout.colsEnd - g.gutter + 6} height={SCALE.subYear} />
              {DECADES.map((d) => {
                // V propasti na telefonu jen milion a miliarda.
                if (compact && d > SCALE.detailLog && d !== 6 && d !== 9) return null;
                const y = Y(10 ** d);
                return (
                  <g key={d}>
                    <line className="dt-grid" x1={g.gutter - 6} x2={layout.colsEnd} y1={y} y2={y} />
                    <text
                      className="dt-scale__label"
                      x={g.gutter - 12}
                      // u zlomu leží popisky přesně na přetržených linkách (horní 100 000, dolní milion)
                      y={y + (d === SCALE.detailLog ? 6.5 : d === SCALE.abyssLog ? 0.5 : 3.5)}
                      textAnchor="end"
                      fontSize={g.label}
                    >
                      {uiT(compact ? `${DECADE_KEYS[d]}s` : DECADE_KEYS[d], locale)}
                    </text>
                    {g.right ? (
                      <text
                        className="dt-scale__label"
                        x={layout.colsEnd + 10}
                        y={y + (d === SCALE.detailLog ? 6.5 : d === SCALE.abyssLog ? 0.5 : 3.5)}
                        fontSize={g.label}
                      >
                        {uiT(`${DECADE_KEYS[d]}s`, locale)}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              <text className="dt-scale__label dt-scale__myth" x={g.gutter - 12} y={g.top + MYTH_TOP + 20} textAnchor="end" fontSize={g.label}>
                {uiT(compact ? 'deepTime.mythShort' : 'deepTime.myth', locale)}
              </text>
              {!compact ? (
                <text className="dt-scale__label dt-scale__myth" x={g.gutter - 12} y={cycleY + 3.5} textAnchor="end" fontSize={g.label}>
                  {uiT('deepTime.cycles', locale)}
                </text>
              ) : null}
              {g.lz ? (
                <text className="dt-scale__label dt-scale__later" x={g.gutter - 12} y={g.top - Math.max(g.lz / 2, 15) + 3.5} textAnchor="end" fontSize={g.label}>
                  {uiT('deepTime.laterInline', locale)}
                </text>
              ) : null}
            </g>

            {/* skupiny archetypů */}
            {sort === 'archetype' && !compact
              ? layout.groups.map((gr) => {
                  const c = chapters.find((x) => x.id === gr.id);
                  return c ? (
                    <g key={gr.id} className="dt-group" style={hue(c.accent)} aria-hidden="true">
                      <line x1={gr.x1} x2={gr.x2 - (g.pitch - g.col)} y1={6} y2={6} />
                      <text x={gr.x1} y={18} fontSize={9.5}>
                        {t(c.short, locale)}
                      </text>
                    </g>
                  ) : null;
                })
              : null}

            {/* vrty */}
            {layout.sorted.map((w) => {
              const x = layout.xs.get(w.id) ?? 0;
              const placed = w.deep.events.filter((e) => typeof e.ago === 'number' || isRange(e.ago));
              const deepestEvent = w.sum.deepestEvent;
              const deepRange = deepestEvent && isRange(deepestEvent.ago) ? deepestEvent.ago : null;
              const yEnd = w.sum.deepest > 0 ? Y(w.sum.deepest) : g.top;
              const solidEnd = deepRange ? Y(deepRange[0]) : yEnd;
              // hranice vrstev (středy událostí), od hladiny dolů
              const bounds = [...new Set(placed.map((e) => agoMid(e.ago) ?? 0).filter((v) => v > 0))]
                .sort((a, b) => a - b)
                .map((v) => Math.min(Y(v), solidEnd));
              const layers: Array<[number, number]> = [];
              let from = g.top;
              for (const b of bounds) {
                if (b > from + 0.4) layers.push([from, b]);
                from = b;
              }
              if (solidEnd > from + 0.4) layers.push([from, solidEnd]);
              const myths = w.deep.events.filter((e) => e.ago === 'myth');
              // Období her: od přítomnosti po nejstarší datovaný díl; praskliny (události) jen v bledých dějinách pod ním.
              const frameEnd = w.sum.played > 0 ? Y(w.sum.played) : g.top;
              const cracks = bounds.filter((b) => b > frameEnd + 0.5);
              const heights = laterHeights(w.later.map((l) => l.after), g.lz, g.ring);
              const marks: PartMark[] = [
                // mýtické události ukazuje stejný popisek jako díly; vnořený <title> by čtečce přidal text
                // do jména sloupce (audit Astra H-101)
                ...myths.map((e, i) => markOf(`m${i}`, mythY(i), e, false)),
                ...w.parts.map((p, i) => markOf(`p${i}`, p.ago > 0 ? Y(p.ago) : g.top, p.e, false)),
                ...w.later.map((l, i) => markOf(`l${i}`, g.top - heights[i], l.e, true)),
              ];
              const tipKeys = tip?.id === w.id ? tip.keys : [];
              const foot = footOf(w);
              const threadFrom = foot ? foot.y0 + foot.len + 5 : Math.max(yEnd, g.top) + 2;
              const label = `${t(w.title, locale)}: ${
                w.sum.noDates ? uiT('deepTime.noDatesShort', locale) : deepLabel(w.sum, locale)
              }`;
              const isFocus = focus === w.id;
              return (
                <g
                  key={w.id}
                  className={`dt-core${isFocus ? ' is-focus' : ''}${picked === w.id ? ' is-picked' : ''}${sliceIds.has(w.id) ? ' is-hit' : ''}${arch === w.chapterId ? ' is-arch' : ''}`}
                  style={{ ...hue(w.accent), transform: `translate(${x}px, 0)` }}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  aria-pressed={picked === w.id}
                  onMouseEnter={() => setHover(w.id)}
                  onFocus={() => setHover(w.id)}
                  onBlur={() => setHover(null)}
                  onPointerMove={(ev) => {
                    if (ev.pointerType !== 'mouse' || !svgRef.current || !figRef.current) return;
                    const next = tipFor(w.id, marks, ev.clientY, svgRef.current, figRef.current, 'v', {
                      after: x + g.col + g.ear + 7,
                      before: x - g.ear - 7,
                    });
                    setTip((prev) => (prev && next && prev.id === next.id && prev.keys.join() === next.keys.join() ? prev : next));
                  }}
                  onPointerLeave={() => setTip(null)}
                  onClick={() => setPicked(picked === w.id ? null : w.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPicked(picked === w.id ? null : w.id);
                    }
                  }}
                >
                  <rect className="dt-hit" x={-(g.pitch - g.col) / 2} y={0} width={g.pitch} height={height} />
                  <text className="dt-name" transform={`translate(${g.col / 2 + 3.5}, ${g.top - 10 - g.lz}) rotate(-90)`} fontSize={g.label + 0.5}>
                    {t(w.title, locale)}
                  </text>
                  <g className="dt-drill" style={{ transformOrigin: `0px ${g.top}px`, animationDelay: `${layout.sorted.indexOf(w) * 22}ms` }}>
                  {/* vrstvy dějin */}
                  {layers.map(([a, b], i) => (
                    <rect key={i} className="dt-layer" x={0} y={a} width={g.col} height={b - a} />
                  ))}
                  {deepRange ? (
                    <rect x={0} y={solidEnd} width={g.col} height={Math.max(yEnd - solidEnd, 1)} fill={`url(#dt-fade-${w.id})`} />
                  ) : null}
                  {/* nejisté vrstvy (odhady nad nejhlubší událostí) */}
                  {placed
                    .filter((e) => isRange(e.ago) && e !== deepestEvent)
                    .map((e, i) => {
                      const [lo, hi] = e.ago as [number, number];
                      return <rect key={`u${i}`} x={0} y={Y(lo)} width={g.col} height={Math.max(Y(hi) - Y(lo), 1)} fill="url(#dt-unsure)" />;
                    })}
                  {/* období her */}
                  {w.sum.played > 0 ? <rect className="dt-played" x={0} y={g.top} width={g.col} height={frameEnd - g.top} /> : null}
                  {/* praskliny mezi vrstvami (jen pod obdobím her) */}
                  {cracks.map((b, i) => (
                    <CrackV key={`c${i}`} x={0} col={g.col} y={b} />
                  ))}
                  {/* hrané díly: zuby z obou stran a uvnitř tenká linka papíru */}
                  {/* díl v přítomnosti světa nese hladina sama, zuby na ní by jen zahustily linku */}
                  {w.parts.map((p, i) => {
                    if (p.ago <= 0) return null;
                    const ear = g.ear + (tipKeys.includes(`p${i}`) ? 2.5 : 0);
                    return <PartV key={`p${i}`} x={0} col={g.col} y={Math.max(g.top + 2.6, Y(p.ago))} ear={ear} />;
                  })}
                  {/* zlomy */}
                  {placed
                    .filter((e) => e.kind === 'catastrophe' && (agoMid(e.ago) ?? 0) > 0)
                    .map((e, i) => {
                      const y = Math.min(Y(agoMid(e.ago)!), yEnd);
                      return <rect key={`k${i}`} className="dt-seam" x={-2} y={y - 1.25} width={g.col + 4} height={2.5} />;
                    })}
                  </g>
                  <g className="dt-late" style={{ animationDelay: `${900 + layout.sorted.indexOf(w) * 22}ms` }}>
                  {/* pozdější díly nad hladinou */}
                  {w.later.length ? (
                    <line className="dt-later" x1={g.col / 2} x2={g.col / 2} y1={g.top - 1} y2={g.top - heights[heights.length - 1] + g.ring} />
                  ) : null}
                  {w.later.map((l, i) => (
                    <circle
                      key={`l${i}`}
                      className={`dt-later-end${l.isGame ? ' is-game' : ''}`}
                      cx={g.col / 2}
                      cy={g.top - heights[i]}
                      r={g.ring + (tipKeys.includes(`l${i}`) ? 1.2 : 0)}
                    />
                  ))}
                  {/* mýtický čas: nit začíná pod jménem u dna */}
                  {(myths.length || w.sum.noDates) && threadFrom < (myths.length ? mythY(0) - 4 : g.top + MYTH_TOP - 4) - 3 ? (
                    <line
                      className="dt-thread"
                      x1={g.col / 2}
                      x2={g.col / 2}
                      y1={threadFrom}
                      y2={myths.length ? mythY(0) - 4 : g.top + MYTH_TOP - 4}
                    />
                  ) : null}
                  {myths.map((_e, i) => (
                    <circle key={`m${i}`} className="dt-myth" cx={g.col / 2} cy={mythY(i)} r={(compact ? 2.2 : 3.4) + (tipKeys.includes(`m${i}`) ? 1 : 0)} />
                  ))}
                  {/* cyklus */}
                  {w.deep.cycle ? (
                    <path
                      className="dt-cycle"
                      transform={`translate(${g.col / 2}, ${cycleY})`}
                      d={compact ? 'M-2.5 0a2.5 2.5 0 1 0 2.5-2.5' : 'M-4 0a4 4 0 1 0 4-4m0 0l-1.8-1.6M0-4l-1.8 1.6'}
                    />
                  ) : null}
                  </g>
                  {/* hloubka u kurzoru */}
                  {isFocus && !compact && tip?.id !== w.id ? (
                    <g className="dt-tip" aria-hidden="true">
                      <line x1={-6 - x + g.gutter} x2={0} y1={yEnd} y2={yEnd} />
                      <text x={g.col + 6} y={Math.max(yEnd, g.top + 12) + 4}>
                        {w.sum.noDates ? uiT('deepTime.noDatesShort', locale) : deepLabel(w.sum, locale)}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {/* zlom stupnice: přetržená mapa mezi podrobnou částí a propastí */}
            {(() => {
              const [b0, b1] = breakZone(g.decade);
              const y0 = g.top + b0 + 3;
              const y1 = g.top + b1 - 3;
              const x0 = g.gutter - 6;
              const x1 = layout.colsEnd;
              const step = compact ? 8 : 12;
              const amp = compact ? 2.5 : 3.5;
              const zig = (y: number) => {
                const pts: string[] = [];
                for (let x = x0, i = 0; x <= x1 + step; x += step, i++) pts.push(`${x},${y + (i % 2 ? amp : -amp)}`);
                return pts.join(' ');
              };
              return (
                <g className="dt-break" aria-hidden="true">
                  <polygon className="dt-break__gap" points={`${zig(y0)} ${zig(y1).split(' ').reverse().join(' ')}`} />
                  <polyline className="dt-break__edge" points={zig(y0)} />
                  <polyline className="dt-break__edge" points={zig(y1)} />
                  {/* události, které padnou do zlomu (Halo, Outer Wilds): zlom jako tušová spára, jiné jako linka v barvě archetypu */}
                  {layout.sorted.flatMap((w) =>
                    w.deep.events
                      .filter((e) => {
                        const m = agoMid(e.ago);
                        return e.after === undefined && m !== null && m > 10 ** SCALE.detailLog && m < 10 ** SCALE.abyssLog;
                      })
                      .map((e, k) => {
                        const x = layout.xs.get(w.id) ?? 0;
                        const y = Y(agoMid(e.ago)!);
                        return e.kind === 'catastrophe' ? (
                          <rect key={`${w.id}-${k}`} className="dt-seam" x={x - 2} y={y - 1.25} width={g.col + 4} height={2.5} />
                        ) : (
                          <line key={`${w.id}-${k}`} className="dt-break__mark" style={hue(w.accent)} x1={x} x2={x + g.col} y1={y} y2={y} />
                        );
                      }),
                  )}
                </g>
              );
            })()}

            {/* jména u dna sloupců (nad zlomem stupnice, aby je nepřekryl) */}
            <g className="dt-feet" aria-hidden="true">
              {layout.sorted.map((w) => {
                const f = footOf(w);
                if (!f) return null;
                const x = layout.xs.get(w.id) ?? 0;
                return (
                  <g
                    key={w.id}
                    className={`dt-foot${focus === w.id ? ' is-focus' : ''}${sliceIds.has(w.id) ? ' is-hit' : ''}`}
                    style={{ ...hue(w.accent), transform: `translate(${x}px, 0)` }}
                  >
                    <text transform={`translate(${g.col / 2 + 3.4}, ${f.y0}) rotate(-90)`} textAnchor="end" fontSize={footSize}>
                      {t(w.title, locale)}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* poznámky kartografa */}
            <g className={`dt-notes${showNotes ? '' : ' is-hidden'}`} aria-hidden={!showNotes}>
              {notes.map((n) => (
                <g key={n.key} className="dt-note">
                  {n.leader ? <path className="dt-note__leader" d={n.leader} /> : null}
                  <text x={n.x} y={n.y} textAnchor={n.anchor} fontSize={12.5}>
                    <tspan className="dt-note__name">{n.name}</tspan>
                    {n.lines.map((l, i) => (
                      <tspan key={i} x={n.x} dy={15.5}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                </g>
              ))}
            </g>

            {/* řez napříč: linka přes všechny sloupce a značky událostí v té hloubce */}
            {slice ? (
              <g className={`dt-slice${slice.pinned ? ' is-pinned' : ''}`} aria-hidden="true">
                <line x1={g.gutter - 6} x2={layout.colsEnd} y1={slice.y} y2={slice.y} />
                {sliceHits.map((h, i) => (
                  <circle key={i} cx={(layout.xs.get(h.w.id) ?? 0) + g.col / 2} cy={h.y} r={compact ? 3.4 : 4.6} />
                ))}
              </g>
            ) : null}
            {/* stupnice vlevo a vpravo: najetí vede řez */}
            {(['l', 'r'] as const).map((side) =>
              side === 'r' && !g.right ? null : (
                <rect
                  key={side}
                  className="dt-gutter"
                  x={side === 'l' ? 0 : layout.colsEnd + 2}
                  y={g.top}
                  width={side === 'l' ? g.gutter - 8 : g.right - 2}
                  height={MEASURED_HEIGHT}
                  onPointerMove={(e) => {
                    if (e.pointerType === 'mouse' && !slice?.pinned) sliceAt(e, side);
                  }}
                  onPointerDown={(e) => sliceAt(e, side, true)}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse' && !slice?.pinned) setSlice(null);
                  }}
                />
              ),
            )}

            {/* hladina: teď */}
            <line className="dt-surface" x1={g.gutter - 6} x2={layout.colsEnd} y1={g.top} y2={g.top} />
            <text className="dt-scale__now" x={g.gutter - 12} y={g.top + 4} textAnchor="end" fontSize={g.label}>
              {uiT('deepTime.now', locale)}
            </text>
          </svg>
          {tip ? <PartTip tip={tip} locale={locale} accent={items.find((w) => w.id === tip.id)?.accent} /> : null}
          {slice ? (
            <SliceBox
              key={slice.pinned ? `p${Math.round(slice.y)}` : 'live'}
              years={sliceYears}
              hits={sliceHits}
              side={slice.side}
              pinned={!!slice.pinned}
              onClose={() => setSlice(null)}
              top={(slice.y / height) * 100}
              edge={((slice.side === 'l' ? g.gutter : layout.width - layout.colsEnd) / layout.width) * 100}
              locale={locale}
            />
          ) : null}
        </figure>
        </div>
        </>
        )}
        <PlayedShare items={items} locale={locale} compact={compact} picked={picked} hover={hover} onPick={setPicked} onHover={setHover} />
        <OurTimeline worlds={items} chapterOrder={sort === 'archetype' ? chapterOrder : undefined} now={now} locale={locale} compact={compact || mid} picked={picked} onPick={setPicked} hover={hover} onHover={setHover} />
        </div>

        <aside className="dt-panel" aria-live="polite" ref={panelRef}>
          {active && picked ? (
            <WorldPanel world={active} base={base} locale={locale} chapters={chapters} pinned onClose={() => setPicked(null)} />
          ) : null}
        </aside>
      </div>
    </div>
  );
}

/**
 * Řez napříč světy: hloubka a události všech světů, které v ní leží. Rámeček stojí nad linkou řezu, aby bylo
 * vidět, co leží pod ní (kam čtenář jede dál); když se nad linku nevejde, je pod ní. Zastavený řez má křížek
 * a rozbalí všechny události.
 */
function SliceBox({
  years,
  hits,
  side,
  pinned,
  onClose,
  top,
  edge,
  locale,
}: {
  years: number | null;
  hits: Array<{ w: DeepTimeWorld; e: DeepEvent; y: number }>;
  side: 'l' | 'r';
  pinned: boolean;
  onClose: () => void;
  top: number;
  edge: number;
  locale: Locale;
}) {
  const MAX = 6;
  const [all, setAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [above, setAbove] = useState(false);
  // Pod linkou o kus níž (2026-12-10, majitel: „spíše dolů“), aby byl vidět pruh pod linkou;
  // nad linku jen tehdy, když by se pod ni na obrazovku nevešel a nad ni ano.
  useLayoutEffect(() => {
    const box = ref.current;
    const fig = box?.parentElement;
    if (!box || !fig) return;
    const r = fig.getBoundingClientRect();
    const lineY = r.top + (top / 100) * r.height;
    const bar = document.querySelector('.dt-sticky')?.getBoundingClientRect().bottom ?? 0;
    const h = box.offsetHeight;
    const gap = parseFloat(getComputedStyle(document.documentElement).fontSize) * 4.5;
    const fitsBelow = lineY + gap + h < window.innerHeight - 8;
    const fitsAbove = lineY - h - 14 > Math.max(bar, 0);
    setAbove(!fitsBelow && fitsAbove);
  }, [top, hits.length, all]);
  const head = years === null ? uiT('deepTime.sliceBreak', locale) : `${formatDuration(roundYears(years), locale)} ${uiT('deepTime.ago', locale)}`;
  const shown = all ? hits : hits.slice(0, MAX);
  return (
    <div
      ref={ref}
      className={`dt-slicebox dt-slicebox--${side}${above ? ' is-above' : ''}${pinned ? ' is-pinned' : ''}${all ? ' is-all' : ''}`}
      style={{ top: `${top}%`, [side === 'l' ? 'left' : 'right']: `calc(${edge}% + 0.5rem)` } as CSSProperties}
      role="status"
    >
      <p className="dt-slicebox__head">{head}</p>
      {pinned ? (
        <button type="button" className="dt-slicebox__close" aria-label={uiT('deepTime.sliceClose', locale)} onClick={onClose}>
          ×
        </button>
      ) : null}
      {years !== null && !hits.length ? <p className="dt-slicebox__none">{uiT('deepTime.sliceNone', locale)}</p> : null}
      {shown.length ? (
        <ul>
          {shown.map((h, i) => (
            <li key={i} style={hue(h.w.accent)}>
              <span className="dt-slicebox__name">{t(h.w.title, locale)}</span>
              <span className="dt-slicebox__text">{h.e.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {hits.length > MAX && !all ? (
        pinned ? (
          <button type="button" className="dt-slicebox__more is-button" onClick={() => setAll(true)}>
            {uiT('deepTime.sliceMore', locale).replace('{n}', String(hits.length - MAX))}
          </button>
        ) : (
          <p className="dt-slicebox__more">{uiT('deepTime.sliceMore', locale).replace('{n}', String(hits.length - MAX))}</p>
        )
      ) : null}
    </div>
  );
}

function WorldPanel({
  world,
  base,
  locale,
  chapters,
  pinned,
  onClose,
}: {
  world: DeepTimeWorld & { sum: ReturnType<typeof summarize>; parts: GamePart[]; later: LaterPart[] };
  base: string;
  locale: Locale;
  chapters: ThemeChapter[];
  pinned: boolean;
  onClose: () => void;
}) {
  const chapter = chapters.find((c) => c.id === world.chapterId);
  const later = world.later.map((l) => l.e);
  // Hry se odehrávají: od nejstaršího datovaného dílu po přítomnost, pak pozdější hry.
  const parts = world.parts;
  const playedText = !parts.length
    ? uiT('deepTime.noGames', locale)
    : parts.length === 1
      ? parts[0].e.when
      : `${parts[0].e.when} – ${parts[parts.length - 1].e.when}`;
  const laterGames = world.later.filter((l) => l.isGame);
  // délka období her v letech (u odhadů přibližně)
  const span =
    parts.length > 1
      ? ` (${parts.some((p) => isRange(p.e.ago)) ? (locale === 'cs' ? 'cca ' : 'c. ') : ''}${formatDuration(world.sum.played, locale)})`
      : '';
  // Od hladiny dolů: přítomnost nahoře, nejstarší dole (jako vrt).
  const down = world.deep.events.filter((e) => e.after === undefined).slice().reverse();
  const row = (e: DeepEvent, i: number) => {
    // Vrak z Moře světů: výňatek z kroniky a odkaz na místo, odkud je (dávka E).
    const wr = world.wrecks[e.when];
    return (
      <li key={i} className={`dt-ev dt-ev--${e.kind}${e.ago === 'myth' ? ' is-myth' : ''}${e.ago === null ? ' is-undated' : ''}`}>
        <span className="dt-ev__depth">{formatAgo(e, locale)}</span>
        <span className="dt-ev__body">
          <span className="dt-ev__when">
            <KindMark kind={e.kind} /> {e.when}
          </span>
          <span className="dt-ev__text">{e.text}</span>
          {wr ? (
            <>
              <span className="dt-ev__excerpt">{wr.excerpt}</span>
              <a className="dt-ev__go" href={withBase(base, `/worlds/${world.id}/?view=${wr.view}${wr.anchor ? `#${wr.anchor}` : ''}`)}>
                {uiT(wr.view === 'appendices' ? 'world.deepToTimeline' : 'world.deepToChronicle', locale)}
              </a>
            </>
          ) : null}
        </span>
      </li>
    );
  };
  return (
    <div className="dt-world" style={hue(world.accent)}>
      <div className="dt-world__top is-night">
      <div className="dt-world__head">
        <p className="dt-panel__kicker">{chapter ? t(chapter.short, locale) : ''}</p>
        {pinned ? (
          <button type="button" className="dt-world__close" onClick={onClose} aria-label={uiT('deepTime.close', locale)}>
            ×
          </button>
        ) : null}
      </div>
      <h2 className="dt-world__name">
        <a href={withBase(base, `/worlds/${world.id}/`)}>{t(world.title, locale)}</a>
      </h2>
      <dl className="dt-world__facts">
        <div>
          <dt>{uiT('deepTime.present', locale)}</dt>
          <dd>{world.deep.present}</dd>
        </div>
        <div>
          <dt>{uiT('deepTime.reach', locale)}</dt>
          <dd>
            {world.sum.noDates ? uiT('deepTime.noDatesShort', locale) : deepLabel(world.sum, locale)}
            {world.sum.hasMyth ? ` + ${uiT('deepTime.mythShort', locale)}` : ''}
          </dd>
        </div>
        <div>
          <dt>{uiT('deepTime.played', locale)}</dt>
          <dd>
            {playedText}
            {span}
            {laterGames.length ? (
              <span className="dt-world__then">
                {uiT('deepTime.laterInline', locale)} {laterGames.map((l) => l.e.when).join(', ')}
              </span>
            ) : null}
          </dd>
        </div>
      </dl>
      {world.deep.cycle ? (
        <p className="dt-world__cycle">
          <CycleIcon /> {world.deep.cycle}
        </p>
      ) : null}
      {later.length ? (
        <>
          <h3 className="dt-world__sub">{uiT('deepTime.later', locale)}</h3>
          <ol className="dt-events">{later.map(row)}</ol>
        </>
      ) : null}
      </div>
      <h3 className="dt-world__sub">{uiT('deepTime.drill', locale)}</h3>
      <ol className="dt-events">{down.map(row)}</ol>
      <ul className="dt-world__more">
        <li>
          <a href={withBase(base, `/worlds/${world.id}/`)}>{uiT('deepTime.toWorld', locale)}</a>
        </li>
        <li>
          <a href={withBase(base, `/worlds/${world.id}/?view=appendices${world.anchor ? `#${world.anchor}` : ''}`)}>
            {uiT('deepTime.full', locale)}
          </a>
        </li>
        <li>
          <a href={withBase(base, `/more-svetu/?ostrov=${world.id}`)}>{uiT('deepTime.toSea', locale)}</a>
        </li>
      </ul>
    </div>
  );
}

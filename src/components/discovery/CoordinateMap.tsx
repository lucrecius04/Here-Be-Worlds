import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useRoving } from '../../lib/use-roving';
import ViewLead from '../i18n/ViewLead';
import { NightChapter } from '../i18n/NightChapter';
import type { LocalizedString, World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { joinList } from '../../lib/list-join';
import { AXIS_KEYS, type AxisKey } from '../../lib/axes';
import { SLOT_COLORS } from '../../lib/compare';
import { partialImprintNeighbors, partialImprintRanking } from '../../lib/imprint';
import {
  EMPTY_YOU,
  axisPairs,
  byStrength,
  coordinateGlance,
  pairPoles,
  youFromParam,
  youToParam,
  type AxisPair,
  type YouProfile,
} from '../../lib/coordinate-map';
import axesMeta from '../../../data/meta/axes.json';
import AxisBars from './AxisBars';
import { axisPoleLabel } from './MiniAxes';
import { worldPath } from '../../lib/paths';

/**
 * Mapa souřadnic (přestavba 2026-12-13 podle rozboru „Mapa souřadnic — rozbor a návrhy“ v Claude Docs,
 * majitel odpověděl na všech devět otázek).
 *
 * 0. Souřadnice v kostce: čtyři zjištění z dat (každý svět jinak, na kraji atlasu, prázdné póly, nejsilnější souvislost).
 * 1. Pět souřadnic: pás s přihrádkami 1–5 na souřadnici, otázka souřadnice z axes.json, světy na pólech jménem,
 *    tichý průměr; Svět 1 / Svět 2 (barvy srovnání) a profilová linka; čísla pod pásy nastavují Tvůj profil (zlatá linka);
 *    přepínač Nitě všech světů (svazek profilů, jen počítač).
 * 2. Tvůj profil: nejbližší svět, druhý a protinožec (kompas, imprint.ts; vzdálenost jen přes nastavené souřadnice).
 * 3. Souvislosti: trojúhelník deseti malých map se slovem síly, velká mřížka vybrané dvojice se čtverečky.
 * 4. Profily všech světů: rejstřík otisků, záhlaví řadí.
 * Vpravo panel vybraných světů. Příbuznost se tu nepočítá (je ve Srovnání).
 *
 * Dotažení (2026-12-13, druhé kolo rozboru, odpovědi majitele): volič „Kde leží tvůj svět?“ v pásu hlavičky
 * i v oddílu Tvůj profil (sdílí stav s čísly pod pásy), profilová linka se přeruší u nenastavené souřadnice,
 * výpis přihrádky (najetí, klik ho zastaví), řazení Nejblíž tobě, klikací Souřadnice v kostce.
 */

type ChapterLite = {
  id: string;
  title: LocalizedString;
  short?: LocalizedString;
  accent: { light: string; dark: string };
};
type Props = {
  worlds: World[];
  chapters: ChapterLite[];
  base: string;
};

const NAME_KEY: Record<AxisKey, string> = {
  hopeDespair: 'map.nameHopeDespair',
  knownUnknown: 'map.nameKnownUnknown',
  intimateEpic: 'map.nameIntimateEpic',
  moralClarityAmbiguity: 'map.nameMoralClarityAmbiguity',
  realismMetaphysical: 'map.nameRealismMetaphysical',
};
const meta = (key: AxisKey) => axesMeta.axes.find((a) => a.id === key) ?? axesMeta.axes[0];
const axisName = (key: AxisKey, locale: Locale) => uiT(NAME_KEY[key], locale);
const pole = (key: AxisKey, side: 'left' | 'right', locale: Locale) => t(meta(key)[side], locale);
const val = (w: World, key: AxisKey) => w.axes[key].value;
const fmt = (n: number, locale: Locale) => n.toFixed(1).replace('.', locale === 'cs' ? ',' : '.');
const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

const average = (list: World[], key: AxisKey) => list.reduce((s, w) => s + val(w, key), 0) / Math.max(1, list.length);
/** Poloha hodnoty 1–5 v procentech šířky pěti stejných sloupců. */
const pct = (v: number) => ((v - 0.5) / 5) * 100;
/** Telefon: v rejstříku profilů napoprvé tolik světů. */
const PHONE_ROWS = 12;
/** Počet světů slovy: 1 svět, 2–4 světy, 5 světů. */
const worldCount = (n: number, locale: Locale) =>
  fill(uiT(n === 1 ? 'map.count1' : n >= 2 && n <= 4 ? 'map.count2' : 'map.count5', locale), { n });

type Pt = { x: number; y: number };

export default function CoordinateMap({ worlds, chapters, base }: Props) {
  const locale = useLocale();
  const [slots, setSlots] = useState<(string | null)[]>([null, null]);
  const [hover, setHover] = useState<string | null>(null);
  // pás každé souřadnice i mřížka Souvislostí jsou jedna zastávka tabulátoru, mezi světy se chodí šipkami
  // (audit Astra MS-101 a K-12, 2026-12-18; dřív přes 250 zastávek)
  const bandsRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  useRoving(bandsRef, '.cm-dot', '.cm-strip');
  // mřížka Souvislostí: zastávka na políčku, šipky po řádcích i sloupcích, Enter otevře výpis jmen (Astra D6)
  useRoving(gridRef, '.cm-cell', undefined, 5);
  const celloutRef = useRef<HTMLDivElement>(null);
  const focusList = useRef(false);
  const [tip, setTip] = useState<{ id: string; x: number; y: number } | null>(null);
  const [focus, setFocus] = useState('');
  const [pairKey, setPairKey] = useState<[number, number] | null>(null);
  const [cell, setCell] = useState<{ x: number; y: number; pinned: boolean } | null>(null);
  const [you, setYou] = useState<YouProfile>(EMPTY_YOU);
  const [threads, setThreads] = useState(false);
  const [sort, setSort] = useState<{ key: AxisKey | 'you'; dir: 1 | -1 } | null>(null);
  const [bin, setBin] = useState<{ key: AxisKey; v: number; pinned: boolean } | null>(null);
  const [mark, setMark] = useState<string[]>([]);
  const [youPts, setYouPts] = useState<(Pt | null)[]>([]);
  const [allRows, setAllRows] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lines, setLines] = useState<Record<string, Pt[]>>({});
  const stripsRef = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  const byId = useMemo(() => Object.fromEntries(worlds.map((w) => [w.id, w])), [worlds]);
  const chapterById = useMemo(() => Object.fromEntries(chapters.map((c) => [c.id, c])), [chapters]);
  const order = useMemo(() => Object.fromEntries(chapters.map((c, i) => [c.id, i])), [chapters]);
  const name = (w: World) => t(w.gameTitle, locale);
  const focusChapter = focus ? chapterById[focus] : undefined;
  const focusWorlds = useMemo(() => (focus ? worlds.filter((w) => w.chapterId === focus) : []), [focus, worlds]);

  const pairs = useMemo(() => axisPairs(worlds), [worlds]);
  const ranked = useMemo(() => byStrength(pairs), [pairs]);
  const glance = useMemo(() => coordinateGlance(worlds), [worlds]);
  const pair: AxisPair = useMemo(() => {
    if (pairKey) return pairs.find((p) => (p.i === pairKey[0] && p.j === pairKey[1]) || (p.i === pairKey[1] && p.j === pairKey[0])) ?? ranked[0];
    return ranked[0];
  }, [pairKey, pairs, ranked]);
  const ax = AXIS_KEYS[pair.i];
  const ay = AXIS_KEYS[pair.j];

  /* Stav v adrese: ?svet=a,b&x=…&y=…&ty=3x4x2 (spis světa odkazuje na /map/?svet=<id>, kompas na ?ty=). */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const ids = (p.get('svet') ?? '').split(',').slice(0, 2).map((id) => (byId[id] ? id : null));
    if (ids.some(Boolean)) setSlots([ids[0] ?? null, ids[1] ?? null]);
    const ix = AXIS_KEYS.indexOf(p.get('x') as AxisKey);
    const iy = AXIS_KEYS.indexOf(p.get('y') as AxisKey);
    if (ix >= 0 && iy >= 0 && ix !== iy) setPairKey([Math.min(ix, iy), Math.max(ix, iy)]);
    setYou(youFromParam(p.get('ty')));
    ready.current = true;
  }, [byId]);
  useEffect(() => {
    if (!ready.current) return;
    const p = new URLSearchParams(window.location.search);
    if (slots.some(Boolean)) p.set('svet', slots.map((x) => x ?? '').join(','));
    else p.delete('svet');
    if (pairKey) {
      p.set('x', ax);
      p.set('y', ay);
    } else {
      p.delete('x');
      p.delete('y');
    }
    const ty = youToParam(you);
    if (ty) p.set('ty', ty);
    else p.delete('ty');
    const q = p.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
  }, [slots, pairKey, ax, ay, you]);

  useEffect(() => setCell(null), [pair]);
  useEffect(() => {
    if (!focusList.current || !cell?.pinned) return;
    focusList.current = false;
    celloutRef.current?.querySelector<HTMLElement>('.cm-gw')?.focus();
  }, [cell]);

  /* Klik na svět: vybraný zruší, jinak zaplní první volné místo; plná obě → vymění Svět 2. */
  const togglePick = (id: string) =>
    setSlots((cur) => {
      if (cur.includes(id)) return cur.map((x) => (x === id ? null : x));
      if (!cur[0]) return [id, cur[1]];
      if (!cur[1]) return [cur[0], id];
      return [cur[0], id];
    });
  const setSlot = (slot: number, id: string | null) => setSlots((cur) => cur.map((x, i) => (i === slot ? id : x === id ? null : x)));
  const clearAll = () => {
    setSlots([null, null]);
    setMark([]);
    setBin(null);
    setFocus('');
    setHover(null);
    setTip(null);
  };
  const picks = useMemo(() => slots.filter((x): x is string => Boolean(x)), [slots]);
  const slotOf = (id: string) => slots.indexOf(id);
  const hueVars = (chapterId: string) => {
    const c = chapterById[chapterId];
    return { '--c-l': c?.accent.light ?? '#888', '--c-d': c?.accent.dark ?? '#aaa' } as CSSProperties;
  };
  const worldVars = (w: World) => {
    const slot = slotOf(w.id);
    return { ...hueVars(w.chapterId), ...(slot >= 0 ? { '--slot': SLOT_COLORS[slot] } : {}) } as CSSProperties;
  };
  const who = focusChapter ? t(focusChapter.short ?? focusChapter.title, locale) : uiT('map.atlasWho', locale);
  const isDim = (w: World) => slotOf(w.id) < 0 && Boolean(focus) && w.chapterId !== focus;

  const sorted = useMemo(
    () => [...worlds].sort((a, b) => order[a.chapterId] - order[b.chapterId] || name(a).localeCompare(name(b), locale)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [worlds, order, locale],
  );

  const setYouAt = (i: number, v: number) => setYou((cur) => cur.map((x, k) => (k === i ? (x === v ? null : v) : x)));
  const youSet = you.some((v) => v != null);
  const youHits = useMemo(() => partialImprintNeighbors(you, worlds), [you, worlds]);
  const youRank = useMemo(() => partialImprintRanking(you, worlds), [you, worlds]);
  useEffect(() => {
    if (!youSet) setSort((cur) => (cur?.key === 'you' ? null : cur));
  }, [youSet]);

  /* výpis přihrádky: zastavený zavře Esc nebo klik mimo pásy */
  useEffect(() => {
    if (!bin?.pinned) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setBin(null);
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (!el?.closest('.cm-col, .cm-binlist')) setBin(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [bin?.pinned]);
  const onBinEnter = (key: AxisKey, v: number) => setBin((cur) => (cur?.pinned ? cur : { key, v, pinned: false }));
  const onBinClick = (key: AxisKey, v: number) =>
    setBin((cur) => (cur?.pinned && cur.key === key && cur.v === v ? null : { key, v, pinned: true }));
  const onPlotLeave = () => setBin((cur) => (cur?.pinned ? cur : null));

  /* Volič profilu: řádek na souřadnici, póly a pět políček 1–5 (sdílí stav s čísly pod pásy).
     Od 2026-12-16 jen v oddílu Tvůj profil (majitel: z hlavičky pryč). */
  const youPicker = (where: 'section') => (
    <div className={`cm-pick cm-pick--${where}`} role="group" aria-label={uiT('map.youAsk', locale)}>
      {AXIS_KEYS.map((key, ki) => (
        <div className="cm-pick__row" key={key}>
          <span className="cm-pick__name" title={t(meta(key).help, locale)}>
            {axisName(key, locale)}
          </span>
          <span className="cm-pick__pole">{axisPoleLabel(meta(key), 'left', locale)}</span>
          <span className="cm-pick__cells">
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                className="cm-pick__cell"
                aria-pressed={you[ki] === v}
                aria-label={fill(uiT('map.youNumber', locale), { axis: axisName(key, locale), v })}
                onClick={() => setYouAt(ki, v)}
              >
                {v}
              </button>
            ))}
          </span>
          <span className="cm-pick__pole is-right">{axisPoleLabel(meta(key), 'right', locale)}</span>
        </div>
      ))}
    </div>
  );

  /* ---------- linky profilů: středy čtverečků, změřené po vykreslení ---------- */
  const lineIds = useMemo(() => {
    const ids = [...new Set([...picks, ...mark, ...(hover ? [hover] : [])])];
    return threads ? [...new Set([...sorted.map((w) => w.id), ...ids])] : ids;
  }, [picks, mark, hover, threads, sorted]);
  useLayoutEffect(() => {
    const wrap = stripsRef.current;
    if (!wrap) return;
    const measure = () => {
      const box = wrap.getBoundingClientRect();
      const centre = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top };
      };
      const next: Record<string, Pt[]> = {};
      for (const id of lineIds)
        next[id] = AXIS_KEYS.map((key) => centre(wrap.querySelector(`[data-dot="${key}:${id}"]`))).filter(Boolean) as Pt[];
      setLines(next);
      /* Tvůj profil: bod jen u nastavené souřadnice, jinak mezera (linka se tam přeruší) */
      setYouPts(AXIS_KEYS.map((key) => centre(wrap.querySelector(`[data-you="${key}"]`))));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [lineIds, focus, locale, you]);

  const onDotEnter = (id: string, el: HTMLElement) => {
    setHover(id);
    const wrap = stripsRef.current;
    if (!wrap) return;
    const box = wrap.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setTip({ id, x: r.left + r.width / 2 - box.left, y: r.top - box.top });
  };
  const onDotLeave = () => {
    setHover(null);
    setTip(null);
  };

  /* ---------- souvislosti ---------- */
  const cells = useMemo(() => {
    const out: World[][][] = [0, 1, 2, 3, 4].map(() => [0, 1, 2, 3, 4].map(() => []));
    for (const w of sorted) out[val(w, ax) - 1][val(w, ay) - 1].push(w);
    return out;
  }, [sorted, ax, ay]);
  const sentence = (p: AxisPair) => {
    const [pa, pb] = pairPoles(p);
    return fill(uiT('map.pairSentence', locale), { a: pole(AXIS_KEYS[p.i], pa, locale), b: pole(AXIS_KEYS[p.j], pb, locale) });
  };
  const choosePair = (p: AxisPair) => setPairKey([p.i, p.j]);

  /* ---------- profily všech světů ---------- */
  const rows = useMemo(() => {
    if (!sort) return sorted;
    if (sort.key === 'you') {
      const at = Object.fromEntries(youRank.map((h, i) => [h.world.id, i]));
      return [...sorted].sort((a, b) => (at[a.id] ?? 99) - (at[b.id] ?? 99));
    }
    const key = sort.key;
    return [...sorted].sort((a, b) => sort.dir * (val(b, key) - val(a, key)) || name(a).localeCompare(name(b), locale));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted, sort, locale, youRank]);
  const cycleSort = (key: AxisKey) =>
    setSort((cur) => (!cur || cur.key !== key ? { key, dir: 1 } : cur.dir === 1 ? { key, dir: -1 } : null));

  const pickedSlots = slots
    .map((id, slot) => (id && byId[id] ? { w: byId[id], slot } : null))
    .filter((x): x is { w: World; slot: number } => Boolean(x));
  const worldOptions = [...worlds].sort((a, b) => name(a).localeCompare(name(b), locale));
  const active = picks.length > 0 || Boolean(hover) || mark.length > 0;
  const randomPick = () => {
    const pool = worlds.filter((w) => !picks.includes(w.id));
    const w = pool[Math.floor(Math.random() * pool.length)];
    if (w) togglePick(w.id);
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* schránka nedostupná: odkaz je v adrese */
    }
  };

  const legend = (
    <div className="cm-legend" role="group" aria-label={uiT('map.archetypes', locale)}>
      {chapters.map((c) => (
        <button
          key={c.id}
          type="button"
          style={hueVars(c.id)}
          aria-pressed={focus === c.id}
          className={focus && focus !== c.id ? 'is-dim' : undefined}
          onClick={() => setFocus(focus === c.id ? '' : c.id)}
        >
          <i aria-hidden="true" />
          {/* krátké jméno archetypu (Historické světy), ať se legenda vejde na jeden řádek (majitel 2026-12-13: konzole nižší) */}
          {t(c.short ?? c.title, locale)}
          <small>{worlds.filter((w) => w.chapterId === c.id).length}</small>
        </button>
      ))}
    </div>
  );

  const worldChip = (w: World) => {
    const slot = slotOf(w.id);
    return (
      <button
        key={w.id}
        type="button"
        className={['cm-gw', slot >= 0 ? 'is-pick' : '', isDim(w) ? 'is-dim' : ''].filter(Boolean).join(' ')}
        style={worldVars(w)}
        aria-pressed={slot >= 0}
        onClick={() => togglePick(w.id)}
      >
        <i aria-hidden="true" />
        <span>{name(w)}</span>
      </button>
    );
  };

  const miniMap = (p: AxisPair, cls = 'cm-mini') => {
    const max = Math.max(...p.counts.flat());
    return (
      <svg className={cls} viewBox="0 0 50 50" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <line x1={k * 10} y1={0} x2={k * 10} y2={50} />
            <line x1={0} y1={k * 10} x2={50} y2={k * 10} />
          </g>
        ))}
        {p.counts.flatMap((col, x) =>
          col.map((n, y) => (n ? <circle key={`${x}${y}`} cx={x * 10 + 5} cy={(4 - y) * 10 + 5} r={1.3 + 3.3 * Math.sqrt(n / max)} /> : null)),
        )}
      </svg>
    );
  };

  const edgeNames = joinList(glance.edge.map((id) => (byId[id] ? name(byId[id]) : id)), locale);
  const centreNames = joinList(glance.centre.map((id) => (byId[id] ? name(byId[id]) : id)), locale);
  const emptyNames = joinList(glance.emptyPoles.map(({ key, side }) => pole(key, side, locale)), locale);
  /* „Hodnotu 1 v Poznatelnosti ani v Morálce nemá žádný svět.“ (po hodnotách) */
  const emptySentence = [1, 5]
    .map((v) => {
      const keys = glance.emptyPoles.filter((p) => (p.side === 'left' ? 1 : 5) === v).map((p) => uiT(`map.inAxis_${p.key}`, locale));
      return keys.length ? fill(uiT('map.glanceEmptySentence', locale), { v, where: keys.join(uiT('map.nor', locale)) }) : '';
    })
    .filter(Boolean)
    .join(' ');
  const firstEmpty = glance.emptyPoles[0]?.key;
  const binWorlds = bin ? sorted.filter((w) => val(w, bin.key) === bin.v) : [];
  const cellList = cell ? cells[cell.x][cell.y] : [];

  return (
    <article className="cm">
      <header className="atlas-page__head page-band cm-head is-night">
        <div className="cm-head__text">
          <h1 className="atlas-page__title display">{uiT('map.title', locale)}</h1>
          <p className="atlas-page__lead">
            <ViewLead id="map" base={base}>{fill(uiT('map.leadAll', locale), { n: worlds.length })}</ViewLead>
          </p>
        </div>
      </header>

      {/* ---------- 0. Souřadnice v kostce ---------- */}
      <section className="ch-glance cm-glance" aria-label={uiT('map.glance', locale)}>
        <ul>
          <li>
            <a href="#cm-profily">
              <span className="ch-glance__label">{uiT('map.glanceProfiles', locale)}</span>
              <span className="ch-glance__value">
                {glance.profiles === glance.worlds
                  ? fill(uiT('map.glanceProfilesValue', locale), { w: glance.worlds, p: glance.profiles })
                  : fill(uiT('map.glanceProfilesSome', locale), { p: glance.profiles })}
              </span>
              <span className="ch-glance__note">
                {uiT(glance.profiles === glance.worlds ? 'map.glanceProfilesNote' : 'map.glanceProfilesSomeNote', locale)}
              </span>
            </a>
          </li>
          <li>
            <a href="#cm-souradnice-title" onClick={() => setMark(glance.edge)}>
              <span className="ch-glance__label">{uiT('map.glanceEdge', locale)}</span>
              <span className="ch-glance__value">{edgeNames}</span>
              <span className="ch-glance__note">{fill(uiT('map.glanceEdgeNote', locale), { c: centreNames })}</span>
            </a>
          </li>
          {glance.emptyPoles.length ? (
            <li>
              <a href={`#cm-s-${firstEmpty}`}>
                <span className="ch-glance__label">{uiT('map.glanceEmpty', locale)}</span>
                <span className="ch-glance__value">{emptyNames}</span>
                <span className="ch-glance__note">{emptySentence}</span>
              </a>
            </li>
          ) : null}
          {glance.strongest ? (
            <li>
              <a href="#cm-souvislosti" onClick={() => glance.strongest && choosePair(glance.strongest)}>
                <span className="ch-glance__label">{uiT('map.glanceLink', locale)}</span>
                <span className="ch-glance__value">
                  {joinList([axisName(AXIS_KEYS[glance.strongest.i], locale), axisName(AXIS_KEYS[glance.strongest.j], locale)], locale)}
                </span>
                <span className="ch-glance__note">{sentence(glance.strongest)}</span>
              </a>
            </li>
          ) : null}
        </ul>
      </section>

      <div className="cm-layout">
        {/* ---------- 1. Pět souřadnic ---------- */}
        <NightChapter
          titleId="cm-souradnice-title"
          title={uiT('map.bandAxes', locale)}
        />
        <div className="cm-top">
        <section ref={bandsRef} className="cm-bands" id="cm-souradnice" aria-labelledby="cm-souradnice-title">
          <div className="cm-tools">
            {legend}
            <div className="cm-picks">
              {[0, 1].map((slot) => (
                <label key={slot} className="cm-field cm-find" style={{ '--slot': SLOT_COLORS[slot] } as CSSProperties}>
                  <span>
                    <i aria-hidden="true" />
                    {uiT(slot === 0 ? 'map.world1' : 'map.world2', locale)}
                  </span>
                  <select value={slots[slot] ?? ''} onChange={(e) => setSlot(slot, e.target.value || null)}>
                    <option value="">{uiT('map.pickPlaceholder', locale)}</option>
                    {worldOptions.map((w) => (
                      <option key={w.id} value={w.id} disabled={slots[1 - slot] === w.id}>
                        {name(w)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button type="button" className="cm-thread-toggle" aria-pressed={threads} onClick={() => setThreads((x) => !x)}>
                <svg viewBox="0 0 22 14" aria-hidden="true">
                  <path d="M1 2 C7 2 8 12 14 12 S20 4 21 4" />
                  <path d="M1 7 C7 7 9 3 14 3 S19 10 21 10" />
                  <path d="M1 12 C6 12 9 7 14 7 S19 2 21 2" />
                </svg>
                {uiT('map.threads', locale)}
              </button>
              {!picks.length ? (
                <button type="button" className="cm-random cm-random--tools" onClick={randomPick}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M8 1.5l1.6 4.3 4.6.2-3.6 2.9 1.2 4.4L8 10.8l-3.8 2.5 1.2-4.4L1.8 6l4.6-.2z" />
                  </svg>
                  {uiT('map.random', locale)}
                </button>
              ) : null}
              {picks.length || focus || mark.length ? (
                <button type="button" className="cm-link cm-clear" onClick={clearAll}>
                  {uiT('map.clearAll', locale)}
                </button>
              ) : null}
            </div>
          </div>

          <div
            className={`cm-strips${active ? ' has-active' : ''}${focus ? ' has-focus' : ''}${threads ? ' has-threads' : ''}`}
            ref={stripsRef}
          >
            {AXIS_KEYS.map((key, ki) => {
              const atlasAvg = average(worlds, key);
              const focusAvg = focus ? average(focusWorlds, key) : null;
              const focusMin = focus ? Math.min(...focusWorlds.map((w) => val(w, key))) : 0;
              const focusMax = focus ? Math.max(...focusWorlds.map((w) => val(w, key))) : 0;
              return (
                <section className="cm-strip" key={key} id={`cm-s-${key}`}>
                  <header className="cm-strip__head">
                    <h3>{axisName(key, locale)}</h3>
                    <p className="cm-strip__q">{t(meta(key).help, locale)}</p>
                  </header>
                  <div className="cm-strip__plot" onMouseLeave={onPlotLeave}>
                    <div className="cm-cols">
                      {[1, 2, 3, 4, 5].map((v) => {
                        const n = sorted.filter((w) => val(w, key) === v).length;
                        const open = bin?.key === key && bin.v === v;
                        return (
                        <div
                          className={['cm-col', you[ki] === v ? 'is-you' : '', n ? '' : 'is-empty', open ? 'is-open' : '', open && bin?.pinned ? 'is-pinned' : '']
                            .filter(Boolean)
                            .join(' ')}
                          key={v}
                          onMouseEnter={() => onBinEnter(key, v)}
                          onClick={(e) => {
                            if (!(e.target as Element).closest('.cm-dot')) onBinClick(key, v);
                          }}
                        >
                          {sorted
                            .filter((w) => val(w, key) === v)
                            .map((w) => {
                              const slot = slotOf(w.id);
                              return (
                                <button
                                  key={w.id}
                                  type="button"
                                  data-dot={`${key}:${w.id}`}
                                  className={[
                                    'cm-dot',
                                    slot >= 0 ? 'is-pick' : '',
                                    w.id === hover ? 'is-hover' : '',
                                    mark.includes(w.id) ? 'is-mark' : '',
                                    isDim(w) ? 'is-dim' : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' ')}
                                  style={worldVars(w)}
                                  aria-pressed={slot >= 0}
                                  aria-label={`${name(w)}: ${axisName(key, locale)} ${v}`}
                                  onMouseEnter={(e) => onDotEnter(w.id, e.currentTarget)}
                                  onMouseLeave={onDotLeave}
                                  onFocus={(e) => onDotEnter(w.id, e.currentTarget)}
                                  onBlur={onDotLeave}
                                  onClick={() => togglePick(w.id)}
                                />
                              );
                            })}
                        </div>
                        );
                      })}
                      {focusAvg != null ? (
                        <span
                          className="cm-range"
                          style={{ left: `${pct(focusMin)}%`, width: `${pct(focusMax) - pct(focusMin)}%`, ...hueVars(focus) }}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span
                        className={`cm-avg${focusAvg != null ? ' is-ghost' : ''}`}
                        style={{ left: `${pct(atlasAvg)}%` }}
                        data-side={focusAvg != null ? (focusAvg >= atlasAvg ? 'left' : 'right') : undefined}
                        aria-hidden="true"
                      >
                        <b>{uiT('map.avg', locale).replace('{v}', fmt(atlasAvg, locale))}</b>
                      </span>
                      {focusAvg != null && focusChapter ? (
                        <span
                          className="cm-avg is-archetype"
                          style={{ left: `${pct(focusAvg)}%`, ...hueVars(focus) }}
                          data-side={focusAvg >= atlasAvg ? 'right' : 'left'}
                          aria-hidden="true"
                        >
                          <b>{uiT('map.avgArchetype', locale).replace('{who}', who).replace('{v}', fmt(focusAvg, locale))}</b>
                        </span>
                      ) : null}
                    </div>
                    <div className="cm-scale">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <span key={v}>
                          {/* čísla jen ukazují stupnici; Tvůj profil se nastavuje ve voliči (majitel 2026-12-13), linka profilu je spojuje dál */}
                          <span className={`cm-num${you[ki] === v ? ' is-you' : ''}`} data-you={you[ki] === v ? key : undefined}>
                            {v}
                          </span>
                          {pickedSlots
                            .filter(({ w }) => val(w, key) === v)
                            .map(({ w, slot }) => (
                              <i key={w.id} style={{ background: SLOT_COLORS[slot] }} aria-hidden="true" />
                            ))}
                        </span>
                      ))}
                    </div>
                    <div className="cm-poles">
                      <span>← {pole(key, 'left', locale)}</span>
                      <span>{pole(key, 'right', locale)} →</span>
                    </div>
                    {bin && bin.key === key ? (
                      <div
                        className={`cm-binlist${bin.pinned ? ' is-pinned' : ''}`}
                        style={bin.v <= 3 ? { left: `${(bin.v - 1) * 20}%` } : { right: `${(5 - bin.v) * 20}%` }}
                        role="region"
                        aria-label={`${axisName(key, locale)} ${bin.v}`}
                      >
                        <p className="cm-binlist__head">
                          <strong>
                            {axisName(key, locale)} <span className="cm-binlist__v">{bin.v}</span>
                          </strong>
                          <em>{binWorlds.length ? worldCount(binWorlds.length, locale) : uiT('map.binEmpty', locale)}</em>
                          {bin.pinned ? (
                            <button type="button" className="cm-binlist__x" aria-label={uiT('map.close', locale)} onClick={() => setBin(null)}>
                              ×
                            </button>
                          ) : null}
                        </p>
                        {binWorlds.length ? (
                          <ul>
                            {binWorlds.map((w) => (
                              <li key={w.id} style={worldVars(w)}>
                                <button
                                  type="button"
                                  className={[slotOf(w.id) >= 0 ? 'is-pick' : '', w.id === hover ? 'is-hover' : ''].filter(Boolean).join(' ')}
                                  aria-pressed={slotOf(w.id) >= 0}
                                  title={w.axes[key].comment ? t(w.axes[key].comment!, locale) || undefined : undefined}
                                  onClick={() => togglePick(w.id)}
                                >
                                  {name(w)}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </section>
              );
            })}

            <svg className="cm-lines" aria-hidden="true">
              {lineIds.map((id) => {
                const pts = lines[id];
                const w = byId[id];
                if (!pts || pts.length < 2 || !w) return null;
                const slot = slotOf(id);
                const kind = slot >= 0 ? 'is-pick' : id === hover ? 'is-hover' : mark.includes(id) ? 'is-mark' : 'is-thread';
                return (
                  <polyline
                    key={id}
                    className={`${kind}${kind === 'is-thread' && focus ? (w.chapterId === focus ? ' is-lit' : ' is-off') : ''}`}
                    style={slot >= 0 ? ({ stroke: SLOT_COLORS[slot] } as CSSProperties) : kind === 'is-thread' ? hueVars(w.chapterId) : undefined}
                    points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
                  />
                );
              })}
              {youPts.map((p, i) => {
                const q = youPts[i + 1];
                return p && q ? <line key={i} className="is-you" x1={p.x} y1={p.y} x2={q.x} y2={q.y} /> : null;
              })}
            </svg>
            {tip && byId[tip.id] ? (
              <span className="cm-tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true">
                {name(byId[tip.id])}
              </span>
            ) : null}
          </div>
        </section>

        {/* ---------- panel vybraných světů ---------- */}
        <aside className={`cm-side${pickedSlots.length ? ' has-picks' : ''}`} aria-live="polite">
          {pickedSlots.length ? (
            <>
              {pickedSlots.map(({ w, slot }) => {
                const facts: Array<[string, string]> = [
                  ['card.atmosphere', t(w.metadata.atmosphere, locale)],
                  ['card.spatialScope', t(w.metadata.spatialScope, locale)],
                  ['card.societalOrder', t(w.metadata.societalOrder, locale)],
                ];
                return (
                  <div className="cm-card" key={w.id} style={{ ...hueVars(w.chapterId), '--slot': SLOT_COLORS[slot] } as CSSProperties}>
                    <p className="cm-kicker cm-kicker--hue">
                      {t(chapterById[w.chapterId]?.title ?? { en: '' }, locale)}
                      {t(w.metadata.genreProfile, locale) ? ` · ${t(w.metadata.genreProfile, locale)}` : ''}
                    </p>
                    <h2 className="cm-card__title">{name(w)}</h2>
                    <div className="cm-card__bars" style={hueVars(w.chapterId)}>
                      <AxisBars world={w} locale={locale} compact />
                    </div>
                    <dl className="cm-card__facts">
                      {facts
                        .filter(([, v]) => v)
                        .map(([label, value]) => (
                          <div key={label}>
                            <dt>{uiT(label, locale)}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                    </dl>
                    <p className="cm-card__go">
                      <a href={withBase(base, worldPath(w.id))}>{uiT('home.openDossier', locale)}</a>
                      <button type="button" className="cm-link" onClick={() => togglePick(w.id)}>
                        {uiT('map.unpick', locale)}
                      </button>
                    </p>
                  </div>
                );
              })}
              {pickedSlots.length === 2 ? (
                <p className="cm-side__compare">
                  <a href={withBase(base, `/srovnani/?w=${picks.join(',')}`)}>{uiT('map.compareTwo', locale)}</a>
                </p>
              ) : (
                <p className="cm-side__hint">{uiT('map.pickMore', locale)}</p>
              )}
            </>
          ) : (
            <div className="cm-how">
              <p className="cm-kicker">{uiT('map.pickTitle', locale)}</p>
              <p className="cm-how__hint">{uiT('map.pickHint', locale)}</p>
              <button type="button" className="cm-random" onClick={randomPick}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 1.5l1.6 4.3 4.6.2-3.6 2.9 1.2 4.4L8 10.8l-3.8 2.5 1.2-4.4L1.8 6l4.6-.2z" />
                </svg>
                {uiT('map.random', locale)}
              </button>
              <p className="cm-kicker">{uiT('map.readTitle', locale)}</p>
              <ul className="cm-read">
                <li>
                  <a href={withBase(base, '/vysvetlivky/#stupnice')}>{uiT('map.readNotes', locale)}</a>
                </li>
                <li>
                  <a href={withBase(base, '/anatomie-herniho-lore/')}>{uiT('map.readEssay', locale)}</a>
                </li>
                <li>
                  <a href={withBase(base, '/teoreticke-zazemi/')}>{uiT('map.readTheory', locale)}</a>
                </li>
              </ul>
            </div>
          )}
        </aside>
        </div>

        {/* telefon: vybrané světy v listu zespodu */}
        {pickedSlots.length ? (
          <div className="cm-sheet" role="region" aria-label={uiT('map.pickTitle', locale)}>
            {pickedSlots.map(({ w, slot }) => (
              <div className="cm-sheet__row" key={w.id} style={{ '--slot': SLOT_COLORS[slot] } as CSSProperties}>
                <i aria-hidden="true" />
                <strong>{name(w)}</strong>
                <a href={withBase(base, worldPath(w.id))}>{uiT('home.openDossier', locale)}</a>
                <button type="button" aria-label={uiT('map.unpick', locale)} onClick={() => togglePick(w.id)}>
                  ×
                </button>
              </div>
            ))}
            {pickedSlots.length === 2 ? (
              <a className="cm-sheet__compare" href={withBase(base, `/srovnani/?w=${picks.join(',')}`)}>
                {uiT('map.compareTwo', locale)}
              </a>
            ) : null}
          </div>
        ) : null}

        {/* ---------- 2. Tvůj profil ---------- */}
        <section className="cm-you" id="cm-ty" aria-labelledby="cm-ty-title">
          <NightChapter
            titleId="cm-ty-title"
            title={uiT('map.bandYou', locale)}
          />
          <div className={`cm-you__grid${youSet ? ' is-set' : ''}`}>
          {youPicker('section')}
          {youSet ? (
            <div className="cm-you__res">
              <div className="cm-you__hits">
                {[...youHits.nearest, ...(youHits.antipode ? [youHits.antipode] : [])].map((hit, i) => {
                  const w = hit.world;
                  const label = i === 0 ? 'home.compassNearest' : i === 1 ? 'home.compassSecond' : 'home.compassAntipode';
                  return (
                    <div className={`cm-hit${i === 2 ? ' is-far' : ''}`} key={w.id} style={hueVars(w.chapterId)}>
                      <p className="cm-kicker">{uiT(label, locale)}</p>
                      <a className="cm-hit__name" href={withBase(base, worldPath(w.id))}>
                        {name(w)}
                      </a>
                      <p className="cm-kicker cm-kicker--hue">{t(chapterById[w.chapterId]?.title ?? { en: '' }, locale)}</p>
                      <div className="cm-hit__bars">
                        <AxisBars world={w} locale={locale} compact />
                      </div>
                      <button type="button" className="cm-link" onClick={() => slotOf(w.id) < 0 && togglePick(w.id)}>
                        {uiT('map.youShow', locale)}
                      </button>
                    </div>
                  );
                })}
              </div>
              <p className="cm-you__actions">
                {youHits.nearest[0] && youHits.antipode ? (
                  <a href={withBase(base, `/srovnani/?w=${youHits.nearest[0].world.id},${youHits.antipode.world.id}`)}>
                    {uiT('home.compassCompare', locale)}
                  </a>
                ) : null}
                <button type="button" className="cm-link" onClick={copyLink}>
                  {uiT(copied ? 'map.youCopied' : 'map.youShare', locale)}
                </button>
                <button type="button" className="cm-link" onClick={() => setYou(EMPTY_YOU)}>
                  {uiT('map.youClear', locale)}
                </button>
              </p>
            </div>
          ) : (
            <p className="cm-you__intro">{uiT('map.youIntro', locale)}</p>
          )}
          </div>
        </section>

        {/* ---------- 3. Souvislosti ---------- */}
        <section className="cm-links" id="cm-souvislosti" aria-labelledby="cm-souvislosti-title">
          <NightChapter
            titleId="cm-souvislosti-title"
            title={uiT('map.bandLinks', locale)}
          />
          <div className="cm-links__body">
            {/* trojúhelník deseti map (počítač) */}
            <div className="cm-tri" role="group" aria-label={uiT('map.bandLinks', locale)}>
              <span className="cm-tri__corner" />
              {AXIS_KEYS.slice(0, 4).map((key) => (
                <span key={key} className="cm-tri__col">
                  {axisName(key, locale)}
                </span>
              ))}
              {AXIS_KEYS.slice(1).map((rowKey, r) => (
                <div className="cm-tri__row" key={rowKey}>
                  <span className="cm-tri__label">{axisName(rowKey, locale)}</span>
                  {AXIS_KEYS.slice(0, 4).map((colKey, c) => {
                    if (c > r) return <span key={colKey} className="cm-tri__void" />;
                    const p = pairs.find((x) => x.i === c && x.j === r + 1);
                    if (!p) return <span key={colKey} />;
                    const on = p === pair;
                    return (
                      <button
                        key={colKey}
                        type="button"
                        className={`cm-tri__cell is-${p.strength}`}
                        aria-pressed={on}
                        aria-label={`${axisName(colKey, locale)} × ${axisName(rowKey, locale)}: ${uiT(`map.${p.strength}`, locale)}`}
                        onClick={() => choosePair(p)}
                      >
                        {miniMap(p)}
                        <span>{uiT(`map.${p.strength}`, locale)}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* řada map od nejsilnější souvislosti (telefon) */}
            <div className="cm-maprow" role="group" aria-label={uiT('map.bandLinks', locale)}>
              {ranked.map((p) => (
                <button
                  key={`${p.i}${p.j}`}
                  type="button"
                  className={`cm-maprow__item is-${p.strength}`}
                  aria-pressed={p === pair}
                  onClick={() => choosePair(p)}
                >
                  {miniMap(p)}
                  <b>
                    {axisName(AXIS_KEYS[p.i], locale)} × {axisName(AXIS_KEYS[p.j], locale)}
                  </b>
                  <span>{uiT(`map.${p.strength}`, locale)}</span>
                </button>
              ))}
            </div>

            {/* velká mřížka vybrané dvojice */}
            <div className="cm-big">
              <p className="cm-big__title">
                <b>
                  {axisName(ax, locale)} × {axisName(ay, locale)}
                </b>
                <span>{uiT(`map.${pair.strength}`, locale)}</span>
              </p>
              <div className="cm-map">
                <div className="cm-yaxis" aria-hidden="true">
                  <span>{pole(ay, 'left', locale)} ←</span>
                  <b>{axisName(ay, locale)}</b>
                  <span>→ {pole(ay, 'right', locale)}</span>
                </div>
                <div ref={gridRef} className="cm-grid" role="group" aria-label={`${axisName(ax, locale)} × ${axisName(ay, locale)}`}>
                  {[4, 3, 2, 1, 0].map((y) => (
                    <div className="cm-row" key={y}>
                      <span className="cm-tick">{y + 1}</span>
                      {[0, 1, 2, 3, 4].map((x) => {
                        const list = cells[x][y];
                        const open = cell?.x === x && cell?.y === y;
                        const mine = you[pair.i] === x + 1 && you[pair.j] === y + 1;
                        return (
                          <div
                            key={x}
                            className={`cm-cell${list.length ? '' : ' is-empty'}${open ? ' is-open' : ''}${open && cell?.pinned ? ' is-pinned' : ''}`}
                            data-cell={`${x}-${y}`}
                            role="button"
                            aria-label={`${fill(uiT('map.cell', locale), { a: axisName(ax, locale), x: x + 1, b: axisName(ay, locale), y: y + 1 })}: ${
                              list.length ? list.map(name).join(', ') : uiT('map.cellEmpty', locale)
                            }`}
                            aria-expanded={list.length ? Boolean(open && cell?.pinned) : undefined}
                            aria-disabled={list.length ? undefined : true}
                            onMouseEnter={() => list.length && setCell((cur) => (cur?.pinned ? cur : { x, y, pinned: false }))}
                            onMouseLeave={() => setCell((cur) => (cur?.pinned ? cur : null))}
                            onClick={() =>
                              list.length && setCell((cur) => (cur?.pinned && cur.x === x && cur.y === y ? null : { x, y, pinned: true }))
                            }
                            onKeyDown={(e) => {
                              if ((e.key !== 'Enter' && e.key !== ' ') || !list.length) return;
                              e.preventDefault();
                              focusList.current = true;
                              setCell({ x, y, pinned: true });
                            }}
                          >
                            {list.length ? <span className="cm-cell__n">{list.length}</span> : null}
                            <div className="cm-cell__list">
                              {list.map((w) => {
                                const slot = slotOf(w.id);
                                return (
                                  // čtvereček není samostatný ovládací prvek (políčko je tlačítko); myší ho jde vybrat přímo
                                  <span
                                    key={w.id}
                                    className={['cm-sq', slot >= 0 ? 'is-pick' : '', isDim(w) ? 'is-dim' : ''].filter(Boolean).join(' ')}
                                    style={worldVars(w)}
                                    title={name(w)}
                                    aria-hidden="true"
                                    onClick={(e) => {
                                      // na dotyku je čtvereček malý cíl: klepnutí otevře výpis políčka s celými jmény (Astra D6)
                                      if (window.matchMedia('(hover: none)').matches) return;
                                      e.stopPropagation();
                                      togglePick(w.id);
                                    }}
                                  />
                                );
                              })}
                              {mine ? <i className="cm-cell__you" title={uiT('map.you', locale)} aria-label={uiT('map.you', locale)} /> : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  <div className="cm-row cm-row--ticks" aria-hidden="true">
                    <span className="cm-tick" />
                    {[1, 2, 3, 4, 5].map((v) => (
                      <span key={v} className="cm-tick">
                        {v}
                      </span>
                    ))}
                  </div>
                  <div className="cm-xaxis" aria-hidden="true">
                    <span>← {pole(ax, 'left', locale)}</span>
                    <b>{axisName(ax, locale)}</b>
                    <span>{pole(ax, 'right', locale)} →</span>
                  </div>
                </div>
              </div>
              <div
                className="cm-cellout"
                aria-live="polite"
                ref={celloutRef}
                onKeyDown={(e) => {
                  if (e.key !== 'Escape' || !cell?.pinned) return;
                  e.stopPropagation();
                  const back = gridRef.current?.querySelector<HTMLElement>(`[data-cell="${cell.x}-${cell.y}"]`);
                  setCell(null);
                  back?.focus();
                }}
              >
                {cell && cellList.length ? (
                  <>
                    <p className="cm-kicker">
                      {fill(uiT('map.cell', locale), { a: axisName(ax, locale), x: cell.x + 1, b: axisName(ay, locale), y: cell.y + 1 })}
                      {cell.pinned ? (
                        <button
                          type="button"
                          className="cm-cellout__close"
                          aria-label={uiT('map.close', locale)}
                          onClick={() => {
                            const back = gridRef.current?.querySelector<HTMLElement>(`[data-cell="${cell.x}-${cell.y}"]`);
                            setCell(null);
                            if (back && back.tabIndex === 0) back.focus();
                          }}
                        >
                          ×
                        </button>
                      ) : null}
                    </p>
                    <div className="cm-cellout__list">{cellList.map(worldChip)}</div>
                  </>
                ) : pair.strength === 'strong' ? (
                  <p className="cm-note">{sentence(pair)}</p>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 4. Profily všech světů ---------- */}
        <section className="cm-prof" id="cm-profily" aria-labelledby="cm-profily-title">
          <NightChapter
            titleId="cm-profily-title"
            title={uiT('map.bandProfiles', locale)}
            side={
              <>
              <span className="cm-band__tools">
                {youSet ? (
                  <button type="button" aria-pressed={sort?.key === 'you'} onClick={() => setSort({ key: 'you', dir: 1 })}>
                    {uiT('map.profilesSortYou', locale)}
                  </button>
                ) : (
                  /* bez profilu vede na volič v oddílu Tvůj profil */
                  <a href="#cm-ty" title={uiT('map.profilesSortYouHint', locale)}>
                    {uiT('map.profilesSortYou', locale)}
                  </a>
                )}
                <button type="button" aria-pressed={!sort} onClick={() => setSort(null)}>
                  {uiT('map.profilesSortArchetype', locale)}
                </button>
              </span>
              </>
            }
          />
          <div className={`cm-prof__table${allRows ? ' is-all' : ''}`} role="table" aria-label={uiT('map.bandProfiles', locale)}>
            <div className="cm-prof__head" role="row">
              <span role="columnheader">{uiT('map.profilesWorld', locale)}</span>
              {AXIS_KEYS.map((key) => (
                <span role="columnheader" key={key}>
                  <button
                    type="button"
                    aria-pressed={sort?.key === key}
                    title={fill(uiT('map.profilesSortBy', locale), { axis: axisName(key, locale) })}
                    onClick={() => cycleSort(key)}
                  >
                    {axisName(key, locale)}
                    <i aria-hidden="true">{sort?.key === key ? (sort.dir === 1 ? '↓' : '↑') : ''}</i>
                  </button>
                  <small>
                    {axisPoleLabel(meta(key), 'left', locale)} – {axisPoleLabel(meta(key), 'right', locale)}
                  </small>
                </span>
              ))}
            </div>
            {youSet ? (
              <div role="row" className="cm-prof__row is-you">
                <span role="cell" className="cm-prof__name">
                  <i aria-hidden="true" />
                  {uiT('map.bandYou', locale)}
                </span>
                {AXIS_KEYS.map((key, ki) => (
                  <span role="cell" key={key} className="cm-prof__bar" title={`${axisName(key, locale)} ${you[ki] ?? ''}`}>
                    {[1, 2, 3, 4, 5].map((k) => (
                      <i key={k} className={k === you[ki] ? 'is-on' : undefined} />
                    ))}
                  </span>
                ))}
              </div>
            ) : null}
            {rows.map((w, idx) => {
              const prev = rows[idx - 1];
              const group = !sort && (!prev || prev.chapterId !== w.chapterId);
              const slot = slotOf(w.id);
              const c = chapterById[w.chapterId];
              return (
                <div key={w.id} className="cm-prof__frag" role="presentation" data-late={idx >= PHONE_ROWS || undefined}>
                  {group && c ? (
                    <div className="cm-prof__group" role="row" style={hueVars(w.chapterId)}>
                      <span role="cell">
                        {t(c.title, locale)} <small>{worlds.filter((x) => x.chapterId === c.id).length}</small>
                      </span>
                    </div>
                  ) : null}
                  <div
                    role="row"
                    className={['cm-prof__row', slot >= 0 ? 'is-pick' : '', isDim(w) ? 'is-dim' : ''].filter(Boolean).join(' ')}
                    style={worldVars(w)}
                  >
                    <span role="cell" className="cm-prof__name">
                      <button type="button" aria-pressed={slot >= 0} onClick={() => togglePick(w.id)}>
                        <i aria-hidden="true" />
                        {name(w)}
                      </button>
                    </span>
                    {AXIS_KEYS.map((key) => {
                      const v = val(w, key);
                      return (
                        <span role="cell" key={key} className="cm-prof__bar" aria-label={`${axisName(key, locale)} ${v}`} title={`${axisName(key, locale)} ${v}`}>
                          {[1, 2, 3, 4, 5].map((k) => (
                            <i key={k} className={k === v ? 'is-on' : undefined} />
                          ))}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          {!allRows && rows.length > PHONE_ROWS ? (
            <button type="button" className="cm-prof__more" onClick={() => setAllRows(true)}>
              <span aria-hidden="true">+</span>
              {fill(uiT('map.profilesMore', locale), { n: rows.length })}
            </button>
          ) : null}
        </section>

        <nav className="cm-end" aria-label={uiT('map.endTitle', locale)}>
          <span className="cm-end__label">{uiT('map.endTitle', locale)}</span>
          <a href={withBase(base, '/archetypy/')}>{uiT('map.endArchetypes', locale)}</a>
          <a href={withBase(base, '/srovnani/')}>{uiT('map.endCompare', locale)}</a>
          <a href={withBase(base, '/more-svetu/?pohled=pocasi')}>{uiT('map.endSea', locale)}</a>
          <a href={withBase(base, '/vysvetlivky/#stupnice')}>{uiT('map.endNotes', locale)}</a>
        </nav>
      </div>
    </article>
  );
}

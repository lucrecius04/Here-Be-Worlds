import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { LocalizedString, World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { themePath } from '../../lib/themes';
import {
  MAX_COMPARE,
  PILLARS,
  discoveryPairs,
  kinshipCutoffs,
  kinshipEvidence,
  kinshipHalves,
  kinshipLevel,
  kinshipPairs,
  kinshipPercent,
  kinshipRanking,
  levelFromPercent,
  pillarStrength,
  type AffinityBreakdown,
  type DiscoveryPair,
  type KinHalf,
  type KinshipLevel,
  type PillarKey,
  parseCompareIds,
  slotHue,
  themeCoverage,
  valueFrequencies,
  writeCompareQuery,
} from '../../lib/compare';
import {
  PILLAR_LABEL,
  evidenceItems,
  natureBond,
  pillarEvidence,
  type EvidenceCtx,
  type KinLabels,
} from '../../lib/kin-evidence';
import AxisOverlay from './AxisOverlay';
import { kinGraph, kinPath, type KinEdge } from '../../lib/kin-path';
import '../../styles/compare.css';

type ChapterInfo = {
  id: string;
  title: LocalizedString;
  short?: LocalizedString;
  accent: { light: string; dark: string };
};

type AxisMeta = {
  id: string;
  left: LocalizedString;
  right: LocalizedString;
  help: LocalizedString;
};

type TrailInfo = {
  id: string;
  slug: string;
  nameKey: string;
  descKey: string;
  members: string[];
  minutes: number | null;
};

type Props = {
  trails?: TrailInfo[];
  worlds: World[];
  chapters: ChapterInfo[];
  themeLabels: Record<string, LocalizedString>;
  /** Názvy typů triády, způsobů a kruhů vyprávění (důkazy na vláknech příbuznosti). */
  kinLabels: KinLabels;
  axes: AxisMeta[];
  base: string;
};

type FactRow = {
  id: string;
  label: string;
  values: string[];
  subs: Array<string | null>;
  /** Kam vede druhý řádek buňky (typ triády → Galerie triád). */
  subHrefs?: Array<string | null>;
};

type FilledSlot = {
  index: number;
  world: World;
};

type FactFilter = 'all' | 'diffs' | 'matches';

/** Kam vede vlákno: oddíl stránky, který pilíř rozvádí. */
const PILLAR_ANCHOR: Record<PillarKey, string> = {
  archetype: 'cmp-charakter',
  axes: 'cmp-souradnice',
  character: 'cmp-charakter',
  themes: 'cmp-temata',
  triad: 'cmp-triada',
  narration: 'cmp-poetika',
};

function hueStyle(index: number): CSSProperties {
  return { '--slot-hue': slotHue(index) } as CSSProperties;
}

function Mark({ hue }: { hue: string }) {
  return <span className="cmp-mark" style={{ '--slot-hue': hue } as CSSProperties} aria-hidden="true" />;
}

/**
 * Most mezi vzdálenými světy (2026-11-29, místo Cesty mezi světy na Moři): u Cizích a Vzdálených příbuzných
 * řetěz nejbližších příbuzných, který je spojuje (`src/lib/kin-path.ts`, jen z indexu příbuznosti). Světy
 * uprostřed jsou odkazy na spis; s jediným světem uprostřed jde všechny tři rovnou srovnat.
 */
function Bridge({
  chain,
  levels,
  hueA,
  hueB,
  canCompareThree,
  locale,
  base,
  chapterById,
}: {
  chain: World[];
  levels: KinshipLevel[];
  hueA: string;
  hueB: string;
  canCompareThree: boolean;
  locale: Locale;
  base: string;
  chapterById: Map<string, ChapterInfo>;
}) {
  const last = chain.length - 1;
  return (
    <div className="cmp-bridge">
      <p className="cmp-kicker cmp-bridge__k">{uiT('compare.bridgeTitle', locale)}</p>
      <ol className="cmp-bridge__chain">
        {chain.map((w, k) => {
          const accent = chapterById.get(w.chapterId)?.accent;
          return (
            <li key={w.id} className="cmp-bridge__item">
              {k > 0 ? (
                <span className={`cmp-bridge__step is-l${levels[k - 1]}`}>
                  <span className="cmp-bridge__line" aria-hidden="true" />
                  <span className="cmp-bridge__lvl">{uiT(`compare.kinLevel${levels[k - 1]}`, locale)}</span>
                </span>
              ) : null}
              {k === 0 || k === last ? (
                <span className="cmp-bridge__node">
                  <Mark hue={k === 0 ? hueA : hueB} />
                  {t(w.gameTitle, locale)}
                </span>
              ) : (
                <a
                  className="cmp-bridge__node is-middle"
                  href={withBase(base, `/worlds/${w.id}/`)}
                  style={accent ? ({ '--hue-l': accent.light, '--hue-d': accent.dark } as CSSProperties) : undefined}
                >
                  <span className="cmp-bridge__dot" aria-hidden="true" />
                  {t(w.gameTitle, locale)}
                </a>
              )}
            </li>
          );
        })}
      </ol>
      {canCompareThree ? (
        <a className="cmp-textlink cmp-bridge__go" href={withBase(base, `/compare/?w=${chain.map((w) => w.id).join(',')}`)}>
          {uiT('compare.bridgeThree', locale)} <span aria-hidden="true">→</span>
        </a>
      ) : null}
    </div>
  );
}

function Ticks({ level }: { level: KinshipLevel }) {
  return (
    <span className="cmp-ticks" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= level ? 'is-on' : ''} />
      ))}
    </span>
  );
}

/** Vzdálenost středů kruhů v poloměrech podle stupně: Sourozenci se skoro kryjí, Cizí se nedotknou. */
const EMBLEM_GAP: Record<KinshipLevel, number> = { 5: 0.45, 4: 0.8, 3: 1.15, 2: 1.55, 1: 2.3 };

/**
 * Znak příbuznosti (2026-12-04, dávka 2): dva kruhy v barvách světů, překryv = stupeň příbuznosti.
 * Sdělení na první pohled, bez textu; slovo stupně stojí vedle.
 */
function KinEmblem({ level, hueA, hueB, size = 'lg' }: { level: KinshipLevel; hueA: string; hueB: string; size?: 'lg' | 'sm' }) {
  const r = 30;
  const span = 2 * r + EMBLEM_GAP[1] * r;
  const shift = (EMBLEM_GAP[level] * r) / 2;
  const cx = span / 2 + 2;
  return (
    <svg
      className={`cmp-emblem cmp-emblem--${size} is-l${level}`}
      viewBox={`0 0 ${span + 4} ${2 * r + 4}`}
      style={{ '--emb-a': hueA, '--emb-b': hueB, '--emb-shift': `${shift}px` } as CSSProperties}
      aria-hidden="true"
    >
      <circle className="cmp-emblem__a" cx={cx - shift} cy={r + 2} r={r} />
      <circle className="cmp-emblem__b" cx={cx + shift} cy={r + 2} r={r} />
    </svg>
  );
}

/** Tečka v barvě archetypu (jiný tvar než čtvereček srovnání, aby se barvy nepletly). */
function ArchDot({ chapter }: { chapter?: ChapterInfo }) {
  return (
    <span
      className="cmp-archdot"
      style={{ '--hue-l': chapter?.accent.light, '--hue-d': chapter?.accent.dark } as CSSProperties}
      aria-hidden="true"
    />
  );
}

/** Oddíl srovnání: nadpis přes celou šířku s linkou nahoře, vpravo volitelné nástroje. */
function Section({
  title,
  tools,
  children,
  className = '',
  id,
}: {
  title: string;
  tools?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`cmp-section ${className}`} aria-label={title}>
      <div className="cmp-section__head">
        <h2 className="cmp-section__title display">{title}</h2>
        {tools ? <div className="cmp-section__tools">{tools}</div> : null}
      </div>
      {children}
    </section>
  );
}

function MethodHint({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="cmp-method" ref={rootRef}>
      <button type="button" className="cmp-textbtn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {uiT('compare.affinityHint', locale)}
      </button>
      {open ? (
        <div className="cmp-method__pop" role="dialog" aria-label={uiT('compare.affinityMethod', locale)}>
          {uiT('compare.methodLines', locale)
            .split('|')
            .map((line) => (
              <p key={line}>{line}</p>
            ))}
        </div>
      ) : null}
    </div>
  );
}

/** Kontext pro slovní důkazy příbuznosti (kin-evidence.ts). */
function evidenceCtx(
  locale: Locale,
  chapterById: Map<string, ChapterInfo>,
  themeLabels: Record<string, LocalizedString>,
  kinLabels: KinLabels,
): EvidenceCtx {
  return {
    locale,
    kinLabels,
    chapterLabel: (id) => {
      const chapter = chapterById.get(id);
      return chapter ? t(chapter.short ?? chapter.title, locale) : id;
    },
    themeLabel: (slug) => (themeLabels[slug] ? t(themeLabels[slug], locale) : slug),
  };
}

/** Věta o druhu příbuznosti: stupeň podoby a stupeň povahy slovy. */
function kinReading(halves: Record<KinHalf, KinshipLevel>, locale: Locale): string {
  const word = (level: KinshipLevel) => uiT(`compare.kinLevel${level}`, locale).toLocaleLowerCase(locale);
  const up = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  if (halves.look === halves.nature) return up(uiT('compare.readSame', locale).replace('{x}', word(halves.look)));
  return up(uiT('compare.readSplit', locale).replace('{x}', word(halves.look)).replace('{y}', word(halves.nature)));
}

/**
 * Šest vláken natažených mezi dvěma světy: každý pilíř příbuznosti je jedno vlákno, jeho síla je
 * síla shody (tvarem: žádné, tečkované, čárkované, tenké, silné) a uprostřed stojí, co světy sdílejí.
 * Barva přechází z barvy jednoho světa do barvy druhého. Vlákno vede na oddíl, který pilíř rozvádí.
 */
function Threads({
  a,
  b,
  hueA,
  hueB,
  score,
  halves,
  locale,
  chapterById,
  themeLabels,
  kinLabels,
  showReading = true,
}: {
  a: World;
  b: World;
  hueA: string;
  hueB: string;
  showReading?: boolean;
  score: AffinityBreakdown;
  halves: Record<KinHalf, KinshipLevel>;
  locale: Locale;
  chapterById: Map<string, ChapterInfo>;
  themeLabels: Record<string, LocalizedString>;
  kinLabels: KinLabels;
}) {
  const ctx = evidenceCtx(locale, chapterById, themeLabels, kinLabels);
  const group = (half: KinHalf) => PILLARS.filter((pillar) => pillar.half === half);
  let order = 0;
  return (
    <div className="cmp-loom" style={{ '--thread-a': hueA, '--thread-b': hueB } as CSSProperties}>
      {showReading ? <p className="cmp-loom__reading display">{kinReading(halves, locale)}</p> : null}
      {(['look', 'nature'] as const).map((half) => (
        <div key={half} className="cmp-loom__half">
          <div className="cmp-loom__group">
            <span className="cmp-loom__group-name">{uiT(half === 'look' ? 'compare.halfLook' : 'compare.halfNature', locale)}</span>
            <span className="cmp-loom__group-level">
              <Ticks level={halves[half]} />
              <span className="cmp-loom__group-word">{uiT(`compare.kinLevel${halves[half]}`, locale)}</span>
            </span>
          </div>
          {group(half).map((pillar, at) => {
            const strength = pillarStrength(score[pillar.key], pillar.max);
            const evidence = pillarEvidence(pillar.key, a, b, ctx);
            const index = order;
            order += 1;
            return (
              <a
                key={pillar.key}
                className={`cmp-thread is-${strength.toLowerCase()}${at === 0 ? ' has-ends' : ''}`}
                href={`#${PILLAR_ANCHOR[pillar.key]}`}
                style={{ '--i': index } as CSSProperties}
              >
                <span className="cmp-thread__label">
                  <span className="cmp-thread__name">
                    {uiT(PILLAR_LABEL[pillar.key], locale)}
                    {pillar.key === 'triad' ? <span className="cmp-thread__gloss"> {uiT('compare.pillarTriadGloss', locale)}</span> : null}
                  </span>
                  <span className="cmp-thread__strength">{uiT(`compare.strength${strength}`, locale)}</span>
                </span>
                <span className="cmp-thread__line">
                  {/* jména světů stojí na koncích prvního vlákna každé trojice (dřív samostatný řádek) */}
                  {at === 0 ? (
                    <>
                      <span className="cmp-thread__end cmp-thread__end--a">{t(a.gameTitle, locale)}</span>
                      <span className="cmp-thread__end cmp-thread__end--b">{t(b.gameTitle, locale)}</span>
                    </>
                  ) : null}
                  <span className="cmp-thread__cord" aria-hidden="true" />
                  <span className={`cmp-thread__ev${evidence.muted ? ' is-muted' : ''}`}>
                    {evidence.lead ? <span className="cmp-thread__lead">{evidence.lead} </span> : null}
                    {evidence.items.map((item, i) => (
                      <span key={item} className="cmp-thread__item">
                        <span className="cmp-thread__text">{item}</span>
                        {i < evidence.items.length - 1 ? <i aria-hidden="true">·</i> : null}
                      </span>
                    ))}
                    {evidence.more ? <span className="cmp-thread__more"> +{evidence.more}</span> : null}
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      ))}
    </div>
  );
}

type VennRow = { key: string; owners: number[]; label: string; href: string; note?: string };

/**
 * Dva světy: Jen první · Společné · Jen druhý (2026-12-04, majitel: přehledně, bez mřížky teček).
 * Prostřední sloupec je společný, podbarvený a s linkou z barvy jednoho světa do barvy druhého.
 */
function Venn({ worlds, hues, rows, locale }: { worlds: World[]; hues: string[]; rows: VennRow[]; locale: Locale }) {
  const cols = [
    { id: 'a', head: uiT('compare.onlyIn', locale).replace('{v}', t(worlds[0].gameTitle, locale)), items: rows.filter((r) => r.owners.length === 1 && r.owners[0] === 0) },
    { id: 'both', head: uiT('compare.bothShare', locale), items: rows.filter((r) => r.owners.length === 2) },
    { id: 'b', head: uiT('compare.onlyIn', locale).replace('{v}', t(worlds[1].gameTitle, locale)), items: rows.filter((r) => r.owners.length === 1 && r.owners[0] === 1) },
  ];
  return (
    <div className="cmp-venn" style={{ '--thread-a': hues[0], '--thread-b': hues[1] } as CSSProperties}>
      {cols.map((col) => (
        <div key={col.id} className={`cmp-venn__col cmp-venn__col--${col.id}`}>
          <p className="cmp-venn__head">
            {col.id === 'a' ? <Mark hue={hues[0]} /> : null}
            <span>{col.head}</span>
            <span className="cmp-venn__count">{col.items.length}</span>
            {col.id === 'b' ? <Mark hue={hues[1]} /> : null}
          </p>
          {col.items.length ? (
            <ul className="cmp-venn__list">
              {col.items.map((item) => (
                <li key={item.key}>
                  <a href={item.href}>{item.label}</a>
                  {item.note ? <span className="cmp-venn__note">{item.note}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="cmp-venn__empty">–</p>
          )}
        </div>
      ))}
    </div>
  );
}

export default function ComparePage({ worlds, chapters, themeLabels, kinLabels, axes, base, trails = [] }: Props) {
  const locale = useLocale();
  const catalog = useMemo(() => worlds.filter((world) => !world.draft), [worlds]);
  const validIds = useMemo(() => new Set(catalog.map((world) => world.id)), [catalog]);
  const byId = useMemo(() => new Map(catalog.map((world) => [world.id, world])), [catalog]);
  const chapterById = useMemo(() => new Map(chapters.map((chapter) => [chapter.id, chapter])), [chapters]);
  const sortedCatalog = useMemo(
    () => [...catalog].sort((a, b) => t(a.gameTitle, locale).localeCompare(t(b.gameTitle, locale), locale)),
    [catalog, locale],
  );

  const [slots, setSlots] = useState<Array<string | null>>([null, null]);
  const [stickyOn, setStickyOn] = useState(false);
  const [shareDone, setShareDone] = useState(false);
  const [factFilter, setFactFilter] = useState<FactFilter>('all');
  const [activePairKey, setActivePairKey] = useState<string | null>(null);
  const [addingThird, setAddingThird] = useState(false);
  /* náměty se při každé návštěvě (a po „Jiné náměty“) losují ze zásobníků; do načtení stránky pevné pořadí */
  const [seed, setSeed] = useState(0);
  useEffect(() => setSeed(Math.floor(Math.random() * 1e9)), []);
  const slotsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parsed = parseCompareIds(window.location.search, validIds);
    const next =
      parsed.length >= MAX_COMPARE
        ? [parsed[0] ?? null, parsed[1] ?? null, parsed[2] ?? null]
        : [parsed[0] ?? null, parsed[1] ?? null];
    setSlots(next);
    writeCompareQuery(next.filter((id): id is string => Boolean(id)));
  }, [validIds]);

  const commit = (next: Array<string | null>) => {
    setSlots(next);
    setAddingThird(false);
    writeCompareQuery(next.filter((id): id is string => Boolean(id)));
  };

  const setSlot = (index: number, id: string | null) => {
    if (id) {
      const next = [...slots];
      while (next.length <= index) next.push(null);
      next[index] = id;
      commit(next);
      return;
    }
    const remaining = slots.filter((slot, i) => i !== index && Boolean(slot));
    if (remaining.length >= 2) {
      commit(remaining);
      return;
    }
    const next = slots.map((slot, i) => (i === index ? null : slot));
    commit(next.length > 2 ? next.slice(0, 2) : next);
  };

  /** Druhý svět do prvního volného místa (náměty u jednoho vybraného světa). */
  const fillFree = (id: string) => {
    const free = slots.findIndex((slot) => !slot);
    setSlot(free === -1 ? slots.length : free, id);
  };

  const filled: FilledSlot[] = slots.flatMap((id, index) => {
    const world = id ? byId.get(id) : undefined;
    return world ? [{ index, world }] : [];
  });
  const selected = filled.map((item) => item.world);
  const hues = filled.map((item) => slotHue(item.index));
  const ready = selected.length >= 2;
  const taken = new Set(slots.filter((slot): slot is string => Boolean(slot)));
  const shownSlots = addingThird && slots.length === 2 ? [...slots, null] : slots;
  const colCount = shownSlots.filter((id, i) => !(i === 2 && !id && !addingThird)).length;

  useEffect(() => {
    const node = slotsRef.current;
    if (!node || !ready) {
      setStickyOn(false);
      return;
    }
    const header = document.querySelector('.site-header');
    const headerPx =
      header && getComputedStyle(header).position === 'sticky'
        ? Math.round(header.getBoundingClientRect().height)
        : 0;
    const observer = new IntersectionObserver(([entry]) => setStickyOn(!entry.isIntersecting), {
      root: null,
      threshold: 0,
      rootMargin: `-${headerPx}px 0px 0px 0px`,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready, selected.length]);

  const cutoffs = useMemo(() => kinshipCutoffs(worlds), [worlds]);
  const discovery = useMemo(() => discoveryPairs(catalog), [catalog]);
  const startCtx = useMemo(
    () => evidenceCtx(locale, chapterById, themeLabels, kinLabels),
    [locale, chapterById, themeLabels, kinLabels],
  );
  const draw = (pool: DiscoveryPair[], salt: number) => pickSome(pool, 3, seed ? seed + salt : 0);
  const pairLevel = (a: World, b: World) => kinshipLevel(a, b, worlds);
  /* graf příbuzných pro most mezi vzdálenými světy (stejná cesta jako dřív na Moři světů) */
  const kinNet = useMemo(() => {
    const index = new Map(worlds.map((w, i) => [w.id, i]));
    const levels = new Map<string, KinshipLevel>();
    const edges: KinEdge[] = [];
    for (let i = 0; i < worlds.length; i += 1) {
      for (let j = i + 1; j < worlds.length; j += 1) {
        const level = kinshipLevel(worlds[i], worlds[j], worlds);
        levels.set(`${i}-${j}`, level);
        edges.push([i, j, level]);
      }
    }
    return { index, levels, graph: kinGraph(worlds.length, edges) };
  }, [worlds]);
  const bridgeOf = (a: World, b: World) => {
    if (pairLevel(a, b) > 2) return null;
    const ia = kinNet.index.get(a.id);
    const ib = kinNet.index.get(b.id);
    if (ia === undefined || ib === undefined) return null;
    const path = kinPath(kinNet.graph, ia, ib);
    if (!path || path.length < 3) return null;
    const levels = path.slice(1).map((v, k) => {
      const u = path[k];
      return kinNet.levels.get(u < v ? `${u}-${v}` : `${v}-${u}`)!;
    });
    return { chain: path.map((k) => worlds[k]), levels };
  };

  const coverage = ready ? themeCoverage(selected) : [];
  const pairScores = ready ? kinshipPairs(selected) : [];
  const pairKey = (pair: { left: number; right: number }) => `${pair.left}-${pair.right}`;
  const resolvedPairKey =
    activePairKey && pairScores.some((pair) => pairKey(pair) === activePairKey)
      ? activePairKey
      : pairScores[0]
        ? pairKey(pairScores[0])
        : null;
  const activePair = pairScores.find((pair) => pairKey(pair) === resolvedPairKey) ?? pairScores[0];
  const verdictLevel: KinshipLevel | null = ready
    ? selected.length === 2
      ? pairLevel(selected[0], selected[1])
      : /* tři světy: průměr dvojic; Sourozenci jen tehdy, když jsou jimi všechny dvojice */
        (Math.min(
          levelFromPercent(kinshipPercent(selected), cutoffs),
          pairScores.every((pair) => pairLevel(selected[pair.left], selected[pair.right]) === 5) ? 5 : 4,
        ) as KinshipLevel)
    : null;

  const factRows: FactRow[] = ready
    ? [
        {
          id: 'archetype',
          label: uiT('world.genreLine', locale),
          values: selected.map((world) => {
            const chapter = chapterById.get(world.chapterId);
            return chapter ? t(chapter.title, locale) : world.chapterId;
          }),
          /* přesah do druhého archetypu, stejnou mluvou jako přesah profilu o řádek níž */
          subs: selected.map((world) => {
            const over = world.secondaryChapterId ? chapterById.get(world.secondaryChapterId) : undefined;
            return over ? `${uiT('world.overlap', locale)} ${t(over.short ?? over.title, locale)}` : null;
          }),
        },
        factField(selected, locale, 'genreProfile', uiT('card.genreProfile', locale)),
        factField(selected, locale, 'atmosphere', uiT('card.atmosphere', locale)),
        factField(selected, locale, 'historicalDepth', uiT('card.historicalDepth', locale)),
        factField(selected, locale, 'spatialScope', uiT('card.spatialScope', locale)),
        factField(selected, locale, 'societalOrder', uiT('card.societalOrder', locale)),
        factField(selected, locale, 'sourceOfPower', uiT('card.sourceOfPower', locale)),
        factField(selected, locale, 'protagonistPerspective', uiT('card.protagonistPerspective', locale)),
        factField(selected, locale, 'keyActors', uiT('card.keyActors', locale)),
      ]
    : [];

  const typeLabel = (group: Record<string, LocalizedString>, id?: string) => (id && group[id] ? t(group[id], locale) : null);
  /* Typ pod textem triády vede do Galerie triád: hřích a dilema na svůj typ, tajemství na záznam světa
     (stejné adresy jako na kartě světa; cesty jsou tu napsané přímo, aby se data galerie nedostala do prohlížeče). */
  const gallery = (hash?: string) => (hash ? withBase(base, `/galerie-triad/#${hash}`) : null);
  const triadRows: FactRow[] = ready
    ? [
        triadField(selected, locale, 'originalSin', uiT('card.originalSin', locale), (w) => typeLabel(kinLabels.sin, w.kin?.sin), (w) => gallery(w.kin?.sin)),
        triadField(
          selected,
          locale,
          'centralDilemma',
          uiT('card.centralDilemma', locale),
          (w) => typeLabel(kinLabels.dilemma, w.kin?.dilemma),
          (w) => gallery(w.kin?.dilemma),
        ),
        triadField(
          selected,
          locale,
          'ultimateMystery',
          uiT('card.ultimateMystery', locale),
          (w) => typeLabel(kinLabels.mystery, w.kin?.mystery),
          (w) => (w.kin ? gallery(`t-${w.id}`) : null),
        ),
      ]
    : [];

  /* Způsoby vyprávění jako mřížka (stejně jako témata): nejdřív sdílené, pak podle pořadí světů;
     uvnitř skupiny podle kruhu od slova k hráči (pořadí šesti kruhů), teprve pak podle pořadí v kronice. */
  const ringOrder = Object.keys(kinLabels.ring);
  const ringRank = (id: string) => {
    const at = ringOrder.indexOf(kinLabels.technique[id]?.ring ?? '');
    return at < 0 ? ringOrder.length : at;
  };
  const narrationRows = ready
    ? [...new Set(selected.flatMap((world) => (world.kin?.tools ?? []).map((tool) => tool.t)))]
        .map((id, seen) => ({
          id,
          seen,
          owners: selected.flatMap((world, index) => ((world.kin?.tools ?? []).some((tool) => tool.t === id) ? [index] : [])),
        }))
        .sort(
          (x, y) =>
            y.owners.length - x.owners.length || (x.owners[0] ?? 0) - (y.owners[0] ?? 0) || ringRank(x.id) - ringRank(y.id) || x.seen - y.seen,
        )
    : [];

  const shareComparison = async () => {
    writeCompareQuery(filled.map((item) => item.world.id));
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareDone(true);
      window.setTimeout(() => setShareDone(false), 1800);
    } catch {
      setShareDone(false);
    }
  };

  const gridStyle = { '--cmp-cols': String(ready ? selected.length : colCount) } as CSSProperties;
  const slotGridStyle = { '--cmp-cols': String(colCount) } as CSSProperties;
  const worldName = (world: World) => t(world.gameTitle, locale);

  /* Témata jako mřížka: nejdřív sdílená všemi, pak částečně, nakonec vlastní (podle pořadí světů). */
  const themeRows = [...coverage].sort((a, b) => {
    if (b.owners.length !== a.owners.length) return b.owners.length - a.owners.length;
    return (a.owners[0] ?? 0) - (b.owners[0] ?? 0);
  });

  const single = filled.length === 1 ? filled[0].world : null;
  const closest = single ? kinshipRanking(single, catalog, 4) : [];
  /* Náhodná dvojice (u jednoho vybraného světa náhodný druhý): prostě los z katalogu, bez výběru „zajímavých“ */
  const randomPick = () => {
    const pool = catalog.filter((world) => !taken.has(world.id));
    const draw1 = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    if (single) {
      const other = draw1();
      if (other) fillFree(other.id);
      return;
    }
    const x = draw1();
    const y = draw1();
    if (x && y) commit([x.id, y.id]);
  };
  /* Putování, kterými vybrané světy procházejí: nejdřív ta, kde jsou všechny, u tří světů i ta, kde jsou dva. */
  const sharedTrails = ready
    ? trails
        .map((trail) => ({ trail, inside: filled.filter((item) => trail.members.includes(item.world.id)) }))
        .filter((entry) => entry.inside.length >= 2)
        .sort((a, b) => b.inside.length - a.inside.length)
    : [];

  return (
    <div className="cmp">
      {ready ? (
      <div className="cmp-sticky-anchor">
      <div className={`cmp-sticky cmp-grid${stickyOn ? ' is-on' : ''}`} style={gridStyle} aria-hidden={!stickyOn}>
        <span className="cmp-grid__label cmp-sticky__kicker" aria-hidden="true" />
        {filled.map((item) => (
          <div key={item.world.id} className="cmp-sticky__world" style={hueStyle(item.index)}>
            <span className="cmp-sticky__name">{worldName(item.world)}</span>
            <button
              type="button"
              className="cmp-sticky__remove"
              tabIndex={stickyOn ? 0 : -1}
              onClick={() => setSlot(item.index, null)}
              aria-label={`${uiT('compare.clear', locale)} ${worldName(item.world)}`}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      </div>
      ) : null}
      <div className="cmp-top">
      <header className="atlas-page__head cmp-head page-band">
        <h1 className="atlas-page__title display">{uiT('compare.title', locale)}</h1>
        <p className="atlas-page__lead">
          {uiT('compare.lead', locale)}{' '}
          <a className="atlas-page__lead-link" href={withBase(base, '/more-svetu/')}>
            {uiT('compare.leadMap', locale)}
          </a>
        </p>
      </header>

        {/* srovnání v kostce jako zvednutý panel: světy nahoře, pod nimi příbuznost (2026-12-04, dávka 2) */}
        <div className={`cmp-panel${ready ? ' is-ready' : ' is-start'}`}>
          <div className={`cmp-grid cmp-slots${ready ? '' : ' is-loose'}`} ref={slotsRef} style={slotGridStyle} data-cols={colCount}>
            <div className="cmp-grid__label cmp-slots__side">
              {ready ? (
                <div className="cmp-actions">
                  {filled.length === 2 && !addingThird ? (
                    <button type="button" className="cmp-textbtn cmp-textbtn--accent" onClick={() => setAddingThird(true)}>
                      {uiT('compare.addThird', locale)}
                    </button>
                  ) : null}
                  <button type="button" className="cmp-textbtn" onClick={shareComparison}>
                    {shareDone ? uiT('compare.shareDone', locale) : uiT('compare.share', locale)}
                  </button>
                </div>
              ) : null}
            </div>
            {shownSlots.map((id, index) => {
              if (index === 2 && !id && !addingThird) return null;
              return (
                <WorldSlot
                  key={`slot-${index}`}
                  index={index}
                  selectedId={id}
                  catalog={sortedCatalog}
                  taken={taken}
                  chapterById={chapterById}
                  locale={locale}
                  base={base}
                  autoOpen={index === 2 && addingThird}
                  onPick={(worldId) => setSlot(index, worldId)}
                  onClear={() => (index === 2 && !id ? setAddingThird(false) : setSlot(index, null))}
                />
              );
            })}
          </div>
          {!ready ? (
            <div className="cmp-panel__foot">
              <button type="button" className="cmp-dice" onClick={randomPick}>
                <svg className="cmp-dice__icon" viewBox="0 0 20 20" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="15" height="15" />
                  <circle cx="7" cy="7" r="1.3" />
                  <circle cx="13" cy="13" r="1.3" />
                  <circle cx="10" cy="10" r="1.3" />
                </svg>
                {uiT(single ? 'compare.randomPartner' : 'compare.randomPair', locale)}
              </button>
            </div>
          ) : null}
          {ready ? (
            <section className="cmp-kin" style={gridStyle} aria-label={uiT('compare.kinship', locale)}>
              {/* shrnutí na první pohled: znak (překryv kruhů), stupeň slovy a věta o podobě a povaze */}
              <div className={`cmp-grid cmp-kin__verdict${selected.length === 2 ? ' is-pair' : ''}`} style={{ '--emb-a': hues[0], '--emb-b': hues[1] } as CSSProperties}>
                <div className="cmp-grid__label cmp-kin__side">
                  <h2 className="cmp-kin__kicker">{uiT('compare.kinship', locale)}</h2>
                  <MethodHint locale={locale} />
                </div>
                <div className="cmp-kin__body">
                  {selected.length === 2 && verdictLevel ? (
                    <div className="cmp-verdict">
                      <KinEmblem level={verdictLevel} hueA={hues[0]} hueB={hues[1]} />
                      <div className="cmp-verdict__text">
                        <p className="cmp-verdict__grade display">{uiT(`compare.kinLevel${verdictLevel}`, locale)}</p>
                        <Ticks level={verdictLevel} />
                        <p className="cmp-verdict__reading display">{kinReading(kinshipHalves(selected[0], selected[1], worlds), locale)}</p>
                      </div>
                    </div>
                  ) : (
                  <div className="cmp-kin__pairs">
                  <ul className="cmp-pairs" aria-label={uiT('compare.pairsTitle', locale)}>
                    {pairScores.map((pair) => {
                      const key = pairKey(pair);
                      const on = key === resolvedPairKey;
                      const level = pairLevel(selected[pair.left], selected[pair.right]);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            className={`cmp-pair${on ? ' is-on' : ''}`}
                            aria-pressed={on}
                            onClick={() => setActivePairKey(key)}
                          >
                            <KinEmblem level={level} hueA={hues[pair.left]} hueB={hues[pair.right]} size="sm" />
                            <span className="cmp-pair__names">
                              <Mark hue={hues[pair.left]} />
                              {worldName(selected[pair.left])}
                              <span className="cmp-pair__x" aria-hidden="true">
                                ×
                              </span>
                              <Mark hue={hues[pair.right]} />
                              {worldName(selected[pair.right])}
                            </span>
                            <span className="cmp-pair__level display">{uiT(`compare.kinLevel${level}`, locale)}</span>
                            <Ticks level={level} />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  </div>
                  )}
                </div>
              </div>
              {activePair
                ? (() => {
                    const bridge = bridgeOf(selected[activePair.left], selected[activePair.right]);
                    return bridge ? (
                      <Bridge
                        key={`b|${selected[activePair.left].id}|${selected[activePair.right].id}`}
                        chain={bridge.chain}
                        levels={bridge.levels}
                        hueA={hues[activePair.left]}
                        hueB={hues[activePair.right]}
                        canCompareThree={selected.length === 2 && bridge.chain.length === 3}
                        locale={locale}
                        base={base}
                        chapterById={chapterById}
                      />
                    ) : null;
                  })()
                : null}
              {activePair ? (
                <Threads
                  key={`${selected[activePair.left].id}|${selected[activePair.right].id}`}
                  a={selected[activePair.left]}
                  b={selected[activePair.right]}
                  hueA={hues[activePair.left]}
                  hueB={hues[activePair.right]}
                  score={activePair.breakdown}
                  halves={kinshipHalves(selected[activePair.left], selected[activePair.right], worlds)}
                  locale={locale}
                  chapterById={chapterById}
                  themeLabels={themeLabels}
                  kinLabels={kinLabels}
                  showReading={selected.length !== 2}
                />
              ) : null}
            </section>
          ) : null}
        </div>
      </div>

      {!ready ? (
        <Section
          title={uiT('compare.start', locale)}
          className="cmp-start"
          tools={
            <button type="button" className="cmp-textbtn" onClick={() => setSeed((value) => value + 7919)}>
              ↻ {uiT('compare.shuffle', locale)}
            </button>
          }
        >
          <div className="cmp-start__cols">
            {single ? (
              <PairList
                title={`${uiT('compare.closestTo', locale)} ${worldName(single)}`}
                items={closest.map((item) => ({
                  key: item.world.id,
                  /* u nejbližších příbuzných jednoho světa stačí jméno příbuzného */
                  pair: [item.world],
                  level: item.level,
                  onPick: () => fillFree(item.world.id),
                }))}
                locale={locale}
                chapterById={chapterById}
              />
            ) : (
              <PairList
                title={uiT('compare.hidden', locale)}
                items={draw(discovery.hidden, 1).map(({ a, b, level }) => {
                  /* čím jsou si blízcí povahou: nejsilnější pouto z témat, triády a vyprávění */
                  const why = natureBond(a, b, startCtx);
                  return {
                    key: `${a.id}-${b.id}`,
                    pair: [a, b] as World[],
                    level,
                    why: { label: uiT(PILLAR_LABEL[why.pillar], locale), text: evidenceItems(why.evidence) },
                    onPick: () => commit([a.id, b.id]),
                  };
                })}
                locale={locale}
                chapterById={chapterById}
              />
            )}
            <PairList
              title={uiT('compare.unexpected', locale)}
              items={draw(discovery.unexpected, 2).map(({ a, b, level }) => ({
                key: `${a.id}-${b.id}`,
                pair: [a, b] as World[],
                level,
                onPick: () => commit([a.id, b.id]),
              }))}
              locale={locale}
              chapterById={chapterById}
            />
            <PairList
              title={uiT('compare.opposites', locale)}
              items={draw(discovery.opposites, 3).map(({ a, b, level }) => ({
                key: `${a.id}-${b.id}`,
                pair: [a, b] as World[],
                level,
                onPick: () => commit([a.id, b.id]),
              }))}
              locale={locale}
              chapterById={chapterById}
            />
          </div>
        </Section>
      ) : null}

      {ready ? (
        <div style={gridStyle} data-cols={selected.length}>
          <nav className="cmp-details" aria-label={uiT('compare.detailsKicker', locale)}>
            <p className="cmp-details__kicker">{uiT('compare.detailsKicker', locale)}</p>
            <ul className="cmp-details__nav">
              {[
                ['cmp-souradnice', 'compare.pillarAxes'],
                ['cmp-charakter', 'compare.pillarCharacter'],
                ['cmp-temata', 'compare.pillarThemes'],
                ['cmp-triada', 'compare.pillarTriad'],
                ['cmp-poetika', 'compare.pillarNarration'],
                ...(sharedTrails.length ? [['cmp-putovani', 'compare.trailsTitle']] : []),
              ].map(([id, key]) => (
                <li key={id}>
                  <a href={`#${id}`}>{uiT(key, locale)}</a>
                </li>
              ))}
            </ul>
          </nav>

          <Section
            id="cmp-souradnice"
            title={uiT('compare.axesTitle', locale)}
            tools={
              <a className="cmp-textlink" href={withBase(base, '/notes/#stupnice')}>
                {uiT('compare.axesWhat', locale)}
              </a>
            }
          >
            <AxisOverlay worlds={selected} hues={hues} axes={axes} locale={locale} />
          </Section>

          <Section
            id="cmp-charakter"
            title={uiT('compare.factsTitle', locale)}
            tools={
              <div className="cmp-filter" role="group" aria-label={uiT('compare.factsTitle', locale)}>
                {(['all', 'diffs', 'matches'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`cmp-filter__btn${factFilter === mode ? ' is-on' : ''}`}
                    aria-pressed={factFilter === mode}
                    onClick={() => setFactFilter(mode)}
                  >
                    {mode === 'all'
                      ? uiT('compare.filterAll', locale)
                      : mode === 'diffs'
                        ? uiT('compare.filterDiffs', locale)
                        : uiT('compare.filterMatches', locale)}
                  </button>
                ))}
              </div>
            }
          >
            <FactRows rows={factRows} filled={filled} filter={factFilter} locale={locale} />
          </Section>

          <Section id="cmp-temata" title={uiT('compare.themesTitle', locale)}>
            {selected.length === 2 ? (
              <Venn
                worlds={selected}
                hues={hues}
                locale={locale}
                rows={themeRows.map((item) => ({
                  key: item.slug,
                  owners: item.owners,
                  label: themeLabels[item.slug] ? t(themeLabels[item.slug], locale) : item.slug,
                  href: withBase(base, themePath(item.slug)),
                }))}
              />
            ) : (
            <div className="cmp-rows cmp-themes">
              {themeRows.map((item) => {
                const label = themeLabels[item.slug] ? t(themeLabels[item.slug], locale) : item.slug;
                const all = item.owners.length === selected.length;
                return (
                  <div key={item.slug} className={`cmp-grid cmp-row${all ? ' is-shared' : ''}`}>
                    <a
                      className="cmp-grid__label cmp-themes__name"
                      href={withBase(base, themePath(item.slug))}
                    >
                      {label}
                    </a>
                    {selected.map((world, index) => (
                      <span key={world.id} className="cmp-cell cmp-themes__cell" style={hueStyle(filled[index].index)}>
                        {item.owners.includes(index) ? (
                          <span className="cmp-themes__dot" title={worldName(world)} />
                        ) : (
                          <span className="cmp-themes__none" aria-hidden="true" />
                        )}
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
            )}
          </Section>

          <Section
            id="cmp-triada"
            title={uiT('compare.triadTitle', locale)}
            tools={
              <a className="cmp-textlink" href={withBase(base, '/notes/#triada')}>
                {uiT('compare.triadWhat', locale)}
              </a>
            }
          >
            <FactRows rows={triadRows} filled={filled} prose locale={locale} />
          </Section>

          {narrationRows.length ? (
            <Section
              id="cmp-poetika"
              title={uiT('compare.narrationTitle', locale)}
              tools={
                <a className="cmp-textlink" href={withBase(base, '/notes/#poetika')}>
                  {uiT('compare.narrationWhat', locale)}
                </a>
              }
            >
              {selected.length === 2 ? (
                <Venn
                  worlds={selected}
                  hues={hues}
                  locale={locale}
                  rows={narrationRows.map((row) => {
                    const info = kinLabels.technique[row.id];
                    return {
                      key: row.id,
                      owners: row.owners,
                      label: info ? t(info.label, locale) : row.id,
                      href: withBase(base, `/poetika-svetu/#${row.id}`),
                      note: info && kinLabels.ring[info.ring] ? t(kinLabels.ring[info.ring], locale) : undefined,
                    };
                  })}
                />
              ) : (
              <div className="cmp-rows cmp-themes">
                  {narrationRows.map((row) => {
                    const all = row.owners.length === selected.length;
                    const info = kinLabels.technique[row.id];
                    return (
                      <div key={row.id} className={`cmp-grid cmp-row${all ? ' is-shared' : ''}`}>
                        <a className="cmp-grid__label cmp-themes__name" href={withBase(base, `/poetika-svetu/#${row.id}`)}>
                          {info ? t(info.label, locale) : row.id}
                          {info && kinLabels.ring[info.ring] ? (
                            <span className="cmp-narr__ring">{t(kinLabels.ring[info.ring], locale)}</span>
                          ) : null}
                        </a>
                        {selected.map((world, index) => (
                          <span key={world.id} className="cmp-cell cmp-themes__cell" style={hueStyle(filled[index].index)}>
                            {row.owners.includes(index) ? (
                              <span className="cmp-themes__dot" title={worldName(world)} />
                            ) : (
                              <span className="cmp-themes__none" aria-hidden="true" />
                            )}
                          </span>
                        ))}
                      </div>
                    );
                  })}
              </div>
              )}
            </Section>
          ) : null}

          {sharedTrails.length ? (
            <Section id="cmp-putovani" title={uiT('compare.trailsTitle', locale)} className="cmp-trails">
              <ul className="cmp-trails__list">
                {sharedTrails.map(({ trail, inside }) => (
                  <li key={trail.id} className="cmp-trails__item">
                    <a className="cmp-trails__name display" href={withBase(base, `/putovani/${trail.slug}/`)}>
                      {uiT(trail.nameKey, locale)}
                    </a>
                    <p className="cmp-trails__desc">{uiT(trail.descKey, locale)}</p>
                    <p className="cmp-trails__meta">
                      <span className="cmp-trails__who">
                        {inside.map((item) => (
                          <span key={item.world.id} className="cmp-trails__world">
                            <Mark hue={slotHue(item.index)} />
                            {worldName(item.world)}
                          </span>
                        ))}
                      </span>
                      {trail.minutes ? (
                        <span className="cmp-trails__min">
                          {uiT('compare.essayMin', locale).replace('{m}', String(trail.minutes))}
                        </span>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

        </div>
      ) : null}
    </div>
  );
}

/** Tři náměty ze zásobníku; seed 0 = pevné pořadí (před načtením stránky), jinak zamíchané. */
function pickSome<T>(pool: T[], count: number, seed: number): T[] {
  if (!seed) return pool.slice(0, count);
  const order = pool.map((item, index) => ({ item, key: Math.sin(seed * 9301 + index * 49297) }));
  return order
    .sort((a, b) => a.key - b.key)
    .slice(0, count)
    .map((entry) => entry.item);
}

function PairList({
  title,
  items,
  locale,
  chapterById,
}: {
  title: string;
  items: Array<{
    key: string;
    pair: World[];
    level: KinshipLevel;
    /** Čím jsou si světy blízké (jen Skrytí příbuzní). */
    why?: { label: string; text: string };
    onPick: () => void;
  }>;
  locale: Locale;
  chapterById: Map<string, ChapterInfo>;
}) {
  return (
    <div className="cmp-start__col">
      <p className="cmp-kicker">{title}</p>
      <ul className="cmp-start__list">
        {items.map((item) => (
          <li key={item.key}>
            <button type="button" className="cmp-start__item" onClick={item.onPick}>
              <KinEmblem level={item.level} hueA={slotHue(0)} hueB={slotHue(1)} size="sm" />
              <span className="cmp-start__body">
                {item.pair.map((world) => (
                  <span key={world.id} className="cmp-start__name display">
                    <ArchDot chapter={chapterById.get(world.chapterId)} />
                    {t(world.gameTitle, locale)}
                  </span>
                ))}
                <span className="cmp-start__level">
                  <Ticks level={item.level} />
                  {uiT(`compare.kinLevel${item.level}`, locale)}
                </span>
                {item.why ? (
                  <span className="cmp-start__why">
                    <b>{item.why.label}</b> {item.why.text}
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function factField(worlds: World[], locale: Locale, key: keyof World['metadata'], label: string): FactRow {
  return {
    id: key,
    label,
    values: worlds.map((world) => t(world.metadata[key], locale)),
    subs: worlds.map((world) => (world.metadata[key].sub ? t(world.metadata[key].sub!, locale) : null)),
  };
}

function triadField(
  worlds: World[],
  locale: Locale,
  key: keyof World['triad'],
  label: string,
  typeOf: (world: World) => string | null = () => null,
  hrefOf: (world: World) => string | null = () => null,
): FactRow {
  return {
    id: key,
    label,
    values: worlds.map((world) => t(world.triad[key], locale)),
    /* typ z Galerie triád (stejný u obou světů = bod v pilíři Triáda) */
    subs: worlds.map((world) => typeOf(world)),
    subHrefs: worlds.map((world) => hrefOf(world)),
  };
}

function rowVisible(values: string[], filter: FactFilter, count: number): boolean {
  if (filter === 'all') return true;
  const allSame = values.every((value) => value === values[0]);
  if (count < 3) return filter === 'matches' ? allSame : !allSame;
  const hasPair = valueFrequencies(values).some((freq) => freq >= 2);
  return filter === 'matches' ? hasPair : !allSame;
}

function FactRows({
  rows,
  filled,
  filter = 'all',
  prose = false,
  locale,
}: {
  rows: FactRow[];
  filled: FilledSlot[];
  filter?: FactFilter;
  prose?: boolean;
  locale: Locale;
}) {
  const count = filled.length;
  const visible = rows.filter((row) => rowVisible(row.values, filter, count));
  return (
    <div className={`cmp-rows cmp-facts${prose ? ' cmp-facts--prose' : ''}`}>
      {visible.map((row) => {
        const freqs = valueFrequencies(row.values);
        /* u triády: stejný typ (z Galerie triád) u víc světů */
        const subFreqs = valueFrequencies(row.subs.map((sub, i) => sub ?? `-${i}`));
        const merged = !prose && count >= 2 && row.values.every((value) => value === row.values[0]);
        return (
          <div key={row.id} className={`cmp-grid cmp-row cmp-row--${row.id}`}>
            <div className="cmp-grid__label">{row.label}</div>
            {merged ? (
              /* stejná hodnota u všech světů: jedna buňka přes všechny sloupce, pod ní upřesnění každého světa */
              <div className="cmp-cell is-match is-merged" style={{ gridColumn: `span ${count}` }}>
                <p className="cmp-cell__value">{row.values[0]}</p>
                {row.subs.some(Boolean) ? (
                  row.subs.every((sub) => sub === row.subs[0]) ? (
                    <p className="cmp-cell__sub">{row.subs[0]}</p>
                  ) : (
                    <div className="cmp-cell__subs" style={{ '--cmp-cols': String(count) } as CSSProperties}>
                      {row.subs.map((sub, index) => (
                        <p key={index} className="cmp-cell__sub" style={hueStyle(filled[index].index)}>
                          {sub ?? '–'}
                        </p>
                      ))}
                    </div>
                  )
                ) : null}
              </div>
            ) : (
            row.values.map((value, index) => {
              const matched = !prose && freqs[index] >= 2;
              const dimmed = !prose && filter === 'diffs' && matched && count > 2;
              return (
                <div
                  key={`${row.id}-${index}`}
                  className={`cmp-cell${matched ? ' is-match' : ''}${dimmed ? ' is-dim' : ''}`}
                  style={hueStyle(filled[index].index)}
                >
                  <span className="cmp-cell__who">{t(filled[index].world.gameTitle, locale)}</span>
                  <p className="cmp-cell__value">{value}</p>
                  {row.subs[index] ? (
                    prose ? (
                      <p className={`cmp-cell__type${subFreqs[index] >= 2 ? ' is-same' : ''}`}>
                        {row.subHrefs?.[index] ? <a href={row.subHrefs[index]!}>{row.subs[index]}</a> : row.subs[index]}
                      </p>
                    ) : (
                      <p className="cmp-cell__sub">{row.subs[index]}</p>
                    )
                  ) : null}
                </div>
              );
            })
            )}
          </div>
        );
      })}
    </div>
  );
}

function WorldSlot({
  index,
  selectedId,
  catalog,
  taken,
  chapterById,
  locale,
  base,
  autoOpen = false,
  onPick,
  onClear,
}: {
  index: number;
  selectedId: string | null;
  catalog: World[];
  taken: Set<string>;
  chapterById: Map<string, ChapterInfo>;
  locale: Locale;
  base: string;
  autoOpen?: boolean;
  onPick: (id: string) => void;
  onClear: () => void;
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const selected = selectedId ? catalog.find((world) => world.id === selectedId) : undefined;
  const chapter = selected ? chapterById.get(selected.chapterId) : undefined;

  useEffect(() => {
    if (autoOpen) {
      setOpen(true);
      inputRef.current?.focus();
    }
  }, [autoOpen]);

  useEffect(() => {
    const onDoc = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const q = query
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
  const options = catalog.filter((world) => {
    if (taken.has(world.id) && world.id !== selectedId) return false;
    if (!q) return true;
    const ch = chapterById.get(world.chapterId);
    const hay = [
      t(world.gameTitle, locale),
      world.gameTitle.en,
      world.gameTitle.cs,
      ch ? t(ch.title, locale) : '',
      ...(world.universe ?? []).map((u) => t(u, locale)),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '');
    return hay.includes(q);
  });

  const pick = (id: string) => {
    onPick(id);
    setQuery('');
    setOpen(false);
  };

  const search = (
    <input
      ref={inputRef}
      id={`cmp-slot-${index}`}
      className="cmp-slot__input"
      type="search"
      value={query}
      placeholder={uiT('compare.searchPlaceholder', locale)}
      autoComplete="off"
      onChange={(event) => {
        setQuery(event.target.value);
        setOpen(true);
      }}
      onFocus={() => setOpen(true)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && options[0]) {
          event.preventDefault();
          pick(options[0].id);
        }
      }}
    />
  );

  const list = open ? (
    <ul className="cmp-slot__list" role="listbox">
      {options.length === 0 ? (
        <li className="cmp-slot__empty">{uiT('compare.noMatch', locale)}</li>
      ) : (
        options.map((world) => {
          const ch = chapterById.get(world.chapterId);
          return (
            <li key={world.id}>
              <button
                type="button"
                role="option"
                aria-selected={world.id === selectedId}
                className="cmp-slot__option"
                style={{ '--ch-l': ch?.accent.light, '--ch-d': ch?.accent.dark } as CSSProperties}
                onClick={() => pick(world.id)}
              >
                <span className="cmp-slot__option-title">{t(world.gameTitle, locale)}</span>
                <span className="cmp-slot__option-meta">{ch ? t(ch.short ?? ch.title, locale) : world.chapterId}</span>
              </button>
            </li>
          );
        })
      )}
    </ul>
  ) : null;

  if (selected) {
    return (
      <div className="cmp-slot is-filled" ref={rootRef} style={hueStyle(index)}>
        <p className="cmp-kicker">
          <ArchDot chapter={chapter} />
          {chapter ? t(chapter.title, locale) : selected.chapterId}
          {/* archetyp · profil; přesahy obou jsou v tabulce Charakter */}
          <span className="cmp-kicker__sub"> · {t(selected.metadata.genreProfile, locale)}</span>
        </p>
        <h2 className="cmp-slot__title display">
          <a href={withBase(base, `/worlds/${selected.id}/`)}>{t(selected.gameTitle, locale)}</a>
        </h2>
        <p className="cmp-slot__years">
          {selected.studios.join(', ')} · {selected.yearRange}
        </p>
        <p className="cmp-slot__core display">{t(selected.core, locale)}</p>
        <div className="cmp-slot__tools">
            {/* na stránku světa vede název nahoře, tady jen kronika */}
            {/* odkaz nese název kroniky (podtitul), ne obecné „Kronika“ */}
            {[{ href: `/worlds/${selected.id}/?view=chronicle`, label: t(selected.subtitlePoetic, locale) }].map((link) => (
              <a key={link.href} className="cmp-go" href={withBase(base, link.href)}>
                <span className="cmp-go__dot" aria-hidden="true" />
                <span className="cmp-go__label">{link.label}</span>
                <span className="cmp-go__arrow" aria-hidden="true">→</span>
              </a>
            ))}
            <span className="cmp-slot__gap" aria-hidden="true" />
            <button
              type="button"
              className="cmp-textbtn"
              aria-expanded={open}
              onClick={() => {
                setOpen((value) => !value);
                window.setTimeout(() => inputRef.current?.focus(), 0);
              }}
            >
              {uiT('compare.swap', locale).replace(' ▾', '')}
            </button>
            <button type="button" className="cmp-textbtn" onClick={onClear}>
              {uiT('compare.clear', locale)}
            </button>
        </div>
        {open ? (
          <div className="cmp-slot__picker">
            {search}
            {list}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="cmp-slot is-empty" ref={rootRef} style={hueStyle(index)}>
      <div className="cmp-slot__top">
        <label className="cmp-kicker" htmlFor={`cmp-slot-${index}`}>
          {uiT('compare.slotEmpty', locale)}
        </label>
        {index === 2 ? (
          <button type="button" className="cmp-textbtn" onClick={onClear}>
            {uiT('compare.removeSlot', locale)}
          </button>
        ) : null}
      </div>
      <div className="cmp-slot__field">
        {search}
        {list}
      </div>
    </div>
  );
}

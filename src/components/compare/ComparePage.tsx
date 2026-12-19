import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import { joinList } from '../../lib/list-join';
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
  parseComparePair,
  writeComparePair,
} from '../../lib/compare';
import {
  PILLAR_LABEL,
  evidenceItems,
  kinshipBonds,
  natureBond,
  pillarEvidence,
  type EvidenceCtx,
  type KinLabels,
} from '../../lib/kin-evidence';
import AxisOverlay from './AxisOverlay';
import { readRecent, rememberRecent } from '../../lib/compare-recent';
import { islandShape } from '../../lib/sea-chart';
import { OWN_FROM, poeticsPath } from '../../lib/narrative-taxonomy';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import '../../styles/compare.css';
import { safeDecode } from '../../lib/safe-hash';
import { worldPath } from '../../lib/paths';
import { fitFont, useSvgScale } from '../../lib/use-svg-scale';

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
  /** První kresba putování (jen u schválené eseje). */
  image?: { src: string; ink?: string; inkLight?: string; mask: string } | null;
  /** Otázka eseje (česky). */
  tagline?: string | null;
};

/** Hlubina času v malém: polohy jako podíl celé hloubky stupnice (0 = hladina). */
type DeepInfo = {
  /** Paměť světa v letech (pro poměr hloubek). */
  years: number;
  deepest: number;
  played: number;
  parts: number[];
  myth: boolean;
  cycle: boolean;
  deepestLabel: LocalizedString | null;
  playedLabel: LocalizedString | null;
};

/** Ostrov na Moři světů: x, y, poloměr, souostroví (1/0), archetyp. */
type IslandInfo = [number, number, number, number, string];

type LegendInfo = {
  id: string;
  worlds: string[];
  creature: string;
  epithet: { cs: string; en: string };
  kind: string;
  motif: LocalizedString;
};

type Props = {
  trails?: TrailInfo[];
  deep?: Record<string, DeepInfo>;
  deepTicks?: Array<{ y: number; label: LocalizedString }>;
  islands?: Record<string, IslandInfo>;
  legends?: LegendInfo[];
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

/** Kotva jednotlivého vlákna (`/srovnani/?w=a,b#vlakno-triada`, Astra 2026-12-19): odkaz otevře srovnání přímo na vlákně. */
const THREAD_ANCHOR: Record<PillarKey, string> = {
  archetype: 'vlakno-archetyp',
  axes: 'vlakno-souradnice',
  character: 'vlakno-charakter',
  themes: 'vlakno-temata',
  triad: 'vlakno-triada',
  narration: 'vlakno-poetika',
};

function hueStyle(index: number): CSSProperties {
  return { '--slot-hue': slotHue(index) } as CSSProperties;
}

function Mark({ hue }: { hue: string }) {
  return <span className="cmp-mark" style={{ '--slot-hue': hue } as CSSProperties} aria-hidden="true" />;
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
/**
 * Oddíl ožije, až do něj čtenář dojede (2026-12-04, dávka B): třída `is-in` se přidá jednou a už se nesundá.
 * Co se pohne, určuje CSS a jen při `prefers-reduced-motion: no-preference`; bez pozorovatele je vše hned vidět.
 */
function useInView<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen];
}

function Section({
  title,
  tools,
  children,
  className = '',
  id,
  icon,
}: {
  title: string;
  tools?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  icon?: IconKind;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <section ref={ref} id={id} className={`cmp-section cmp-reveal${seen ? ' is-in' : ''} ${className}`} aria-label={title}>
      <NightChapter
        icon={icon ? <SectionIcon kind={icon} /> : undefined}
        title={title}
        side={tools ? <div className="cmp-section__tools">{tools}</div> : undefined}
      />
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
  /* rozbalený důkaz: klepnutí na „+N“ ukáže zbytek přímo ve vlákně (na dotyku jediná cesta, myš má i popisek) */
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  /* vlákno z kotvy v adrese: srovnání se kreslí až v prohlížeči, proto na vlákno sjede až po vykreslení a krátce ho podbarví */
  const [target, setTarget] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!Object.values(THREAD_ANCHOR).includes(hash)) return undefined;
    const node = document.getElementById(hash);
    if (!node) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    setTarget(hash);
    const timer = window.setTimeout(() => setTarget(null), 2600);
    return () => window.clearTimeout(timer);
  }, []);
  const copyLink = async (anchor: string) => {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${anchor}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.history.replaceState(window.history.state, '', `#${anchor}`);
    }
    setCopied(anchor);
    window.setTimeout(() => setCopied((c) => (c === anchor ? null : c)), 1800);
  };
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
                id={THREAD_ANCHOR[pillar.key]}
                className={`cmp-thread is-${strength.toLowerCase()}${at === 0 ? ' has-ends' : ''}${target === THREAD_ANCHOR[pillar.key] ? ' is-target' : ''}`}
                href={`#${PILLAR_ANCHOR[pillar.key]}`}
                style={{ '--i': index } as CSSProperties}
              >
                <span className="cmp-thread__label">
                  <span className="cmp-thread__name">
                    {uiT(PILLAR_LABEL[pillar.key], locale)}
                    {pillar.key === 'triad' ? <span className="cmp-thread__gloss"> {uiT('compare.pillarTriadGloss', locale)}</span> : null}
                  </span>
                  <span className="cmp-thread__strength">{uiT(`compare.strength${strength}`, locale)}</span>
                  {/* odkaz na toto vlákno (zkopíruje adresu s kotvou); jen myší, při najetí na vlákno */}
                  <span
                    className={`cmp-thread__link${copied === THREAD_ANCHOR[pillar.key] ? ' is-done' : ''}`}
                    role="button"
                    tabIndex={0}
                    title={uiT('compare.threadLink', locale)}
                    aria-label={uiT('compare.threadLink', locale)}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      void copyLink(THREAD_ANCHOR[pillar.key]);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        void copyLink(THREAD_ANCHOR[pillar.key]);
                      }
                    }}
                  >
                    {copied === THREAD_ANCHOR[pillar.key] ? uiT('compare.threadLinkDone', locale) : uiT('compare.threadLinkShort', locale)}
                  </span>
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
                    {(opened.has(pillar.key) ? [...evidence.items, ...(evidence.rest ?? [])] : evidence.items).map((item, i, all) => (
                      <span key={item} className="cmp-thread__item">
                        <span className="cmp-thread__text">{item}</span>
                        {i < all.length - 1 ? <i aria-hidden="true">,</i> : null}
                      </span>
                    ))}
                    {evidence.more && !opened.has(pillar.key) ? (
                      <span
                        className="cmp-thread__more"
                        role="button"
                        tabIndex={0}
                        aria-expanded={false}
                        aria-label={`+${evidence.more}${evidence.rest?.length ? `: ${evidence.rest.join(', ')}` : ''}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setOpened((prev) => new Set(prev).add(pillar.key));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            setOpened((prev) => new Set(prev).add(pillar.key));
                          }
                        }}
                      >
                        {' '}+{evidence.more}
                        {evidence.rest?.length ? (
                          <span className="cmp-thread__rest" aria-hidden="true">
                            {evidence.rest.map((item, i) => (
                              <span key={item} className="cmp-thread__item">
                                <span className="cmp-thread__text">{item}</span>
                                {i < evidence.rest!.length - 1 ? <i aria-hidden="true">,</i> : null}
                              </span>
                            ))}
                          </span>
                        ) : null}
                      </span>
                    ) : null}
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
        <div key={col.id} className={`cmp-venn__col cmp-venn__col--${col.id}${col.items.length ? '' : ' is-empty'}`}>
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
            <p className="cmp-venn__empty">{col.id === 'both' ? uiT('compare.nothingShared', locale) : '–'}</p>
          )}
        </div>
      ))}
    </div>
  );
}

type IconKind = 'axes' | 'character' | 'deep' | 'themes' | 'triad' | 'poetics' | 'trails' | 'sea';

/**
 * Znak oddílu (dávka 3, 2026-12-04): každý oddíl podrobností má svou malou kresbu tuší, aby se oddíly
 * od sebe odlišily i obrazem (majitel: „at se to symbolicky oddělí“). Kreslí jen linkou, bez barvy.
 */
function SectionIcon({ kind }: { kind: IconKind }) {
  const body: Record<IconKind, ReactNode> = {
    axes: (
      <>
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M8.5 8.2 12.3 12l-3.8 3.8L4.7 12z" />
        <path d="M15.5 8.2 19.3 12l-3.8 3.8L11.7 12z" />
      </>
    ),
    character: (
      <>
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="12" x2="16" y2="12" />
        <line x1="3" y1="18" x2="19" y2="18" />
        <line x1="9" y1="3.5" x2="9" y2="20.5" />
      </>
    ),
    deep: (
      <>
        <line x1="3" y1="4" x2="21" y2="4" />
        <rect x="9" y="4" width="6" height="17" />
        <line x1="9" y1="10" x2="15" y2="10" />
        <line x1="9" y1="15" x2="15" y2="15" />
      </>
    ),
    // stejná kresba jako u Témat na stránce světa (2026-12-16, majitel: ikony pojmů všude stejné)
    themes: (
      <>
        <path d="M3 7c3-2 6 2 9 0s6-2 9 0" />
        <path d="M3 12c3-2 6 2 9 0s6-2 9 0" />
        <path d="M3 17c3-2 6 2 9 0s6-2 9 0" />
      </>
    ),
    triad: (
      <>
        <path d="M12 3.5 21 19.5H3z" />
        <circle cx="12" cy="14" r="1.6" />
      </>
    ),
    poetics: (
      <>
        <path d="M3 19a9 9 0 0 1 18 0" />
        <path d="M7 19a5 5 0 0 1 10 0" />
        <path d="M10.5 19a1.5 1.5 0 0 1 3 0" />
        <line x1="1.5" y1="19" x2="22.5" y2="19" />
      </>
    ),
    trails: (
      <>
        <path d="M4 18 9 9l6 6 5-9" />
        <circle cx="4" cy="18" r="1.7" />
        <circle cx="9" cy="9" r="1.7" />
        <circle cx="15" cy="15" r="1.7" />
        <circle cx="20" cy="6" r="1.7" />
      </>
    ),
    sea: (
      <>
        <path d="M5 12c0-3.5 3-6 6.5-5.6 2.4.3 3 2 5 2.4 2 .4 3 2 2.3 3.8-.8 2.2-3.3 2.4-5.4 2.2-2.6-.2-3.8 1.4-6 .8C5.9 15.2 5 13.8 5 12Z" />
        <path d="M2 20c2 0 2-1.2 4-1.2S8 20 10 20s2-1.2 4-1.2 2 1.2 4 1.2 2-1.2 4-1.2" />
      </>
    ),
  };
  return (
    <svg className="cmp-icon" viewBox="0 0 24 24" aria-hidden="true">
      {body[kind]}
    </svg>
  );
}

/** Vypravěčský podpis světa jako na stránce Poetika světů: šest půlkruhů, plné v barvě světa, tloušťka podle počtu. */
function SigGlyph({ counts }: { counts: number[] }) {
  const cx = 30;
  const cy = 27;
  return (
    <svg className="cmp-sig" viewBox="0 0 60 30" aria-hidden="true">
      {counts.map((n, k) => {
        const r = 4.5 + k * 4.2;
        return (
          <path
            key={k}
            className={n > 0 ? 'is-on' : k >= OWN_FROM ? 'is-own-off' : undefined}
            style={n > 0 ? { strokeWidth: Math.min(1.4 + n * 0.9, 3.6) } : undefined}
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          />
        );
      })}
    </svg>
  );
}

/**
 * Hlubina času vedle sebe (dávka 3): každý svět jako sloupec od hladiny dolů na společné stupnici
 * (stejná jako na stránce Hlubina času): bledé dějiny, plné období her s ryskou za každý díl, mýtický čas pod ním.
 */
function DeepRow({
  filled,
  deep,
  ticks,
  locale,
  base,
}: {
  filled: FilledSlot[];
  deep: Record<string, DeepInfo>;
  ticks: Array<{ y: number; label: LocalizedString }>;
  locale: Locale;
  base: string;
}) {
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  /* jediný údaj navíc: kolikrát hlouběji sahá nejhlubší svět proti ostatním (jen od dvojnásobku; u tří světů
     jmenuje všechny, aby bylo jasné, k čemu se násobek váže) */
  const dated = [...filled]
    .filter((item) => (deep[item.world.id]?.years ?? 0) > 0)
    .sort((x, y) => deep[y.world.id].years - deep[x.world.id].years);
  const roundTimes = (r: number) =>
    r >= 100
      ? Math.round(r / 10 ** Math.floor(Math.log10(r) - 1)) * 10 ** Math.floor(Math.log10(r) - 1)
      : r >= 10
        ? Math.round(r)
        : Math.round(r * 10) / 10;
  const yearsOf = (item: FilledSlot) => deep[item.world.id].years;
  let ratioKey = '';
  let ratioWho: Record<string, FilledSlot> = {};
  let ratioNums: Record<string, number> = {};
  if (dated.length >= 2) {
    const [a, b, c] = dated;
    const rb = yearsOf(a) / yearsOf(b);
    const rc = c ? yearsOf(a) / yearsOf(c) : 0;
    if (!c && rb >= 2) {
      ratioKey = 'compare.deepTimes';
      ratioWho = { a, b };
      ratioNums = { n: roundTimes(rb) };
    } else if (c && rb >= 2 && yearsOf(b) / yearsOf(c) >= 2) {
      ratioKey = 'compare.deepTimes3';
      ratioWho = { a, b, c };
      ratioNums = { n: roundTimes(rb), m: roundTimes(rc) };
    } else if (c && rb >= 2) {
      ratioKey = 'compare.deepTimesTwoShallow';
      ratioWho = { a, b, c };
      ratioNums = { n: roundTimes(rb) };
    } else if (c && rc >= 2) {
      ratioKey = 'compare.deepTimesTwoDeep';
      ratioWho = { a, b, c };
      ratioNums = { n: roundTimes(rc) };
    }
  }
  return (
    <>
    <div className="cmp-grid cmp-deep">
      <div className="cmp-deep__guides" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick.y} className="cmp-deep__guide" style={{ top: pct(tick.y) }} />
        ))}
      </div>
      <div className="cmp-grid__label cmp-deep__scale" aria-hidden="true">
        <div className="cmp-deep__ruler">
          {ticks.map((tick) => (
            <span key={tick.y} className="cmp-deep__tick" style={{ top: pct(tick.y) }}>
              {t(tick.label, locale)}
            </span>
          ))}
        </div>
      </div>
      {filled.map((item) => {
        const d = deep[item.world.id];
        return (
          <div key={item.world.id} className="cmp-cell cmp-deep__cell" style={{ ...hueStyle(item.index), '--i': item.index } as CSSProperties}>
            <div className="cmp-deep__col" aria-hidden="true">
              {d ? (
                <>
                  <span className="cmp-deep__history" style={{ height: pct(d.deepest) }} />
                  <span className="cmp-deep__played" style={{ height: pct(Math.max(d.played, 0.006)) }} />
                  {/* díl v přítomnosti nese hladina (jako v Hlubině času) */}
                  {d.parts
                    .filter((y) => y > 0.004)
                    .map((y) => (
                      <span key={y} className="cmp-deep__part" style={{ top: pct(y) }} />
                    ))}
                </>
              ) : null}
              {d?.myth ? <span className="cmp-deep__myth" /> : null}
            </div>
            <div className="cmp-deep__facts">
              {d ? (
                <>
                  <p className="cmp-kicker">{uiT('compare.deepMemory', locale)}</p>
                  <p className="cmp-deep__value display">{d.deepestLabel ? t(d.deepestLabel, locale) : uiT('compare.deepMyth', locale)}</p>
                  {d.playedLabel ? (
                    <>
                      <p className="cmp-kicker">{uiT('compare.deepPlayed', locale)}</p>
                      <p className="cmp-deep__value display">{t(d.playedLabel, locale)}</p>
                    </>
                  ) : null}
                  {d.myth || d.cycle ? (
                    <p className="cmp-deep__notes">
                      {[d.myth ? uiT('compare.deepMyth', locale) : null, d.cycle ? uiT('compare.deepCycle', locale) : null]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  ) : null}
                  <a className="cmp-textlink cmp-deep__go" href={withBase(base, `/hlubina-casu/?svet=${item.world.id}`)}>
                    {uiT('compare.deepOpen', locale)}
                  </a>
                </>
              ) : (
                <p className="cmp-deep__notes">–</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
    {ratioKey ? (
      <p className="cmp-deep__ratio display">
        {Object.entries(ratioNums)
          .reduce((text, [k, v]) => text.replace(`{${k}}`, v.toLocaleString(locale)), uiT(ratioKey, locale))
          .split(/(\{[abc]\})/)
          .map((part, i) => {
            const who = ratioWho[part.slice(1, -1)];
            return who && /^\{[abc]\}$/.test(part) ? (
              <span key={i} className="cmp-deep__who">
                <Mark hue={slotHue(who.index)} />
                {t(who.world.gameTitle, locale)}
              </span>
            ) : (
              part
            );
          })}
      </p>
    ) : null}
    </>
  );
}

/**
 * Výřez Moře světů (dávka 3): vybrané ostrovy v barvách srovnání, okolní ostrovy tlumeně v barvě kraje,
 * mezi vybranými čárkovaná linka. Pobřeží počítá stejná funkce jako mapa, takže ostrovy vypadají stejně.
 */
function SeaExcerpt({
  filled,
  islands,
  chapterById,
  locale,
  levelOf,
  names,
  onPick,
}: {
  filled: FilledSlot[];
  islands: Record<string, IslandInfo>;
  onPick?: (id: string) => void;
  chapterById: Map<string, ChapterInfo>;
  locale: Locale;
  levelOf: (a: World, b: World) => KinshipLevel;
  names: Map<string, string>;
}) {
  const chosen = filled.filter((item) => islands[item.world.id]);
  /* na telefonu vyšší výřez (3 : 2), jinak by ostrovy byly drobné */
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  const ratio = narrow ? 1.5 : 3;
  const view = useMemo(() => {
    if (!chosen.length) return null;
    const pts = chosen.map((item) => islands[item.world.id]);
    let x0 = Math.min(...pts.map((p) => p[0] - p[2])) - 70;
    let x1 = Math.max(...pts.map((p) => p[0] + p[2])) + 70;
    let y0 = Math.min(...pts.map((p) => p[1] - p[2])) - 60;
    let y1 = Math.max(...pts.map((p) => p[1] + p[2])) + 80;
    /* pás 3 : 1 (na telefonu 3 : 2), aspoň 540 (360) jednotek široký */
    let w = Math.max(x1 - x0, narrow ? 360 : 540, (y1 - y0) * ratio);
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
    const near = Object.entries(islands).filter(([, p]) => p[0] + p[2] > x0 && p[0] - p[2] < x1 && p[1] + p[2] > y0 && p[1] - p[2] < y1);
    const shapes = near.map(([id, p]) => ({ id, p, sh: islandShape(id, p[0], p[1], p[2], Boolean(p[3])) }));
    return { x0, y0, w, h, shapes };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen.map((item) => item.world.id).join('|'), islands, narrow]);
  // písmo jmen aspoň 12 px (okolní) a 13 px (vybrané) na obrazovce (dávka 9)
  const [svgRef, k] = useSvgScale<SVGSVGElement>(view?.w ?? 0);
  if (!view) return null;
  const fs = view.w / (narrow ? 32 : 70);
  const fsOther = fitFont(fs * 0.82, k, 12);
  const fsMine = fitFont(fs * 1.15, k, 13);
  const slotOf = new Map(chosen.map((item) => [item.world.id, item]));
  const lines: Array<{ a: FilledSlot; b: FilledSlot }> = [];
  for (let i = 0; i < chosen.length; i += 1) for (let j = i + 1; j < chosen.length; j += 1) lines.push({ a: chosen[i], b: chosen[j] });
  return (
    <svg ref={svgRef} className="cmp-sea" viewBox={`${view.x0} ${view.y0} ${view.w} ${view.h}`} role="group" aria-label={uiT('compare.seaTitle', locale)}>
      <rect className="cmp-sea__water" x={view.x0} y={view.y0} width={view.w} height={view.h} />
      {view.shapes
        .filter((s) => !slotOf.has(s.id))
        .map(({ id, p, sh }) => {
          const ch = chapterById.get(p[4]);
          return (
            <g
              key={id}
              className={`cmp-sea__other${onPick ? ' is-pick' : ''}`}
              style={{ '--hue-l': ch?.accent.light, '--hue-d': ch?.accent.dark } as CSSProperties}
              {...(onPick
                ? {
                    role: 'button',
                    tabIndex: 0,
                    onClick: () => onPick(id),
                    onKeyDown: (e: ReactKeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onPick(id);
                      }
                    },
                  }
                : {})}
            >
              {onPick ? (
                <title>
                  {uiT(filled.length < MAX_COMPARE ? 'compare.seaAdd' : 'compare.seaSwap', locale).replace('{name}', names.get(id) ?? id)}
                </title>
              ) : null}
              <path d={sh.coast} />
              {names.get(id) && p[0] > view.x0 + view.w * 0.06 && p[0] < view.x0 + view.w * 0.94 && sh.foot + fsOther * 1.6 < view.y0 + view.h ? (
                <text x={p[0]} y={sh.foot + fsOther * 1.3} style={{ fontSize: fsOther }} textAnchor="middle">
                  {names.get(id)}
                </text>
              ) : null}
            </g>
          );
        })}
      {lines.map(({ a, b }) => {
        const pa = islands[a.world.id];
        const pb = islands[b.world.id];
        const dx = pb[0] - pa[0];
        const dy = pb[1] - pa[1];
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const ga = pa[2] * (pa[3] ? 1.35 : 1.05) + 8;
        const gb = pb[2] * (pb[3] ? 1.35 : 1.05) + 8;
        const level = levelOf(a.world, b.world);
        return (
          <g key={`${a.world.id}-${b.world.id}`} className={`cmp-sea__link is-l${level}`}>
            <line x1={pa[0] + ux * ga} y1={pa[1] + uy * ga} x2={pb[0] - ux * gb} y2={pb[1] - uy * gb} />
          </g>
        );
      })}
      {view.shapes
        .filter((s) => slotOf.has(s.id))
        .map(({ id, p, sh }) => {
          const item = slotOf.get(id)!;
          return (
            <g key={id} className="cmp-sea__mine" style={{ ...hueStyle(item.index), '--i': item.index } as CSSProperties}>
              <path d={sh.coast} />
              <text x={p[0]} y={sh.foot + fsMine * 1.17} style={{ fontSize: fsMine }} textAnchor="middle">
                {t(item.world.gameTitle, locale)}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

/**
 * Řada příbuzných (2026-12-04, majitel: místo pořadí čísly): pro každý vybraný svět všechny ostatní světy
 * jako tečky od nejbližšího po nejvzdálenějšího, sytost tečky = stupeň, mezi stupni mezera. Druhý vybraný svět
 * svítí ve své barvě, takže je hned vidět, jak vpředu stojí. Žádná čísla; jméno ukáže najetí.
 */
function KinRanks({ filled, worlds, locale }: { filled: FilledSlot[]; worlds: World[]; locale: Locale }) {
  const rows = useMemo(
    () => filled.map((item) => ({ item, ranking: kinshipRanking(item.world, worlds, worlds.length) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filled.map((item) => item.world.id).join('|'), worlds],
  );
  const [ref, seen] = useInView<HTMLDivElement>();
  /* klepnutí na řadu ukáže jméno a stupeň nejbližší tečky (na dotyku popisek prohlížeče nefunguje);
     tečky jsou drobné, proto se hledá nejbližší tečka k místu klepnutí, ne přesný zásah */
  const [peek, setPeek] = useState<{ row: string; id: string } | null>(null);
  const pickNearest = (row: string, e: ReactMouseEvent<HTMLDivElement>) => {
    const dots = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-id]'));
    let best: HTMLElement | null = null;
    let bestD = Infinity;
    for (const dot of dots) {
      const box = dot.getBoundingClientRect();
      const d = Math.abs(box.left + box.width / 2 - e.clientX);
      if (d < bestD) {
        bestD = d;
        best = dot;
      }
    }
    const id = best?.dataset.id;
    if (!id) return;
    setPeek((prev) => (prev && prev.row === row && prev.id === id ? null : { row, id }));
  };
  useEffect(() => {
    if (!peek) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest?.('.cmp-ranks__line')) setPeek(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [peek]);
  return (
    <div ref={ref} className={`cmp-ranks cmp-reveal${seen ? ' is-in' : ''}`}>
      <p className="cmp-kicker cmp-ranks__k">{uiT('compare.rankTitle', locale)}</p>
      {rows.map(({ item, ranking }) => {
        const last = Math.max(1, ranking.length - 1);
        /* jména vybraných světů nad tečkou; když by se dvě v řadě srazila, druhé jde pod linku */
        let prevAt = -1;
        return (
          <div key={item.world.id} className="cmp-grid cmp-ranks__row">
            <div className="cmp-grid__label cmp-ranks__who">
              <Mark hue={slotHue(item.index)} />
              {t(item.world.gameTitle, locale)}
            </div>
            <div className="cmp-ranks__line" onClick={(e) => pickNearest(item.world.id, e)}>
              {ranking.map((r, i) => {
                const other = filled.find((f) => f.world.id === r.world.id);
                const name = t(r.world.gameTitle, locale);
                const at = i / last;
                let below = false;
                if (other) {
                  below = prevAt >= 0 && at - prevAt < 0.2;
                  prevAt = below ? -1 : at;
                }
                const peeked = !other && peek?.row === item.world.id && peek.id === r.world.id;
                const edge = at < 0.12 ? ' is-start' : at > 0.88 ? ' is-end' : '';
                return (
                  <span
                    key={r.world.id}
                    data-id={r.world.id}
                    className={`cmp-ranks__dot is-l${r.level}${other ? ' is-other' : ''}${peeked ? ' is-peek' : ''}`}
                    style={{ ...(other ? hueStyle(other.index) : {}), '--i': i } as CSSProperties}
                    title={`${name} · ${uiT(`compare.kinLevel${r.level}`, locale)}`}
                  >
                    {peeked ? (
                      <span className={`cmp-ranks__peek${edge}`} role="status">
                        <b>{name}</b>
                        <span>{uiT(`compare.kinLevel${r.level}`, locale)}</span>
                      </span>
                    ) : null}
                    {other ? (
                      <span className={`cmp-ranks__name${below ? ' is-below' : ''}${at < 0.12 ? ' is-start' : at > 0.88 ? ' is-end' : ''}`}>
                        {name}
                      </span>
                    ) : null}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
      {/* konce řady slovy (dávka 1 Gemini, 2026-12-16) */}
      <div className="cmp-grid cmp-ranks__ends" aria-hidden="true">
        <div className="cmp-grid__label" />
        <p>
          <span>{uiT('compare.rankNear', locale)}</span>
          <span>{uiT('compare.rankFar', locale)}</span>
        </p>
      </div>
    </div>
  );
}

export default function ComparePage({
  worlds,
  chapters,
  themeLabels,
  kinLabels,
  axes,
  base,
  trails = [],
  deep = {},
  deepTicks = [],
  islands = {},
  legends = [],
}: Props) {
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
  const [imageBusy, setImageBusy] = useState(false);
  const [recent, setRecent] = useState<string[][]>([]);
  const [pageUrl, setPageUrl] = useState('');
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
  const selectedKey = selected.map((w) => w.id).join(',');
  useEffect(() => {
    setRecent(ready ? rememberRecent(selected.map((w) => w.id)) : readRecent());
    setPageUrl(safeDecode(window.location.href, window.location.href).replace(/^https?:\/\//, ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedKey]);
  const recentSets = recent
    .map((ids) => ids.map((id) => byId.get(id)).filter((w): w is World => Boolean(w)))
    .filter((set) => set.length >= 2 && set.map((w) => w.id).join(',') !== selectedKey);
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

  const coverage = ready ? themeCoverage(selected) : [];
  const pairScores = ready ? kinshipPairs(selected) : [];
  const pairKey = (pair: { left: number; right: number }) => `${pair.left}-${pair.right}`;
  // dvojice ze sdíleného odkazu (?pair=a,b) se vybere po načtení světů
  const pairRead = useRef(false);
  useEffect(() => {
    if (pairRead.current || selected.length < 3) return;
    pairRead.current = true;
    const ids = selected.map((world) => world.id);
    const pair = parseComparePair(window.location.search, new Set(ids));
    if (!pair) return;
    const [i, j] = pair.map((id) => ids.indexOf(id)).sort((x, y) => x - y);
    setActivePairKey(`${i}-${j}`);
  }, [selected]);
  const choosePair = (pair: { left: number; right: number }) => {
    setActivePairKey(pairKey(pair));
    writeComparePair([selected[pair.left].id, selected[pair.right].id]);
  };
  const resolvedPairKey =
    activePairKey && pairScores.some((pair) => pairKey(pair) === activePairKey)
      ? activePairKey
      : pairScores[0]
        ? pairKey(pairScores[0])
        : null;
  const activePair = pairScores.find((pair) => pairKey(pair) === resolvedPairKey) ?? pairScores[0];
  /* srovnání jako obrázek (dávka C): karta 1200 × 630 z dat, knihovna se načte až po kliknutí */
  const saveImage = async () => {
    if (!ready || !activePair || imageBusy) return;
    setImageBusy(true);
    try {
      const { downloadCompareCard } = await import('../../lib/compare-card');
      const A = selected[activePair.left];
      const B = selected[activePair.right];
      const mk = (i: number) => ({ name: t(selected[i].gameTitle, locale), hue: hues[i] });
      const level = pairLevel(A, B);
      const halves = kinshipHalves(A, B, worlds);
      const score = activePair.breakdown;
      await downloadCompareCard(
        {
          kicker: uiT('compare.cardKicker', locale),
          worlds: selected.map((_, i) => mk(i)),
          pair: { a: mk(activePair.left), b: mk(activePair.right), level, levelWord: uiT(`compare.kinLevel${level}`, locale), gap: EMBLEM_GAP[level] },
          reading: kinReading(halves, locale),
          url: safeDecode(window.location.href, window.location.href).replace(/^https?:\/\//, ''),
          halves:
            selected.length === 2
              ? (['look', 'nature'] as const).map((half) => ({
                  label: uiT(half === 'look' ? 'compare.halfLook' : 'compare.halfNature', locale),
                  level: halves[half],
                  levelWord: uiT(`compare.kinLevel${halves[half]}`, locale),
                  pillars: PILLARS.filter((pillar) => pillar.half === half).map((pillar) => {
                    const strength = pillarStrength(score[pillar.key], pillar.max);
                    const ev = pillarEvidence(pillar.key, A, B, startCtx);
                    return {
                      label: uiT(PILLAR_LABEL[pillar.key], locale),
                      strength,
                      strengthWord: uiT(`compare.strength${strength}`, locale),
                      evidence: joinList(ev.items.slice(0, 2), locale),
                      muted: ev.muted,
                    };
                  }),
                }))
              : undefined,
          pairs:
            selected.length > 2
              ? pairScores.map((p) => {
                  const l = pairLevel(selected[p.left], selected[p.right]);
                  return { a: mk(p.left), b: mk(p.right), level: l, levelWord: uiT(`compare.kinLevel${l}`, locale), gap: EMBLEM_GAP[l], active: p === activePair };
                })
              : undefined,
          pairsTitle: uiT('compare.cardPairs', locale),
          pairLabel: uiT('compare.cardPairChosen', locale),
        },
        `srovnani-${selected.map((w) => w.id).join('-')}.png`,
      );
    } catch {
      /* obrázek se nepovedl (starý prohlížeč): nic se nestane, stránka zůstane, jak byla */
    } finally {
      setImageBusy(false);
    }
  };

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
  /* příšery z Moře světů, které patří aspoň ke dvěma vybraným světům (motiv = typ z triády) */
  const sharedLegends = ready
    ? legends
        .map((legend) => ({ legend, inside: filled.filter((item) => legend.worlds.includes(item.world.id)) }))
        .filter((entry) => entry.inside.length >= 2)
    : [];
  const ringIds = Object.keys(kinLabels.ring);
  const seaNames = useMemo(() => new Map(catalog.map((world) => [world.id, t(world.gameTitle, locale)])), [catalog, locale]);
  const sigCounts = (world: World) => ringIds.map((id) => (world.kin?.tools ?? []).filter((tool) => tool.ring === id).length);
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
      <header className="atlas-page__head cmp-head page-band is-night">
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
            <div className="cmp-grid__label cmp-slots__side is-top">
              {ready ? (
                <div className="cmp-actions">
                  {filled.length === 2 && !addingThird ? (
                    <button type="button" className="cmp-textbtn cmp-textbtn--accent" onClick={() => setAddingThird(true)}>
                      {uiT('compare.addThird', locale)}
                    </button>
                  ) : null}
                  <div className="cmp-actions__more">
                    <button type="button" className="cmp-textbtn" onClick={shareComparison}>
                      {shareDone ? uiT('compare.shareDone', locale) : uiT('compare.share', locale)}
                    </button>
                    <button type="button" className="cmp-textbtn" onClick={saveImage} disabled={imageBusy}>
                      {imageBusy ? uiT('compare.imageBusy', locale) : uiT('compare.saveImage', locale)}
                    </button>
                    <button type="button" className="cmp-textbtn" onClick={() => window.print()}>
                      {uiT('compare.print', locale)}
                    </button>
                  </div>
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
              {recentSets.length ? (
                <div className="cmp-recent">
                  <p className="cmp-kicker">{uiT('compare.recentTitle', locale)}</p>
                  <ul className="cmp-recent__list">
                    {recentSets.map((set) => (
                      <li key={set.map((w) => w.id).join(',')}>
                        <button type="button" className="cmp-recent__item" onClick={() => commit(set.map((w) => w.id))}>
                          <KinEmblem level={pairLevel(set[0], set[1])} hueA={slotHue(0)} hueB={slotHue(1)} size="sm" />
                          <span className="cmp-recent__names">
                            {set.map((w, k) => (
                              <span key={w.id}>
                                {k > 0 ? <i aria-hidden="true"> × </i> : null}
                                {t(w.gameTitle, locale)}
                              </span>
                            ))}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
          {ready ? (
            <section className="cmp-kin" style={gridStyle} aria-label={uiT('compare.kinship', locale)}>
              {/* shrnutí na první pohled: znak (překryv kruhů), stupeň slovy a věta o podobě a povaze */}
              <div className={`cmp-grid cmp-kin__verdict is-meet is-night${selected.length === 2 ? ' is-pair' : ''}`} style={{ '--emb-a': hues[0], '--emb-b': hues[1], '--emb-c': hues[2] ?? hues[1] } as CSSProperties}>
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
                        {(() => {
                          /* co je nejvíc pojí a co nejvíc dělí (stejně jako Příbuzenstvo na stránce světa), jedním řádkem */
                          const bonds = kinshipBonds(selected[0], selected[1], startCtx);
                          const short = (ev: { items: string[]; lead?: string }) => joinList(ev.items.slice(0, 2), locale);
                          const label = (pillar: PillarKey, lead?: string) => {
                            const l = lead?.replace(/:\s*$/, '');
                            return l ? l.charAt(0).toLocaleUpperCase(locale) + l.slice(1) : uiT(PILLAR_LABEL[pillar], locale);
                          };
                          return (
                            <p className="cmp-verdict__bonds">
                              <span className="cmp-verdict__bond">
                                <b>{uiT('world.kinBond', locale)}</b> {label(bonds.bond.pillar, bonds.bond.evidence.lead)}: {short(bonds.bond.evidence)}
                              </span>
                              {bonds.rift ? (
                                <span className="cmp-verdict__bond is-rift">
                                  <b>{uiT('world.kinRift', locale)}</b> {label(bonds.rift.pillar, bonds.rift.evidence.lead)}: {short(bonds.rift.evidence)}
                                </span>
                              ) : null}
                            </p>
                          );
                        })()}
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
                            onClick={() => choosePair(pair)}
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
                  {/* věta o vybrané dvojici patří do pásu i u tří světů */}
                  {activePair ? (
                    <p className="cmp-verdict__reading display">
                      {kinReading(kinshipHalves(selected[activePair.left], selected[activePair.right], worlds), locale)}
                    </p>
                  ) : null}
                  </div>
                  )}
                </div>
              </div>
              <KinRanks filled={filled} worlds={worlds} locale={locale} />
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
                  showReading={false}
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
                    why: { label: uiT(PILLAR_LABEL[why.pillar], locale), text: evidenceItems(why.evidence, locale) },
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
                ...(Object.keys(deep).length ? [['cmp-hlubina', 'compare.deepTitle']] : []),
                ['cmp-temata', 'compare.pillarThemes'],
                ['cmp-triada', 'compare.pillarTriad'],
                ['cmp-poetika', 'compare.pillarNarration'],
                ...(sharedTrails.length ? [['cmp-putovani', 'compare.trailsTitle']] : []),
                ...(Object.keys(islands).length ? [['cmp-more', 'compare.seaTitle']] : []),
              ].map(([id, key]) => (
                <li key={id}>
                  <a href={`#${id}`}>{uiT(key, locale)}</a>
                </li>
              ))}
            </ul>
          </nav>

          <Section
            id="cmp-souradnice"
            icon="axes"
            title={uiT('compare.axesTitle', locale)}
            tools={
              <a className="cmp-textlink" href={withBase(base, '/vysvetlivky/#stupnice')}>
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

          {Object.keys(deep).length ? (
            <Section
              id="cmp-hlubina"
              icon="deep"
              title={uiT('compare.deepTitle', locale)}
              tools={
                <a className="cmp-textlink" href={withBase(base, '/vysvetlivky/#hlubina')}>
                  {uiT('compare.deepWhat', locale)}
                </a>
              }
            >
              <DeepRow filled={filled} deep={deep} ticks={deepTicks} locale={locale} base={base} />
            </Section>
          ) : null}

          <Section id="cmp-temata" icon="themes" title={uiT('compare.themesTitle', locale)}>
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
            icon="triad"
            title={uiT('compare.triadTitle', locale)}
            tools={
              <a className="cmp-textlink" href={withBase(base, '/vysvetlivky/#triada')}>
                {uiT('compare.triadWhat', locale)}
              </a>
            }
          >
            <FactRows rows={triadRows} filled={filled} prose locale={locale} />
            {/* příšera z Moře světů je vytažená z triády: stejný typ hříchu, dilematu nebo tajemství */}
            {sharedLegends.map(({ legend, inside }) => (
              <a
                key={legend.id}
                className="cmp-monster"
                href={withBase(base, `/more-svetu/?pohled=prisery&jen=${legend.id}`)}
              >
                <svg className="cmp-monster__glyph" viewBox="-22 -22 44 44" aria-hidden="true">
                  <CreatureGlyph kind={legend.creature as Parameters<typeof CreatureGlyph>[0]['kind']} x={0} y={0} size={36} />
                </svg>
                <span className="cmp-monster__body">
                  <span className="cmp-kicker">{uiT('compare.monsterKicker', locale)}</span>
                  <span className="cmp-monster__name display">
                    {t(CREATURE_NAMES[legend.creature as keyof typeof CREATURE_NAMES] ?? { en: legend.creature }, locale)}
                    <i> · {t(legend.epithet, locale)}</i>
                  </span>
                  <span className="cmp-monster__motif">
                    {inside.map((item) => (
                      <Mark key={item.world.id} hue={slotHue(item.index)} />
                    ))}
                    {uiT(legend.kind === 'sin' ? 'card.originalSin' : legend.kind === 'dilemma' ? 'card.centralDilemma' : 'card.ultimateMystery', locale)}:{' '}
                    <b>{t(legend.motif, locale)}</b>
                  </span>
                </span>
                <span className="cmp-monster__go" aria-hidden="true">
                  {uiT('compare.seaFind', locale)}
                </span>
              </a>
            ))}
          </Section>

          {narrationRows.length ? (
            <Section
              id="cmp-poetika"
              icon="poetics"
              title={uiT('compare.narrationTitle', locale)}
              tools={
                <a className="cmp-textlink" href={withBase(base, '/vysvetlivky/#poetika')}>
                  {uiT('compare.narrationWhat', locale)}
                </a>
              }
            >
              {/* podpis světa: které z šesti kruhů svět používá (jako na stránce Poetika světů) */}
              <div className="cmp-grid cmp-sigs">
                <div className="cmp-grid__label">{uiT('compare.sigLabel', locale)}</div>
                {filled.map((item) => (
                  <div key={item.world.id} className="cmp-cell cmp-sigs__cell" style={hueStyle(item.index)}>
                    <SigGlyph counts={sigCounts(item.world)} />
                  </div>
                ))}
              </div>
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
                      href: withBase(base, poeticsPath(row.id)),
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
                        <a className="cmp-grid__label cmp-themes__name" href={withBase(base, poeticsPath(row.id))}>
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
                  <li key={trail.id} className={`cmp-trails__item${trail.image ? ' has-image' : ''}`}>
                    {trail.image ? (
                      <a className="cmp-trails__img" href={withBase(base, `/putovani/${trail.slug}/`)} tabIndex={-1} aria-hidden="true">
                        <img
                          src={trail.image.src}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={trail.image.ink ? 'has-ink' : undefined}
                          style={
                            {
                              '--pv-mask': `url("${trail.image.mask}")`,
                              ...(trail.image.ink
                                ? {
                                    '--pv-mask-ink': `url("${trail.image.ink}")`,
                                    '--pv-mask-ink-light': `url("${trail.image.inkLight ?? trail.image.ink}")`,
                                  }
                                : {}),
                            } as CSSProperties
                          }
                        />
                      </a>
                    ) : null}
                    <div className="cmp-trails__body">
                    <a className="cmp-trails__name display" href={withBase(base, `/putovani/${trail.slug}/`)}>
                      {uiT(trail.nameKey, locale)}
                    </a>
                    <p className={`cmp-trails__desc${locale === 'cs' && trail.tagline ? ' is-question' : ''}`}>
                      {locale === 'cs' && trail.tagline ? trail.tagline : uiT(trail.descKey, locale)}
                    </p>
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
                    </div>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {Object.keys(islands).length ? (
            <Section
              id="cmp-more"
              title={uiT('compare.seaTitle', locale)}
              tools={
                <a className="cmp-textlink" href={withBase(base, `/more-svetu/?ostrov=${selected[0].id}`)}>
                  {uiT('compare.seaFind', locale)}
                </a>
              }
            >
              <SeaExcerpt
                filled={filled}
                islands={islands}
                chapterById={chapterById}
                locale={locale}
                levelOf={pairLevel}
                names={seaNames}
                onPick={(id) => (filled.length < MAX_COMPARE ? fillFree(id) : setSlot(MAX_COMPARE - 1, id))}
              />
            </Section>
          ) : null}

        </div>
      ) : null}
      {ready ? (
        <p className="cmp-print-foot">
          <span>{uiT('compare.printFoot', locale)}</span>
          <span>{pageUrl}</span>
        </p>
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
    /* klíčoví aktéři jsou v datech oddělení „ · “; ve srovnání každý na svém řádku (Vlastní hlas 2026-12-08) */
    values: worlds.map((world) => (key === 'keyActors' ? t(world.metadata[key], locale).split(' · ').join('\n') : t(world.metadata[key], locale))),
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
              /* v triádě se podbarví buňky se stejným typem (jako shody v Charakteru) */
              const matched = prose ? subFreqs[index] >= 2 : freqs[index] >= 2;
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
          <a href={withBase(base, worldPath(selected.id))}>{t(selected.gameTitle, locale)}</a>
        </h2>
        <p className="cmp-slot__years">
          {selected.studios.join(', ')}, {selected.yearRange}
        </p>
        <p className="cmp-slot__core display">{t(selected.core, locale)}</p>
        <div className="cmp-slot__tools">
            {/* na stránku světa vede název nahoře, tady jen kronika */}
            {/* odkaz nese název kroniky (podtitul), ne obecné „Kronika“ */}
            {[{ href: worldPath(selected.id, 'chronicle'), label: t(selected.subtitlePoetic, locale) }].map((link) => (
              <a key={link.href} className="cmp-go" href={withBase(base, link.href)}>
                <span className="cmp-go__dot" aria-hidden="true" />
                <span className="cmp-go__label">{link.label}</span>
                
              </a>
            ))}
            <span className="cmp-slot__gap" aria-hidden="true" />
            <span className="cmp-slot__btns">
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
            </span>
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

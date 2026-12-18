import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CONTACT_LIVE } from '../../lib/site-config';
import '../../styles/chronicle.css';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useLocale } from '../../lib/locale-store';
import ReadingToc from '../reading/ReadingToc';
import { usePageFlow } from '../../lib/page-flow';
import { uiT } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { worldPath } from '../../lib/paths';
import type { LocalizedString } from '../../schemas/world';
import {
  isChronicleInProgress,
  SHOW_READING_PROGRESS,
  readReaderDesk,
  useReaderDesk,
  writeChronicleProgress,
} from '../../lib/reader-desk';
import {
  extractChronicleToc,
  parseBookLabel,
  slugifyChronicleHeading,
} from '../../lib/chronicle-toc';
import {
  classifyChronicleHeading,
  formatChronicleMarkdown,
  renamedPartHeading,
  splitCoverTitle,
} from '../../lib/chronicle-format';
import { matchTimeline, stripAppendixCharts, stripTimelineFigures, timelineTables, type AxisMark, type TimelineMeta } from '../../lib/timeline-axis';
import TimelineAxis from './TimelineAxis';
import { AppendixContext, IndexBar, IndexTable, SectionWrap } from './AppendixIndex';
import { SectionNote, SignatureNote, ToolNote, anatomyAssignments, toolLines } from './AnatomyNotes';
import { GlossRef, GlossSheet, glossEntries, useMarginFit } from './Marginalia';
import { remarkGlossary } from '../../lib/remark-glossary';
import type { Candidate } from '../../lib/glossary-match';
import { matchesQuery, sectionTables, splitAppendix, timelineSearch, type IndexTableData } from '../../lib/appendix-index';

function rangeFromCover(title?: string, range?: string) {
  if (range) return range;
  if (!title) return '';
  if (/Mečového|Sword Coast/i.test(title)) return 'od pádu Netherilu po Starší mozek';
  if (/popela|Ash/i.test(title)) return 'svět, který se bál tmy';
  if (/Svatyně|Sanctuary/i.test(title)) return 'od stvoření vesmíru po konec věku nenávisti';
  return '';
}

type Variant = 'narrative' | 'appendices' | 'analysis';

type Props = {
  markdown: string;
  coverTitle?: string;
  coverTagline?: string;
  coverRange?: string;
  showToc?: boolean;
  showCover?: boolean;
  variant?: Variant;
  scrollToId?: string | null;
  worldId?: string;
  /** datum poslední úpravy kroniky slovy */
  edited?: string;
  worldTitle?: LocalizedString;
  resumeOnMount?: boolean;
  /** Rozměry obrázků (`/chronicles/…png` → [šířka, výška]): místo se vyhradí předem. */
  imageSizes?: Record<string, [number, number]>;
  /** Faktografie: údaje k řádkům časové osy (značky Hlubiny času, stáří); bez nich zůstane tabulka. */
  timeline?: TimelineMeta;
  /** odkaz na průřez světa v Hlubině času nad časovou osou */
  deepHref?: string;
  /** Kronika: hesla Faktografie pro marginálie (první zmínka v textu, dávka E, bod 15). */
  glossary?: Candidate[];
  /** Kronika: závěr za posledním oddílem (Dočteno, dávka E, bod 17). */
  ending?: ReactNode;
  /** Faktografie: hesla s první zmínkou v kronice (spočtená při sestavení) a adresa té zmínky (dávka J, dávka 4). */
  mentionIds?: string[] | null;
  mentionHref?: (entryId: string) => string;
};

/** Zvýraznění v obsahu je během skoku zamčené na cíli (jinak by při dorovnávání blikalo). */
let jumpLock: { id: string; until: number } | null = null;
/** Zruší dorovnávání předchozího skoku. Bez toho se při rychlém klikání v obsahu staré a nové
 *  dorovnávání přetahovaly a stránka skákala tam a zpět mezi kapitolami (opraveno 2026-11-22). */
let cancelPendingJump: (() => void) | null = null;

function scrollHeadingIntoView(root: HTMLElement | null, id: string) {
  if (!root || !id) return;
  const el = root.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
  if (!el) return;
  cancelPendingJump?.();
  // Faktografie na telefonu ukáže napoprvé dvanáct hesel oddílu; heslo, na které vede odkaz, oddíl rozbalí
  const clipped = el.closest<HTMLElement>('.ix-list.is-clipped, .ix-works.is-clipped');
  if (clipped) {
    clipped.classList.remove('is-clipped');
    clipped.dispatchEvent(new CustomEvent('hbw:ix-open'));
  }
  // Skok rovnou na místo jako u esejí: plynulý posun přes celou kroniku míjel všechny kapitoly.
  const mention = el.classList.contains('mg-ref');
  // první zmínka hesla (odkaz „V kronice“ z Faktografie) stojí uprostřed obrazovky, ne pod lištou
  el.scrollIntoView({ behavior: 'auto', block: mention ? 'center' : 'start' });
  // heslo Faktografie, na které vede odkaz, se krátce podbarví (:target nefunguje, heslo vzniká až po načtení)
  if (el.classList.contains('ix-entry') || el.classList.contains('ix-work') || mention) {
    el.classList.remove('is-target');
    void el.offsetWidth;
    el.classList.add('is-target');
    window.setTimeout(() => el.classList.remove('is-target'), 3000);
  }
  jumpLock = { id, until: Date.now() + 3200 };
  // Obrázky nad cílem se dočítají až po skoku a odsunou ho: chvíli dorovnávat,
  // dokud čtenář sám nezačne posouvat.
  let tries = 0;
  let stop = false;
  let timer = 0;
  const cleanup = () => {
    window.clearTimeout(timer);
    window.removeEventListener('wheel', abort);
    window.removeEventListener('touchstart', abort);
    window.removeEventListener('keydown', abort);
    if (cancelPendingJump === cancel) cancelPendingJump = null;
  };
  // Nový skok jen zastaví toto dorovnávání; zámek zvýraznění si nový skok nastavil sám.
  const cancel = () => {
    stop = true;
    cleanup();
  };
  cancelPendingJump = cancel;
  const abort = () => {
    stop = true;
    jumpLock = null;
    cleanup();
    window.dispatchEvent(new Event('scroll'));
  };
  window.addEventListener('wheel', abort, { passive: true });
  window.addEventListener('touchstart', abort, { passive: true });
  window.addEventListener('keydown', abort);
  const settle = () => {
    if (stop) return;
    const target = document.getElementById(id);
    if (target) {
      const box = target.getBoundingClientRect();
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const off = mention ? box.top + box.height / 2 - window.innerHeight / 2 : box.top - margin;
      if (Math.abs(off) > 8) target.scrollIntoView({ behavior: 'auto', block: mention ? 'center' : 'start' });
    }
    tries += 1;
    if (tries < 6) timer = window.setTimeout(settle, 500);
    else {
      jumpLock = null;
      cleanup();
    }
  };
  timer = window.setTimeout(settle, 300);
}

function scrollToPercent(root: HTMLElement | null, percent: number, pageFlow = false) {
  if (!root) return;
  if (pageFlow) {
    const rect = root.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    if (span <= 0) return;
    window.scrollTo({ top: window.scrollY + rect.top + (percent / 100) * span, behavior: 'smooth' });
    return;
  }
  const max = root.scrollHeight - root.clientHeight;
  if (max <= 0) return;
  root.scrollTo({ top: (percent / 100) * max, behavior: 'smooth' });
}

/** Procento přečtené části: ve vnitřním okénku podle jeho posunu, na telefonu podle polohy textu v okně. */
function readPercent(root: HTMLElement, pageFlow: boolean): number {
  if (pageFlow) {
    const rect = root.getBoundingClientRect();
    const span = rect.height - window.innerHeight;
    return span <= 0 ? 0 : Math.min(100, Math.max(0, (-rect.top / span) * 100));
  }
  const max = root.scrollHeight - root.clientHeight;
  return max <= 0 ? 0 : (root.scrollTop / max) * 100;
}

function headingAtScroll(root: HTMLElement, pageFlow = false): { heading: string; headingId: string } {
  const nodes = [...root.querySelectorAll('h2[id], h3[id], p.chronicle-book-label[id]')];
  const top = (pageFlow ? 0 : root.getBoundingClientRect().top) + 96;
  let current: Element | null = null;
  for (const node of nodes) {
    if (node.getBoundingClientRect().top <= top) current = node;
    else break;
  }
  if (!current) return { heading: '', headingId: '' };
  return {
    heading: (current.textContent ?? '').replace(/\s+/g, ' ').trim(),
    headingId: current.id,
  };
}

function nodesToText(children: ReactNode): string {
  if (children == null || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(nodesToText).join('');
  if (typeof children === 'object' && 'props' in children) {
    return nodesToText((children as { props: { children?: ReactNode } }).props.children);
  }
  return '';
}

function isOnlyEmphasis(node: { children?: { tagName?: string; type?: string }[] } | undefined) {
  const kids = node?.children ?? [];
  if (kids.length !== 1) return false;
  const tag = kids[0]?.tagName ?? kids[0]?.type;
  return tag === 'em' || tag === 'emphasis';
}

function Ornament() {
  return (
    <div className="chronicle-ornament" aria-hidden="true">
      <span>✦</span>
      <span>✦</span>
      <span>✦</span>
    </div>
  );
}

export default function ChronicleReader({
  markdown,
  coverTitle,
  coverTagline,
  coverRange,
  showToc = true,
  showCover = true,
  variant = 'narrative',
  scrollToId = null,
  worldId,
  edited,
  worldTitle,
  resumeOnMount = false,
  imageSizes,
  timeline,
  deepHref,
  glossary,
  ending,
  mentionIds = null,
  mentionHref,
}: Props) {
  const locale = useLocale();
  const desk = useReaderDesk();
  const pageFlow = usePageFlow();
  const [active, setActive] = useState('');
  // obrázek kroniky zvětšený přes celou obrazovku (klik na přílohu)
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef('');
  const formatted = useMemo(() => formatChronicleMarkdown(markdown), [markdown]);
  // marginálie: hesla Faktografie téže kroniky, první zmínka v textu (jen kronika, ne Přílohy a rozbor)
  const gloss = useMemo(() => {
    if (variant !== 'narrative' || !glossary?.length) return null;
    return { entries: glossEntries(glossary), plugin: remarkGlossary(glossary) };
  }, [variant, glossary]);
  const [glossOpen, setGlossOpen] = useState<string | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);
  useMarginFit(articleRef, Boolean(gloss), gloss);
  // časové osy Faktografie: tabulka → osa, když údaje sedí na řádky v kronice (jinak zůstane tabulka)
  const axes = useMemo(() => {
    if (variant !== 'appendices' || !timeline) return null;
    const tables = timelineTables(formatted);
    const matched = matchTimeline(tables, timeline);
    if (!matched) return null;
    const legend = [...new Set(matched.flat().flatMap((r) => r.marks))] as AxisMark[];
    const est = matched.flat().some((r) => r.est);
    // legenda u osy, která je na obrazovce první: nejmladší tabulka (Mass Effect: Moderní éra nad Hlubokým časem)
    return { byLine: new Map(tables.map((tb, i) => [tb.line, { table: tb, rows: matched[i], first: i === tables.length - 1 }])), legend, est };
  }, [variant, timeline, formatted]);
  const cover = coverTitle ? splitCoverTitle(coverTitle) : null;
  const range = rangeFromCover(coverTitle, coverRange);
  const tocSource = variant === 'narrative' ? markdown : formatted;
  const toc = useMemo(() => {
    if (!showToc) return [];
    // Anatomie vyprávění (dávka D, bod 20): obsah z číslovaných oddílů rozboru a Zdrojů
    if (variant === 'analysis') {
      return formatted
        .split('\n')
        .map((l) => /^##\s+(.+?)\s*$/.exec(l)?.[1] ?? '')
        .filter((h) => /^\d+\.\s/.test(h) || /^zdroje a literatura$/i.test(h))
        .map((h) => ({ id: slugifyChronicleHeading(h), label: h, title: '', kind: 'section' as const }));
    }
    return extractChronicleToc(tocSource);
  }, [tocSource, showToc, variant, formatted]);
  // Anatomie: nástroje oddílu 5 v pořadí `narrative-tools.json` (když počet nesedí, poznámky se nekreslí)
  const tools = useMemo(() => {
    if (variant !== 'analysis' || !worldId) return null;
    const list = anatomyAssignments(worldId);
    const lines = toolLines(formatted);
    return list.length && lines.size === list.length ? { list, lines } : null;
  }, [variant, worldId, formatted]);
  const trackProgress = variant === 'narrative' && Boolean(worldId && worldTitle);
  const saved =
    SHOW_READING_PROGRESS &&
    trackProgress &&
    desk.chronicle != null &&
    desk.chronicle.id === worldId &&
    isChronicleInProgress(desk.chronicle.scrollPercent)
      ? desk.chronicle
      : null;

  useEffect(() => {
    // Stejně jako u esejí: aktivní je poslední nadpis nad čarou pod pruhem světa.
    const root = scrollRef.current;
    let frame = 0;
    const update = () => {
      if (jumpLock && Date.now() < jumpLock.until) {
        activeRef.current = jumpLock.id;
        setActive(jumpLock.id);
        return;
      }
      const els = toc.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
      const top = pageFlow || !root ? 0 : root.getBoundingClientRect().top;
      const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wp-bar-h')) || 0;
      const line = top + bar + window.innerHeight * 0.25;
      let current = els[0]?.id ?? '';
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      activeRef.current = current;
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    const target: HTMLElement | Window = pageFlow || !root ? window : root;
    target.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [toc, formatted, pageFlow]);

  useEffect(() => {
    if (!scrollToId) return;
    const root = scrollRef.current;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => scrollHeadingIntoView(root, scrollToId));
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollToId, formatted]);

  useEffect(() => {
    if (!resumeOnMount || !trackProgress || !worldId) return;
    const savedProgress = readReaderDesk().chronicle;
    if (!savedProgress || savedProgress.id !== worldId) return;
    const root = scrollRef.current;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (savedProgress.headingId) scrollHeadingIntoView(root, savedProgress.headingId);
        else scrollToPercent(root, savedProgress.scrollPercent, pageFlow);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [resumeOnMount, trackProgress, worldId, formatted, pageFlow]);

  useEffect(() => {
    if (!trackProgress || !worldId || !worldTitle) return;
    const root = scrollRef.current;
    if (!root) return;
    let timer = 0;
    const persist = () => {
      const percent = readPercent(root, pageFlow);
      const fromDom = headingAtScroll(root, pageFlow);
      const currentId = activeRef.current || fromDom.headingId;
      const entry = toc.find((item) => item.id === currentId);
      const heading = entry?.title || entry?.label || fromDom.heading;
      writeChronicleProgress(worldId, worldTitle, percent, heading, currentId || fromDom.headingId);
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(persist, 250);
    };
    const target: HTMLElement | Window = pageFlow ? window : root;
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      target.removeEventListener('scroll', onScroll);
    };
  }, [trackProgress, worldId, worldTitle, toc, formatted, pageFlow]);

  const continueReading = () => {
    if (!saved) return;
    if (saved.headingId) scrollHeadingIntoView(scrollRef.current, saved.headingId);
    else scrollToPercent(scrollRef.current, saved.scrollPercent, pageFlow);
  };

  const headingEl = (tag: 'h2' | 'h3', children: ReactNode) => {
    const text = nodesToText(children);
    const book = parseBookLabel(text);
    if (book) {
      return (
        <p id={slugifyChronicleHeading(book)} className="chronicle-book-label">
          {book}
        </p>
      );
    }
    const kind = classifyChronicleHeading(text);
    const Tag = tag;
    const className =
      kind === 'interpret'
        ? 'chronicle-interpret'
        : kind === 'numbered'
          ? 'chronicle-subhead'
          : kind === 'part'
            ? 'chronicle-part'
            : kind === 'sources'
              ? 'chronicle-sources-title'
              : 'chronicle-chapter';
    const renamed = renamedPartHeading(text);
    const label =
      renamed === 'appendices'
        ? uiT('world.viewAppendices', locale)
        : renamed === 'analysis'
          ? uiT('world.viewAnalysis', locale)
          : children;
    const heading = (
      <Tag id={slugifyChronicleHeading(text)} className={className}>
        {label}
      </Tag>
    );
    // Anatomie vyprávění: údaje z dat na okraji (podpis světa nahoře, typy triády u oddílů 1, 2 a 4)
    if (variant === 'analysis' && worldId) {
      if (renamed === 'analysis')
        return (
          <>
            {heading}
            <SignatureNote worldId={worldId} />
          </>
        );
      const n = kind === 'numbered' ? Number(/^\s*(\d+)\./.exec(nodesToText(children))?.[1]) : NaN;
      if (n === 1 || n === 2 || n === 4)
        return (
          <>
            {heading}
            <SectionNote worldId={worldId} n={n} />
          </>
        );
    }
    return heading;
  };

  /* Text kroniky se vykreslí jen při změně obsahu nebo jazyka. Dřív se při každé změně aktivní
     kapitoly v obsahu celý článek znovu připojil (nové komponenty), obrázky se načítaly znovu
     a odsouvaly text pod čtenářem. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  // Faktografie jako rejstřík (dávka C, bod 19): oddíly podle ###, tabulky jako hesla s kotvami
  const appendix = useMemo(() => {
    if (variant !== 'appendices') return null;
    const split = splitAppendix(formatted, locale);
    const used = new Set<string>();
    const indexByLine = new Map<number, IndexTableData>();
    const counts = new Map<string, number>();
    const searchOf = new Map<string, string[]>();
    for (const s of split.sections) {
      if (s.kind === 'timeline') {
        const rows = timelineSearch(s);
        counts.set(s.id, rows.length);
        searchOf.set(s.id, rows);
        continue;
      }
      const tables = sectionTables(s, used);
      for (const t of tables) indexByLine.set(s.offset + t.line, t);
      const all = tables.flatMap((t) => t.entries.map((e) => e.search));
      if (all.length) counts.set(s.id, all.length);
      searchOf.set(s.id, all);
    }
    // s osou: obrázek časové osy v oddílu je navíc (osa ho nahrazuje) a oddíly časové osy jdou od nejmladšího
    // jako řádky osy (Mass Effect: Moderní éra nad Hlubokým časem)
    let sections = split.sections.map((s) => ({ ...s, md: stripAppendixCharts(s.md) }));
    let intro = stripAppendixCharts(split.intro);
    if (axes) {
      intro = stripTimelineFigures(intro);
      sections = sections.map((s) => ({ ...s, md: stripTimelineFigures(s.md) }));
      const out: typeof sections = [];
      for (let i = 0; i < sections.length; ) {
        if (sections[i].kind !== 'timeline') {
          out.push(sections[i++]);
          continue;
        }
        let j = i;
        while (j < sections.length && sections[j].kind === 'timeline') j++;
        out.push(...sections.slice(i, j).reverse());
        i = j;
      }
      sections = out;
    }
    return { ...split, intro, sections, indexByLine, counts, searchOf };
  }, [variant, formatted, locale, axes]);
  const indexByLine = appendix?.indexByLine;
  const [query, setQuery] = useState('');
  // hesla s první zmínkou v kronice: kronika se složí stejně jako ve čtečce (formát, GFM) a projde pravidly marginálií
  const mentions = useMemo(() => (variant === 'appendices' && mentionIds?.length ? new Set(mentionIds) : undefined), [variant, mentionIds]);
  const appendixCtx = useMemo(() => {
    const hits = new Map<string, number>();
    if (appendix && query.trim()) {
      for (const [id, list] of appendix.searchOf) hits.set(id, list.filter((t) => matchesQuery(t, query)).length);
    }
    return { q: query.trim(), hits, mentions, mentionHref };
  }, [appendix, query, mentions, mentionHref]);
  const totals = useMemo(() => {
    if (!appendix) return { total: 0, found: 0 };
    let total = 0;
    let found = 0;
    for (const [id, list] of appendix.searchOf) {
      total += list.length;
      found += appendixCtx.hits.get(id) ?? 0;
    }
    return { total, found };
  }, [appendix, appendixCtx]);

  /* Text kroniky se vykreslí jen při změně obsahu nebo jazyka. */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const makeComponents = useMemo(
    () =>
      (offset: number) =>
        ({
        p: ({ children, node }) => {
          const text = nodesToText(children).trim();
          const book = parseBookLabel(text);
          if (book) {
            return (
              <p id={slugifyChronicleHeading(book)} className="chronicle-book-label">
                {book}
              </p>
            );
          }
          if (isOnlyEmphasis(node)) {
            const quoted = /[„“”"]/.test(text);
            return (
              <p className={quoted ? 'chronicle-epigraph' : 'chronicle-italic'}>{children}</p>
            );
          }
          const tool = tools?.lines.get((node?.position?.start.line ?? -1000) + offset);
          if (tool !== undefined)
            return (
              <>
                <ToolNote a={tools!.list[tool]} />
                <p>{children}</p>
              </>
            );
          return <p>{children}</p>;
        },
        h2: ({ children }) => headingEl('h2', children),
        h3: ({ children }) => headingEl('h3', children),
        hr: () => <Ornament />,
        table: ({ node, children }) => {
          const line = (node?.position?.start.line ?? -1000) + offset;
          const index = indexByLine?.get(line);
          if (index) return <IndexTable data={index} />;
          const axis = axes?.byLine.get(line);
          if (!axis) return <table>{children}</table>;
          return (
            <TimelineAxis
              table={axis.table}
              rows={axis.rows}
              legend={axis.first ? axes!.legend : null}
              legendEst={axes!.est}
              deepHref={axis.first ? deepHref : undefined}
            />
          );
        },
        strong: ({ children }) => <strong>{children}</strong>,
        span: ({ node: _node, className, children, ...rest }) => {
          const id = (rest as Record<string, unknown>)['data-id'];
          const entry = typeof id === 'string' && String(className).includes('mg-ref') ? gloss?.entries.get(id) : undefined;
          if (entry) return <GlossRef entry={entry} onOpen={setGlossOpen}>{children}</GlossRef>;
          return <span className={className}>{children}</span>;
        },
        img: ({ src = '', alt = '' }) => {
          const path = typeof src === 'string' ? src : '';
          // Rozměry z doby sestavení: líně načtený obrázek drží místo, text pod čtenářem neodjede.
          const size = imageSizes?.[path];
          const url = path.startsWith('/') ? withBase(import.meta.env.BASE_URL, path) : path;
          // Příloha atlasu (dávka A, 2026-12-05): bílý podklad schématu splyne s papírem (v noci se
          // obrátí do světlých linek na noci), pod ním popisek „Schéma 1“ + text z alt; klik zvětší.
          const cap = /^((?:Schéma|Graf|Mapa|Obrázek|Tabulka|Diagram)\s+\d+)\s*[:.]\s*(.*)$/i.exec(alt.trim());
          return (
            <span className="chronicle-plate">
              <button type="button" className="chronicle-plate__zoom" onClick={() => setZoom({ src: url, alt })} aria-label={`${uiT('world.plateZoom', locale)}: ${alt}`}>
                <img
                  className="chronicle-figure"
                  src={url}
                  alt={alt}
                  width={size?.[0]}
                  height={size?.[1]}
                  loading="lazy"
                  decoding="async"
                />
              </button>
              {alt ? (
                <span className="chronicle-plate__cap">
                  {cap ? (
                    <>
                      <span className="chronicle-plate__label">{cap[1]}</span>
                      {cap[2]}
                    </>
                  ) : (
                    alt
                  )}
                </span>
              ) : null}
            </span>
          );
        },
      }) as Components,
    [locale, imageSizes, axes, deepHref, indexByLine, tools, variant, worldId, gloss],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const prose = useMemo(() => {
    if (appendix) {
      return {
        intro: (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={makeComponents(0)}>
            {appendix.intro}
          </ReactMarkdown>
        ),
        sections: appendix.sections.map((s) => (
          <SectionWrap key={s.id} section={s} count={s.kind === 'timeline' ? undefined : appendix.counts.get(s.id)}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={makeComponents(s.offset)}>
              {s.md}
            </ReactMarkdown>
          </SectionWrap>
        )),
      };
    }
    return {
      intro: (
        <ReactMarkdown remarkPlugins={gloss ? [remarkGfm, gloss.plugin] : [remarkGfm]} components={makeComponents(0)}>
          {formatted}
        </ReactMarkdown>
      ),
      sections: null,
    };
  }, [formatted, appendix, makeComponents, gloss]);

  return (
    <div
      className={`chronicle-layout chronicle-layout--${variant}${showToc ? '' : ' chronicle-layout--wide'}${saved ? ' chronicle-layout--resume' : ''}`}
    >
      {saved ? (
        <p className="chronicle-resume">
          {locale === 'cs'
            ? `Rozečtená kronika (kapitola: ${saved.heading || '—'} · ${saved.scrollPercent} %) — `
            : `Chronicle in progress (${saved.heading || '—'} · ${saved.scrollPercent}%) — `}
          <button type="button" className="chronicle-resume__go" onClick={continueReading}>
            {uiT('home.deskContinue', locale)}
          </button>
        </p>
      ) : null}
      {showToc ? (
        <div className="chronicle-toc">
          {toc.length > 0 ? (
            <ReadingToc
              stacked
              items={toc.map((h) => ({ id: h.id, title: h.title || h.label, kicker: h.title ? h.label : undefined }))}
              active={active}
              label={uiT('essay.toc', locale)}
              ariaLabel={locale === 'cs' ? 'Obsah kroniky' : 'Chronicle contents'}
              onSelect={(id, e) => {
                e.preventDefault();
                activeRef.current = id;
                setActive(id);
                // na telefonu se obsah po kliknutí sbalí: posunout až po překreslení
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => scrollHeadingIntoView(scrollRef.current, id)),
                );
              }}
            />
          ) : null}
        </div>
      ) : null}
      <div className="chronicle-scroll" ref={scrollRef}>
        {showCover ? (
          cover || coverTagline ? (
            <header className="chronicle-cover">
              {/* název kroniky je už v hlavičce spisu; kronika začíná rovnou příběhem světa */}
              {coverTagline ? (
                <h2 className="chronicle-cover__title display">{coverTagline}</h2>
              ) : cover?.name ? (
                <h2 className="chronicle-cover__title display">{cover.name}</h2>
              ) : null}
              {range ? <p className="chronicle-cover__range">{range}</p> : null}
              <p className="chronicle-cover__spoiler">{uiT('world.spoilerNotice', locale)}</p>
            </header>
          ) : (
            <p className="chronicle-cover__spoiler">{uiT('world.spoilerNotice', locale)}</p>
          )
        ) : null}
        <article
          ref={articleRef}
          lang={locale}
          className={`chronicle-prose chronicle-prose--body chronicle-prose--${variant}${showToc ? '' : ' chronicle-prose--wide'}${gloss ? ' has-margins' : ''}`}
        >
          {prose.intro}
          {appendix && prose.sections ? (
            <>
              <IndexBar
                sections={appendix.sections}
                counts={appendixCtx.q ? appendixCtx.hits : appendix.counts}
                q={query}
                onQuery={setQuery}
                total={totals.total}
                found={totals.found}
              />
              <AppendixContext.Provider value={appendixCtx}>
                {appendixCtx.q && totals.found === 0 ? (
                  <p className="ix-none">
                    {uiT('world.ixNone', locale)}{' '}
                    <button type="button" onClick={() => setQuery('')}>
                      {uiT('world.ixClear', locale)}
                    </button>
                  </p>
                ) : null}
                {prose.sections}
              </AppendixContext.Provider>
            </>
          ) : null}
        </article>
        {worldId && (variant === 'narrative' || variant === 'appendices') ? (
          <p className="chronicle-report">
            {edited ? <span className="chronicle-report__edited">{uiT('world.editedOn', locale).replace('{date}', edited)}</span> : null}
            {/* zdroje vedle data a hlášení chyby (Astra, druhé kolo, D3): všech 43 kronik má v Anatomii oddíl Zdroje a literatura */}
            {edited ? ' ' : null}
            {uiT('world.sourcesLead', locale)}{' '}
            <a href={withBase(import.meta.env.BASE_URL, worldPath(worldId, 'analysis', { hash: 'zdroje-a-literatura' }))}>
              {uiT('world.sourcesLink', locale)}
            </a>
            .
            {CONTACT_LIVE ? (
              <>
                {' '}
                {uiT('world.reportError', locale)}{' '}
                <a
                  href={withBase(
                    import.meta.env.BASE_URL,
                    `/kontakt/?tema=oprava&svet=${worldId}&misto=${variant === 'narrative' ? 'kronika' : 'faktografie'}${edited ? `&verze=${encodeURIComponent(edited)}` : ''}`,
                  )}
                >
                  {uiT('world.reportErrorLink', locale)}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
        {ending}
      </div>
      {glossOpen && gloss?.entries.get(glossOpen) ? (
        <GlossSheet entry={gloss.entries.get(glossOpen)!} onClose={() => setGlossOpen(null)} />
      ) : null}
      {zoom ? <PlateZoom src={zoom.src} alt={zoom.alt} onClose={() => setZoom(null)} /> : null}
    </div>
  );
}

/** Příloha kroniky přes celou obrazovku: klik nebo Esc zavře. */
function PlateZoom({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const locale = useLocale();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <div className="chronicle-zoom" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <img src={src} alt={alt} />
      {alt ? <p className="chronicle-zoom__cap">{alt}</p> : null}
      <button type="button" className="chronicle-zoom__close" onClick={onClose} aria-label={uiT('world.plateClose', locale)}>
        ×
      </button>
    </div>
  );
}

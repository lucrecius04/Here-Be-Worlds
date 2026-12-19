/**
 * Katalog atlasu (/atlas/). Přestavba 2026-12-10 podle rozboru „Atlas — rozbor a návrhy“ (Claude Docs,
 * https://claude.ai/artifact/NMSqvW9WjBZ5SVN4ZJMCDx), majitel schválil:
 * - karta s kresbou světa, celým jádrem a typem hříchu a dilematu (CatalogWorldCard, pruhy souřadnic zatím vypnuté),
 * - tři podoby katalogu Obrazy · Rejstřík · Na Moři (bez volby počítač obrazy, telefon rejstřík),
 * - řazení, zapnuté filtry jako štítky s křížkem, počty u možností, celý výběr v adrese (atlas-filters.ts),
 * - nové filtry z dat (prvotní hřích, ústřední dilema, druh tajemství, paměť světa, rok vydání; putování jako filtr),
 * - podoba výběru (počet, archetypy, souřadnice proti atlasu, nejčastější téma), teze archetypu, prázdný výsledek,
 *   který poradí, a kompas „Který svět je tvůj?“ jako pás na konci stránky,
 * - telefon: hledání a Upřesnit v lepivé liště, filtry jako list zespodu.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import type { World } from '../../schemas/world';
import type { LocalizedString } from '../../schemas/world';
import { createWorldIndex, searchWorldIds } from '../../lib/search';
import { useDialogFocus } from '../../lib/use-dialog-focus';
import { useLocale } from '../../lib/locale-store';
import { countWord, t, uiT, worldCountLabel, type Locale } from '../../lib/i18n';
import CatalogWorldCard from './CatalogWorldCard';
import AtlasRows from './AtlasRows';
import AtlasSea, { type SeaWorldInfo } from './AtlasSea';
import AtlasProfile from './AtlasProfile';
import AtlasImprint from './AtlasImprint';
import AtlasToday from './AtlasToday';
import { ATLAS_QUESTIONS } from '../../lib/atlas-questions';
import { withBase } from '../../lib/base-url';
import { themePath } from '../../lib/themes';
import WorldCompass from './WorldCompass';
import { TRAILS, trailBySlug } from '../../lib/trails';
import { latestAdded } from '../../lib/atlas-news';
import { featuredWorldIndex } from '../../lib/calendar';
import type { AtlasIsland, AtlasRegion, AtlasType, AtlasWorld } from '../../lib/atlas-facts';
import {
  filterDefs,
  matchesExcept,
  readParams,
  writeParams,
  SORTS,
  type FilterDef,
  type FilterKey,
  type Filters,
  type SortKey,
  type ViewKey,
} from '../../lib/atlas-filters';
import '../../styles/atlas.css';
import { worldPath } from '../../lib/paths';

/** Krátká jména archetypů pro záložky (jako v rejstříku na titulní straně). */
const SHORT_NAME: Record<string, string> = {
  fantasy: 'home2.skyFantasy',
  'science-fiction': 'home2.skyScienceFiction',
  'post-apocalypse': 'home2.skyPostApocalypse',
  horror: 'home2.skyHorror',
  historical: 'home2.skyHistorical',
  dystopia: 'home2.skyDystopia',
  metaphysical: 'home2.skyMetaphysical',
};

export type ChapterInfo = {
  id: string;
  title: LocalizedString;
  /** Celé jméno kraje jako ve Zmapovaných světech („Historické světy“), jinak title. */
  short?: LocalizedString;
  thesis: LocalizedString;
  accent: { light: string; dark: string };
  count: number;
};

type Props = {
  worlds: World[];
  chapters: ChapterInfo[];
  themeLabels: Record<string, LocalizedString>;
  facts: Record<string, AtlasWorld>;
  triadOptions: { sin: AtlasType[]; dilemma: AtlasType[]; mystery: AtlasType[] };
  sea: { islands: AtlasIsland[]; regions: AtlasRegion[] };
  baseUrl?: string;
  initialChapter?: string;
  initialTheme?: string;
};

/** Filtry v liště nahoře; ostatní jsou v Dalších filtrech po skupinách. */
const TOP: FilterKey[] = ['theme', 'atmosphere'];
const EXTRA_GROUPS: Array<{ key: string; filters: FilterKey[] }> = [
  { key: 'atlasPage.groupCharacter', filters: ['historicalDepth', 'spatialScope', 'societalOrder', 'sourceOfPower', 'perspective', 'narration'] },
  { key: 'atlasPage.groupCore', filters: ['sin', 'dilemma', 'mystery'] },
  { key: 'atlasPage.groupTime', filters: ['memory', 'decade', 'trail'] },
];
const EXTRA_KEYS = EXTRA_GROUPS.flatMap((g) => g.filters);

const SORT_KEY: Record<SortKey, string> = {
  archetyp: 'atlasPage.sortArchetyp',
  abeceda: 'atlasPage.sortAbeceda',
  rok: 'atlasPage.sortRok',
  pamet: 'atlasPage.sortPamet',
  nove: 'atlasPage.sortNove',
};
const VIEW_KEY: Record<ViewKey, string> = {
  obrazy: 'atlasPage.viewObrazy',
  rejstrik: 'atlasPage.viewRejstrik',
  more: 'atlasPage.viewMore',
};

const optionText = (def: FilterDef, label: LocalizedString, locale: Locale) =>
  def.key === 'trail' ? uiT(label.cs ?? label.en, locale) : t(label, locale);

const archetypeCount = (n: number, locale: Locale) => countWord(n, ['archetyp', 'archetypy', 'archetypů'], ['archetype', 'archetypes'], locale);

export default function AtlasExplorer({
  worlds,
  chapters,
  themeLabels,
  facts,
  triadOptions,
  sea,
  baseUrl = '',
  initialChapter = '',
  initialTheme = '',
}: Props) {
  const locale = useLocale();
  // hodnoty, které nemá žádný svět atlasu (např. Sentimentálnost), se ve filtrech neukazují (dávka 1 Gemini, 2026-12-16)
  const defs = useMemo(
    () =>
      filterDefs(themeLabels, triadOptions).map((d) => ({
        ...d,
        options: d.options.filter((o) => worlds.some((w) => d.test(w, facts[w.id], o.value))),
      })),
    [themeLabels, triadOptions, worlds, facts],
  );
  const defBy = useMemo(() => new Map(defs.map((d) => [d.key, d])), [defs]);
  const newIds = useMemo(() => new Set(latestAdded(worlds, 2).map((world) => world.id)), [worlds]);
  const chapterBy = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);
  const accentOf = (w: World) => chapterBy.get(w.chapterId)?.accent ?? { light: '#888', dark: '#aaa' };

  // štíhlá karta (audit Fable 10.4) je od 2026-12-19 výchozí (majitel): kresba, název, jádro, paměť světa a příbuzní;
  // plnou kartu s triádou a tématy ukáže ?karta=plna
  const [slim, setSlim] = useState(true);
  useEffect(() => {
    setSlim(new URLSearchParams(window.location.search).get('karta') !== 'plna');
  }, []);
  const [query, setQuery] = useState('');
  const [chapterId, setChapterId] = useState(initialChapter);
  const [filters, setFilters] = useState<Filters>(initialTheme ? { theme: initialTheme } : {});
  const [sort, setSort] = useState<SortKey | null>(null);
  const [view, setView] = useState<ViewKey | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const ready = useRef(false);
  // Svět dne jako na titulní straně (počítá se v prohlížeči podle dnešního dne, stejné pořadí světů)
  // (dávka A 2026-12-11: první výpočet už při sestavení, aby deska Světa dne neposkočila; prohlížeč přepočítá dnešek)
  const [featuredId, setFeaturedId] = useState<string | null>(() => (worlds.length ? worlds[featuredWorldIndex(worlds.length, new Date())].id : null));
  useEffect(() => {
    if (worlds.length) setFeaturedId(worlds[featuredWorldIndex(worlds.length, new Date())].id);
  }, [worlds]);
  const tabsRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  // lepivá lišta na počítači (dávka B): ukáže se, až panel filtrů odjede nad hlavičku webu
  const [docked, setDocked] = useState(false);
  const [currentGroup, setCurrentGroup] = useState('');
  const [tabEdges, setTabEdges] = useState('');

  // záložky archetypů na užším displeji: řádek se ztrácí na okraji, za kterým pokračuje
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const sync = () => {
      const left = el.scrollLeft > 4;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setTabEdges(`${left ? ' is-more-left' : ''}${right ? ' is-more-right' : ''}`);
    };
    sync();
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      el.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      const el = consoleRef.current;
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--site-header-height').trim();
      const head = (raw.endsWith('px') ? parseFloat(raw) : parseFloat(raw) * 16) || 60;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const results = resultsRef.current?.getBoundingClientRect();
      setDocked(box.bottom < head && Boolean(results && results.bottom > head + 120));
      // archetyp, jehož pás je poslední nad čárou pod lištou
      let cur = '';
      for (const g of document.querySelectorAll<HTMLElement>('.night-chapter[data-chapter]')) {
        if (g.getBoundingClientRect().top < head + 90) cur = g.dataset.chapter ?? '';
      }
      setCurrentGroup(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Stav z adresy: ?q=, ?archetyp=, filtry česky (?tema=, ?hrich=, …), ?razeni=, ?pohled=; staré ?theme= a ?trail= platí
  useEffect(() => {
    const st = readParams(window.location.search, defs, chapters.map((c) => c.id));
    setQuery(st.query);
    if (st.chapter) setChapterId(st.chapter);
    setFilters(st.filters);
    setSort(st.sort);
    setView(st.view);
    if (EXTRA_KEYS.some((k) => st.filters[k])) setMoreOpen(true);
    ready.current = true;
    if (st.query || st.chapter || Object.keys(st.filters).length || st.view) {
      requestAnimationFrame(() => document.getElementById('catalog-results')?.scrollIntoView({ block: 'start' }));
    }
  }, [defs, chapters]);

  // výběr do adresy, aby šel poslat a uložit (bez nového záznamu v historii)
  useEffect(() => {
    if (!ready.current) return;
    let next = writeParams({ query, chapter: chapterId, filters, sort, view }, defs);
    // plná karta zůstává v adrese i po změně filtru (audit Astra A-102)
    if (!slim) next = next ? `${next}&karta=plna` : '?karta=plna';
    const url = `${window.location.pathname}${next}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(null, '', url);
  }, [query, chapterId, filters, sort, view, defs, slim]);

  // list zespodu na telefonu: Esc zavře, stránka pod ním se neposouvá
  useEffect(() => {
    if (!sheetOpen) return;
    document.documentElement.classList.add('atlas-sheet-open');
    // zaměření přejde do listu na tlačítko Zavřít (audit Astra A-101)
    const frame = requestAnimationFrame(() => sheetRef.current?.querySelector<HTMLElement>('.atlas-filters__close')?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('atlas-sheet-open');
    };
  }, [sheetOpen]);
  // list je modální: tabulátor zůstane uvnitř, Esc zavře, zaměření se vrátí na Upřesnit
  useDialogFocus(sheetRef, sheetOpen, { onEscape: () => setSheetOpen(false) });

  const setFilter = (key: FilterKey, value: string) => setFilters((f) => ({ ...f, [key]: value || undefined }));

  const index = useMemo(() => createWorldIndex(worlds), [worlds]);
  const queryIds = useMemo(() => (query.trim() ? searchWorldIds(index, query) : null), [index, query]);

  /** Svět vyhovuje všemu kromě `except` (dotaz, archetyp, nebo jeden filtr). */
  const passes = (w: World, except?: FilterKey | 'query' | 'chapter') =>
    (except === 'query' || !queryIds || queryIds.has(w.id)) &&
    (except === 'chapter' || !chapterId || w.chapterId === chapterId) &&
    matchesExcept(w, facts[w.id], filters, defs, except as FilterKey);

  const unscoped = useMemo(() => worlds.filter((w) => passes(w, 'chapter')), [worlds, queryIds, filters, defs, facts]);
  const filtered = useMemo(() => (chapterId ? unscoped.filter((w) => w.chapterId === chapterId) : unscoped), [unscoped, chapterId]);

  const countByChapter = useMemo(() => {
    const counts = new Map<string, number>();
    for (const w of unscoped) counts.set(w.chapterId, (counts.get(w.chapterId) ?? 0) + 1);
    return counts;
  }, [unscoped]);

  // počet světů u každé možnosti se všemi ostatními filtry
  const optionCounts = useMemo(() => {
    const out = new Map<FilterKey, Map<string, number>>();
    for (const def of defs) {
      const pool = worlds.filter((w) => passes(w, def.key));
      const m = new Map<string, number>();
      for (const o of def.options) m.set(o.value, pool.filter((w) => def.test(w, facts[w.id], o.value)).length);
      out.set(def.key, m);
    }
    return out;
  }, [defs, worlds, queryIds, chapterId, filters, facts]);

  const sortKey: SortKey = sort ?? 'archetyp';
  const sorted = useMemo(() => {
    const list = [...filtered];
    const title = (w: World) => t(w.gameTitle, locale);
    const byTitle = (a: World, b: World) => title(a).localeCompare(title(b), locale);
    if (sortKey === 'abeceda') list.sort(byTitle);
    if (sortKey === 'rok') list.sort((a, b) => (facts[a.id]?.year ?? 9999) - (facts[b.id]?.year ?? 9999) || byTitle(a, b));
    if (sortKey === 'pamet') {
      const depth = (w: World) => facts[w.id]?.memory ?? (facts[w.id]?.myth ? -1 : -2);
      list.sort((a, b) => depth(b) - depth(a) || byTitle(a, b));
    }
    if (sortKey === 'nove') list.sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? '') || b.number - a.number);
    return list;
  }, [filtered, sortKey, facts, locale]);

  const grouped = useMemo(
    () =>
      sortKey === 'archetyp'
        ? chapters.map((chapter) => ({ chapter, worlds: sorted.filter((w) => w.chapterId === chapter.id) })).filter((g) => g.worlds.length > 0)
        : [{ chapter: null as ChapterInfo | null, worlds: sorted }],
    [sorted, sortKey, chapters],
  );

  // štítky zapnutých filtrů
  type Chip = { id: string; label: string; clear: () => void; count: number };
  const chips: Chip[] = [];
  if (query.trim()) chips.push({ id: 'q', label: `„${query.trim()}“`, clear: () => setQuery(''), count: worlds.filter((w) => passes(w, 'query')).length });
  if (chapterId) {
    const c = chapterBy.get(chapterId);
    chips.push({ id: 'chapter', label: c ? t(c.short ?? c.title, locale) : chapterId, clear: () => setChapterId(''), count: unscoped.length });
  }
  for (const def of defs) {
    const v = filters[def.key];
    if (!v) continue;
    const o = def.options.find((x) => x.value === v);
    chips.push({
      id: def.key,
      label: `${uiT(def.labelKey, locale)}: ${o ? optionText(def, o.label, locale) : v}`,
      clear: () => setFilter(def.key, ''),
      count: worlds.filter((w) => passes(w, def.key)).length,
    });
  }
  const anyFilter = chips.length > 0;
  const extraCount = EXTRA_KEYS.filter((k) => filters[k]).length;
  const activeCount = TOP.filter((k) => filters[k]).length + extraCount;

  const clearFilters = () => {
    setQuery('');
    setChapterId('');
    setFilters({});
  };

  /** Vstup otázkou: zapne filtry otázky (ostatní zruší) a vrátí čtenáře k výsledkům. */
  const ask = (next: Filters) => {
    setQuery('');
    setChapterId('');
    setFilters(next);
    if (EXTRA_KEYS.some((k) => next[k])) setMoreOpen(true);
    requestAnimationFrame(() => consoleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  /** Skok na svět z otisku: viditelná karta nebo řádek rejstříku, krátké podbarvení. */
  const jumpTo = (id: string) => {
    const el = [document.getElementById(`atlas-card-${id}`), document.getElementById(`atlas-row-${id}`)].find((x) => x && x.offsetParent !== null);
    if (!el) return false;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('is-flash');
    void el.offsetWidth;
    el.classList.add('is-flash');
    window.setTimeout(() => el.classList.remove('is-flash'), 1800);
    return true;
  };

  const jumpGroup = (id: string) => {
    document.getElementById(`atlas-g-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const randomFrom = () => {
    if (!filtered.length) return;
    const w = filtered[Math.floor(Math.random() * filtered.length)];
    window.location.href = withBase(baseUrl, worldPath(w.id));
  };

  const titleOf = (id: string) => {
    const w = worlds.find((x) => x.id === id);
    return w ? t(w.gameTitle, locale) : id;
  };
  const shortName = (c: ChapterInfo) => uiT(SHORT_NAME[c.id] ?? '', locale) || t(c.title, locale);

  const questions = useMemo(
    () =>
      ATLAS_QUESTIONS.map((q) => ({ q, count: worlds.filter((w) => matchesExcept(w, facts[w.id], q.filters, defs)).length })).filter((x) => x.count >= 2),
    [worlds, facts, defs],
  );
  const latest = useMemo(() => latestAdded(worlds, 2), [worlds]);
  const featuredWorld = featuredId ? worlds.find((w) => w.id === featuredId) ?? null : null;

  const activeTrail = trailBySlug(filters.trail);
  const activeChapter = chapterId ? chapterBy.get(chapterId) : undefined;

  // odkaz na Moře světů s výběrem, kde to Moře umí (kraj, proud tématu)
  const seaHref = withBase(
    baseUrl,
    filters.theme && !chapterId ? `/more-svetu/?pohled=proudy&jen=${filters.theme}` : chapterId ? `/more-svetu/?kraj=${chapterId}` : '/more-svetu/',
  );
  const seaInfo = useMemo(() => {
    const out: Record<string, SeaWorldInfo> = {};
    for (const w of worlds) {
      const c = chapterBy.get(w.chapterId);
      out[w.id] = {
        title: w.gameTitle,
        tag: [c ? t(c.short ?? c.title, locale) : '', t(w.metadata.genreProfile, locale)].filter(Boolean).join(' · '),
        core: w.core,
      };
    }
    return out;
  }, [worlds, chapterBy, locale]);
  const litIds = useMemo(() => new Set(filtered.map((w) => w.id)), [filtered]);

  const field = (key: FilterKey, idPrefix = 'atlas') => {
    const def = defBy.get(key)!;
    const counts = optionCounts.get(key)!;
    const value = filters[key] ?? '';
    const opts = def.sort ? [...def.options].sort((a, b) => optionText(def, a.label, locale).localeCompare(optionText(def, b.label, locale), locale)) : def.options;
    const groups = def.options.some((o) => o.group)
      ? [...new Map(opts.map((o) => [o.group!.en, o.group!])).values()].map((g) => ({ g, items: opts.filter((o) => o.group!.en === g.en) }))
      : null;
    const option = (o: (typeof opts)[number]) => {
      const n = counts.get(o.value) ?? 0;
      return (
        <option key={o.value} value={o.value} disabled={!n && o.value !== value}>
          {optionText(def, o.label, locale)} ({n})
        </option>
      );
    };
    return (
      <div key={key} className={`atlas-field${value ? ' is-set' : ''}`}>
        <label className="field-label" htmlFor={`${idPrefix}-${def.param}`}>
          {uiT(def.labelKey, locale)}
        </label>
        <select id={`${idPrefix}-${def.param}`} value={value} onChange={(e) => setFilter(key, e.target.value)} className="field-input">
          <option value="">{uiT(def.allKey, locale)}</option>
          {groups
            ? groups.map(({ g, items }) => (
                <optgroup key={g.en} label={t(g, locale)}>
                  {items.map(option)}
                </optgroup>
              ))
            : opts.map(option)}
        </select>
      </div>
    );
  };

  const sortField = (id: string) => (
    <div className="atlas-sort">
      <label className="field-label" htmlFor={id}>
        {uiT('atlasPage.sortLabel', locale)}
      </label>
      <select id={id} className="field-input" value={sortKey} onChange={(e) => setSort(e.target.value as SortKey)}>
        {SORTS.map((s) => (
          <option key={s} value={s}>
            {uiT(SORT_KEY[s], locale)}
          </option>
        ))}
      </select>
    </div>
  );

  // prázdný výsledek: který filtr výběr otevře
  const rescue = filtered.length === 0 ? chips.filter((c) => c.count > 0).sort((a, b) => b.count - a.count).slice(0, 4) : [];

  const shownView: ViewKey | null = view;
  const renderCards = (list: World[]) => (
    <div className={`catalog-grid${slim ? ' is-slim' : ''}`}>
      {list.map((world) => (
        <CatalogWorldCard
          key={world.id}
          world={world}
          facts={facts[world.id]}
          locale={locale}
          base={baseUrl}
          themeLabels={themeLabels}
          accent={accentOf(world)}
          isNew={newIds.has(world.id)}
          isFeatured={featuredId === world.id}
          titleOf={titleOf}
          activeTheme={filters.theme}
        />
      ))}
    </div>
  );

  return (
    <>
      <header className="atlas-page__head page-band has-imprint is-night">
        <h1 className="atlas-page__title display">{uiT('atlasPage.title', locale)}</h1>
        <p className="atlas-page__lead">
          {uiT('atlasPage.lead', locale)}
          <a className="atlas-page__lead-link" href={withBase(baseUrl, '/putovani/')}>
            {uiT('atlasPage.leadTrails', locale).replace('{n}', String(TRAILS.length))}
          </a>
          {uiT('atlasPage.leadEnd', locale)}
        </p>
        <nav className="atlas-page__more" aria-label={uiT('atlasPage.more', locale)}>
          <span className="atlas-page__more-label">{uiT('atlasPage.more', locale)}</span>
          <a href={withBase(baseUrl, '/temata/')}>{uiT('themesPage.title', locale)}</a>
          <a href={withBase(baseUrl, '/more-svetu/')}>{uiT('nav.sea', locale)}</a>
          <a href={withBase(baseUrl, '/hlubina-casu/')}>{uiT('deepTime.title', locale)}</a>
          <a href={withBase(baseUrl, '/galerie-triad/')}>{uiT('triads.title', locale)}</a>
          <a href={withBase(baseUrl, '/poetika-svetu/')}>{uiT('narrPage.title', locale)}</a>
          <a href={withBase(baseUrl, '/mapa-souradnic/')}>{uiT('nav.map', locale)}</a>
        </nav>
        <AtlasImprint worlds={worlds} chapters={chapters} shortName={shortName} lit={litIds} featuredId={featuredId} base={baseUrl} locale={locale} onJump={jumpTo} />
      </header>
      <section className="catalog atlas-catalog" id="catalog-results" aria-label={uiT('home.catalog', locale)}>
        <div className="atlas-console" ref={consoleRef}>
        <div className={`atlas-tabs${tabEdges}`} ref={tabsRef} role="group" aria-label={uiT('filter.chapter', locale)}>
          <button type="button" className={`atlas-tab${chapterId ? '' : ' is-on'}`} aria-pressed={!chapterId} onClick={() => setChapterId('')}>
            {uiT('atlasPage.allTab', locale)}
            <span className="atlas-tab__count">{unscoped.length}</span>
          </button>
          {chapters.map((c) => {
            const count = countByChapter.get(c.id) ?? 0;
            const on = chapterId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`atlas-tab${on ? ' is-on' : ''}${count ? '' : ' is-empty'}`}
                aria-pressed={on}
                title={t(c.title, locale)}
                style={{ '--chapter-hue-light': c.accent.light, '--chapter-hue-dark': c.accent.dark } as CSSProperties}
                onClick={() => setChapterId(on ? '' : c.id)}
              >
                {uiT(SHORT_NAME[c.id] ?? '', locale) || t(c.title, locale)}
                <span className="atlas-tab__count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="catalog-toolbar atlas-toolbar">
          <div className="atlas-bar">
            <div className="catalog-toolbar__search">
              <label className="field-label" htmlFor="catalog-search">
                {uiT('search.label', locale)}
              </label>
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={uiT('search.placeholder', locale)}
                aria-label={uiT('search.label', locale)}
                className="field-input"
              />
            </div>
            <button type="button" className="atlas-bar__refine" aria-expanded={sheetOpen} aria-controls="atlas-filters" onClick={() => setSheetOpen(true)}>
              <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                <path d="M3 5h14M6 10h8M8.5 15h3" />
              </svg>
              {uiT('atlasPage.refine', locale)}
              {activeCount ? <span className="atlas-bar__badge">{activeCount}</span> : null}
            </button>
          </div>

          <div ref={sheetRef} className={`atlas-filters${sheetOpen ? ' is-open' : ''}`} id="atlas-filters" role={sheetOpen ? 'dialog' : undefined} aria-modal={sheetOpen || undefined} aria-label={uiT('atlasPage.refine', locale)}>
            <div className="atlas-filters__head">
              <span>{uiT('atlasPage.refine', locale)}</span>
              <button type="button" className="atlas-filters__close" onClick={() => setSheetOpen(false)} aria-label={uiT('atlasPage.closeSheet', locale)}>
                ×
              </button>
            </div>
            {TOP.map((k) => field(k))}
            <div className="atlas-filters__extra-toggle">
              <button type="button" className={`atlas-more${moreOpen ? ' is-open' : ''}`} aria-expanded={moreOpen} aria-controls="atlas-extra" onClick={() => setMoreOpen((o) => !o)}>
                <span className="atlas-more__sign" aria-hidden="true" />
                <span className="atlas-more__text">{uiT('home.moreFilters', locale)}</span>
                {extraCount ? <span className="atlas-more__count">{extraCount}</span> : null}
              </button>
            </div>
            <div className={`atlas-extra${moreOpen ? ' is-open' : ''}`} id="atlas-extra">
              {EXTRA_GROUPS.map((g) => {
                const on = g.filters.filter((k) => filters[k]).length;
                return (
                  <div key={g.key} className={`atlas-extra__group atlas-extra__group--${g.filters.length > 3 ? 'wide' : 'narrow'}`} role="group" aria-labelledby={`atlas-g-${g.filters[0]}`}>
                    <h3 className="atlas-extra__legend" id={`atlas-g-${g.filters[0]}`}>
                      {uiT(g.key, locale)}
                      {on ? <span className="atlas-more__count">{on}</span> : null}
                    </h3>
                    <div className="atlas-extra__fields">{g.filters.map((k) => field(k))}</div>
                  </div>
                );
              })}
            </div>
            <div className="atlas-filters__sort">{sortField('atlas-sort-sheet')}</div>
            <div className="atlas-filters__foot">
              {anyFilter ? (
                <button type="button" className="catalog-status__clear" onClick={clearFilters}>
                  {uiT('atlasPage.clearAll', locale)}
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="atlas-filters__show" onClick={() => setSheetOpen(false)}>
                {uiT('atlasPage.showResults', locale).replace('{n}', worldCountLabel(filtered.length, locale))}
              </button>
            </div>
          </div>
          {sheetOpen ? <button type="button" className="atlas-filters__scrim" aria-label={uiT('atlasPage.closeSheet', locale)} onClick={() => setSheetOpen(false)} /> : null}
        </div>

        <div className="atlas-controls" id="catalog-status">
          <p className="atlas-controls__count" aria-live="polite">
            {anyFilter ? `${uiT('atlasPage.found', locale)} ` : ''}
            {worldCountLabel(filtered.length, locale)}
          </p>
          {filtered.length > 1 ? (
            <button type="button" className="atlas-controls__random" onClick={randomFrom}>
              <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M6 0.6l1.5 3.9 3.9 1.5-3.9 1.5L6 11.4 4.5 7.5 0.6 6l3.9-1.5z" />
              </svg>
              {uiT(anyFilter ? 'atlasPage.randomPickFrom' : 'atlasPage.randomPick', locale)}
            </button>
          ) : null}
          <div className="atlas-controls__end">
            <div className="atlas-controls__sort">{sortField('atlas-sort')}</div>
            <div className="atlas-view" role="group" aria-label={uiT('atlasPage.viewLabel', locale)}>
              {(['obrazy', 'rejstrik', 'more'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`atlas-view__btn atlas-view__btn--${mode}${shownView === mode ? ' is-on' : ''}`}
                  aria-pressed={shownView === mode}
                  onClick={() => setView(shownView === mode ? null : mode)}
                >
                  {uiT(VIEW_KEY[mode], locale)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {chips.length ? (
          <div className="atlas-chips" role="group" aria-label={uiT('atlasPage.picked', locale)}>
            <span className="atlas-chips__label">{uiT('atlasPage.picked', locale)}</span>
            {chips.map((c) => (
              <button key={c.id} type="button" className="atlas-chip" onClick={c.clear} aria-label={uiT('atlasPage.removeFilter', locale).replace('{name}', c.label)}>
                {c.label}
                <span aria-hidden="true" className="atlas-chip__x">×</span>
              </button>
            ))}
            <button type="button" className="atlas-chips__clear" onClick={clearFilters}>
              {uiT('atlasPage.clearAll', locale)}
            </button>
          </div>
        ) : null}

        </div>

        {activeChapter ? (
          <p className="atlas-note" style={{ '--chapter-hue-light': activeChapter.accent.light, '--chapter-hue-dark': activeChapter.accent.dark } as CSSProperties}>
            <span className="atlas-note__text">{t(activeChapter.thesis, locale)}</span>{' '}
            <a href={withBase(baseUrl, `/archetypy/${activeChapter.id}/`)}>
              {uiT('atlasPage.chapterLink', locale).replace('{name}', t(activeChapter.short ?? activeChapter.title, locale))}
            </a>
          </p>
        ) : null}
        {filters.theme && themeLabels[filters.theme] ? (
          <p className="atlas-note">
            <a href={withBase(baseUrl, themePath(filters.theme))}>
              {uiT('atlasPage.aboutTheme', locale).replace('{name}', t(themeLabels[filters.theme], locale))}
            </a>
          </p>
        ) : null}
        {activeTrail ? (
          <p className="atlas-note atlas-note--trail">
            <span className="atlas-note__name">{uiT(activeTrail.nameKey, locale)}</span>{' '}
            <span className="atlas-note__text">{uiT(activeTrail.descKey, locale)}</span>{' '}
            <a href={withBase(baseUrl, `/putovani/${filters.trail}/`)}>
              {uiT('atlasPage.readTrail', locale)}
            </a>
          </p>
        ) : null}

        {!anyFilter && shownView !== 'more' ? (
          <AtlasToday
            world={featuredWorld}
            facts={facts}
            titleOf={titleOf}
            chapter={featuredWorld ? chapterBy.get(featuredWorld.chapterId) : undefined}
            questions={questions}
            latest={latest}
            base={baseUrl}
            locale={locale}
            onAsk={ask}
          />
        ) : null}

        {anyFilter && filtered.length >= 2 ? <Summary list={filtered} all={worlds} accentOf={accentOf} themeLabels={themeLabels} skipTheme={filters.theme} base={baseUrl} locale={locale} /> : null}

        {filtered.length === 0 ? (
          <div className="catalog-empty">
            <p>{uiT('home.noResults', locale)}</p>
            {rescue.length ? (
              <div className="atlas-rescue">
                <span>{uiT('atlasPage.emptyHint', locale)}</span>
                {rescue.map((c) => (
                  <button key={c.id} type="button" className="atlas-chip" onClick={c.clear}>
                    {uiT(c.id === 'q' ? 'atlasPage.withoutQuery' : 'atlasPage.without', locale).replace('{name}', c.label)} ({worldCountLabel(c.count, locale)})
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : shownView === 'more' ? (
          <AtlasSea islands={sea.islands} regions={sea.regions} lit={litIds} info={seaInfo} base={baseUrl} locale={locale} seaHref={seaHref} />
        ) : (
          <div className={`atlas-results is-${shownView ?? 'auto'}`} ref={resultsRef}>
            {grouped.map((group, gi) => {
              const hue = group.chapter
                ? ({ '--chapter-hue-light': group.chapter.accent.light, '--chapter-hue-dark': group.chapter.accent.dark } as CSSProperties)
                : undefined;
              return (
                <section className={`catalog-group${group.chapter ? '' : ' is-flat'}`} key={group.chapter?.id ?? 'all'} style={hue}>
                  {group.chapter ? (
                    <NightChapter
                      id={`atlas-g-${group.chapter.id}`}
                      data={{ chapter: group.chapter.id }}
                      hue={group.chapter.accent}
                      title={
                        <a href={withBase(baseUrl, `/archetypy/${group.chapter.id}/`)} title={uiT('atlasPage.chapterLink', locale).replace('{name}', t(group.chapter.title, locale))}>
                          {t(group.chapter.short ?? group.chapter.title, locale)}
                        </a>
                      }
                      count={worldCountLabel(group.worlds.length, locale)}
                      sub={t(group.chapter.thesis, locale)}
                    />
                  ) : null}
                  {shownView !== 'rejstrik' ? <div className="atlas-results__cards">{renderCards(group.worlds)}</div> : null}
                  {shownView !== 'obrazy' ? (
                    <div className="atlas-results__rows">
                      <AtlasRows
                        worlds={group.worlds}
                        facts={facts}
                        accentOf={accentOf}
                        newIds={newIds}
                        featuredId={featuredId}
                        base={baseUrl}
                        locale={locale}
                        head={gi === 0}
                        sort={sortKey}
                        onSort={(k) => setSort(k === sortKey ? null : k)}
                      />
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </section>

      {/* lepivá lišta na počítači (dávka B): počet, zapnuté filtry, skok na archetyp a návrat k filtrům */}
      <div className={`atlas-dock${docked ? ' is-on' : ''}`} aria-hidden={!docked} inert={!docked}>
        <div className="atlas-dock__inner">
          <span className="atlas-dock__count">{worldCountLabel(filtered.length, locale)}</span>
          {chips.length ? (
            <span className="atlas-dock__chips">
              {chips.map((c) => (
                <button key={c.id} type="button" className="atlas-chip" onClick={c.clear} aria-label={uiT('atlasPage.removeFilter', locale).replace('{name}', c.label)}>
                  {c.label}
                  <span aria-hidden="true" className="atlas-chip__x">×</span>
                </button>
              ))}
            </span>
          ) : null}
          {sortKey === 'archetyp' && shownView !== 'more' && grouped.length > 1 ? (
            <nav className="atlas-dock__jumps" aria-label={uiT('filter.chapter', locale)}>
              {grouped.map((g) =>
                g.chapter ? (
                  <button
                    key={g.chapter.id}
                    type="button"
                    className={`atlas-dock__jump${currentGroup === g.chapter.id ? ' is-on' : ''}`}
                    style={{ '--chapter-hue-light': g.chapter.accent.light, '--chapter-hue-dark': g.chapter.accent.dark } as CSSProperties}
                    onClick={() => jumpGroup(g.chapter!.id)}
                  >
                    {shortName(g.chapter)}
                    <span className="atlas-dock__n">{g.worlds.length}</span>
                  </button>
                ) : null,
              )}
            </nav>
          ) : null}
          <button type="button" className="atlas-dock__filters" onClick={() => consoleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <path d="M3 5h14M6 10h8M8.5 15h3" />
            </svg>
            {uiT('atlasPage.dockFilters', locale)}
            {activeCount ? <span className="atlas-bar__badge">{activeCount}</span> : null}
          </button>
        </div>
      </div>

      {/* tónová křivka kreseb ve světlém motivu jako u obrázku světa: krémový papír do bílé, po multiply splyne s papírem */}
      <svg className="atlas-tone" aria-hidden="true" focusable="false">
        <filter id="atlas-image-tone" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
            <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
            <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
          </feComponentTransfer>
        </filter>
      </svg>

      <section className="atlas-compass" aria-label={uiT('home2.compassTitle', locale)}>
        <WorldCompass worlds={worlds} locale={locale} base={baseUrl} alwaysOpen />
      </section>
    </>
  );
}

/** Podoba výběru (rozbor Atlasu bod C1): počet, archetypy, souřadnice proti celému atlasu, nejčastější téma. */
function Summary({
  list,
  all,
  accentOf,
  themeLabels,
  skipTheme,
  base,
  locale,
}: {
  list: World[];
  all: World[];
  accentOf: (w: World) => { light: string; dark: string };
  themeLabels: Record<string, LocalizedString>;
  /** Téma, podle kterého se filtruje (to je ve výběru vždy, nejčastějším ho nejmenovat). */
  skipTheme?: string;
  base: string;
  locale: Locale;
}) {
  const archetypes = new Set(list.map((w) => w.chapterId)).size;
  const themeCounts = new Map<string, number>();
  for (const w of list) for (const th of w.themes) if (th !== skipTheme) themeCounts.set(th, (themeCounts.get(th) ?? 0) + 1);
  const top = [...themeCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  return (
    <aside className="atlas-summary" aria-label={uiT('atlasPage.summaryTitle', locale)}>
      <div className="atlas-summary__facts">
        <p className="atlas-summary__label">{uiT('atlasPage.summaryTitle', locale)}</p>
        <p className="atlas-summary__count">
          {worldCountLabel(list.length, locale)} · {archetypeCount(archetypes, locale)}
        </p>
        {top && top[1] >= 2 && themeLabels[top[0]] ? (
          <p className="atlas-summary__theme">
            {uiT('atlasPage.summaryTheme', locale)}:{' '}
            <a href={withBase(base, themePath(top[0]))}>{t(themeLabels[top[0]], locale)}</a> ({top[1]})
          </p>
        ) : null}
      </div>
      <AtlasProfile list={list} all={all} locale={locale} />
    </aside>
  );
}

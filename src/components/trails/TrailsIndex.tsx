import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import { t, uiT, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { dayNumber } from '../../lib/calendar';
import { dailyTrails } from '../../lib/trails';
import TrailsSea from './TrailsSea';
import type { VoyagesChart } from '../../lib/trail-end';
import '../../styles/trails.css';
import { ShipMark } from '../i18n/ShipMark';
import { fixZ } from '../../lib/cz-prep';
import { worldPath } from '../../lib/paths';
import { scenesLabel } from '../../lib/scenes-label';

export type TrailsIndexWorld = {
  id: string;
  title: { en: string; cs?: string };
  chapterId: string;
  accent: { light: string; dark: string };
};

export type TrailsIndexTrail = {
  id: string;
  slug: string;
  nameKey: string;
  descKey: string;
  members: string[];
  /** Slugy témat, kterých se esej dotýká. */
  themes: string[];
  /** Doba čtení schválené eseje v minutách; null = esej se teprve píše. */
  essayMinutes: number | null;
  /** Počet scén plavby po Moři světů (null = bez schváleného scénáře). */
  scenes?: number | null;
  /** Otázka eseje (frontmatter `tagline`); na kartě místo popisu (dávka B, 2026-12-09). */
  tagline?: string;
};

export type TrailsGroup = { id: string; key: string; trails: string[] };

type Props = {
  base: string;
  trails: TrailsIndexTrail[];
  worlds: TrailsIndexWorld[];
  themeLabels: Record<string, { en: string; cs?: string }>;
  /** Náhled obrázků (zatím jen skrytá stránka): id stezky → adresa obrázku. */
  images?: Record<string, { src: string; ink?: string; inkLight?: string; mask?: string }>;
  /** Kam vedou odkazy na stránky stezek (výchozí /putovani/). */
  trailHref?: string;
  /** Okruhy putování (TRAIL_GROUPS); bez nich jeden seznam. */
  groups?: TrailsGroup[];
  /** Putování dne podle dne sestavení (id); prohlížeč je přepočítá, kdyby den mezitím uplynul. */
  daily?: string[];
  /** Mapa plaveb: celé Moře se všemi trasami. */
  seaChart?: VoyagesChart;
};

type ViewMode = 'images' | 'list' | 'questions';

// výchozí podoba seznamu na všech šířkách: Otázky (2026-12-19, majitel); dřív Obrazy na počítači a Rejstřík na telefonu
const DEFAULT_VIEW: ViewMode = 'questions';

// podoba seznamu v adrese: /putovani/?zobrazeni=obrazy|rejstrik|otazky (2026-12-19)
const VIEW_PARAM: Record<ViewMode, string> = { images: 'obrazy', list: 'rejstrik', questions: 'otazky' };

const hue = (accent: { light: string; dark: string }) =>
  ({ '--tr-hue-l': accent.light, '--tr-hue-d': accent.dark }) as CSSProperties;

function trailsCount(n: number, locale: Locale) {
  return uiT(n >= 2 && n <= 4 ? 'trailsPage.trailsFew' : 'trailsPage.trailsMany', locale).replace('{n}', String(n));
}

/**
 * Stránka /putovani/: rejstřík všech stezek (název, popis, světy s linkou v barvě archetypu,
 * témata eseje, doba čtení), filtr podle světa a tématu a mřížka, kde se stezky kříží.
 */
export default function TrailsIndex({ base, trails, worlds, themeLabels, images, trailHref = '/putovani/', groups, daily: dailyBuild, seaChart }: Props) {
  const locale = useLocale();
  const [world, setWorld] = useState('');
  const [theme, setTheme] = useState('');
  const [hoverTrail, setHoverTrail] = useState('');
  const [hoverWorld, setHoverWorld] = useState('');
  const [view, setView] = useState<ViewMode>(DEFAULT_VIEW);
  // řazení světů v mřížce křižovatek: podle počtu putování (výchozí) nebo podle abecedy
  const [crossSort, setCrossSort] = useState<'count' | 'alpha'>('count');
  const [daily, setDaily] = useState<string[]>(dailyBuild ?? []);
  useEffect(() => {
    // web se sestavuje každé ráno; kdyby stránka byla otevřená přes půlnoc, putování dne se přepočítá
    if (!dailyBuild?.length) return;
    const ids = dailyTrails(dayNumber(new Date())).map((tr) => tr.id);
    if (ids.join() !== dailyBuild.join()) setDaily(ids);
  }, [dailyBuild]);

  const byId = useMemo(() => new Map(worlds.map((w) => [w.id, w])), [worlds]);
  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const tr of trails) for (const id of tr.members) map.set(id, (map.get(id) ?? 0) + 1);
    return map;
  }, [trails]);

  const title = (id: string) => {
    const w = byId.get(id);
    return w ? t(w.title, locale) : id;
  };

  // Svět ve výběru: seřazený podle jména, jen světy, které na nějaké stezce leží.
  const worldOptions = useMemo(
    () => [...counts.keys()].sort((a, b) => title(a).localeCompare(title(b), locale)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [counts, locale, byId],
  );

  // Mřížka křižovatek: všechny světy na putováních, i ty na jediném (rozhodnutí majitele 2026-11-22);
  // od 2026-12-09 (dávka C) seřazené podle počtu putování, uzly nahoře, při shodě podle abecedy.
  const gridWorlds = useMemo(
    () =>
      [...worldOptions].sort((a, b) =>
        crossSort === 'alpha'
          ? title(a).localeCompare(title(b), locale)
          : (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || title(a).localeCompare(title(b), locale),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [worldOptions, counts, locale, crossSort],
  );

  // Seznam na telefonu: napoprvé dvanáct nejvíc křížených světů, pak všechny (dávka 1 Gemini, 2026-12-16).
  const [crossAll, setCrossAll] = useState(false);
  const crossWorlds = useMemo(
    () =>
      [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || title(a[0]).localeCompare(title(b[0]), locale))
        .slice(0, crossAll ? undefined : 12)
        .sort((a, b) => (crossSort === 'alpha' ? title(a[0]).localeCompare(title(b[0]), locale) : 0))
        .map(([id]) => id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [counts, locale, byId, crossSort, crossAll],
  );

  const themeName = (slug: string) => (themeLabels[slug] ? t(themeLabels[slug], locale) : slug);

  // Témata ve výběru: jen ta, kterých se nějaká stezka dotýká, podle abecedy.
  const themeOptions = useMemo(
    () => [...new Set(trails.flatMap((tr) => tr.themes))].sort((a, b) => themeName(a).localeCompare(themeName(b), locale)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trails, locale, themeLabels],
  );

  // Výběr jde sdílet odkazem: /putovani/?svet=<id>&tema=<slug>.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('svet') ?? '';
    if (fromUrl && counts.has(fromUrl)) setWorld(fromUrl);
    const themeFromUrl = params.get('tema') ?? '';
    if (themeFromUrl && trails.some((tr) => tr.themes.includes(themeFromUrl))) setTheme(themeFromUrl);
    const viewFromUrl = (Object.keys(VIEW_PARAM) as ViewMode[]).find((m) => VIEW_PARAM[m] === params.get('zobrazeni'));
    if (viewFromUrl) setView(viewFromUrl);
  }, [counts, trails]);

  const syncUrl = (key: string, value: string) => {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, '', url);
  };

  const pick = (id: string) => {
    const next = id === world ? '' : id;
    setWorld(next);
    syncUrl('svet', next);
  };

  const pickTheme = (slug: string) => {
    const next = slug === theme ? '' : slug;
    setTheme(next);
    syncUrl('tema', next);
  };

  const pickView = (mode: ViewMode) => {
    setView(mode);
    syncUrl('zobrazeni', mode === DEFAULT_VIEW ? '' : VIEW_PARAM[mode]);
  };

  const clearAll = () => {
    setWorld('');
    setTheme('');
    syncUrl('svet', '');
    syncUrl('tema', '');
  };

  const filtering = Boolean(world || theme);
  const matches = (tr: TrailsIndexTrail) =>
    (!world || tr.members.includes(world)) && (!theme || tr.themes.includes(theme));

  // Výběr z křižovatek leží pod rejstříkem: po kliknutí se vrátíme nahoru ke stezkám.
  const pickAndShow = (id: string) => {
    pick(id);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('.trails-toolbar')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const byTrail = useMemo(() => new Map(trails.map((tr) => [tr.id, tr])), [trails]);
  // okruhy: každé putování právě v jednom; co v žádném okruhu není, přijde na konec
  const sections = useMemo(() => {
    if (!groups?.length) return [{ id: 'vse', key: '', items: trails }];
    const used = new Set<string>();
    const out = groups.map((g) => {
      const items = g.trails.map((id) => byTrail.get(id)).filter((tr): tr is TrailsIndexTrail => Boolean(tr));
      items.forEach((tr) => used.add(tr.id));
      return { id: g.id, key: g.key, items };
    });
    const rest = trails.filter((tr) => !used.has(tr.id));
    if (rest.length) out.push({ id: 'dalsi', key: '', items: rest });
    return out.filter((sec) => sec.items.length);
  }, [groups, trails, byTrail]);
  // pořadí putování v mřížce křižovatek podle okruhů, první putování okruhu má linku vlevo
  const crossTrails = useMemo(() => sections.flatMap((sec) => sec.items.map((tr, i) => ({ tr, start: i === 0 && sec !== sections[0] }))), [sections]);
  const found = trails.filter(matches).length;
  // pořadové číslo putování v podobě Otázky: jako obsah sborníku, napříč okruhy
  const numberOf = useMemo(() => new Map(sections.flatMap((sec) => sec.items).map((tr, i) => [tr.id, i + 1])), [sections]);

  const themeSep = <span className="trails-row__sep" aria-hidden="true">, </span>;
  const sea = (tr: TrailsIndexTrail) => withBase(base, `/more-svetu/?plavba=${tr.slug}`);
  const question = (tr: TrailsIndexTrail) => (locale === 'cs' && tr.tagline ? tr.tagline : uiT(tr.descKey, locale));

  const renderImage = (tr: TrailsIndexTrail, big = false) =>
    images?.[tr.id] ? (
      <a className={`trails-row__img${big ? ' trails-row__img--big' : ''}`} href={withBase(base, `${trailHref}${tr.slug}/`)} tabIndex={-1} aria-hidden="true">
        <img
          src={images[tr.id].src}
          alt=""
          loading={big ? 'eager' : 'lazy'}
          decoding="async"
          className={images[tr.id].ink ? 'has-ink' : undefined}
          style={
            {
              ...(images[tr.id].mask ? { '--pv-mask': `url("${images[tr.id].mask}")` } : {}),
              ...(images[tr.id].ink
                ? {
                    '--pv-mask-ink': `url("${images[tr.id].ink}")`,
                    '--pv-mask-ink-light': `url("${images[tr.id].inkLight ?? images[tr.id].ink!.replace(/\.png$/, '-light.png')}")`,
                  }
                : {}),
            } as CSSProperties
          }
        />
      </a>
    ) : null;

  const renderWorlds = (tr: TrailsIndexTrail) => (
    <ul className="trails-row__worlds">
      {tr.members.map((id) => {
        const w = byId.get(id);
        return (
          <li key={id}>
            <a className={`trails-row__world${id === world ? ' is-pick' : ''}`} style={w ? hue(w.accent) : undefined} href={withBase(base, worldPath(id))}>
              {title(id).replace(/(\d) (\d)/g, '$1\u00a0$2')}
            </a>
          </li>
        );
      })}
    </ul>
  );

  const dailyItems = daily.map((id) => byTrail.get(id)).filter((tr): tr is TrailsIndexTrail => Boolean(tr));

  return (
    <div className="trails-page">
      <header className="atlas-page__head page-band is-night">
        <h1 className="atlas-page__title display">{uiT('trailsPage.title', locale)}</h1>
        <p className="atlas-page__lead">{uiT('trailsPage.lead', locale)}</p>
        {/* co je putování a čím se liší Číst a Proplout (Fable P-1, P-2; 2026-12-19) */}
        <p className="atlas-page__lead trails-page__how">{uiT('trailsPage.how', locale)}</p>
      </header>

      {/* Putování dne: stejná trojice jako na titulní straně, vstup do rejstříku (dávka B, 2026-12-09) */}
      {dailyItems.length ? (
        <section className="trails-daily" aria-labelledby="putovani-dne">
          <p id="putovani-dne" className="trails-daily__label trails-daily__kicker">
            <ShipMark className="ship-mark--kicker" />
            {uiT('trailsPage.daily', locale)}
          </p>
          <div className="trails-daily__grid">
            <article className="trails-daily__main">
              {renderImage(dailyItems[0], true)}
              <div className="trails-daily__text">
                <h2 className="trails-daily__name display">
                  <a href={withBase(base, `${trailHref}${dailyItems[0].slug}/`)}>{uiT(dailyItems[0].nameKey, locale)}</a>
                </h2>
                <p className="trails-daily__question">{question(dailyItems[0])}</p>
                {renderWorlds(dailyItems[0])}
                <p className="trails-daily__go">
                  <a className="trails-daily__cta" href={withBase(base, `${trailHref}${dailyItems[0].slug}/`)}>
                    {uiT('trailsPage.go', locale)}
                  </a>
                  {dailyItems[0].essayMinutes !== null ? (
                    <span className="trails-daily__min">{uiT('trailsPage.essay', locale).replace('{n}', String(dailyItems[0].essayMinutes))}</span>
                  ) : null}
                  <a className="trails-daily__sea" href={sea(dailyItems[0])}>
                    <ShipMark />
                    {uiT('trailsPage.sailTitle', locale)}
                  </a>
                  {dailyItems[0].scenes ? <span className="trails-daily__min">{scenesLabel(dailyItems[0].scenes, locale)}</span> : null}
                </p>
              </div>
            </article>
            {dailyItems.length > 1 ? (
              <div className="trails-daily__more">
                <p className="trails-daily__label">{uiT('trailsPage.dailyMore', locale)}</p>
                {dailyItems.slice(1).map((tr) => (
                  <a key={tr.id} className="trails-daily__small" href={withBase(base, `${trailHref}${tr.slug}/`)}>
                    <span className="trails-daily__small-name">{uiT(tr.nameKey, locale)}</span>
                    <span className="trails-daily__small-q">{question(tr)}</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* všechna putování jako samostatný blok s vlastním nadpisem: Putování dne nad ním je oddělené (2026-12-09, majitel) */}
      <h2 className="trails-all__title display">{uiT('trailsPage.allTitle', locale).replace('{n}', String(trails.length))}</h2>

      <div className="trails-toolbar">
        <div className="trails-toolbar__field">
          <label className="field-label" htmlFor="trails-world">
            {uiT('trailsPage.world', locale)}
          </label>
          <select id="trails-world" className="field-input" value={world} onChange={(e) => pick(e.target.value)}>
            <option value="">{uiT('trailsPage.allWorlds', locale)}</option>
            {worldOptions.map((id) => (
              <option key={id} value={id}>
                {title(id)}
              </option>
            ))}
          </select>
        </div>
        <div className="trails-toolbar__field">
          <label className="field-label" htmlFor="trails-theme">
            {uiT('filter.theme', locale)}
          </label>
          <select id="trails-theme" className="field-input" value={theme} onChange={(e) => pickTheme(e.target.value)}>
            <option value="">{uiT('filter.allThemes', locale)}</option>
            {themeOptions.map((slug) => (
              <option key={slug} value={slug}>
                {themeName(slug)}
              </option>
            ))}
          </select>
        </div>
        {filtering ? (
          <p className="trails-found" aria-live="polite">
            {fixZ(uiT('trailsPage.found', locale).replace('{n}', String(found)).replace('{total}', String(trails.length)))}
            <button type="button" className="trails-clear" onClick={clearAll}>
              {uiT('trailsPage.clear', locale)}
            </button>
          </p>
        ) : null}
        <div className="trails-view" role="group" aria-label={uiT('trailsPage.viewLabel', locale)}>
          {(['images', 'list', 'questions'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`trails-view__btn trails-view__btn--${mode}${view === mode ? ' is-on' : ''}`}
              aria-pressed={view === mode}
              onClick={() => pickView(mode)}
            >
              {uiT(mode === 'images' ? 'trailsPage.viewImages' : mode === 'list' ? 'trailsPage.viewList' : 'trailsPage.viewQuestions', locale)}
            </button>
          ))}
        </div>
      </div>

      <div className={`trails-groups is-${view}${filtering ? ' has-pick' : ''}`}>
        {sections.map((sec) => {
          const anyOn = !filtering || sec.items.some(matches);
          return (
            <section key={sec.id} className={`trails-group${anyOn ? '' : ' is-empty'}`} aria-labelledby={sec.key ? `okruh-${sec.id}` : undefined}>
              {sec.key ? (
                <NightChapter
                  titleId={`okruh-${sec.id}`}
                  title={uiT(`trailsPage.group${sec.key[0].toUpperCase()}${sec.key.slice(1)}`, locale)}
                  count={trailsCount(sec.items.length, locale)}
                  sub={uiT(`trailsPage.group${sec.key[0].toUpperCase()}${sec.key.slice(1)}Q`, locale)}
                />
              ) : null}
              {view === 'questions' ? (
                // Otázky: eseje jako obsah sborníku, otázka je vstupní branou (Astra a Gemini, 2026-12-19)
                <ol className="trails-qs">
                  {sec.items.map((tr) => {
                    const on = filtering && matches(tr);
                    const href = withBase(base, `${trailHref}${tr.slug}/`);
                    return (
                      <li key={tr.id} id={`stezka-${tr.slug}`} className={`trails-q${on ? ' is-on' : ''}`}>
                        <span className="trails-q__num" aria-hidden="true">
                          {numberOf.get(tr.id)}
                        </span>
                        <span className="trails-q__img">{renderImage(tr)}</span>
                        <p className="trails-q__text">
                          <a className="trails-q__question" href={href}>
                            {question(tr)}
                          </a>
                          <span className="trails-q__name">
                            {uiT(tr.nameKey, locale)}
                            {tr.essayMinutes !== null ? (
                              <span className="trails-q__min-inline">
                                {' · '}
                                {uiT('trailsPage.qMinutes', locale).replace('{m}', String(tr.essayMinutes))}
                              </span>
                            ) : null}
                          </span>
                        </p>
                        {tr.essayMinutes !== null ? (
                          <span className="trails-q__min" aria-hidden="true">
                            {uiT('trailsPage.qMinutes', locale).replace('{m}', String(tr.essayMinutes))}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ol>
              ) : (
              <ol className="trails-index">
                {sec.items.map((tr) => {
                  const on = filtering && matches(tr);
                  return (
                    <li key={tr.id} id={`stezka-${tr.slug}`} className={`trails-row${on ? ' is-on' : ''}${images?.[tr.id] ? ' has-image' : ''}`}>
                      {images?.[tr.id] ? <div className="trails-row__side">{renderImage(tr)}</div> : null}
                      <div className="trails-row__main">
                        <h3 className="trails-row__name">
                          <a href={withBase(base, `${trailHref}${tr.slug}/`)}>{uiT(tr.nameKey, locale)}</a>
                        </h3>
                        <p className="trails-row__desc">{question(tr)}</p>
                        {renderWorlds(tr)}
                        <p className="trails-row__themes" aria-label={uiT('card.themesHeading', locale)}>
                          {tr.themes.map((slug, i) => (
                            <span key={slug}>
                              {i > 0 ? themeSep : null}
                              <button
                                type="button"
                                className={`trails-row__theme${slug === theme ? ' is-pick' : ''}`}
                                title={uiT('trailsPage.pickTheme', locale)}
                                aria-pressed={slug === theme}
                                onClick={() => pickTheme(slug)}
                              >
                                {themeName(slug)}
                              </button>
                            </span>
                          ))}
                        </p>
                        <p className="trails-row__foot">
                          {tr.essayMinutes !== null ? (
                            <span className="trails-row__read">
                              <a className="trails-row__essay" href={withBase(base, `${trailHref}${tr.slug}/`)}>
                                {uiT('trailsPage.essayRead', locale)}
                              </a>
                              <span className="trails-row__min"> {uiT('card.readMinutes', locale).replace('{m}', String(tr.essayMinutes))}</span>
                            </span>
                          ) : (
                            <span className="trails-row__essay is-pending">{uiT('trailsPage.essayPending', locale)}</span>
                          )}
                          <span className="trails-row__sail">
                            <a className="trails-row__sea" href={sea(tr)} title={uiT('trailsPage.sailTitle', locale)}>
                              <ShipMark />
                              {uiT('trailsPage.sail', locale)}
                            </a>
                            {tr.scenes ? <span className="trails-row__min"> {scenesLabel(tr.scenes, locale)}</span> : null}
                          </span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              )}
            </section>
          );
        })}
      </div>

      {seaChart && groups?.length ? (
        <TrailsSea
          base={base}
          chart={seaChart}
          initial={daily[0]}
          groups={sections.filter((sec) => sec.key).map((sec) => ({ key: sec.key, trails: sec.items.map((tr) => ({ id: tr.id, slug: tr.slug, nameKey: tr.nameKey })) }))}
        />
      ) : null}

      <section className="trails-cross" aria-labelledby="kde-se-stezky-krizi">
        <div className="trails-cross__head">
          <h2 id="kde-se-stezky-krizi" className="trails-cross__title">
            {uiT('trailsPage.crossTitle', locale)}
          </h2>
          <div className="trails-view trails-cross__sort" role="group" aria-label={uiT('trailsPage.crossSortLabel', locale)}>
            {(['count', 'alpha'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`trails-view__btn${crossSort === mode ? ' is-on' : ''}`}
                aria-pressed={crossSort === mode}
                onClick={() => setCrossSort(mode)}
              >
                {uiT(mode === 'count' ? 'trailsPage.crossByCount' : 'trailsPage.crossByName', locale)}
              </button>
            ))}
          </div>
        </div>

        <div className="trails-cross__wrap">
          <table
            className="trails-cross__table"
            onMouseLeave={() => {
              setHoverTrail('');
              setHoverWorld('');
            }}
          >
            <thead>
              <tr onMouseEnter={() => setHoverWorld('')}>
                <td />
                {crossTrails.map(({ tr, start }) => (
                  <th
                    key={tr.id}
                    scope="col"
                    className={`trails-cross__trail${hoverTrail === tr.id ? ' is-hover' : ''}${start ? ' is-group-start' : ''}`}
                    onMouseEnter={() => setHoverTrail(tr.id)}
                  >
                    <a href={withBase(base, `/putovani/${tr.slug}/`)}>
                      <span>{uiT(tr.nameKey, locale)}</span>
                    </a>
                  </th>
                ))}
                <td />
              </tr>
            </thead>
            <tbody>
              {gridWorlds.map((id) => {
                const w = byId.get(id);
                return (
                  <tr
                    key={id}
                    className={[id === world ? 'is-pick' : '', hoverWorld === id ? 'is-hover' : ''].filter(Boolean).join(' ') || undefined}
                    onMouseEnter={() => setHoverWorld(id)}
                  >
                    <th scope="row" className="trails-cross__world">
                      <button
                        type="button"
                        title={uiT('trailsPage.pickWorld', locale)}
                        aria-pressed={id === world}
                        onClick={() => pickAndShow(id)}
                      >
                        {title(id)}
                      </button>
                    </th>
                    {crossTrails.map(({ tr, start }) => {
                      const has = tr.members.includes(id);
                      return (
                        <td
                          key={tr.id}
                          className={`trails-cross__cell${hoverTrail === tr.id ? ' is-hover' : ''}${start ? ' is-group-start' : ''}`}
                          onMouseEnter={() => setHoverTrail(tr.id)}
                        >
                          {has ? (
                            <span
                              className="trails-cross__dot"
                              style={w ? hue(w.accent) : undefined}
                              title={`${title(id)} · ${uiT(tr.nameKey, locale)}`}
                            />
                          ) : null}
                        </td>
                      );
                    })}
                    <td className={`trails-cross__count${(counts.get(id) ?? 0) >= 4 ? ' is-hub' : ''}`}>{counts.get(id)}</td>
                  </tr>
                );
              })}
            </tbody>
            {/* Názvy putování i pod mřížkou: s přibývajícími světy se horní řádek vzdaluje. */}
            <tfoot>
              <tr onMouseEnter={() => setHoverWorld('')}>
                <td />
                {crossTrails.map(({ tr, start }) => (
                  <td
                    key={tr.id}
                    aria-hidden="true"
                    className={`trails-cross__trail trails-cross__trail--foot${hoverTrail === tr.id ? ' is-hover' : ''}${start ? ' is-group-start' : ''}`}
                    onMouseEnter={() => setHoverTrail(tr.id)}
                  >
                    <a href={withBase(base, `/putovani/${tr.slug}/`)} tabIndex={-1} aria-hidden="true">
                      <span>{uiT(tr.nameKey, locale)}</span>
                    </a>
                  </td>
                ))}
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        <ol className="trails-cross__list">
          {crossWorlds.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => pickAndShow(id)} aria-pressed={id === world}>
                {title(id)}
              </button>
              <span>{trailsCount(counts.get(id) ?? 0, locale)}</span>
            </li>
          ))}
        </ol>
        {crossAll || counts.size <= 12 ? null : (
          <button type="button" className="trails-cross__all" onClick={() => setCrossAll(true)}>
            <span className="trails-cross__plus" aria-hidden="true" />
            {uiT('trailsPage.crossAll', locale).replace('{n}', String(counts.size))}
          </button>
        )}
      </section>
    </div>
  );
}

import { useState, type CSSProperties } from 'react';
import { joinList } from '../../lib/list-join';
import type { LocalizedString } from '../../schemas/world';
import { countWord, t, uiT, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import type { AxisSpread } from '../../lib/chapter-portrait';
import type { ThemeChapter, ThemeFacts, ThemeJourney, ThemeLink, ThemeMeetRow, ThemeSeaData, ThemeWorld } from '../../lib/theme-pages';
import { zPrep } from '../triads/insight';
import { THEMES_PATH } from '../../lib/themes';
import AtlasProfile from '../discovery/AtlasProfile';
import { AXIS_KEYS } from '../../lib/axes';
import type { TrailImage } from '../../lib/trail-images';
import ThemeSea from './ThemeSea';
import '../../styles/chapter.css';
import '../../styles/themes.css';

type Props = {
  base: string;
  /** `intro` = výklad tématu pod otázkou (2026-12-12, rozbor Témat T1; autorský text, majitel může upravit) */
  theme: ThemeLink & { question: LocalizedString; intro?: LocalizedString };
  worlds: ThemeWorld[];
  chapters: ThemeChapter[];
  /** výřez Moře světů s proudem tématu (od 2026-12-09; oblohu majitel 2026-12-12 zrušil) */
  sea: ThemeSeaData;
  spread: AxisSpread | null;
  atlasMean: Record<string, number>;
  journeys: ThemeJourney[];
  /** deska Podoba tématu: věty z dat (2026-12-12, rozbor Témat T2) */
  facts: ThemeFacts;
  /** Potkává se s: nad očekávání a míjení (T5) */
  meet: { together: ThemeMeetRow[]; apart: ThemeLink[] };
  /** předchozí a další téma v pořadí rejstříku (řádek Dál v atlasu) */
  prev: ThemeLink;
  next: ThemeLink;
};

/** Viněta nebo náhled kresby přes masku podle tuše (jako kresby v atlasu a Galerii triád). */
function ArtImage({ image }: { image: TrailImage }) {
  return (
    <img
      src={image.src}
      alt=""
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
  );
}

/** Putování, která se ukážou hned; ostatní pod „Další putování (N)“ (2026-12-12, rozbor Témat T4). */
const JOURNEYS_FIRST = 3;

export const hueVars = (accent: { light: string; dark: string }) =>
  ({ '--th-hue-l': accent.light, '--th-hue-d': accent.dark }) as CSSProperties;

export default function ThemePage({ base, theme, worlds, chapters, sea, spread, atlasMean, journeys, facts, meet, prev, next }: Props) {
  const locale = useLocale();
  // Najetí na svět nebo archetyp rozsvítí jeho ostrovy na Moři v hlavičce (dřív hvězdy na obloze).
  const [active, setActive] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState<string | null>(null);
  const [allJourneys, setAllJourneys] = useState(false);
  const chapterShort = (id: string) => t(chapters.find((c) => c.id === id)?.short ?? { cs: id, en: id }, locale);
  const present = chapters.filter((c) => worlds.some((w) => w.chapterId === c.id));
  const zz = (n: number) => (locale === 'cs' ? zPrep(n) : 'of');
  const fill = (key: string, vars: Record<string, string | number>) =>
    Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), uiT(key, locale));
  const num = (v: number) => (locale === 'cs' ? String(v).replace('.', ',') : String(v));
  const worldName = (id: string) => t(worlds.find((w) => w.id === id)?.title ?? { cs: id, en: id }, locale);
  const archLine = facts.home
    ? fill('themesPage.factsHome', { arch: chapterShort(facts.home.chapter), c: facts.home.c, z: zz(facts.home.n), n: facts.home.n })
    : facts.spread
      ? facts.spread.k === facts.spread.total
        ? uiT('themesPage.factsAll', locale)
        : fill('themesPage.factsSpread', { k: facts.spread.k, z: zz(facts.spread.total), total: facts.spread.total })
      : null;
  const coordLine = facts.coord
    ? fill('themesPage.factsCoord', { pole: t(facts.coord.pole, locale), m: num(facts.coord.mean), a: num(facts.coord.atlas) })
    : null;
  const overKey = { sin: 'themesPage.overSin', dilemma: 'themesPage.overDilemma', poetics: 'themesPage.overPoetics' } as const;
  const lit = new Set(
    active ? [active] : activeChapter ? worlds.filter((w) => w.chapterId === activeChapter).map((w) => w.id) : [],
  );

  const stats = [
    worldsCountLabel(worlds.length, locale),
    countWord(present.length, ['archetyp', 'archetypy', 'archetypů'], ['archetype', 'archetypes'], locale),
    journeys.length ? uiT('themesPage.journeysCount', locale).replace('{n}', String(journeys.length)) : null,
  ].filter(Boolean);

  return (
    <article className="th-page">
      <header className="page-band th-head">
        <div className="th-head__text">
          <p className="doc-kicker">
            <a href={withBase(base, THEMES_PATH)}>{uiT('themesPage.kicker', locale)}</a>
          </p>
          <h1 className="doc-title">{t(theme.label, locale)}</h1>
          <p className="th-head__question">{t(theme.question, locale)}</p>
          {theme.intro ? <p className="th-head__intro">{t(theme.intro, locale)}</p> : null}
          <p className="th-head__stats">{joinList(stats as string[], locale)}</p>
        </div>
        <ThemeSea
          sea={sea}
          base={base}
          locale={locale}
          label={locale === 'cs' ? `Moře světů: ostrovy s tématem ${t(theme.label, locale).toLowerCase()} a proud, který je spojuje` : `Sea of Worlds: islands sharing this theme and the current that joins them`}
          theme={{ slug: theme.slug, name: t(theme.label, locale) }}
          highlight={lit}
          onHover={setActive}
        />
      </header>

      {/* Podoba tématu jako deska hned pod hlavičkou: archetypy, souřadnice a věty z dat (2026-12-12, rozbor Témat T2;
          druhé kolo téhož dne: nadpis v desce, souřadnice čísly jako v atlasu, „víc než jinde“ s vinětami) */}
      <section className="th-section th-section--first th-shape th-data" aria-labelledby="th-shape">
        <div className="th-data__card">
          <h2 className="th-data__title" id="th-shape">
            {uiT('themesPage.shape', locale)}
          </h2>
          <div className="th-shape__grid">
            <div>
              <h3 className="th-sub">{uiT('themesPage.archetypes', locale)}</h3>
              {archLine ? <p className="th-data__line">{archLine}</p> : null}
              <ul className="th-arch">
                {chapters
                  .filter((c) => c.total > 0)
                  .map((c) => {
                    const n = worlds.filter((w) => w.chapterId === c.id).length;
                    return (
                      <li
                        key={c.id}
                        className={`th-arch__row${n ? '' : ' is-empty'}`}
                        style={hueVars(c.accent)}
                        onMouseEnter={() => n && setActiveChapter(c.id)}
                        onMouseLeave={() => setActiveChapter(null)}
                      >
                        <span className="th-arch__name">{t(c.short, locale)}</span>
                        <span
                          className="th-arch__cells"
                          role="img"
                          aria-label={uiT('themesPage.ofArchetype', locale).replace('{n}', String(n)).replace('{total}', String(c.total))}
                        >
                          {Array.from({ length: c.total }, (_, k) => (
                            <i key={k} className={k < n ? 'is-on' : undefined} />
                          ))}
                        </span>
                        <span className="th-arch__n" aria-hidden="true">
                          {n} / {c.total}
                        </span>
                      </li>
                    );
                  })}
              </ul>
            </div>
            {spread ? (
              <div>
                <h3 className="th-sub">
                  {uiT('themesPage.coordinates', locale)}
                  <a className="th-sub__help" href={withBase(base, '/notes/#stupnice')}>
                    {uiT('themesPage.coordinatesHelp', locale)}
                  </a>
                </h3>
                {coordLine ? <p className="th-data__line">{coordLine}</p> : null}
                <AtlasProfile
                  locale={locale}
                  pickLabel={uiT('themesPage.avgTheme', locale)}
                  means={{
                    pick: Object.fromEntries(AXIS_KEYS.map((k) => [k, spread[k].mean])) as Record<(typeof AXIS_KEYS)[number], number>,
                    atlas: atlasMean as Record<(typeof AXIS_KEYS)[number], number>,
                  }}
                />
              </div>
            ) : null}
          </div>
          {facts.over.length || facts.far ? (
            <div className="th-data__more">
              {facts.over.length ? <h3 className="th-sub">{uiT('themesPage.overTitle', locale)}</h3> : null}
              <ul className="th-tiles">
                {facts.over.map((o) => (
                  <li key={o.part}>
                    <a className="th-tile" href={withBase(base, o.href)}>
                      <span className="th-tile__art" aria-hidden="true">
                        {o.image ? <ArtImage image={o.image} /> : null}
                      </span>
                      <span className="th-tile__label">{uiT(overKey[o.part], locale)}</span>
                      <span className="th-tile__name">{t(o.label, locale)}</span>
                      <span className="th-tile__count">
                        {fill('themesPage.overCount', { c: o.c, z: zz(o.n), n: o.n })}
                        {o.ring ? ` · ${uiT('themesPage.ringWord', locale)} ${t(o.ring, locale)}` : ''}
                      </span>
                    </a>
                  </li>
                ))}
                {facts.far ? (
                  <li className="th-tiles__far">
                    <a className="th-tile th-tile--far" href={withBase(base, `/compare/?w=${facts.far.a},${facts.far.b}`)}>
                      <span className="th-tile__art th-tile__art--pair" aria-hidden="true">
                        {facts.far.imageA ? <ArtImage image={facts.far.imageA} /> : null}
                        <i>×</i>
                        {facts.far.imageB ? <ArtImage image={facts.far.imageB} /> : null}
                      </span>
                      <span className="th-tile__label">{uiT('themesPage.farTitle', locale)}</span>
                      <span className="th-tile__name">{joinList([worldName(facts.far.a), worldName(facts.far.b)], locale)}</span>
                      <span className="th-tile__count th-tile__go">{uiT('themesPage.farCompare', locale)}</span>
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* Světy po archetypech, hustěji a s kresbou (2026-12-12, rozbor Témat T3) */}
      <section className="th-section" aria-labelledby="th-worlds">
        <h2 className="th-section__title th-band" id="th-worlds">
          {uiT('themesPage.worlds', locale)}
          <span className="th-band__sub">{worldsCountLabel(worlds.length, locale)}</span>
        </h2>
        {present.map((c) => {
          const group = worlds.filter((w) => w.chapterId === c.id);
          return (
            <div key={c.id} className="th-group" style={hueVars(c.accent)}>
              <h3 className="th-group__head">
                <span className="th-group__name">{t(c.short, locale)}</span>
                <span className="th-group__n">{fill('themesPage.groupCount', { c: group.length, z: zz(c.total), n: c.total })}</span>
              </h3>
              <ul className="th-rows">
                {group.map((w) => {
                  const href = withBase(base, `/worlds/${w.id}/`);
                  return (
                    <li
                      key={w.id}
                      className={`th-row${w.image ? ' has-image' : ''}${active === w.id ? ' is-on' : ''}`}
                      style={hueVars(w.accent)}
                      onMouseEnter={() => setActive(w.id)}
                      onMouseLeave={() => setActive(null)}
                    >
                      {w.image ? (
                        <a className="th-row__art" href={href} tabIndex={-1} aria-hidden="true">
                          <img
                            src={w.image.src}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className={w.image.ink ? 'has-ink' : undefined}
                            style={
                              {
                                '--pv-mask': `url("${w.image.mask}")`,
                                ...(w.image.ink
                                  ? { '--pv-mask-ink': `url("${w.image.ink}")`, '--pv-mask-ink-light': `url("${w.image.inkLight ?? w.image.ink}")` }
                                  : {}),
                              } as CSSProperties
                            }
                          />
                        </a>
                      ) : null}
                      <div className="th-row__body">
                        <p className="th-row__name">
                          <a href={href} onFocus={() => setActive(w.id)} onBlur={() => setActive(null)}>
                            {t(w.title, locale)}
                          </a>
                        </p>
                        <p className="th-row__genre">{t(w.genre, locale)}</p>
                        <p className="th-row__core">{t(w.core, locale)}</p>
                        {w.journey ? (
                          <p className="th-row__journey">
                            {uiT('themesPage.inJourney', locale)}{' '}
                            <a href={withBase(base, `/putovani/${w.journey.slug}/`)}>{uiT(w.journey.nameKey, locale)}</a>
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
        {/* tónová křivka kreseb ve světlém motivu jako v atlasu: krémový papír do bílé, po multiply splyne s papírem */}
        <svg className="th-tone" aria-hidden="true" focusable="false">
          <filter id="th-image-tone" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
              <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
              <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
            </feComponentTransfer>
          </filter>
        </svg>
      </section>

      {journeys.length ? (
        <section className="th-section" aria-labelledby="th-journeys">
          <h2 className="th-section__title th-band" id="th-journeys">
            {uiT('themesPage.journeys', locale)}
            <span className="th-band__sub">{uiT('themesPage.journeysCount', locale).replace('{n}', String(journeys.length))}</span>
          </h2>
          <ul className="th-journeys">
            {(allJourneys ? journeys : journeys.slice(0, JOURNEYS_FIRST)).map((j) => {
              const href = withBase(base, `/putovani/${j.slug}/`);
              return (
                <li key={j.id} className={`th-journey${j.image ? ' has-image' : ''}`}>
                  {j.image ? (
                    <a className="th-journey__img" href={href} tabIndex={-1} aria-hidden="true">
                      <img
                        src={j.image.src}
                        alt=""
                        loading="lazy"
                        className={j.image.ink ? 'has-ink' : undefined}
                        style={
                          {
                            '--pv-mask': `url("${j.image.mask}")`,
                            ...(j.image.ink
                              ? {
                                  '--pv-mask-ink': `url("${j.image.ink}")`,
                                  '--pv-mask-ink-light': `url("${j.image.inkLight ?? j.image.ink.replace(/\.png$/, '-light.png')}")`,
                                }
                              : {}),
                          } as CSSProperties
                        }
                      />
                    </a>
                  ) : null}
                  <div className="th-journey__body">
                    <h3 className="th-journey__name">
                      <a href={href}>{uiT(j.nameKey, locale)}</a>
                    </h3>
                    <p className="th-journey__q">{locale === 'cs' && j.tagline ? j.tagline : uiT(j.descKey, locale)}</p>
                    <ol className="th-route">
                      {j.members.map((m) => (
                        <li key={m.id} style={hueVars(m.accent)} className={worlds.some((w) => w.id === m.id) ? 'is-own' : undefined}>
                          <a href={withBase(base, `/worlds/${m.id}/`)}>{t(m.title, locale)}</a>
                        </li>
                      ))}
                    </ol>
                    {j.minutes ? (
                      <p className="th-journey__min">{uiT('themesPage.essay', locale).replace('{n}', String(j.minutes))}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
          {!allJourneys && journeys.length > JOURNEYS_FIRST ? (
            <button type="button" className="th-journeys__more" onClick={() => setAllJourneys(true)}>
              <span className="th-journeys__plus" aria-hidden="true" />
              {uiT('themesPage.moreJourneys', locale).replace('{n}', String(journeys.length - JOURNEYS_FIRST))}
            </button>
          ) : null}
        </section>
      ) : null}

      {meet.together.length || meet.apart.length ? (
        <section className="th-section" aria-labelledby="th-neighbours">
          <h2 className="th-section__title th-band" id="th-neighbours">
            {uiT('themesPage.neighbours', locale)}
          </h2>
          {/* T5, druhá podoba (2026-12-12, majitel): témata, jejichž světy nesou i toto téma; čtverečky = světy toho
              tématu, plné = společné, řazeno podle toho, jak velká část jich je společná */}
          {meet.together.length ? (
            <table className="th-meetlist">
              <thead>
                <tr>
                  <th scope="col">{uiT('themesPage.colTheme', locale)}</th>
                  <th scope="col" colSpan={2}>
                    {uiT('themesPage.colShared', locale)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {meet.together.map((m) => (
                  <tr key={m.slug}>
                    <th scope="row">
                      <a href={withBase(base, `${THEMES_PATH}${m.page}/`)}>{t(m.label, locale)}</a>
                    </th>
                    <td>
                      <span className="th-meetlist__cells">
                      {m.worlds.map((w) => (
                        <i
                          key={w.id}
                          className={w.shared ? 'is-on' : undefined}
                          style={hueVars(w.accent)}
                          data-name={t(w.title, locale)}
                          aria-hidden="true"
                        />
                      ))}
                      </span>
                    </td>
                    <td className="th-meetlist__n">
                      {m.n} <span>{locale === 'cs' ? zPrep(m.worlds.length) : 'of'}</span> {m.worlds.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
          {meet.apart.length ? (
            <p className="th-apart">
              <span className="th-apart__label">{uiT('themesPage.apartLabel', locale)}</span>{' '}
              {meet.apart.map((m, k) => (
                <span key={m.slug}>
                  {k ? (k === meet.apart.length - 1 && locale === 'cs' ? ' a ' : ', ') : ''}
                  <a href={withBase(base, `${THEMES_PATH}${m.page}/`)}>{t(m.label, locale)}</a>
                </span>
              ))}
            </p>
          ) : null}
        </section>
      ) : null}

      {/* Dál v atlasu jako na konci Galerie triád (2026-12-12, rozbor Témat T7) */}
      <nav className="th-end" aria-labelledby="th-end-h">
        <p className="th-end__label" id="th-end-h">
          {uiT('themesPage.more', locale)}
        </p>
        <ul>
          <li>
            <a href={withBase(base, `/more-svetu/?pohled=proudy&jen=${theme.slug}`)}>
              {uiT('themesPage.seaCurrent', locale)} <span aria-hidden="true">→</span>
            </a>
          </li>
          <li>
            <a href={withBase(base, `/atlas/?theme=${theme.slug}`)}>{uiT('themesPage.inAtlas', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, THEMES_PATH)}>{uiT('themesPage.all', locale)}</a>
          </li>
        </ul>
        <p className="th-end__steps">
          <a href={withBase(base, `${THEMES_PATH}${prev.page}/`)} rel="prev">
            <span aria-hidden="true">‹ </span>
            {uiT('themesPage.prevTheme', locale).replace('{t}', t(prev.label, locale))}
          </a>
          <a href={withBase(base, `${THEMES_PATH}${next.page}/`)} rel="next">
            {uiT('themesPage.nextTheme', locale).replace('{t}', t(next.label, locale))}
            <span aria-hidden="true"> ›</span>
          </a>
        </p>
      </nav>
    </article>
  );
}

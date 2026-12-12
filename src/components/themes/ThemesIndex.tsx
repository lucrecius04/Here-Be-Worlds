import { useMemo, useState } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { countWord, t, uiT, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { THEMES_PATH, meetExpected, meetScore } from '../../lib/themes';
import MeetMark from './MeetMark';
import type { ThemeLink, ThemeSeaData, ThemesSeaData } from '../../lib/theme-pages';
import { hueVars } from './ThemePage';
import ThemeSea from './ThemeSea';
import '../../styles/themes.css';

type Accent = { light: string; dark: string };
type IndexTheme = ThemeLink & {
  question: LocalizedString;
  worlds: Array<{ id: string; title: LocalizedString; accent: Accent; chapterId: string }>;
  journeys: number;
};

type Pair = { a: ThemeLink; b: ThemeLink; n: number };
type Props = {
  base: string;
  themes: IndexTheme[];
  matrix: number[][];
  sea: ThemesSeaData;
  /** počet světů každého tématu (pořadí jako `themes`) a všech světů: z nich se počítá, kolik setkání by bylo náhodou */
  counts: number[];
  total: number;
  together: Array<Pair & { worlds: LocalizedString[] }>;
  apart: Pair[];
  never: number;
};

const NO_HOVER = () => {};

export default function ThemesIndex({ base, themes, matrix, sea, counts, total, together, apart, never }: Props) {
  const locale = useLocale();
  // téma pod kurzorem: v seznamu i na Moři v hlavičce (2026-12-12, rozbor Témat R2)
  const [active, setActive] = useState<string | null>(null);
  const activeTheme = active ? themes.find((th) => th.slug === active) ?? null : null;
  const traces = useMemo(
    () =>
      themes.map((th) => ({
        slug: th.slug,
        href: withBase(base, `${THEMES_PATH}${th.page}/`),
        name: t(th.label, locale),
        legs: sea.currents[th.slug]?.current ?? [],
      })),
    [themes, sea, base, locale],
  );
  const view: ThemeSeaData = useMemo(() => {
    const cur = active ? sea.currents[active] : null;
    const ids = new Set(cur?.ids ?? []);
    return {
      view: sea.view,
      islands: sea.islands.map((i) => (ids.has(i.id) ? { ...i, lit: true } : i)),
      current: cur?.current ?? [],
      labelLeg: cur?.labelLeg ?? -1,
      regions: sea.regions,
    };
  }, [sea, active]);
  const empty = useMemo(() => new Set<string>(), []);
  const [sort, setSort] = useState<'alpha' | 'count'>('alpha');
  const [cell, setCell] = useState<[number, number] | null>(null);

  const ordered = useMemo(() => {
    const list = themes.map((th, i) => ({ th, i }));
    return sort === 'count'
      ? list.sort((a, b) => b.th.worlds.length - a.th.worlds.length || t(a.th.label, locale).localeCompare(t(b.th.label, locale), locale))
      : list.sort((a, b) => t(a.th.label, locale).localeCompare(t(b.th.label, locale), locale));
  }, [themes, sort, locale]);

  const href = (th: ThemeLink) => withBase(base, `${THEMES_PATH}${th.page}/`);
  const num = (v: number) => (locale === 'cs' ? String(v).replace('.', ',') : String(v));
  const shared = (n: number) => countWord(n, ['společný svět', 'společné světy', 'společných světů'], ['shared world', 'shared worlds'], locale);
  const pairLabel = (a: number, b: number) =>
    uiT('themesPage.meetPair', locale)
      .replace('{a}', t(themes[a].label, locale))
      .replace('{b}', t(themes[b].label, locale))
      .replace('{count}', shared(matrix[a][b]))
      .replace('{e}', num(Math.round(meetExpected(counts[a], counts[b], total) * 10) / 10));

  return (
    <div className="th-page th-index">
      <header className="page-band th-head th-head--index">
        <div className="th-head__text">
          <h1 className="doc-title">{uiT('themesPage.title', locale)}</h1>
          <p className="th-head__lead">{uiT('themesPage.lead', locale)}</p>
        </div>
        <ThemeSea
          sea={view}
          base={base}
          locale={locale}
          label={uiT('themesPage.seaAll', locale)}
          theme={{ slug: activeTheme?.slug ?? 'vse', name: activeTheme ? t(activeTheme.label, locale) : '' }}
          highlight={empty}
          onHover={NO_HOVER}
          traces={traces}
          activeTrace={active}
          onTrace={setActive}
          go={{ href: withBase(base, '/more-svetu/?pohled=proudy'), label: uiT('themesPage.seaGo', locale) }}
        />
      </header>

      <div className="th-sort" role="group" aria-label={uiT('themesPage.sort', locale)}>
        <span className="th-sort__label" aria-hidden="true">
          {uiT('themesPage.sort', locale)}
        </span>
        {(['alpha', 'count'] as const).map((key) => (
          <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
            {uiT(key === 'alpha' ? 'themesPage.sortAlpha' : 'themesPage.sortCount', locale)}
          </button>
        ))}
      </div>

      <ul className="th-register">
        {ordered.map(({ th }) => (
          <li
            key={th.slug}
            className={`th-entry${active === th.slug ? ' is-on' : ''}`}
            onMouseEnter={() => setActive(th.slug)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(th.slug)}
            onBlur={() => setActive(null)}
          >
            <h2 className="th-entry__name">
              <a href={href(th)}>{t(th.label, locale)}</a>
            </h2>
            <p className="th-entry__q">{t(th.question, locale)}</p>
            {/* čtverečky světů po archetypech s mezerou mezi skupinami, jméno světa při najetí (2026-12-12, rozbor Témat R3) */}
            <p className="th-entry__print">
              {th.worlds.map((w, k) => (
                <span
                  key={w.id}
                  className={`th-dot${k > 0 && th.worlds[k - 1].chapterId !== w.chapterId ? ' is-group' : ''}`}
                  style={hueVars(w.accent)}
                  data-name={t(w.title, locale)}
                  aria-label={t(w.title, locale)}
                  role="img"
                />
              ))}
            </p>
            <p className="th-entry__meta">
              {worldsCountLabel(th.worlds.length, locale)}
              {th.journeys ? ` · ${uiT('themesPage.journeysCount', locale).replace('{n}', String(th.journeys))}` : ''}
            </p>
          </li>
        ))}
      </ul>

      <section className="th-section th-matrix" aria-labelledby="th-matrix">
        <h2 className="th-section__title" id="th-matrix">
          {uiT('themesPage.matrixTitle', locale)}
        </h2>
        {/* R4 (2026-12-12): značka podle toho, jak moc se dvojice potkává častěji nebo vzácněji, než by odpovídalo velikosti obou témat */}
        <p className="th-matrix__info" aria-live="polite">
          {cell ? (
            pairLabel(cell[0], cell[1])
          ) : (
            <span className="th-matrix__legend">
              <span>
                <MeetMark n={3} score={2.5} size={18} /> {uiT('themesPage.meetLegendMore', locale)}
              </span>
              <span>
                <MeetMark n={1} score={0.4} size={18} /> {uiT('themesPage.meetLegendLess', locale)}
              </span>
              <span>
                <i className="th-matrix__hatch" aria-hidden="true" /> {uiT('themesPage.meetLegendNever', locale)}
              </span>
            </span>
          )}
        </p>
        <div className="th-matrix__layout">
        <div className="th-matrix__wrap">
          <table className={`th-matrix__table${cell ? ' has-focus' : ''}`} onMouseLeave={() => setCell(null)}>
            <caption className="visually-hidden">{uiT('themesPage.matrixCaption', locale)}</caption>
            <thead>
              <tr>
                <td />
                {themes.slice(0, -1).map((th, j) => (
                  <th
                    key={th.slug}
                    scope="col"
                    className={`th-matrix__col${cell && (cell[1] === j || cell[0] === j) ? ' is-on' : ''}`}
                  >
                    <span>{t(th.label, locale)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {themes.map((th, i) => (i === 0 ? null : (
                <tr key={th.slug}>
                  <th scope="row" className={`th-matrix__row${cell && (cell[0] === i || cell[1] === i) ? ' is-on' : ''}`}>
                    <a href={href(th)}>{t(th.label, locale)}</a>
                  </th>
                  {themes.slice(0, -1).map((other, j) => {
                    if (j >= i) return <td key={other.slug} className="th-matrix__void" aria-hidden="true" />;
                    const n = matrix[i][j];
                    const on = cell && cell[0] === i && cell[1] === j;
                    return (
                      <td
                        key={other.slug}
                        className={`th-matrix__cell${on ? ' is-on' : ''}${n ? '' : ' is-zero'}`}
                        onMouseEnter={() => setCell([i, j])}
                        title={pairLabel(i, j)}
                      >
                        {n ? <MeetMark n={n} score={meetScore(n, counts[i], counts[j], total)} size={26} /> : null}
                        <span className="visually-hidden">{pairLabel(i, j)}</span>
                      </td>
                    );
                  })}
                </tr>
              )))}
            </tbody>
          </table>
        </div>
        <aside className="th-pairs">
          {together.length ? (
            <div>
              <h3 className="th-sub">{uiT('themesPage.togetherTitle', locale)}</h3>
              <ul>
                {together.map((p) => (
                  <li key={`${p.a.slug}-${p.b.slug}`}>
                    <p className="th-pairs__names">
                      <a href={href(p.a)}>{t(p.a.label, locale)}</a> × <a href={href(p.b)}>{t(p.b.label, locale)}</a>
                    </p>
                    <p className="th-pairs__worlds">
                      {shared(p.n)}: {p.worlds.map((w) => t(w, locale)).join(', ')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {apart.length ? (
            <div>
              <h3 className="th-sub">{uiT('themesPage.apartTitle', locale)}</h3>
              <ul>
                {apart.map((p) => (
                  <li key={`${p.a.slug}-${p.b.slug}`}>
                    <p className="th-pairs__names">
                      <a href={href(p.a)}>{t(p.a.label, locale)}</a> × <a href={href(p.b)}>{t(p.b.label, locale)}</a>
                    </p>
                    <p className="th-pairs__worlds">{uiT(p.n ? 'themesPage.apartOne' : 'themesPage.apartNone', locale)}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {never ? (
            <p className="th-pairs__never">
              {countWord(never, ['dvojice témat se nepotká', 'dvojice témat se nepotkají', 'dvojic témat se nepotká'], ['pair of themes never meets', 'pairs of themes never meet'], locale)}{' '}
              {locale === 'cs' ? 'v žádném světě.' : 'in any world.'}
            </p>
          ) : null}
        </aside>
        </div>
      </section>
    </div>
  );
}

import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { countWord, t, uiT, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { THEMES_PATH } from '../../lib/themes';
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
  together: Array<Pair & { worlds: LocalizedString[] }>;
  apart: Pair[];
  never: number;
};

const NO_HOVER = () => {};
const fx = (v: number) => Math.round(v * 10) / 10;

/** Hladká křivka bodů proudu (Catmull-Rom), stejná jako na Moři v hlavičce. */
function smoothD(pts: Array<[number, number]>): string {
  if (pts.length < 2) return '';
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += `C${fx(p1[0] + (p2[0] - p0[0]) / 6)} ${fx(p1[1] + (p2[1] - p0[1]) / 6)} ${fx(p2[0] - (p3[0] - p1[0]) / 6)} ${fx(p2[1] - (p3[1] - p1[1]) / 6)} ${fx(p2[0])} ${fx(p2[1])}`;
  }
  return d;
}

/**
 * Malé Moře u každého tématu v rejstříku (2026-12-12, majitel: stránka jednolitá): všechny ostrovy jako tečky,
 * ostrovy s tématem v barvě archetypu a jejich proud. Stejný jazyk jako hlavička: svět je ostrov, téma proud.
 */
function MiniSea({ sea, slug }: { sea: ThemesSeaData; slug: string }) {
  const cur = sea.currents[slug];
  const ids = new Set(cur?.ids ?? []);
  const [vx, vy, vw, vh] = sea.view;
  return (
    <svg className="th-mini" viewBox={`${vx} ${vy} ${vw} ${vh}`} aria-hidden="true" focusable="false">
      {sea.islands
        .filter((i) => !ids.has(i.id))
        .map((i) => (
          <circle key={i.id} cx={i.x} cy={i.y} r={Math.max(9, i.r * 0.75)} className="th-mini__off" />
        ))}
      <path d={(cur?.current ?? []).map((leg) => smoothD(leg)).join('')} className="th-mini__flow" />
      {sea.islands
        .filter((i) => ids.has(i.id))
        .map((i) => (
          <circle key={i.id} cx={i.x} cy={i.y} r={Math.max(13, i.r * 0.9)} className="th-mini__on" style={hueVars(i.accent)} />
        ))}
    </svg>
  );
}

export default function ThemesIndex({ base, themes, matrix, sea, together, apart, never }: Props) {
  const locale = useLocale();
  // téma pod kurzorem: v seznamu i na Moři v hlavičce (2026-12-12, rozbor Témat R2)
  const [active, setActive] = useState<string | null>(null);
  // ostrov, na který čtenář klikl: nabídka jeho témat (2026-12-12, majitel)
  const [picked, setPicked] = useState<string | null>(null);
  const activeTheme = active ? (themes.find((th) => th.slug === active) ?? null) : null;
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

  // nabídka ostrova: Esc a klik mimo ji zavřou
  useEffect(() => {
    if (!picked) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPicked(null);
    };
    const click = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.th-pop, .th-sea__hits')) setPicked(null);
    };
    document.addEventListener('keydown', key);
    document.addEventListener('click', click);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('click', click);
    };
  }, [picked]);

  const ordered = useMemo(() => {
    const list = themes.map((th, i) => ({ th, i }));
    return sort === 'count'
      ? list.sort((a, b) => b.th.worlds.length - a.th.worlds.length || t(a.th.label, locale).localeCompare(t(b.th.label, locale), locale))
      : list.sort((a, b) => t(a.th.label, locale).localeCompare(t(b.th.label, locale), locale));
  }, [themes, sort, locale]);

  const href = (th: ThemeLink) => withBase(base, `${THEMES_PATH}${th.page}/`);
  const shared = (n: number) => countWord(n, ['společný svět', 'společné světy', 'společných světů'], ['shared world', 'shared worlds'], locale);

  // společné světy dvojice témat (z rejstříku, bez dalších dat) a jak moc se témata překrývají
  const both = (a: number, b: number) => {
    const ids = new Set(themes[b].worlds.map((w) => w.id));
    return themes[a].worlds.filter((w) => ids.has(w.id));
  };
  const overlap = (a: number, b: number) => {
    const n = matrix[a][b];
    return n / (themes[a].worlds.length + themes[b].worlds.length - n);
  };
  const maxOverlap = useMemo(() => {
    let m = 0;
    for (let i = 0; i < themes.length; i += 1) for (let j = 0; j < i; j += 1) m = Math.max(m, overlap(i, j));
    return m || 1;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themes, matrix]);
  const pairText = (a: number, b: number) => {
    const list = both(a, b);
    const head = `${t(themes[a].label, locale)} × ${t(themes[b].label, locale)}: `;
    return list.length ? `${head}${shared(list.length)} (${list.map((w) => t(w.title, locale)).join(', ')})` : `${head}${uiT('themesPage.apartNone', locale)}`;
  };

  // nabídka ostrova: jméno, témata ostrova a odkaz na stránku světa
  const pickedIsle = picked ? sea.islands.find((i) => i.id === picked) : null;
  const pickedThemes = picked ? themes.filter((th) => th.worlds.some((w) => w.id === picked)) : [];
  const [vx, vy, vw, vh] = sea.view;
  const popover = pickedIsle ? (
    <div
      className={`th-pop${(pickedIsle.x - vx) / vw > 0.58 ? ' is-left' : ''}`}
      style={{ left: `${((pickedIsle.x - vx) / vw) * 100}%`, top: `${((pickedIsle.y - vy) / vh) * 100}%` } as CSSProperties}
      role="dialog"
      aria-label={t(pickedIsle.title, locale)}
    >
      <button type="button" className="th-pop__close" onClick={() => setPicked(null)} aria-label={locale === 'cs' ? 'Zavřít' : 'Close'}>
        ×
      </button>
      <p className="th-pop__name" style={hueVars(pickedIsle.accent)}>
        {t(pickedIsle.title, locale)}
      </p>
      <p className="th-pop__sub">
        {countWord(pickedThemes.length, ['téma ostrova', 'témata ostrova', 'témat ostrova'], ['theme of the island', 'themes of the island'], locale)}
      </p>
      <ul>
        {pickedThemes.map((th) => (
          <li key={th.slug}>
            <a
              href={href(th)}
              className={active === th.slug ? 'is-on' : undefined}
              onMouseEnter={() => setActive(th.slug)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(th.slug)}
              onBlur={() => setActive(null)}
            >
              {t(th.label, locale)}
            </a>
          </li>
        ))}
      </ul>
      <a className="th-pop__world" href={withBase(base, `/worlds/${pickedIsle.id}/`)}>
        {uiT('themesPage.worldPage', locale)}
      </a>
    </div>
  ) : null;

  return (
    <div className="th-page th-index">
      <header className="page-band th-head th-head--index">
        <div className="th-head__text">
          <h1 className="doc-title">{uiT('themesPage.title', locale)}</h1>
          <p className="th-head__lead">{uiT('themesPage.lead', locale)}</p>
          {/* levá strana hlavičky ukazuje téma, jehož proud právě svítí (2026-12-12, majitel: vlevo skoro nic) */}
          <div className={`th-focus${activeTheme ? ' is-on' : ''}`} aria-live="polite">
            {activeTheme ? (
              <>
                <p className="th-focus__name">
                  <a href={href(activeTheme)}>{t(activeTheme.label, locale)}</a>
                </p>
                <p className="th-focus__q">{t(activeTheme.question, locale)}</p>
                <p className="th-focus__meta">
                  {worldsCountLabel(activeTheme.worlds.length, locale)}
                  {activeTheme.journeys ? `, ${uiT('themesPage.journeysCount', locale).replace('{n}', String(activeTheme.journeys))}` : ''}
                </p>
              </>
            ) : (
              <p className="th-focus__idle">
                {countWord(themes.length, ['téma', 'témata', 'témat'], ['theme', 'themes'], locale)},{' '}
                {worldsCountLabel(sea.islands.length, locale)}
              </p>
            )}
          </div>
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
          onIsland={setPicked}
          picked={picked}
          overlay={popover}
          go={{ href: withBase(base, '/more-svetu/?pohled=proudy'), label: uiT('themesPage.seaGo', locale) }}
        />
      </header>

      <section className="th-section th-register-wrap" aria-labelledby="th-all">
        <h2 className="th-section__title th-band" id="th-all">
          {uiT('themesPage.allTitle', locale).replace('{n}', String(themes.length))}
          <span className="th-band__tools" role="group" aria-label={uiT('themesPage.sort', locale)}>
            <span className="th-sort__label" aria-hidden="true">
              {uiT('themesPage.sort', locale)}
            </span>
            {(['alpha', 'count'] as const).map((key) => (
              <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
                {uiT(key === 'alpha' ? 'themesPage.sortAlpha' : 'themesPage.sortCount', locale)}
              </button>
            ))}
          </span>
        </h2>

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
              <a className="th-entry__map" href={href(th)} tabIndex={-1} aria-hidden="true">
                <MiniSea sea={sea} slug={th.slug} />
              </a>
              <div className="th-entry__body">
                <h3 className="th-entry__name">
                  <a href={href(th)}>{t(th.label, locale)}</a>
                </h3>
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
                  {th.journeys ? `, ${uiT('themesPage.journeysCount', locale).replace('{n}', String(th.journeys))}` : ''}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Kde se témata potkávají, druhá podoba (2026-12-12, majitel: kruhy proti náhodě mátly): v políčku počet
          společných světů, tón podle toho, jak velkou část svých světů obě témata sdílejí; najetí vypíše světy */}
      <section className="th-section th-matrix" aria-labelledby="th-matrix">
        <h2 className="th-section__title th-band" id="th-matrix">
          {uiT('themesPage.matrixTitle', locale)}
        </h2>
        <div className="th-matrix__layout">
          <div>
            <p className="th-matrix__info" aria-live="polite">
              {cell ? (
                pairText(cell[0], cell[1])
              ) : (
                <span className="th-matrix__legend">
                  <span>
                    <i className="th-matrix__swatch" aria-hidden="true">
                      3
                    </i>
                    {uiT('themesPage.legendCount', locale)}
                  </span>
                  <span>
                    <i className="th-matrix__swatch is-weak" aria-hidden="true" />
                    <i className="th-matrix__swatch is-strong" aria-hidden="true" />
                    {uiT('themesPage.legendTone', locale)}
                  </span>
                  <span>
                    <i className="th-matrix__hatch" aria-hidden="true" /> {uiT('themesPage.apartNone', locale)}
                  </span>
                </span>
              )}
            </p>
            <div className="th-matrix__wrap">
              <table className={`th-matrix__table${cell ? ' has-focus' : ''}`} onMouseLeave={() => setCell(null)}>
                <caption className="visually-hidden">{uiT('themesPage.matrixCaption', locale)}</caption>
                <thead>
                  <tr>
                    <td />
                    {themes.slice(0, -1).map((th, j) => (
                      <th key={th.slug} scope="col" className={`th-matrix__col${cell && (cell[1] === j || cell[0] === j) ? ' is-on' : ''}`}>
                        <span>{t(th.label, locale)}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {themes.map((th, i) =>
                    i === 0 ? null : (
                      <tr key={th.slug}>
                        <th scope="row" className={`th-matrix__row${cell && (cell[0] === i || cell[1] === i) ? ' is-on' : ''}`}>
                          <a href={href(th)}>{t(th.label, locale)}</a>
                        </th>
                        {themes.slice(0, -1).map((other, j) => {
                          if (j >= i) return <td key={other.slug} className="th-matrix__void" aria-hidden="true" />;
                          const n = matrix[i][j];
                          const on = cell && cell[0] === i && cell[1] === j;
                          const tone = n ? Math.round(10 + 62 * (overlap(i, j) / maxOverlap)) : 0;
                          return (
                            <td
                              key={other.slug}
                              className={`th-matrix__cell${on ? ' is-on' : ''}${n ? '' : ' is-zero'}${tone > 46 ? ' is-deep' : ''}`}
                              style={n ? ({ '--tone': `${tone}%` } as CSSProperties) : undefined}
                              onMouseEnter={() => setCell([i, j])}
                            >
                              {n ? <span aria-hidden="true">{n}</span> : null}
                              <span className="visually-hidden">{pairText(i, j)}</span>
                            </td>
                          );
                        })}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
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

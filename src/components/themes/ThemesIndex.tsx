import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import type { LocalizedString } from '../../schemas/world';
import { countWord, t, uiT, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { THEMES_PATH } from '../../lib/themes';
import { featuredWorldIndex } from '../../lib/calendar';
import type { ThemeLink } from '../../lib/theme-pages';
import { hueVars } from './ThemePage';
import '../../styles/themes.css';

type Accent = { light: string; dark: string };
type IndexTheme = ThemeLink & {
  question: LocalizedString;
  intro?: LocalizedString;
  worlds: Array<{ id: string; title: LocalizedString; accent: Accent; chapterId: string }>;
  journeys: number;
};

type Pair = { a: ThemeLink; b: ThemeLink; n: number };
type Props = {
  base: string;
  themes: IndexTheme[];
  matrix: number[][];
  together: Array<Pair & { worlds: LocalizedString[] }>;
  chapters: Array<{ id: string; short: LocalizedString; accent: Accent }>;
  /** Téma dne v den sestavení (pořadí v rejstříku); prohlížeč přepočítá dnešek */
  dayIndex: number;
};

export default function ThemesIndex({ base, themes, matrix, together, chapters, dayIndex }: Props) {
  const locale = useLocale();
  const [sort, setSort] = useState<'alpha' | 'count'>('alpha');
  // políčko mřížky pod kurzorem (řádek, sloupec; řádek je vždy větší index)
  const [hoverCell, setCell] = useState<[number, number] | null>(null);
  // klik na políčko výpis zastaví, dokud čtenář neklikne jinam nebo nestiskne Esc (revize Témat 2026-12-12)
  const [pinned, setPinned] = useState<[number, number] | null>(null);
  const cell = hoverCell ?? pinned;
  const matrixRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pinned) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPinned(null);
    const onDown = (e: PointerEvent) => {
      if (!matrixRef.current?.contains(e.target as Node)) setPinned(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [pinned]);
  const [dayIdx, setDayIdx] = useState(dayIndex);
  // výška záhlaví sloupců mřížky: o tolik je legenda vpravo odsazená, aby začínala u prvního řádku
  const tableRef = useRef<HTMLTableElement>(null);
  const [headH, setHeadH] = useState(0);
  useEffect(() => {
    const head = tableRef.current?.tHead;
    if (!head) return;
    const measure = () => setHeadH(head.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(head);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);
  useEffect(() => setDayIdx(featuredWorldIndex(themes.length)), [themes.length]);
  const day = themes[dayIdx % Math.max(themes.length, 1)];

  const ordered = useMemo(() => {
    const list = themes.map((th, i) => ({ th, i }));
    return sort === 'count'
      ? list.sort((a, b) => b.th.worlds.length - a.th.worlds.length || t(a.th.label, locale).localeCompare(t(b.th.label, locale), locale))
      : list.sort((a, b) => t(a.th.label, locale).localeCompare(t(b.th.label, locale), locale));
  }, [themes, sort, locale]);

  const href = (th: ThemeLink) => withBase(base, `${THEMES_PATH}${th.page}/`);
  const shared = (n: number) => countWord(n, ['společný svět', 'společné světy', 'společných světů'], ['shared world', 'shared worlds'], locale);
  const indexOf = (slug: string) => themes.findIndex((th) => th.slug === slug);
  const cellOf = (a: string, b: string): [number, number] => {
    const i = indexOf(a);
    const j = indexOf(b);
    return i > j ? [i, j] : [j, i];
  };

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
  const toneOf = (a: number, b: number) => (matrix[a][b] ? Math.round(10 + 54 * (overlap(a, b) / maxOverlap)) : 0);
  const isOn = (a: string, b: string) => {
    if (!cell) return false;
    const [i, j] = cellOf(a, b);
    return cell[0] === i && cell[1] === j;
  };
  const pairHover = (a: string, b: string) => ({
    onMouseEnter: () => setCell(cellOf(a, b)),
    onMouseLeave: () => setCell(null),
  });

  // výpis dvojice vedle mřížky: obě témata, počet společných světů a jejich jména (2026-12-12, majitel: dřív v řádku nad mřížkou)
  const detail = cell
    ? (() => {
        const [a, b] = cell;
        const list = both(a, b);
        return (
          <div className={`th-pair${!hoverCell && pinned ? ' is-pinned' : ''}`} style={{ '--tone': `${toneOf(a, b)}%` } as CSSProperties}>
            {!hoverCell && pinned ? (
              <button type="button" className="th-pair__close" onClick={() => setPinned(null)} aria-label={uiT('themesPage.unpin', locale)}>
                ×
              </button>
            ) : null}
            <p className="th-pair__names">
              <a href={href(themes[a])}>{t(themes[a].label, locale)}</a>
              <span aria-hidden="true"> × </span>
              <a href={href(themes[b])}>{t(themes[b].label, locale)}</a>
            </p>
            <p className="th-pair__count">
              <span className={`th-pair__n${list.length ? '' : ' is-zero'}`}>{list.length || ''}</span>
              {list.length ? shared(list.length) : uiT('themesPage.apartNone', locale)}
            </p>
            <p className="th-pair__sizes">
              {t(themes[a].label, locale)}: {worldsCountLabel(themes[a].worlds.length, locale)}
              <br />
              {t(themes[b].label, locale)}: {worldsCountLabel(themes[b].worlds.length, locale)}
            </p>
            {list.length ? (
              <ul className="th-pair__worlds">
                {list.map((w) => (
                  <li key={w.id} style={hueVars(w.accent)}>
                    {t(w.title, locale)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })()
    : null;

  return (
    <div className="th-page th-index">
      {/* hlavička bez Moře (2026-12-12, majitel: mapa tu neseděla): vlevo nadpis, úvod a cesta k proudům na Moři,
          vpravo Téma dne jako Nástroj dne v Poetice světů */}
      <header className="page-band th-head th-head--index is-night">
        <div className="th-head__text">
          <h1 className="doc-title">{uiT('themesPage.title', locale)}</h1>
          <p className="th-head__lead">{uiT('themesPage.lead', locale)}</p>
          <p className="th-head__go">
            <a href={withBase(base, '/more-svetu/?pohled=proudy')}>
              {uiT('themesPage.seaGo', locale)}
            </a>
          </p>
        </div>
        {day ? (
          <aside className="th-day" aria-labelledby="th-day-h">
            <p className="th-day__label" id="th-day-h">
              {uiT('themesPage.dayLabel', locale)}
            </p>
            <p className="th-day__name">
              <a href={href(day)}>{t(day.label, locale)}</a>
            </p>
            <p className="th-day__q">{t(day.question, locale)}</p>
            {day.intro ? <p className="th-day__intro">{t(day.intro, locale)}</p> : null}
            <p className="th-day__print">
              {day.worlds.map((w, k) => (
                <span
                  key={w.id}
                  className={`th-dot${k > 0 && day.worlds[k - 1].chapterId !== w.chapterId ? ' is-group' : ''}`}
                  style={hueVars(w.accent)}
                  data-name={t(w.title, locale)}
                  aria-label={t(w.title, locale)}
                  role="img"
                />
              ))}
              <span className="th-day__count">
                {worldsCountLabel(day.worlds.length, locale)}
                {day.journeys ? `, ${uiT('themesPage.journeysCount', locale).replace('{n}', String(day.journeys))}` : ''}
              </span>
            </p>
          </aside>
        ) : null}
      </header>

      <section className="th-section th-register-wrap" aria-labelledby="th-all">
        <NightChapter
          titleId="th-all"
          title={uiT('themesPage.allTitle', locale).replace('{n}', String(themes.length))}
          side={
            <>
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
            </>
          }
        />

        {/* klíč barev čtverečků: co která barva znamená (revize Témat 2026-12-12) */}
        <p className="th-key">
          {chapters.map((c) => (
            <span key={c.id} style={hueVars(c.accent)}>
              <i aria-hidden="true" />
              {t(c.short, locale)}
            </span>
          ))}
        </p>

        <ul className="th-register">
          {ordered.map(({ th }) => (
            <li key={th.slug} className="th-entry">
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
            </li>
          ))}
        </ul>
      </section>

      {/* Kde se témata potkávají, třetí podoba (2026-12-12, majitel: nápověda stále vidět, výpis dvojice vedle mřížky,
          přeskládat): vlevo mřížka, vpravo legenda a pod ní dvojice pod kurzorem; pod tím Drží se spolu a Míjejí se */}
      <section className="th-section th-matrix" aria-labelledby="th-matrix">
        <NightChapter
          titleId="th-matrix"
          title={uiT('themesPage.matrixTitle', locale)}
        />
        <div className="th-matrix__layout" ref={matrixRef}>
          <div className="th-matrix__wrap">
            <table ref={tableRef} className={`th-matrix__table${cell ? ' has-focus' : ''}`} onMouseLeave={() => setCell(null)}>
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
                        const isPinned = pinned && pinned[0] === i && pinned[1] === j;
                        const tone = toneOf(i, j);
                        return (
                          <td
                            key={other.slug}
                            className={`th-matrix__cell${on ? ' is-on' : ''}${isPinned ? ' is-pinned' : ''}${n ? '' : ' is-zero'}`}
                            style={n ? ({ '--tone': `${tone}%` } as CSSProperties) : undefined}
                            onMouseEnter={() => setCell([i, j])}
                            onClick={() => setPinned(isPinned ? null : [i, j])}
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

          {/* vpravo legenda a výpis dvojice, začínají v úrovni prvního řádku mřížky a při posunu se nehýbou
              (2026-12-12, majitel); odsazení = výška záhlaví sloupců, měří se po vykreslení */}
          <aside className="th-matrix__side" style={headH ? { paddingTop: `${headH}px` } : undefined}>
            <ul className="th-legend">
              <li>
                <i className="th-matrix__swatch" aria-hidden="true">
                  3
                </i>
                {uiT('themesPage.legendCount', locale)}
              </li>
              <li>
                <span className="th-legend__ramp" aria-hidden="true">
                  {[14, 28, 44, 64].map((v) => (
                    <i key={v} style={{ '--tone': `${v}%` } as CSSProperties} />
                  ))}
                </span>
                {uiT('themesPage.legendTone', locale)}
              </li>
              <li>
                <i className="th-matrix__hatch" aria-hidden="true" />
                {uiT('themesPage.apartNone', locale)}
              </li>
            </ul>
            <div className="th-matrix__detail" aria-live="polite">{detail ?? <p className="th-pair__idle">{uiT('themesPage.matrixIdle', locale)}</p>}</div>
          </aside>
        </div>
        {together.length ? (
          <div className="th-pairs">
            <h3 className="th-sub">{uiT('themesPage.togetherTitle', locale)}</h3>
            <ul>
              {together.map((p) => (
                <li key={`${p.a.slug}-${p.b.slug}`} className={isOn(p.a.slug, p.b.slug) ? 'is-on' : undefined} {...pairHover(p.a.slug, p.b.slug)}>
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

      </section>
    </div>
  );
}

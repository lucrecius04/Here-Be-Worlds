/**
 * Stránka archetypu (/chapters/<id>/), přestavba 2026-12-12 podle rozboru „Stránka archetypu — rozbor a návrhy“
 * v Claude Docs (https://claude.ai/artifact/5QYtV35RfKfjUvbG2TKzAV), odpovědi majitele týž den.
 * Portrét kraje: hlavička s krajem na Moři světů, Podoba archetypu (souřadnice proti atlasu, charakter světů,
 * víc než jinde v atlasu, poetika), Paměť světů jako sloupce Hlubiny, Doma a venku (nejbližší příbuzní, sousední
 * archetypy, přesahy), Světy, Putování, Příšery z Moře a Dál v atlasu. Jazyk oddílů sdílí se stránkou tématu
 * (třídy `th-*` v themes.css), vlastní jen `ch-*` v chapter.css.
 */
import { useState, type CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT, worldCountLabel, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { joinList } from '../../lib/list-join';
import { AXIS_KEYS } from '../../lib/axes';
import type { ChapterPageData } from '../../lib/chapter-pages';
import axesMeta from '../../../data/meta/axes.json';
import AtlasProfile from './AtlasProfile';
import ChapterDeep from './ChapterDeep';
import ThemeSea from '../themes/ThemeSea';
import { ShareGlyph } from '../narration/glyphs';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import { topRing, zPrep } from '../../lib/archetype-poetics';
import type { TrailImage } from '../../lib/trail-images';
import '../../styles/themes.css';
import '../../styles/deep-time.css';

type Props = {
  id: string;
  title: LocalizedString;
  short: LocalizedString;
  thesis: LocalizedString;
  lead?: LocalizedString;
  accent: { light: string; dark: string };
  data: ChapterPageData;
  atlasMedian: number;
  /** Poetika archetypu: nástroje světů po šesti kruzích (od slova k hráči). */
  poetics?: { counts: number[]; total: number; own: number; rings: LocalizedString[] };
  base: string;
};

const hueVars = (accent: { light: string; dark: string }) => ({ '--th-hue-l': accent.light, '--th-hue-d': accent.dark }) as CSSProperties;

/** Telefon: světy, které se ukážou hned; ostatní pod „Ukázat všech N světů“ (jako na stránce tématu). */
const WORLDS_FIRST = 6;
const JOURNEYS_FIRST = 3;

/** Pól souřadnice ve 3. pádě pro „blíž k …“ (jen čeština; angličtina bere pól, jak je). */
const POLE_DATIVE: Record<string, string> = {
  Naděje: 'Naději',
  Zoufalství: 'Zoufalství',
  Poznání: 'Poznání',
  Záhada: 'Záhadě',
  Intimita: 'Intimitě',
  Epičnost: 'Epičnosti',
  'Morálně jednoznačné': 'morální jednoznačnosti',
  'Morálně komplexní': 'morální komplexnosti',
  Realismus: 'Realismu',
  Metafyzično: 'Metafyzičnu',
};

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

export default function ChapterPage({ id, title, short, thesis, lead, accent, data, atlasMedian, poetics, base }: Props) {
  const locale = useLocale();
  const [active, setActive] = useState<string | null>(null);
  const [allWorlds, setAllWorlds] = useState(false);
  const [allJourneys, setAllJourneys] = useState(false);
  const zz = (n: number) => (locale === 'cs' ? zPrep(n, 'cs') : 'of');
  const fill = (key: string, vars: Record<string, string | number>) =>
    Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), uiT(key, locale));
  const nameOf = (wid: string) => t(data.worlds.find((w) => w.id === wid)?.title ?? { en: wid }, locale);
  const thesisText = t(thesis, locale);
  const leadText = lead ? t(lead, locale) : '';
  const shortName = t(short, locale);
  const pageVars = { ...hueVars(accent), '--chapter-hue-light': accent.light, '--chapter-hue-dark': accent.dark } as CSSProperties;
  const lit = new Set(active ? [active] : []);
  const { spread, ends, kin } = data;
  const levelWord = (level: number) => uiT(`compare.kinLevel${level}`, locale);
  const overKey: Record<string, string> = {
    theme: 'chapterPage.overTheme',
    sin: 'themesPage.overSin',
    dilemma: 'themesPage.overDilemma',
    mystery: 'chapterPage.overMystery',
    poetics: 'themesPage.overPoetics',
  };
  const poleOf = (axis: (typeof AXIS_KEYS)[number], side: 'left' | 'right') => {
    const meta = axesMeta.axes.find((a) => a.id === axis)!;
    const label = t(meta[side] as LocalizedString, locale);
    return locale === 'cs' ? (POLE_DATIVE[label] ?? label) : label;
  };

  return (
    <article className="th-page ch-page" data-chapter={id} style={pageVars}>
      <header className="page-band th-head ch-head">
        <div className="th-head__text">
          <p className="doc-kicker">{uiT('chapterPage.kicker', locale)}</p>
          <h1 className="doc-title">{t(title, locale)}</h1>
          <p className="th-head__question">{thesisText}</p>
          {leadText && leadText !== thesisText ? <p className="th-head__intro">{leadText}</p> : null}
          <p className="th-head__stats">{worldCountLabel(data.worlds.length, locale)}</p>
        </div>
        <ThemeSea
          sea={data.sea}
          base={base}
          locale={locale}
          label={fill('chapterPage.seaLabel', { x: shortName })}
          theme={{ slug: id, name: shortName }}
          highlight={lit}
          onHover={setActive}
          region={id}
          overlap={new Set(data.sea.overlap)}
          go={{ href: withBase(base, `/more-svetu/?kraj=${id}`), label: uiT('chapterPage.seaRegion', locale) }}
        />
      </header>

      {/* Podoba archetypu: souřadnice proti atlasu, charakter světů, víc než jinde v atlasu, poetika */}
      <section className="th-section th-section--first th-shape th-data" aria-labelledby="ch-shape">
        <div className="th-data__card">
          <h2 className="th-data__title" id="ch-shape">
            {uiT('chapterPage.shape', locale)}
          </h2>
          <div className="th-shape__grid ch-shape__grid">
            {spread && ends ? (
              <div>
                <h3 className="th-sub">
                  {uiT('themesPage.coordinates', locale)}
                  <a className="th-sub__help" href={withBase(base, '/notes/#stupnice')}>
                    {uiT('themesPage.coordinatesHelp', locale)}
                  </a>
                </h3>
                <AtlasProfile
                  locale={locale}
                  pickLabel={uiT('chapterPage.avgArchetype', locale)}
                  lean
                  means={{
                    pick: Object.fromEntries(AXIS_KEYS.map((k) => [k, spread[k].mean])) as Record<(typeof AXIS_KEYS)[number], number>,
                    atlas: data.atlasMean as Record<(typeof AXIS_KEYS)[number], number>,
                  }}
                  ranges={
                    Object.fromEntries(
                      AXIS_KEYS.map((k) => [
                        k,
                        {
                          min: spread[k].min,
                          max: spread[k].max,
                          lo: joinList(ends[k].lo.map((x) => t(x, locale)), locale),
                          hi: joinList(ends[k].hi.map((x) => t(x, locale)), locale),
                        },
                      ]),
                    ) as Record<(typeof AXIS_KEYS)[number], { min: number; max: number; lo: string; hi: string }>
                  }
                />
                {poetics ? (
                  <div className="ch-poetics">
                    <ShareGlyph
                      counts={poetics.counts}
                      own={poetics.own}
                      className="ch-poetics__glyph"
                      titles={poetics.rings.map((r, k) => `${t(r, locale)}: ${poetics.counts[k]} ${zPrep(poetics.total, locale)} ${poetics.total}`)}
                    />
                    <div>
                      <h3 className="th-sub">{uiT('chapterPage.poetics', locale)}</h3>
                      {(() => {
                        const top = topRing(poetics.counts);
                        const own = poetics.counts.slice(poetics.own).reduce((n, x) => n + x, 0);
                        const z = zPrep(poetics.total, locale);
                        return (
                          <p className="ch-poetics__line">
                            {fill('narrPage.archTop', { ring: t(poetics.rings[top], locale), c: poetics.counts[top], z, n: poetics.total })}{' '}
                            {fill('narrPage.archOwn', { c: own, z, n: poetics.total })}
                          </p>
                        );
                      })()}
                      <a className="ch-poetics__go" href={withBase(base, `/poetika-svetu/?archetyp=${id}#od-slova-k-hraci`)}>
                        {uiT('chapterPage.poeticsGo', locale)}
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
            <div>
              <h3 className="th-sub">{uiT('chapterPage.character', locale)}</h3>
              <dl className="ch-char">
                {data.character.map((row) => {
                  const shown = row.values.length ? row.values : [];
                  const singles = row.values.length ? [] : row.rest;
                  const rest = row.values.length ? row.rest : [];
                  return (
                    <div
                      key={row.field}
                      className="ch-char__row"
                      title={joinList(
                        [...row.values.map((v) => `${t(v.label, locale)} (${v.worlds.length})`), ...row.rest.map((r) => `${t(r.label, locale)} (1)`)],
                        locale,
                      )}
                    >
                      <dt>{uiT(row.label, locale)}</dt>
                      <dd>
                        {shown.map((v) => (
                          <span
                            key={v.label.en}
                            className={`ch-val${v.lead ? ' is-lead' : ''}`}
                            title={joinList(v.worlds.map(nameOf), locale)}
                          >
                            <span className="ch-val__name">{t(v.label, locale)}</span>
                            <span className="ch-val__cells" aria-label={`${v.worlds.length}`}>
                              {v.worlds.map((w) => (
                                <i key={w} />
                              ))}
                            </span>
                          </span>
                        ))}
                        {singles.length ? (
                          <span className="ch-val ch-val--each" title={joinList(singles.map((s) => `${nameOf(s.world)}: ${t(s.label, locale)}`), locale)}>
                            <span className="ch-val__name">{uiT('chapterPage.everyOwn', locale)}</span>
                          </span>
                        ) : null}
                        {rest.length ? (
                          <span className="ch-val ch-val--rest" title={joinList(rest.map((s) => `${t(s.label, locale)} (${nameOf(s.world)})`), locale)}>
                            {fill('chapterPage.characterRest', { n: rest.length })}
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
          {data.over.length || kin.near || kin.far ? (
            <div className="th-data__more">
              <h3 className="th-sub">{uiT('themesPage.overTitle', locale)}</h3>
              <ul className="th-tiles ch-tiles">
                {data.over.map((o) => (
                  <li key={`${o.part}-${o.id}`}>
                    <a className="th-tile" href={withBase(base, o.href)}>
                      <span className="th-tile__label">{uiT(overKey[o.part], locale)}</span>
                      <span className="th-tile__name">{t(o.label, locale)}</span>
                      <span className="th-tile__count">
                        {fill('themesPage.overCount', { c: o.c, z: zz(o.n), n: o.n })}
                        {o.ring ? ` · ${uiT('themesPage.ringWord', locale)} ${t(o.ring, locale)}` : ''}
                      </span>
                      <span className="th-tile__atlas">{fill('themesPage.overAtlas', { a: o.a, z: zz(o.total), t: o.total })}</span>
                    </a>
                  </li>
                ))}
                {[
                  ['near', kin.near],
                  ['far', kin.far],
                ].map(([key, pair]) =>
                  pair && typeof pair === 'object' ? (
                    <li key={key as string} className="th-tiles__far">
                      <a className="th-tile th-tile--far" href={withBase(base, `/compare/?w=${pair.a},${pair.b}`)}>
                        <span className="th-tile__label">{uiT(key === 'near' ? 'chapterPage.nearTitle' : 'chapterPage.farTitle', locale)}</span>
                        <span className="th-tile__name">{joinList([nameOf(pair.a), nameOf(pair.b)], locale)}</span>
                        <span className="th-tile__count">{levelWord(pair.level)}</span>
                        <span className="th-tile__atlas th-tile__go">{uiT('themesPage.farCompare', locale)}</span>
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* Paměť světů: sloupce Hlubiny času naležato, od nejhlubšího */}
      {data.deep.length ? (
        <section className="th-section" aria-labelledby="ch-memory">
          <h2 className="th-section__title th-band" id="ch-memory">
            {uiT('chapterPage.memory', locale)}
            <a className="th-band__sub ch-band__go" href={withBase(base, `/hlubina-casu/?archetyp=${id}`)}>
              {uiT('chapterPage.memoryGo', locale)}
            </a>
          </h2>
          <ChapterDeep worlds={data.deep} accent={accent} atlasMedian={atlasMedian} base={base} locale={locale} />
        </section>
      ) : null}

      {/* Doma a venku: kam vedou nejbližší příbuzní, sousední archetypy, přesahy (majitel: úplně jednoduše) */}
      <section className="th-section" aria-labelledby="ch-kin">
        <h2 className="th-section__title th-band" id="ch-kin">
          {uiT('chapterPage.kin', locale)}
        </h2>
        <div className="ch-kin">
          <div className="ch-kin__rows">
            <h3 className="th-sub">
              {uiT('chapterPage.kinRows', locale)}
              <span className="ch-kin__home">{fill('chapterPage.kinHome', { c: kin.home, z: zz(kin.slots), n: kin.slots })}</span>
            </h3>
            <ul>
              {kin.rows.map((r) => (
                <li key={r.id} title={fill('chapterPage.kinTitle', { w: t(r.title, locale), list: joinList(r.rel.map((d) => t(d.title, locale)), locale) })}>
                  <a href={withBase(base, `/worlds/${r.id}/`)}>{t(r.title, locale)}</a>
                  <span className="ch-kin__dots">
                    {r.rel.map((d) => (
                      <a
                        key={d.id}
                        href={withBase(base, `/compare/?w=${r.id},${d.id}`)}
                        className={d.chapterId === id ? 'is-home' : undefined}
                        style={hueVars(d.accent)}
                        data-name={t(d.title, locale)}
                        aria-label={t(d.title, locale)}
                      />
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="ch-kin__side">
            <h3 className="th-sub">{uiT('chapterPage.neighbours', locale)}</h3>
            <ol className="ch-nb">
              {kin.neighbours.map((n) => (
                <li key={n.id} style={hueVars(n.accent)}>
                  <a className="ch-nb__name" href={withBase(base, `/chapters/${n.id}/`)}>
                    {t(n.short, locale)}
                  </a>
                  <a className="ch-nb__bridge" href={withBase(base, `/compare/?w=${n.bridge.a.id},${n.bridge.b.id}`)}>
                    {fill('chapterPage.bridge', { a: t(n.bridge.a.title, locale), b: t(n.bridge.b.title, locale) })}
                  </a>
                </li>
              ))}
            </ol>
            {kin.overlapIn.length || kin.overlapOut.length ? (
              <div className="ch-over">
                {kin.overlapIn.length ? (
                  <div>
                    <h3 className="th-sub">{uiT('chapterPage.overlapsHere', locale)}</h3>
                    <ul>
                      {kin.overlapIn.map((x) => (
                        <li key={x.id} style={hueVars(x.accent)}>
                          <a href={withBase(base, `/worlds/${x.id}/`)}>{t(x.title, locale)}</a>
                          <span>{t(x.short, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {kin.overlapOut.length ? (
                  <div>
                    <h3 className="th-sub">{uiT('chapterPage.overlapsOut', locale)}</h3>
                    <ul>
                      {kin.overlapOut.map((x) => (
                        <li key={x.id} style={hueVars(x.accent)}>
                          <a href={withBase(base, `/worlds/${x.id}/`)}>{t(x.title, locale)}</a>
                          <span>{t(x.short, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Světy: karty jako na stránce tématu, s ústředním dilematem a odchylkou od archetypu */}
      <section className="th-section" aria-labelledby="ch-worlds">
        <h2 className="th-section__title th-band" id="ch-worlds">
          {uiT('chapterPage.worlds', locale)}
          <span className="th-band__sub">{worldsCountLabel(data.worlds.length, locale)}</span>
        </h2>
        <ul className={`th-cards ch-cards${allWorlds || data.worlds.length <= WORLDS_FIRST ? ' is-all' : ''}`}>
          {data.worlds.map((w, k) => {
            const href = withBase(base, `/worlds/${w.id}/`);
            const groupStart = data.groups && (k === 0 || data.worlds[k - 1].genre.en !== w.genre.en);
            const groupSize = data.worlds.filter((x) => x.genre.en === w.genre.en).length;
            return [
              groupStart ? (
                <li key={`g-${w.genre.en}`} className={`ch-cards__group${k >= WORLDS_FIRST ? ' is-extra' : ''}`}>
                  {t(w.genre, locale)} <span>{groupSize}</span>
                </li>
              ) : null,
              <li
                key={w.id}
                className={`th-card${w.image ? ' has-image' : ''}${active === w.id ? ' is-on' : ''}${k >= WORLDS_FIRST ? ' is-extra' : ''}`}
                style={hueVars(w.accent)}
                onMouseEnter={() => setActive(w.id)}
                onMouseLeave={() => setActive(null)}
              >
                {w.image ? (
                  <a className="th-card__art" href={href} tabIndex={-1} aria-hidden="true">
                    <ArtImage image={w.image} />
                  </a>
                ) : null}
                <p className="th-card__arch">{data.groups ? w.years : t(w.genre, locale)}</p>
                <p className="th-card__name">
                  <a href={href} onFocus={() => setActive(w.id)} onBlur={() => setActive(null)}>
                    {t(w.title, locale)}
                  </a>
                </p>
                <p className="th-card__core">{t(w.core, locale)}</p>
                <p className="ch-card__field">
                  <span className="ch-card__label">{uiT('card.centralDilemma', locale)}</span>
                  {t(w.dilemma, locale)}
                </p>
                {w.apart.length ? (
                  <p className="ch-card__field ch-card__apart">
                    <span className="ch-card__label">{uiT('chapterPage.apart', locale)}</span>
                    {joinList(w.apart.map((a) => fill('chapterPage.apartPole', { p: poleOf(a.axis, a.side) })), locale)}
                  </p>
                ) : null}
              </li>,
            ];
          })}
        </ul>
        {!allWorlds && data.worlds.length > WORLDS_FIRST ? (
          <button type="button" className="th-journeys__more th-cards__more" onClick={() => setAllWorlds(true)}>
            <span className="th-journeys__plus" aria-hidden="true" />
            {uiT('themesPage.allWorlds', locale).replace('{n}', String(data.worlds.length))}
          </button>
        ) : null}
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

      {data.journeys.length ? (
        <section className="th-section" aria-labelledby="ch-journeys">
          <h2 className="th-section__title th-band" id="ch-journeys">
            {uiT('chapterPage.journeys', locale)}
            <span className="th-band__sub">{uiT('themesPage.journeysCount', locale).replace('{n}', String(data.journeys.length))}</span>
          </h2>
          <ul className="th-journeys">
            {(allJourneys ? data.journeys : data.journeys.slice(0, JOURNEYS_FIRST)).map((j) => {
              const href = withBase(base, `/putovani/${j.slug}/`);
              return (
                <li key={j.id} className={`th-journey${j.image ? ' has-image' : ''}`}>
                  {j.image ? (
                    <a className="th-journey__img" href={href} tabIndex={-1} aria-hidden="true">
                      <ArtImage image={j.image} />
                    </a>
                  ) : null}
                  <div className="th-journey__body">
                    <h3 className="th-journey__name">
                      <a href={href}>{uiT(j.nameKey, locale)}</a>
                    </h3>
                    <p className="th-journey__q">{locale === 'cs' && j.tagline ? j.tagline : uiT(j.descKey, locale)}</p>
                    <ol className="th-route">
                      {j.members.map((m) => (
                        <li key={m.id} style={hueVars(m.accent)} className={data.worlds.some((w) => w.id === m.id) ? 'is-own' : undefined}>
                          <a href={withBase(base, `/worlds/${m.id}/`)}>{t(m.title, locale)}</a>
                        </li>
                      ))}
                    </ol>
                    <p className="th-journey__min">
                      {fill('chapterPage.journeysOwn', { c: j.own, z: zz(j.members.length), n: j.members.length })}
                      {j.minutes ? `, ${uiT('themesPage.essay', locale).replace('{n}', String(j.minutes)).replace(/^E/, 'e')}` : ''}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          {!allJourneys && data.journeys.length > JOURNEYS_FIRST ? (
            <button type="button" className="th-journeys__more" onClick={() => setAllJourneys(true)}>
              <span className="th-journeys__plus" aria-hidden="true" />
              {uiT('themesPage.moreJourneys', locale).replace('{n}', String(data.journeys.length - JOURNEYS_FIRST))}
            </button>
          ) : null}
        </section>
      ) : null}

      {data.legends.length ? (
        <section className="th-section" aria-labelledby="ch-legends">
          <h2 className="th-section__title th-band" id="ch-legends">
            {uiT('chapterPage.legends', locale)}
          </h2>
          <ul className="ch-legends">
            {data.legends.map((l) => (
              <li key={l.id}>
                <a className="ch-legend" href={withBase(base, `/more-svetu/?pohled=prisery&jen=${l.id}`)}>
                  <svg className="ch-legend__glyph" viewBox="-22 -22 44 44" aria-hidden="true">
                    <CreatureGlyph kind={l.creature as Parameters<typeof CreatureGlyph>[0]['kind']} x={0} y={0} size={36} />
                  </svg>
                  <span className="ch-legend__body">
                    <span className="ch-legend__name">
                      {t(CREATURE_NAMES[l.creature as keyof typeof CREATURE_NAMES] ?? { en: l.creature }, locale)}
                    </span>
                    <span className="ch-legend__epithet">{t(l.epithet, locale)}</span>
                    <span className="ch-legend__motif">
                      {uiT(l.kind === 'sin' ? 'card.originalSin' : l.kind === 'dilemma' ? 'card.centralDilemma' : 'card.ultimateMystery', locale)}:{' '}
                      <b>{t(l.motif, locale)}</b>
                    </span>
                    <span className="ch-legend__worlds">
                      {l.worlds.map((w) => (
                        <span key={w.id} className={w.own ? 'is-own' : undefined} style={hueVars(w.accent)}>
                          {t(w.title, locale)}
                        </span>
                      ))}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav className="th-end" aria-labelledby="ch-end-h">
        <p className="th-end__label" id="ch-end-h">
          {uiT('themesPage.more', locale)}
        </p>
        <ul>
          <li>
            <a href={withBase(base, `/more-svetu/?kraj=${id}`)}>
              {uiT('chapterPage.seaRegion', locale)} <span aria-hidden="true">→</span>
            </a>
          </li>
          <li>
            <a href={withBase(base, `/atlas/?archetyp=${id}`)}>{uiT('chapterPage.inAtlas', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, `/galerie-triad/?archetyp=${id}`)}>{uiT('chapterPage.inGallery', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, `/poetika-svetu/?archetyp=${id}#od-slova-k-hraci`)}>{uiT('chapterPage.poeticsGo', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, `/hlubina-casu/?archetyp=${id}`)}>{uiT('chapterPage.inDeep', locale)}</a>
          </li>
        </ul>
        <p className="th-end__steps">
          <a href={withBase(base, `/chapters/${data.prev.id}/`)} rel="prev">
            <span aria-hidden="true">‹ </span>
            {fill('chapterPage.prev', { t: t(data.prev.short, locale) })}
          </a>
          <a href={withBase(base, `/chapters/${data.next.id}/`)} rel="next">
            {fill('chapterPage.next', { t: t(data.next.short, locale) })}
            <span aria-hidden="true"> ›</span>
          </a>
        </p>
      </nav>
    </article>
  );
}

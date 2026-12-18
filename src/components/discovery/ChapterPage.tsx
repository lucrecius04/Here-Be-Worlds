/**
 * Stránka archetypu (/chapters/<id>/), přestavba 2026-12-12 podle rozboru „Stránka archetypu — rozbor a návrhy“
 * v Claude Docs (https://claude.ai/artifact/5QYtV35RfKfjUvbG2TKzAV), odpovědi majitele týž den.
 * Portrét kraje: hlavička s krajem na Moři světů, Podoba archetypu (souřadnice proti atlasu, charakter světů,
 * víc než jinde v atlasu, poetika), Paměť světů jako sloupce Hlubiny, Doma a venku (nejbližší příbuzní, sousední
 * archetypy, přesahy), Světy, Putování, Příšery z Moře a Dál v atlasu. Jazyk oddílů sdílí se stránkou tématu
 * (třídy `th-*` v themes.css), vlastní jen `ch-*` v chapter.css.
 */
import { useRef, useState, type CSSProperties } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT, worldCountLabel, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { useRoving } from '../../lib/use-roving';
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
import { overRings, zPrep } from '../../lib/archetype-poetics';
import type { TrailImage } from '../../lib/trail-images';
import '../../styles/themes.css';
import '../../styles/deep-time.css';
import { worldPath } from '../../lib/paths';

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
  poetics?: { counts: number[]; total: number; own: number; rings: LocalizedString[]; atlas: number[] };
  base: string;
};

const hueVars = (accent: { light: string; dark: string }) => ({ '--th-hue-l': accent.light, '--th-hue-d': accent.dark }) as CSSProperties;

/** Telefon: světy, které se ukážou hned; ostatní pod „Ukázat všech N světů“ (jako na stránce tématu). */
const WORLDS_FIRST = 6;
const JOURNEYS_FIRST = 3;
/** Přesahy: kolik světů se ukáže hned, aby sloupec neutekl dolů (Sci-fi jich má dvanáct). */
const OVER_FIRST = 6;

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
  // tečky příbuzných jsou jedna zastávka tabulátoru, mezi nimi se chodí šipkami (audit Astra K-12)
  const pageRef = useRef<HTMLElement>(null);
  useRoving(pageRef, '.ch-kin__dots > a', '.ch-kin__rows');
  const locale = useLocale();
  const [active, setActive] = useState<string | null>(null);
  const [allWorlds, setAllWorlds] = useState(false);
  const [allJourneys, setAllJourneys] = useState(false);
  const [openChar, setOpenChar] = useState<Set<string>>(() => new Set());
  const [openOver, setOpenOver] = useState<Set<string>>(() => new Set());
  // druhé kolo rozboru (2026-12-13): skupiny Charakteru, podoba Světů, telefon
  const [charGroup, setCharGroup] = useState<'character' | 'core' | 'themes'>('character');
  const [allThemes, setAllThemes] = useState(false);
  const [view, setView] = useState<'images' | 'index' | null>(null);
  const [allKin, setAllKin] = useState(false);
  const [allNb, setAllNb] = useState(false);
  const [openOverlaps, setOpenOverlaps] = useState(false);
  // tvar podle čísla: 0 · 1 · 2–4 · 5 a víc (přesahy v pásu v kostce, 2026-12-13)
  const pl = (n: number) => (n === 0 ? 0 : n === 1 ? 1 : n < 5 ? 2 : 5);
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
  const groupHelp: Record<'character' | 'core' | 'themes', [string, string]> = {
    character: ['/vysvetlivky/#charakter', 'archetypesPage.characterHelp'],
    core: ['/vysvetlivky/#triada', 'archetypesPage.coreHelp'],
    themes: ['/temata/', 'archetypesPage.themesHelp'],
  };
  // témata: napoprvé ta, která má aspoň dva světy archetypu (u malých archetypů aspoň pět řádků)
  const themeAll = data.character.filter((r) => r.group === 'themes');
  const themeFirst = Math.max(Math.min(5, themeAll.length), themeAll.filter((r) => r.groups[0].worlds.length >= 2).length);
  const themeRest = themeAll.length - themeFirst;
  const charRows =
    charGroup === 'themes' ? (allThemes ? themeAll : themeAll.slice(0, themeFirst)) : data.character.filter((r) => r.group === charGroup);
  // telefon: napoprvé světy s příbuzným odjinud (aspoň čtyři), ostatní pod „Ukázat všech N“ (rozbor, dávka D)
  const kinFirst = Math.max(4, kin.rows.filter((r) => r.rel.some((d) => d.chapterId !== id)).length);
  // dvojice archetypu ve sloupci Nejbližší příbuzní (rozbor O5): dřív visely samy pod třemi sloupci
  const pairTiles =
    kin.near || kin.far ? (
          <ul className="th-tiles ch-pairs">
            {[
              ['near', kin.near],
              ['far', kin.far],
            ].map(([key, pair]) =>
              pair && typeof pair === 'object' ? (
                <li key={key as string}>
                  <a className="th-tile th-tile--far" href={withBase(base, `/srovnani/?w=${pair.a},${pair.b}`)}>
                    <span className="th-tile__label">{uiT(key === 'near' ? 'chapterPage.nearTitle' : 'chapterPage.farTitle', locale)}</span>
                    <span className="th-tile__name">{joinList([nameOf(pair.a), nameOf(pair.b)], locale)}</span>
                    <span className="th-tile__count">{levelWord(pair.level)}</span>
                    <span className="th-tile__atlas th-tile__go">{uiT('themesPage.farCompare', locale)}</span>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        ) : null;
  const poleOf = (axis: (typeof AXIS_KEYS)[number], side: 'left' | 'right') => {
    const meta = axesMeta.axes.find((a) => a.id === axis)!;
    const label = t(meta[side] as LocalizedString, locale);
    return locale === 'cs' ? (POLE_DATIVE[label] ?? label) : label;
  };

  return (
    <article ref={pageRef} className="th-page ch-page" data-chapter={id} style={pageVars}>
      <header className="page-band th-head ch-head is-night">
        <div className="th-head__text">
          <p className="doc-kicker">
            <a href={withBase(base, '/archetypy/')}>{uiT('chapterPage.kicker', locale)}</a>
          </p>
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

      {/* Archetyp v kostce (2026-12-13, druhé kolo rozboru O1): pět údajů, každý vede na svůj oddíl */}
      <section className="ch-glance" aria-label={uiT('chapterPage.glance', locale)}>
        <ul>
          {data.glance.neighbour ? (
            <li>
              <a href="#ch-kin">
                <span className="ch-glance__label">{uiT('chapterPage.glanceNeighbour', locale)}</span>
                <span className="ch-glance__value">
                  <span className="ch-glance__name" style={hueVars(data.glance.neighbour.accent)}>
                    {t(data.glance.neighbour.short, locale)}
                  </span>
                </span>
                <span className="ch-glance__note">
                  {fill('chapterPage.glanceNeighbourNote', {
                    p: joinList(data.glance.neighbour.pair.map((x) => t(x, locale)), locale),
                  })}
                </span>
              </a>
            </li>
          ) : null}
          <li>
            <a href="#ch-kin">
              <span className="ch-glance__label">{uiT('chapterPage.glanceCohesion', locale)}</span>
              <span className="ch-glance__value">{uiT(`chapterPage.rank${data.glance.cohesion.rank}`, locale)}</span>
              <span className="ch-glance__note">
                {data.glance.cohesion.closer
                  ? fill('chapterPage.glanceCloser', { b: t(data.glance.cohesion.closer, locale) })
                  : uiT('chapterPage.glanceCohesionNote', locale)}
              </span>
            </a>
          </li>
          {data.glance.memory ? (
            <li>
              <a href="#ch-memory">
                <span className="ch-glance__label">{uiT('chapterPage.glanceMemory', locale)}</span>
                <span className="ch-glance__value">{t(data.glance.memory.label, locale)}</span>
                <span className="ch-glance__note">{fill('chapterPage.glanceMemoryNote', { a: t(data.glance.memory.atlas, locale) })}</span>
              </a>
            </li>
          ) : null}
          <li>
            <a href="#ch-kin">
              <span className="ch-glance__label">{uiT('chapterPage.glanceHome', locale)}</span>
              <span className="ch-glance__value">{fill('chapterPage.leadCount', { c: data.glance.home.c, z: zz(data.glance.home.n), n: data.glance.home.n })}</span>
              <span className="ch-glance__note">{uiT('chapterPage.glanceHomeNote', locale)}</span>
            </a>
          </li>
          <li>
            <a href="#ch-overlaps">
              <span className="ch-glance__label">{uiT('chapterPage.overlaps', locale)}</span>
              <span className="ch-glance__value">{fill(`chapterPage.overIn${pl(data.glance.overlap.in)}`, { n: data.glance.overlap.in })}</span>
              <span className="ch-glance__note">
                {data.glance.overlap.in ? `${uiT('chapterPage.overInNote', locale)} ` : ''}
                {fill(`chapterPage.overOut${pl(data.glance.overlap.out)}`, { n: data.glance.overlap.out })}
              </span>
            </a>
          </li>
        </ul>
      </section>

      {/* Podoba archetypu: souřadnice proti atlasu, charakter světů, víc než jinde v atlasu, poetika */}
      <section className="th-section th-section--first th-shape th-data" aria-labelledby="ch-shape">
        <div className="th-data__card">
          <h2 className="th-data__title visually-hidden" id="ch-shape">
            {uiT('chapterPage.shape', locale)}
          </h2>
          <div className="th-shape__grid ch-shape__grid">
            {spread && ends ? (
              <div>
                <h3 className="th-sub">
                  {uiT('themesPage.coordinates', locale)}
                  <a className="th-sub__help" href={withBase(base, '/vysvetlivky/#stupnice')}>
                    {uiT('themesPage.coordinatesHelp', locale)}
                  </a>
                </h3>
                <AtlasProfile
                  locale={locale}
                  pickLabel={uiT('chapterPage.avgArchetype', locale)}
                  lean
                  named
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
                      atlas={poetics.atlas}
                      className="ch-poetics__glyph"
                      titles={poetics.rings.map((r, k) => `${t(r, locale)}: ${poetics.counts[k]} ${zPrep(poetics.total, locale)} ${poetics.total}`)}
                    />
                    <div>
                      <h3 className="th-sub">{uiT('chapterPage.poetics', locale)}</h3>
                      {(() => {
                        const over = overRings(poetics.counts, poetics.atlas);
                        const own = poetics.counts.slice(poetics.own).reduce((n, x) => n + x, 0);
                        const z = zPrep(poetics.total, locale);
                        return (
                          <p className="ch-poetics__line">
                            {over.length
                              ? fill(over.length > 1 ? 'narrPage.archOverMany' : 'narrPage.archOver', { rings: joinList(over.map((k) => t(poetics.rings[k], locale)), locale) })
                              : uiT('narrPage.archOverNone', locale)}{' '}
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
              <h3 className="th-sub">
                {uiT('chapterPage.character', locale)}
                <a className="th-sub__help" href={withBase(base, groupHelp[charGroup][0])}>
                  {uiT(groupHelp[charGroup][1], locale)}
                </a>
              </h3>
              {/* druhé kolo rozboru (2026-12-13, O2): jádro příběhu a témata jako na Archetypech světů */}
              <div className="ch-char__groups" role="tablist" aria-label={uiT('chapterPage.character', locale)}>
                {(['character', 'core', 'themes'] as const).map((g) => (
                  <button key={g} type="button" role="tab" aria-selected={charGroup === g} className={charGroup === g ? 'is-on' : undefined} onClick={() => setCharGroup(g)}>
                    {uiT(`archetypesPage.group_${g}`, locale)}
                  </button>
                ))}
              </div>
              {/* druhé kolo (2026-12-12, majitel): každé pole na jednom řádku, klik ho rozepíše se všemi hodnotami */}
              <ul
                className={`ch-char${charGroup === 'themes' ? ' is-themes' : ''}`}
                style={{ '--ch-bar-w': `calc(${data.worlds.length} * (0.55rem + 2px) + ${Math.max(...data.character.map((r) => r.groups.length))} * 5px)` } as CSSProperties}
              >
                {charRows.map((row) => {
                  const isOpen = openChar.has(row.field);
                  const lead = row.groups[0];
                  return (
                    <li key={row.field} className={`ch-char__row${isOpen ? ' is-open' : ''}`}>
                      <button
                        type="button"
                        className="ch-char__head"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenChar((prev) => {
                            const next = new Set(prev);
                            if (next.has(row.field)) next.delete(row.field);
                            else next.add(row.field);
                            return next;
                          })
                        }
                      >
                        <span className="ch-char__label">{row.name ? t(row.name, locale) : uiT(row.label, locale)}</span>
                        {row.share ? (
                          <span className="ch-char__lead">
                            <span className="ch-char__n">{fill('chapterPage.leadCount', { c: lead.worlds.length, z: zz(data.worlds.length), n: data.worlds.length })}</span>
                          </span>
                        ) : (
                          <span className={`ch-char__lead${row.lead ? '' : ' is-each'}`}>
                            {row.lead ? t(lead.label, locale) : uiT('chapterPage.everyOwn', locale)}
                            {row.lead ? <span className="ch-char__n">{fill('chapterPage.leadCount', { c: lead.worlds.length, z: zz(data.worlds.length), n: data.worlds.length })}</span> : null}
                          </span>
                        )}
                        <span className="ch-char__bar" aria-hidden="true">
                          {row.groups.map((g, k) => (
                            <span key={g.label.en} className={`ch-char__group${k === 0 && row.lead ? ' is-lead' : ''}`}>
                              {g.worlds.map((w) => (
                                <i key={w} />
                              ))}
                            </span>
                          ))}
                        </span>
                        <span className="ch-char__toggle" aria-hidden="true" />
                      </button>
                      {isOpen ? (
                        <ul className="ch-char__list">
                          {(row.share ? row.groups.slice(0, 1) : row.groups).map((g, k) => (
                            <li key={g.label.en} className={k === 0 && row.lead ? 'is-lead' : undefined}>
                              <span className="ch-char__value">
                                {row.share && row.href ? (
                                  <a href={withBase(base, row.href)}>{uiT('chapterPage.themePage', locale)}</a>
                                ) : g.href ? (
                                  <a href={withBase(base, g.href)}>{t(g.label, locale)}</a>
                                ) : (
                                  t(g.label, locale)
                                )}
                              </span>
                              <span className="ch-char__cells" aria-hidden="true">
                                {g.worlds.map((w) => (
                                  <i key={w} />
                                ))}
                              </span>
                              <span className="ch-char__worlds">{joinList(g.worlds.map(nameOf), locale)}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {charGroup === 'themes' && !allThemes && themeRest > 0 ? (
                <button type="button" className="ch-over__more ch-char__more" onClick={() => setAllThemes(true)}>
                  {fill('chapterPage.themesRest', { n: themeRest })}
                </button>
              ) : null}
            </div>
          </div>
          {data.over.length ? (
            <div className="th-data__more">
              <h3 className="th-sub">{uiT('chapterPage.overTitle', locale)}</h3>
              <p className="ch-note">{uiT('chapterPage.overNote', locale)}</p>
              <ul className="th-tiles ch-tiles">
                {data.over.map((o) => (
                  <li key={`${o.part}-${o.id}`}>
                    <a className="th-tile" href={withBase(base, o.href)}>
                      <span className="th-tile__label">{uiT(overKey[o.part], locale)}</span>
                      <span className="th-tile__name">{t(o.label, locale)}</span>
                      {o.ring ? <span className="th-tile__ring">{uiT('themesPage.ringWord', locale)} {t(o.ring, locale)}</span> : null}
                      <span className="th-tile__count">
                        {fill('chapterPage.overCountArch', { c: o.c, z: zz(o.n), n: o.n, w: uiT(`chapterPage.worldsOf.${id}`, locale) })}
                      </span>
                      <span className="th-tile__atlas">{fill('themesPage.overAtlas', { a: o.a, z: zz(o.total), t: o.total })}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* Paměť světů: sloupce Hlubiny času naležato, od nejhlubšího */}
      {data.deep.length ? (
        <section className="th-section" aria-labelledby="ch-memory">
          <NightChapter
            titleId="ch-memory"
            title={uiT('chapterPage.memory', locale)}
            side={
              <>
              <span className="ch-band__links">
                <a className="ch-band__go" href={withBase(base, '/vysvetlivky/#hlubina')}>
                  {uiT('archetypesPage.memoryHelp', locale)}
                </a>
                <a className="ch-band__go" href={withBase(base, `/hlubina-casu/?archetyp=${id}`)}>
                  {uiT('chapterPage.inDeep', locale)}
                </a>
              </span>
              </>
            }
          />
          <ChapterDeep worlds={data.deep} accent={accent} atlasMedian={atlasMedian} ownMedian={data.memoryMedian} base={base} locale={locale} />
        </section>
      ) : null}

      {/* Příbuzní a sousedé (do 2026-12-12 večer Doma a venku; majitel: bez slova doma, pevné tři sloupce,
          u každého sloupce jedna věta, podle čeho se počítá) */}
      <section className="th-section" aria-labelledby="ch-kin">
        <NightChapter
          titleId="ch-kin"
          title={uiT('chapterPage.kin', locale)}
          side={
            <>
            <a className="ch-band__go" href={withBase(base, '/vysvetlivky/#pribuznost')}>
              {uiT('chapterPage.kinHelp', locale)}
            </a>
            </>
          }
        />
        <div className="ch-kin">
          <div className="ch-kin__col">
            <h3 className="th-sub">{uiT('chapterPage.kinRows', locale)}</h3>
            <p className="ch-note">{uiT('chapterPage.kinRowsNote', locale)}</p>
            <ul className="ch-kin__key">
              <li>
                <i className="is-home" aria-hidden="true" />
                <b>{kin.home}</b>
                <span>{uiT('chapterPage.kinSame', locale)}</span>
              </li>
              <li>
                <i aria-hidden="true" />
                <b>{kin.slots - kin.home}</b>
                <span>{uiT('chapterPage.kinOther', locale)}</span>
              </li>
            </ul>
            <ul className={`ch-kin__rows${allKin ? ' is-all' : ''}`}>
              {kin.rows.map((r, k) => (
                <li key={r.id} className={k >= kinFirst ? 'is-extra' : undefined}>
                  <a href={withBase(base, worldPath(r.id))}>{t(r.title, locale)}</a>
                  <span className="ch-kin__dots">
                    {r.rel.map((d) => (
                      <a
                        key={d.id}
                        href={withBase(base, `/srovnani/?w=${r.id},${d.id}`)}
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
            {!allKin && kin.rows.length > kinFirst ? (
              <button type="button" className="ch-over__more ch-phone-more" onClick={() => setAllKin(true)}>
                {fill('chapterPage.kinAll', { n: kin.rows.length })}
              </button>
            ) : null}
            {pairTiles}
          </div>
          <div className="ch-kin__col">
            <h3 className="th-sub">{uiT('chapterPage.neighbours', locale)}</h3>
            <p className="ch-note">{uiT('chapterPage.neighboursNote', locale)}</p>
            <ol className={`ch-nb${allNb ? ' is-all' : ''}`}>
              {kin.neighbours.map((n, k) => (
                <li key={n.id} style={{ ...hueVars(n.accent), '--tone': `${n.tone}%` } as CSSProperties} className={k >= 3 ? 'is-extra' : undefined}>
                  <a className="ch-nb__name" href={withBase(base, `/archetypy/${n.id}/`)}>
                    <i className="ch-nb__tone" aria-hidden="true" />
                    {t(n.short, locale)}
                  </a>
                  <a className="ch-nb__bridge" href={withBase(base, `/srovnani/?w=${n.bridge.a.id},${n.bridge.b.id}`)}>
                    {joinList([t(n.bridge.a.title, locale), t(n.bridge.b.title, locale)], locale)}
                  </a>
                </li>
              ))}
            </ol>
            {!allNb && kin.neighbours.length > 3 ? (
              <button type="button" className="ch-over__more ch-phone-more" onClick={() => setAllNb(true)}>
                {fill('chapterPage.nbMore', { n: kin.neighbours.length - 3 })}
              </button>
            ) : null}
            <p className="ch-nb__key">
              <span aria-hidden="true">
                {[8, 30, 52, 70].map((v) => (
                  <i key={v} style={{ '--tone': `${v}%` } as CSSProperties} />
                ))}
              </span>
              {uiT('chapterPage.nbKey', locale)}{' '}
              <a href={withBase(base, '/archetypy/#ar-kin')}>{uiT('chapterPage.nbAll', locale)}</a>
            </p>
          </div>
          <div className={`ch-kin__col ch-overlaps${openOverlaps ? ' is-open' : ''}`} id="ch-overlaps">
            <h3 className="th-sub">
              <button type="button" className="ch-fold" aria-expanded={openOverlaps} onClick={() => setOpenOverlaps((v) => !v)}>
                {uiT('chapterPage.overlaps', locale)}
                <span className="ch-fold__n">{kin.overlapIn.length + kin.overlapOut.length}</span>
                <span className="ch-fold__plus" aria-hidden="true" />
              </button>
              <span className="ch-fold__title">{uiT('chapterPage.overlaps', locale)}</span>
            </h3>
            <p className="ch-note">{uiT('chapterPage.overlapsNote', locale)}</p>
            {[
              ['in', 'chapterPage.overlapsHere', kin.overlapIn],
              ['out', 'chapterPage.overlapsOut', kin.overlapOut],
            ].map(([key, label, list]) => {
              const items = list as Array<{ id: string; title: LocalizedString; short: LocalizedString; accent: { light: string; dark: string } }>;
              const all = openOver.has(key as string);
              return (
                <div key={key as string} className="ch-over">
                  <p className="ch-over__label">
                    {uiT(label as string, locale)} <span>{items.length}</span>
                  </p>
                  {items.length ? (
                    <ul>
                      {(all ? items : items.slice(0, OVER_FIRST)).map((x) => (
                        <li key={x.id} style={hueVars(x.accent)}>
                          <a href={withBase(base, worldPath(x.id))}>{t(x.title, locale)}</a>
                          <span>{t(x.short, locale)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ch-over__none">{uiT('chapterPage.overlapsNone', locale)}</p>
                  )}
                  {!all && items.length > OVER_FIRST ? (
                    <button type="button" className="ch-over__more" onClick={() => setOpenOver((p) => new Set(p).add(key as string))}>
                      {fill('chapterPage.characterRest', { n: items.length - OVER_FIRST })}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Světy: karty jako na stránce tématu, s ústředním dilematem a odchylkou od archetypu */}
      <section className="th-section" aria-labelledby="ch-worlds">
        <NightChapter
          titleId="ch-worlds"
          title={uiT('chapterPage.worlds', locale)}
          count={worldsCountLabel(data.worlds.length, locale)}
          side={
            <>
            {/* druhé kolo rozboru (2026-12-13, V1): Obrazy a Rejstřík jako v atlasu; bez volby počítač obrazy, telefon rejstřík */}
            <span className={`ch-view${view ? '' : ' is-auto'}`} role="group" aria-label={uiT('chapterPage.viewLabel', locale)}>
              {(['images', 'index'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} className={`ch-view__${v}${view === v ? ' is-on' : ''}`} onClick={() => setView(v)}>
                  {uiT(v === 'images' ? 'chapterPage.viewImages' : 'chapterPage.viewIndex', locale)}
                </button>
              ))}
            </span>
            </>
          }
        />
        <div className={`ch-worlds${view ? ` is-${view}` : ' is-auto'}`}>
        <ul className={`ch-rows`}>
          {data.worlds.map((w, k) => {
            const groupStart = data.groups && (k === 0 || data.worlds[k - 1].genre.en !== w.genre.en);
            const groupSize = data.worlds.filter((x) => x.genre.en === w.genre.en).length;
            const href = withBase(base, worldPath(w.id));
            return [
              groupStart ? (
                <li key={`g-${w.genre.en}`} className="ch-rows__group">
                  {t(w.genre, locale)} <span>{groupSize}</span>
                </li>
              ) : null,
              <li key={w.id} className={`ch-row${active === w.id ? ' is-on' : ''}`} style={hueVars(w.accent)} onMouseEnter={() => setActive(w.id)} onMouseLeave={() => setActive(null)}>
                {w.image ? (
                  <a className="ch-row__art" href={href} tabIndex={-1} aria-hidden="true">
                    <ArtImage image={w.image} />
                  </a>
                ) : (
                  <span className="ch-row__art" aria-hidden="true" />
                )}
                <span className="ch-row__head">
                  <a className="ch-row__name" href={href}>
                    {t(w.title, locale)}
                  </a>
                  <span className="ch-row__meta">{data.groups ? w.years : `${t(w.genre, locale)} · ${w.years}`}</span>
                </span>
                <span className="ch-row__core">{t(w.core, locale)}</span>
              </li>,
            ];
          })}
        </ul>
        {(() => {
          const card = (w: (typeof data.worlds)[number], k: number) => {
            const href = withBase(base, worldPath(w.id));
            return (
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
              </li>
            );
          };
          const all = allWorlds || data.worlds.length <= WORLDS_FIRST;
          if (!data.groups)
            return <ul className={`th-cards ch-cards${all ? ' is-all' : ''}`}>{data.worlds.map(card)}</ul>;
          // skupiny po profilu archetypu (2026-12-13, majitel: v Obrazech oddělit): každá vlastní blok s nadpisem a linkou
          const groups: Array<{ genre: LocalizedString; first: number; items: Array<[(typeof data.worlds)[number], number]> }> = [];
          data.worlds.forEach((w, k) => {
            const last = groups[groups.length - 1];
            if (last && last.genre.en === w.genre.en) last.items.push([w, k]);
            else groups.push({ genre: w.genre, first: k, items: [[w, k]] });
          });
          return (
            <div className={`ch-cgroups${all ? ' is-all' : ''}`}>
              {groups.map((g) => (
                <section key={g.genre.en} className={`ch-cgroup${g.first >= WORLDS_FIRST ? ' is-extra' : ''}`}>
                  <h3 className="ch-cgroup__head">
                    {t(g.genre, locale)} <span>{g.items.length}</span>
                  </h3>
                  <ul className={`th-cards ch-cards${all ? ' is-all' : ''}`}>{g.items.map(([w, k]) => card(w, k))}</ul>
                </section>
              ))}
            </div>
          );
        })()}
        {!allWorlds && data.worlds.length > WORLDS_FIRST ? (
          <button type="button" className="th-journeys__more th-cards__more" onClick={() => setAllWorlds(true)}>
            <span className="th-journeys__plus" aria-hidden="true" />
            {uiT('themesPage.allWorlds', locale).replace('{n}', String(data.worlds.length))}
          </button>
        ) : null}
        </div>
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
          <NightChapter
            titleId="ch-journeys"
            title={uiT('chapterPage.journeys', locale)}
            count={uiT('themesPage.journeysCount', locale).replace('{n}', String(data.journeys.length))}
          />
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
                          <a href={withBase(base, worldPath(m.id))}>{t(m.title, locale)}</a>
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
          <NightChapter
            titleId="ch-legends"
            title={uiT('chapterPage.legends', locale)}
          />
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
              {uiT('chapterPage.seaRegion', locale)}
            </a>
          </li>
          <li>
            <a href={withBase(base, `/atlas/?archetyp=${id}`)}>{uiT('chapterPage.inAtlas', locale)}</a>
          </li>
          {/* rozbor V6: tři zvýraznění na jednom řádku, odkazem je každé jméno */}
          <li className="ch-end__mark">
            {uiT('chapterPage.markIn', locale)} <a href={withBase(base, `/galerie-triad/?archetyp=${id}`)}>{uiT('chapterPage.markGallery', locale)}</a>,{' '}
            <a href={withBase(base, `/poetika-svetu/?archetyp=${id}#od-slova-k-hraci`)}>{uiT('chapterPage.markPoetics', locale)}</a> {uiT('chapterPage.and', locale)}{' '}
            <a href={withBase(base, `/hlubina-casu/?archetyp=${id}`)}>{uiT('chapterPage.markDeep', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, '/archetypy/')}>{uiT('archetypesPage.allArchetypes', locale)}</a>
          </li>
        </ul>
        <p className="th-end__steps">
          <a href={withBase(base, `/archetypy/${data.prev.id}/`)} rel="prev">
            <span aria-hidden="true">‹ </span>
            {fill('chapterPage.prev', { t: t(data.prev.short, locale) })}
          </a>
          <a href={withBase(base, `/archetypy/${data.next.id}/`)} rel="next">
            {fill('chapterPage.next', { t: t(data.next.short, locale) })}
            <span aria-hidden="true"> ›</span>
          </a>
        </p>
      </nav>
    </article>
  );
}

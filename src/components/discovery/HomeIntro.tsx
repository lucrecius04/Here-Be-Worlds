import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useLocale } from '../../lib/locale-store';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import type { LocalizedString, World } from '../../schemas/world';
import { dayNumber, featuredWorldIndex } from '../../lib/calendar';
import { TRAILS, dailyTrails, trailSlug } from '../../lib/trails';
import { latestAdded, mostRecentAdded } from '../../lib/atlas-news';
import DailyMystery from './DailyMystery';
import type { Riddle, RiddleCounts } from '../../lib/riddle-day';
import ReaderDesk from './ReaderDesk';
import WorldCompass from './WorldCompass';
import { EXPLORE_VIEWS, ViewGlyph } from '../i18n/site-nav';
import { buildSky, windingPath } from '../../lib/sky';
import HomeSea, { type HomeSeaData } from './HomeSea';
import { FEATHER, HULL, WAVE, BOAT_TRANSFORM, WAVE_TRANSFORM, SAIL_VIEWBOX } from '../../lib/brand-mark';
import type { TrailImage } from '../../lib/trail-images';
import { ShipMark } from '../i18n/ShipMark';
import { NightChapter } from '../i18n/NightChapter';
import HeroFind from './HeroFind';
import NewsSignup from './NewsSignup';
import { worldPath } from '../../lib/paths';

export type ChapterCardData = {
  id: string;
  title: LocalizedString;
  short?: LocalizedString;
  thesis: LocalizedString;
  accent: { light: string; dark: string };
  count: number;
  /** Počet světů i s těmi, které se teprve odkryjí (rozložení poličky). */
  total?: number;
};

export type JourneyInfo = {
  id: string;
  tagline?: string;
  minutes?: number;
  quote?: string;
  quoteSource?: string;
  image?: { src: string; ink?: string; inkLight?: string; mask: string };
};

/** Co titulní strana potřebuje o světě navíc (atlas-facts.ts): kresba, typy triády, nejbližší příbuzní. */
export type HomeWorldFacts = {
  image: TrailImage | null;
  sin: { id: string; label: LocalizedString } | null;
  dilemma: { id: string; label: LocalizedString } | null;
  kin: string[];
  /** doba čtení kroniky v minutách */
  minutes?: number | null;
};

type Props = {
  chapters: ChapterCardData[];
  worlds: World[];
  journeys?: JourneyInfo[];
  /** Počet hádanek dne po druzích (zásobník skládá riddles.ts při sestavení). */
  riddleCounts?: RiddleCounts;
  /** Obrázek eseje Anatomie herního lore v posledním pásu (src a masky jako u putování). */
  essayImage?: { src: string; ink?: string; inkLight?: string; mask: string };
  /** Moře světů v nočním pásu (od 2026-12-08 místo oblohy). */
  sea?: HomeSeaData;
  /** Kresby, typy triády a příbuzní pro Dnes v atlasu a poličku světů. */
  facts?: Record<string, HomeWorldFacts>;
  /** Právě mapujeme: kronika, kterou píšeme (upcoming.json), a den dalšího odkrytí. */
  charting?: { writing: string | null; reveal: string | null };
  /** Tři poslední novinky atlasu (světy, putování, eseje). */
  news?: HomeNewsItem[];
  base: string;
  /** Den sestavení (YYYY-MM-DD, pražské datum), aby denní obsah byl správně už v HTML. */
  buildDay?: string;
  /** Hádanka dne sestavení, aby byla v HTML (audit Astra T-201). */
  buildRiddle?: Riddle | null;
};


/** Krátký název souhvězdí na obloze (i18n klíč podle archetypu). */
const SKY_NAME: Record<string, string> = {
  fantasy: 'home2.skyFantasy',
  'science-fiction': 'home2.skyScienceFiction',
  'post-apocalypse': 'home2.skyPostApocalypse',
  horror: 'home2.skyHorror',
  historical: 'home2.skyHistorical',
  dystopia: 'home2.skyDystopia',
  metaphysical: 'home2.skyMetaphysical',
};

/** Příklady, které se vypisují v poli hledání v úvodu (všechny v rejstříku lupy něco najdou). */
const FIND_EXAMPLES: Record<string, string[]> = {
  cs: ['Zaklínač', 'pomsta', 'Fallout', 'nesmrtelnost', 'Mass Effect', 'cyklické dějiny', 'Rapture', 'bohové'],
  en: ['The Witcher', 'revenge', 'Fallout', 'immortality', 'Mass Effect', 'Rapture'],
};

/** Kde začít: světy, které zná skoro každý (nezveřejněný se vynechá). */
const START_WORLDS = ['the-witcher', 'dark-souls', 'mass-effect'];

/** Jak často se na obloze vymění popsané světy (ms). */
const ROTATE_MS = 5000;


function hueVars(accent?: { light: string; dark: string }): CSSProperties | undefined {
  return accent ? ({ '--hue-l': accent.light, '--hue-d': accent.dark } as CSSProperties) : undefined;
}

/** Zastávka trasy Putování dne: vlastní barva a barva další zastávky (úsek linky mezi nimi přechází). */
function routeVars(
  accent?: { light: string; dark: string },
  next?: { light: string; dark: string },
): CSSProperties | undefined {
  const own = hueVars(accent);
  if (!own || !next) return own;
  return { ...own, '--next-l': next.light, '--next-d': next.dark } as CSSProperties;
}


export default function HomeIntro({ chapters, worlds = [], journeys = [], riddleCounts = {}, essayImage, sea, facts = {}, charting, news, base, buildDay, buildRiddle }: Props) {
  const locale = useLocale();
  /* Dnešek: web se sestavuje každé ráno, takže Putování dne, Svět dne a hádanka jsou správně už v HTML
     (audit Astra T-3 a K-24, 2026-12-18); prohlížeč pak dnešek jen ověří podle svého data. */
  const [today, setToday] = useState<Date | null>(() => {
    const m = buildDay?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
  });
  const [litGroup, setLitGroup] = useState<string | null>(null);
  const [phase, setPhase] = useState(0);
  // Putování, jehož trasa je právě nakreslená přes oblohu (najetí na jeho název pod oblohou).
  const [route, setRoute] = useState<string | null>(null);
  // Trasy oblohou: při každém načtení stránky jiná trojice putování (jiná než Putování dne).
  const [skyPick, setSkyPick] = useState<string[] | null>(null);
  // Obloha je od 2026-12-08 skrytá (majitel: jeden jazyk, svět je všude ostrov); `?obloha` ji ukáže pro srovnání.
  const [showSky, setShowSky] = useState(false);

  // Popsané světy se po skupinkách střídají pořád; stojí jen při rozsvíceném souhvězdí (kurzor na
  // názvu archetypu), na kartě v pozadí a u čtenáře, který nechce pohyb. Na úzkém a dotykovém
  // displeji jména nejsou, takže se nestřídá.
  useEffect(() => {
    if (litGroup || route) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (hover: none), (max-width: 760px)');
    if (still.matches) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) setPhase((value) => value + 1);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [litGroup, route]);

  useEffect(() => {
    const now = new Date();
    setToday((prev) => (prev && prev.toDateString() === now.toDateString() ? prev : now));
    const daily = new Set(dailyTrails(dayNumber(now)).map((tr) => tr.id));
    const pool = TRAILS.filter((tr) => !daily.has(tr.id)).map((tr) => tr.id);
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const k = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[k]] = [pool[k], pool[i]];
    }
    setSkyPick(pool.slice(0, 3));
    setShowSky(/[?&]obloha\b/.test(window.location.search) || !sea);
  }, [sea]);

  const chapterById = useMemo(() => Object.fromEntries(chapters.map((c, i) => [c.id, { ...c, index: i }])), [chapters]);
  // Dva naposledy zmapované světy na obloze pulzují a na počítači mají trvale jméno se štítkem.
  const newIds = useMemo(() => new Set(latestAdded(worlds, 2).map((w) => w.id)), [worlds]);
  const sky = useMemo(() => buildSky(worlds, chapters, newIds), [worlds, chapters, newIds]);
  const groupSets = useMemo(() => Object.fromEntries(sky.groups.map((g) => [g.chapterId, g])), [sky]);
  const latest = mostRecentAdded(worlds);
  const featured = today && worlds.length > 0 ? worlds[featuredWorldIndex(worlds.length, today)] : undefined;
  const featuredChapter = featured ? chapterById[featured.chapterId] : undefined;

  const openRandom = () => {
    if (worlds.length === 0) return;
    const pick = worlds[Math.floor(Math.random() * worlds.length)];
    window.location.href = withBase(base, worldPath(pick.id));
  };

  const [titleA, titleEm, titleB] = uiT('home2.title', locale).split('|');
  // Stezky dne: před hydratací první trojice, pak trojice podle dne (stejně jako Svět dne).
  const byId = new Map(worlds.map((w) => [w.id, w]));
  const journeyInfo = new Map(journeys.map((j) => [j.id, j]));
  const trails = (today ? dailyTrails(dayNumber(today)) : TRAILS.slice(0, 3)).map((trail) => ({
    trail,
    info: journeyInfo.get(trail.id),
    members: trail.members.map((id) => byId.get(id)).filter((w): w is (typeof worlds)[number] => Boolean(w)),
  }));
  const skyRoutes = (skyPick ?? []).map((id) => TRAILS.find((tr) => tr.id === id)).filter((tr): tr is (typeof TRAILS)[number] => Boolean(tr));
  // Trasa putování přes oblohu jen při najetí: hvězdy jeho světů v pořadí, v jakém je putování prochází.
  const shownRoute = route;
  const routeTrail = TRAILS.find((tr) => tr.id === shownRoute);
  const routeMembers = routeTrail
    ? routeTrail.members.map((id) => sky.stars.find((st) => st.id === id)).filter((st): st is (typeof sky.stars)[number] => Boolean(st))
    : [];
  // Trasa vede nejkratší cestou mezi hvězdami světů putování, ne v pořadí seznamu.
  const routeStars = windingPath(routeMembers.map((st) => [st.x, st.y] as [number, number])).map((k) => routeMembers[k]);
  const routeIds = new Set(route ? routeStars.map((st) => st.id) : []);
  const [featuredTrail, ...otherTrails] = trails;
  const startWorlds = START_WORLDS.map((id) => byId.get(id)).filter((w): w is World => Boolean(w));
  // Putování, po kterém loď popluje zítra (jen v prohlížeči, den se zná až tam).
  // Živý řádek pod hledáním (2026-12-15 večer, majitel: „toto můžeš zkusit“): Svět dne a putování, po kterém
  // dnes pluje loď. Den se zná až v prohlížeči, do té doby řádek drží místo prázdný.
  const todayParts = (key: string) =>
    featured && featuredTrail && today
      ? uiT(key, locale).split(/(\{world\}|\{trail\})/).map((part, i) =>
            part === '{world}' ? (
              <a key={i} href={withBase(base, worldPath(featured.id))}>{t(featured.gameTitle, locale)}</a>
            ) : part === '{trail}' ? (
              <a key={i} href={withBase(base, `/putovani/${trailSlug(featuredTrail.trail.id)}/`)}>{uiT(featuredTrail.trail.nameKey, locale)}</a>
            ) : (
              part
            ),
          )
      : '\u00a0';
  // na telefonu kratší znění, aby se řádek vešel nejvýš na dva řádky (majitel 2026-12-15)
  const todayLine = (
    <p className="hp-liveline" aria-live="off">
      <span className="hp-liveline__long">{todayParts('home2.todayLine')}</span>
      <span className="hp-liveline__short">{todayParts('home2.todayLineShort')}</span>
    </p>
  );
  const tagline = (info?: JourneyInfo, descKey?: string) =>
    locale === 'cs' && info?.tagline ? info.tagline : descKey ? uiT(descKey, locale) : '';

  return (
    <div className="hp">
      <section className="hp-night" aria-labelledby="hp-title">
        {/* Úvod (podoba C, 2026-12-15, majitel): nápis, jedna věta, hledání a tiché odkazy na střed. Zkoušené podoby A, B
            a dřívější úvod s výzvou Vydat se na putování smazané po potvrzení (2026-12-15 v noci). */}
        <IntroCover
          todayLine={todayLine}
          atlasHref={withBase(base, '/atlas/')}
          browse={uiT('home2.browseAll', locale).replace('{n}', String(worlds.length))}
          title={<>{titleA}{titleEm}{titleB}</>}
          lead={uiT('home2.lead', locale).replace('{n}', String(worlds.length))}
          find={<HeroFind locale={locale} examples={FIND_EXAMPLES[locale] ?? FIND_EXAMPLES.cs} base={base} />}
          random={uiT('home2.random', locale)}
          onRandom={openRandom}
          about={uiT('footer.aboutProject', locale)}
          aboutHref={withBase(base, '/o-atlasu/')}
          newcomer={{ lead: uiT('home2.newcomerLead', locale), link: uiT('home2.newcomerLink', locale), href: withBase(base, '/putovani/') }}
        />

        {showSky ? (
        <div className="hp-wrap">
          <div className="hp-sky-scroll">
          <div
            className={`hp-sky${litGroup || route ? ' has-lit' : ''}${route ? ' has-route' : ''}`}
            role="group"
            aria-label={uiT('home2.skyAria', locale)}
            style={{
              ['--sky-ratio' as string]: `1000 / ${sky.height}`,
              ['--sky-ratio-narrow' as string]: `1000 / ${Math.round(sky.height * 1.35)}`,
            }}
          >
            <svg className="hp-sky__lines" viewBox={`0 0 1000 ${sky.height}`} preserveAspectRatio="none" aria-hidden="true">
              {sky.lines.map((line, i) => (
                <line
                  key={`l${i}`}
                  className={litGroup === line.chapterId ? 'is-lit' : undefined}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  vectorEffect="non-scaling-stroke"
                  style={hueVars(chapterById[line.chapterId]?.accent)}
                />
              ))}
            </svg>
            {routeStars.length > 1 ? (
              <svg className="hp-sky__route" viewBox={`0 0 1000 ${sky.height}`} preserveAspectRatio="none" aria-hidden="true">
                <polyline points={routeStars.map((st) => `${st.x},${st.y}`).join(' ')} vectorEffect="non-scaling-stroke" />
              </svg>
            ) : null}
            {sky.groups.map((group) => (
              <a
                key={group.chapterId}
                className={`hp-sky__group${litGroup === group.chapterId ? ' is-lit' : ''}`}
                href={`#rejstrik-${group.chapterId}`}
                onMouseEnter={() => setLitGroup(group.chapterId)}
                onMouseLeave={() => setLitGroup(null)}
                onFocus={() => setLitGroup(group.chapterId)}
                onBlur={() => setLitGroup(null)}
                style={{ left: `${group.x / 10}%`, top: `${(group.y / sky.height) * 100}%`, ...hueVars(chapterById[group.chapterId]?.accent) }}
              >
                {uiT(SKY_NAME[group.chapterId] ?? '', locale)}
              </a>
            ))}
            {sky.stars.map((star) => {
              const world = worlds.find((w) => w.id === star.id);
              return (
                <a
                  key={star.id}
                  className={`hp-star${star.set === phase % (groupSets[star.chapterId]?.sets ?? 1) || star.isNew ? ' is-named' : ''}${star.isNew ? ' is-new' : ''}${litGroup === star.chapterId || routeIds.has(star.id) ? ' is-lit' : ''}${routeIds.has(star.id) ? ' is-route' : ''}`}
                  href={withBase(base, worldPath(star.id))}
                  style={{
                    left: `${star.x / 10}%`,
                    top: `${(star.y / sky.height) * 100}%`,
                    ...hueVars(chapterById[star.chapterId]?.accent),
                    ['--s' as string]: `${star.size}px`,
                    ['--wave' as string]: `${(groupSets[star.chapterId]?.order ?? 0) * 180}ms`,
                  }}
                >
                  <i className="hp-star__dot" aria-hidden="true" />
                  {star.isNew ? <span className="hp-star__new">{uiT('home2.newWorld', locale)}</span> : null}
                  <span className="hp-star__name">{(world ? t(world.gameTitle, locale) : star.title).replace(/(\d) (\d)/g, '$1\u00a0$2')}</span>
                </a>
              );
            })}
          </div>
          <div className="hp-sky__scale" aria-hidden="true" />
          </div>
          <nav className="hp-sky__legend" aria-label={uiT('home.realms', locale)}>
            {sky.groups.map((group) => (
              <a key={group.chapterId} href={`#rejstrik-${group.chapterId}`} style={hueVars(chapterById[group.chapterId]?.accent)}>
                <i aria-hidden="true" />
                {uiT(SKY_NAME[group.chapterId] ?? '', locale)}
              </a>
            ))}
          </nav>
          <p className="hp-sky__caption">
            <span className="hp-sky__routes">
              {uiT('home2.skyRoutes', locale)}:{' '}
              <span className="hp-sky__routes-set">
              {skyRoutes.map((trail, i) => (
                <span key={trail.id}>
                  {/* názvy putování obsahují čárky, proto v uvozovkách a výčtem jako ve větě (Vlastní hlas 2026-12-08) */}
                  {i > 0 ? (i === skyRoutes.length - 1 ? (locale === 'en' ? ' and ' : ' a ') : ', ') : ''}
                  {locale === 'en' ? '“' : '„'}
                  <a
                    href={withBase(base, `/putovani/${trailSlug(trail.id)}/`)}
                    className={shownRoute === trail.id ? 'is-on' : undefined}
                    onMouseEnter={() => setRoute(trail.id)}
                    onMouseLeave={() => setRoute(null)}
                    onFocus={() => setRoute(trail.id)}
                    onBlur={() => setRoute(null)}
                  >
                    {uiT(trail.nameKey, locale)}
                  </a>
                  {locale === 'en' ? '”' : '“'}
                </span>
              ))}
              </span>
            </span>
            {latest ? (
              <span>
                {uiT('home2.latest', locale)}:{' '}
                <a href={withBase(base, worldPath(latest.id))}>
                  {t(latest.gameTitle, locale)}
                </a>
              </span>
            ) : null}
          </p>
        </div>
        ) : sea ? (
          <>
            <HomeSea
              sea={sea}
              chapters={chapters}
              locale={locale}
              base={base}
              featuredId={featured?.id}
              newIds={[...newIds]}
              dailyVoyage={today ? featuredTrail?.trail.id : undefined}
              dailyVoyageName={featuredTrail ? uiT(featuredTrail.trail.nameKey, locale) : undefined}
              shownVoyage={route}
              go={{ href: withBase(base, '/more-svetu/'), label: locale === 'cs' ? 'Prozkoumat Moře světů' : 'Explore the Sea of Worlds' }}
            />
            {/* pod mapou cesta na Moře jen na telefonu; na počítači stojí pod růžicí (2026-12-15 v noci) */}
            <div className="hp-wrap">
              <p className="hp-sea__caption hp-sea__caption--go">
                <a className="hp-sea__go" href={withBase(base, '/more-svetu/')}>
                  {locale === 'cs' ? 'Prozkoumat Moře světů' : 'Explore the Sea of Worlds'}
                </a>
              </p>
            </div>
          </>
        ) : null}
      </section>

      <div className="hp-wrap hp-body">
        <ReaderDesk locale={locale} base={base} />

        {/* ---------- Dnes v atlasu: noční kapitola, Svět dne s kresbou, hádanka, co je nového ---------- */}
        <section className="hp-today-sec" aria-labelledby="hp-today-title">
          {/* předěl mezi Mořem a kapitolou: dnešní datum mezi dvěma vlasovými linkami (2026-12-16, majitel) */}
          <div className="hp-divide hp-divide--d" aria-hidden="true">
            <span className="hp-divide__date">
              {today
                ? today.toLocaleDateString(locale === 'en' ? 'en-GB' : 'cs-CZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                : '\u00a0'}
            </span>
          </div>
          <NightChapter titleId="hp-today-title" title={uiT('home2.todayTitle', locale)} sub={uiT('home2.todaySub', locale)} />
          {/* Putování dne je od 2026-12-15 v noci první deska kapitoly Dnes v atlasu (rozbor po úvodu C, majitel: ano);
              Putování dne a Svět dne jsou stejné desky ke čtení, hádanka je hra na tónované desce, Novinky tichý řádek. */}
          {featuredTrail ? (
            <div className="hp-journeys">
              <div className="hp-journeys__head">
                {/* loď z Moře nad námi pluje právě po tomhle putování: pás na mapu navazuje (rozbor titulní strany 2026-12-14) */}
                <p className="hp-kicker hp-journeys__kicker">
                  <ShipGlyph />
                  <span>{uiT('trails.daily', locale)}</span>
                  <span className="hp-journeys__ship">{uiT('home2.dailyShip', locale)}</span>
                </p>
                <a className="hp-link" href={withBase(base, '/putovani/')}>
                  {uiT('trails.all', locale).replace('{n}', String(TRAILS.length))}
                </a>
              </div>
              <div className="hp-journeys__grid">
                <article className={`hp-journey${featuredTrail.info?.image ? ' has-image' : ''}`}>
                  <h3 id="hp-journeys-title" className="hp-journey__title">
                    <a href={withBase(base, `/putovani/${trailSlug(featuredTrail.trail.id)}/`)}>{uiT(featuredTrail.trail.nameKey, locale)}</a>
                  </h3>
                  <div className="hp-journey__top">
                  <div className="hp-journey__intro">
                  <p className="hp-journey__question">{tagline(featuredTrail.info, featuredTrail.trail.descKey)}</p>
                  {featuredTrail.info?.quote && locale === 'cs' ? (
                    <blockquote className="hp-journey__quote">
                      <p>„{featuredTrail.info.quote}“</p>
                      {featuredTrail.info.quoteSource ? <cite>{featuredTrail.info.quoteSource}</cite> : null}
                    </blockquote>
                  ) : null}
                  </div>
                  {featuredTrail.info?.image ? (
                    <a
                      className="hp-journey__img"
                      href={withBase(base, `/putovani/${trailSlug(featuredTrail.trail.id)}/`)}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <img
                        src={featuredTrail.info.image.src}
                        alt=""
                        decoding="async"
                        className={featuredTrail.info.image.ink ? 'has-ink' : undefined}
                        style={inkStyle(featuredTrail.info.image)}
                      />
                      {/* Tónová křivka pro světlý motiv: krémový papír do bílé (po multiply splyne s pásem),
                          střední tóny mlhy o něco tmavší, aby kresba nepůsobila přesvíceně. */}
                      <svg className="hp-journey__tone" aria-hidden="true" focusable="false">
                        <filter id="hp-journey-tone" colorInterpolationFilters="sRGB">
                          <feComponentTransfer>
                            <feFuncR type="gamma" amplitude="1.011" exponent="1.35" offset="0" />
                            <feFuncG type="gamma" amplitude="1.092" exponent="1.35" offset="0" />
                            <feFuncB type="gamma" amplitude="1.178" exponent="1.35" offset="0" />
                          </feComponentTransfer>
                        </filter>
                      </svg>
                    </a>
                  ) : null}
                  </div>
                  <ol className="hp-route" aria-label={uiT('home2.routeAria', locale)}>
                    {featuredTrail.members.map((w, i, all) => (
                      <li key={w.id} style={routeVars(chapterById[w.chapterId]?.accent, chapterById[all[i + 1]?.chapterId]?.accent)}>
                        <a href={withBase(base, worldPath(w.id))}>
                          <i aria-hidden="true" />
                          <span>{t(w.gameTitle, locale).replace(/(\d) (\d{3})/g, '$1\u00a0$2')}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                  {/* zlatý štítek je jen v úvodu; tady tichá cesta do eseje a na Moře */}
                  <p className="hp-journey__go">
                    <a className="hp-journey__read" href={withBase(base, `/putovani/${trailSlug(featuredTrail.trail.id)}/`)}>
                      {uiT('home2.readEssay', locale)}
                    </a>
                    {featuredTrail.info?.minutes ? (
                      <span className="hp-journey__meta">{uiT('home2.journeyEssay', locale).replace('{m}', String(featuredTrail.info.minutes))}</span>
                    ) : null}
                    <a className="hp-journey__sea" href={withBase(base, `/more-svetu/?plavba=${trailSlug(featuredTrail.trail.id)}`)}>
                      <ShipMark />
                      {uiT('trails.sailOnSea', locale)}
                    </a>
                  </p>
                </article>
                <div className="hp-journeys__more">
                  <p className="hp-kicker">{uiT('home2.moreJourneys', locale)}</p>
                  {otherTrails.map(({ trail, info, members }) => (
                    <article key={trail.id} className="hp-journey-small">
                      <a className="hp-journey-small__title" href={withBase(base, `/putovani/${trailSlug(trail.id)}/`)}>
                        {uiT(trail.nameKey, locale)}
                      </a>
                      <span className="hp-journey-small__question">{tagline(info, trail.descKey)}</span>
                      <span className="hp-route hp-route--small" aria-hidden="true">
                        {members.map((w) => (
                          <span key={w.id} style={hueVars(chapterById[w.chapterId]?.accent)}>
                            <i />
                            {t(w.gameTitle, locale).replace(/(\d) (\d{3})/g, '$1\u00a0$2')}
                          </span>
                        ))}
                      </span>
                      <span className="hp-journey-small__foot">
                        {info?.minutes ? (
                          <span className="hp-journey__meta hp-journey-small__meta">
                            {uiT('home2.journeyEssay', locale).replace('{m}', String(info.minutes))}
                          </span>
                        ) : null}
                        {/* plavba po putování: dřív „Další plavby“ pod mapou */}
                        <a className="hp-journey-small__sea" href={withBase(base, `/more-svetu/?plavba=${trailSlug(trail.id)}`)}>
                          <ShipMark />
                          {uiT('home2.sailShort', locale)}
                        </a>
                      </span>
                    </article>
                  ))}
                  {/* zítřejší plavbu majitel 2026-12-16 zrušil: pod Putováním dne zbývalo hodně místa */}
                </div>
              </div>
            </div>
          ) : null}
          <div className="hp-today">
            {featured ? (
              <FeaturedDesk
                world={featured}
                facts={facts[featured.id]}
                chapter={featuredChapter}
                titleOf={(id) => {
                  const w = byId.get(id);
                  return w ? t(w.gameTitle, locale) : id;
                }}
                locale={locale}
                base={base}
              />
            ) : (
              <div className="hp-day hp-day--placeholder" aria-hidden="true" />
            )}
            <div className="hp-riddle">
              {today ? <DailyMystery catalog={worlds} counts={riddleCounts} locale={locale} base={base} today={today} initial={buildRiddle} /> : null}
            </div>
          </div>
          <NewsRow
            news={(news ?? []).filter((item) => !trails.some(({ trail }) => item.path === `/putovani/${trailSlug(trail.id)}/`)).slice(0, 3)}
            charting={charting}
            locale={locale}
            base={base}
          />
        </section>

        {/* ---------- Zmapované světy: polička kreseb po archetypech ---------- */}
        <section className="hp-index" aria-labelledby="hp-index-title">
          <NightChapter titleId="hp-index-title" title={uiT('home2.index', locale)} sub={uiT('home2.indexSub', locale).replace('{n}', String(worlds.length))} />
          {/* Kde začít: tři světy, které zná skoro každý (závěrečný rozbor titulní strany 2026-12-15) */}
          {startWorlds.length >= 2 ? (
            <p className="hp-start">
              {uiT('home2.startHere', locale)}{' '}
              {joinNodes(
                startWorlds.map((w) => (
                  <a key={w.id} href={withBase(base, worldPath(w.id))}>
                    {t(w.gameTitle, locale)}
                  </a>
                )),
                locale,
              )}
              .
            </p>
          ) : null}
          <Shelf chapters={chapters} worlds={worlds} facts={facts} locale={locale} base={base} />
          {/* odkazy dál pod poličkou, ne v nočním pásu (2026-12-15, majitel) */}
          <p className="hp-shelf__more">
            <a href={withBase(base, '/archetypy/')}>{uiT('home2.indexCompare', locale)}</a>
            <a href={withBase(base, '/atlas/')}>{uiT('home2.indexAll', locale)}</a>
          </p>
        </section>

        {/* ---------- Který svět je tvůj? ---------- */}
        <section className="hp-compass" aria-labelledby="hp-compass-title">
          <NightChapter titleId="hp-compass-title" title={uiT('home2.compassTitle', locale)} sub={uiT('home.compassLead', locale)} />
          <WorldCompass worlds={worlds} locale={locale} base={base} alwaysOpen bare />
        </section>

        {/* Plánek atlasu (rozbor titulní strany 2026-12-14): od 2026-12-15 v noci na konci nad esejí (majitel), od
            2026-12-16 jako vlastní noční kapitola (majitel: vypadal jako součást kompasu). */}
        <section className="hp-plan-sec" aria-labelledby="hp-plan-h">
          <NightChapter titleId="hp-plan-h" title={uiT('home2.planTitle', locale)} sub={uiT('home2.planSub', locale)} />
          <div className="hp-plan">
          {/* Světy a Čtení napříč: dvě rovnocenné položky se stejnou podobou (2026-12-15, majitel: Atlas
              a Srovnání patří do stejného oddílu, tak ať nejsou každý jinak) */}
          {[
            {
              label: 'home2.planWorldsLabel',
              items: [
                { to: '/atlas/', name: 'nav.atlas', desc: 'home2.planAtlas', n: worlds.filter((w) => !w.draft).length },
                { to: '/srovnani/', name: 'nav.compare', desc: 'home2.planCompare' },
              ],
            },
            {
              label: 'home2.planReadLabel',
              items: [
                { to: '/putovani/', name: 'nav.trails', desc: 'home2.planTrails', n: TRAILS.length },
                { to: '/more-svetu/', name: 'nav.sea', desc: 'home2.planSea' },
              ],
            },
          ].map((col) => (
            <div className="hp-plan__col" key={col.label}>
              <p className="hp-plan__label">{uiT(col.label, locale)}</p>
              <ul className="hp-plan__pair">
                {col.items.map((item) => (
                  <li key={item.to}>
                    <a className="hp-plan__name" href={withBase(base, item.to)}>
                      {uiT(item.name, locale)}
                    </a>
                    <p className="hp-plan__desc">{uiT(item.desc, locale).replace('{n}', String(item.n ?? ''))}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="hp-plan__col">
            <p className="hp-plan__label">{uiT('home2.planViewsLabel', locale)}</p>
            <ul className="hp-plan__views">
              {EXPLORE_VIEWS.map((view) => (
                <li key={view.id}>
                  <a href={withBase(base, view.to)}>
                    <ViewGlyph id={view.id} />
                    {uiT(view.title, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="hp-plan__foot">
            {uiT('home2.planFoot', locale)}{' '}
            <a href={withBase(base, '/o-atlasu/')}>{uiT('footer.aboutProject', locale)}</a>{' '}
            {uiT('home2.planFootAnd', locale)}{' '}
            <a href={withBase(base, '/vysvetlivky/')}>{uiT('footer.method', locale)}</a>.
          </p>
          </div>
        </section>

        <section className="hp-essay-row" aria-label={uiT('essay.title', locale)}>
          <article className="hp-essay">
            <p className="hp-kicker">{uiT('essay.homeKicker', locale)}</p>
            <h2 className="hp-essay__title">
              <a href={withBase(base, '/anatomie-herniho-lore/')}>{uiT('essay.title', locale)}</a>
            </h2>
            <p className="hp-essay__lead">{uiT('essay.homeLead', locale)}</p>
            <a className="hp-link" href={withBase(base, '/anatomie-herniho-lore/')}>
              {uiT('essay.homeCta', locale)}
            </a>
          </article>
          {essayImage ? (
            <a className="hp-essay__img" href={withBase(base, '/anatomie-herniho-lore/')} tabIndex={-1} aria-hidden="true">
              <img
                src={essayImage.src}
                alt=""
                loading="lazy"
                decoding="async"
                className={essayImage.ink ? 'has-ink' : undefined}
                style={
                  {
                    '--pv-mask': `url("${essayImage.mask}")`,
                    ...(essayImage.ink
                      ? {
                          '--pv-mask-ink': `url("${essayImage.ink}")`,
                          '--pv-mask-ink-light': `url("${essayImage.inkLight ?? essayImage.ink}")`,
                        }
                      : {}),
                  } as CSSProperties
                }
              />
            </a>
          ) : null}
        </section>
      </div>
    </div>
  );
}

const GALLERY_PATH = '/galerie-triad/';

/** Maska kresby podle tuše jako v atlasu a u putování. */
function inkStyle(image: { mask: string; ink?: string; inkLight?: string }): CSSProperties {
  return {
    '--pv-mask': `url("${image.mask}")`,
    ...(image.ink
      ? { '--pv-mask-ink': `url("${image.ink}")`, '--pv-mask-ink-light': `url("${image.inkLight ?? image.ink}")` }
      : {}),
  } as CSSProperties;
}

/** Loď ze znaku atlasu: tatáž, která na Moři pluje po Putování dne. */
function ShipGlyph() {
  return (
    <svg className="hp-ship" viewBox={SAIL_VIEWBOX} aria-hidden="true" focusable="false">
      <g transform={BOAT_TRANSFORM}>
        <path d={FEATHER} fillRule="evenodd" />
        <path d={HULL} fillRule="evenodd" />
        <g transform={WAVE_TRANSFORM}>
          <path className="hp-ship__wave" d={WAVE} fillRule="evenodd" />
        </g>
      </g>
    </svg>
  );
}

/** Tónová křivka kreseb světů ve světlém motivu (papír do bílé, po multiply splyne s podkladem). */
function WorldTone() {
  return (
    <svg className="hp-tone" aria-hidden="true" focusable="false">
      <filter id="hp-world-tone" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
          <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
          <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

function WorldArt({ image, href, className }: { image: TrailImage; href: string; className: string }) {
  return (
    <a className={className} href={href} tabIndex={-1} aria-hidden="true">
      <img src={image.src} alt="" loading="lazy" decoding="async" className={image.ink ? 'has-ink' : undefined} style={inkStyle(image)} />
    </a>
  );
}

/** Výčet odkazů česky („A, B a C“). */
function joinNodes(parts: ReactNode[], locale: Locale) {
  const and = locale === 'en' ? ' and ' : ' a ';
  return parts.map((p, i) => (
    <span key={i}>
      {i > 0 ? (i === parts.length - 1 ? and : ', ') : null}
      {p}
    </span>
  ));
}

/** Svět dne jako deska s kresbou (stejná skladba jako v atlasu). */
function FeaturedDesk({
  world,
  facts,
  chapter,
  titleOf,
  locale,
  base,
}: {
  world: World;
  facts?: HomeWorldFacts;
  chapter?: ChapterCardData;
  titleOf: (id: string) => string;
  locale: Locale;
  base: string;
}) {
  const href = withBase(base, worldPath(world.id));
  return (
    <article className={`hp-day${facts?.image ? ' has-image' : ''}`} style={hueVars(chapter?.accent)}>
      <WorldTone />
      {/* název části jako u Putování dne, Hádanky a Novinek (2026-12-16, majitel: oddělit výrazněji) */}
      <p className="hp-part hp-day__part">{uiT('home.featured', locale)}</p>
      {facts?.image ? <WorldArt image={facts.image} href={href} className="hp-day__art" /> : null}
      <div className="hp-day__text">
        <p className="hp-day__label">
          <span className="hp-day__tag">
            {[chapter ? t(chapter.short ?? chapter.title, locale) : '', t(world.metadata.genreProfile, locale)].filter(Boolean).join(' · ')}
          </span>
        </p>
        <h3 className="hp-day__title">
          <a href={href}>{t(world.gameTitle, locale)}</a>
        </h3>
        <p className="hp-day__core">{t(world.core, locale)}</p>
        <dl className="hp-day__facts">
          {facts?.sin ? (
            <div>
              <dt>{uiT('card.originalSin', locale)}</dt>
              <dd>
                <a href={withBase(base, `${GALLERY_PATH}#${facts.sin.id}`)}>{t(facts.sin.label, locale)}</a>
              </dd>
            </div>
          ) : null}
          {facts?.dilemma ? (
            <div>
              <dt>{uiT('card.centralDilemma', locale)}</dt>
              <dd>
                <a href={withBase(base, `${GALLERY_PATH}#${facts.dilemma.id}`)}>{t(facts.dilemma.label, locale)}</a>
              </dd>
            </div>
          ) : null}
          {facts?.kin.length ? (
            <div>
              <dt>{uiT('atlasPage.kin', locale)}</dt>
              <dd>
                {joinNodes(
                  facts.kin.map((id) => (
                    <a key={id} href={withBase(base, worldPath(id))}>
                      {titleOf(id)}
                    </a>
                  )),
                  locale,
                )}
              </dd>
            </div>
          ) : null}
        </dl>
        <p className="hp-day__go">
          <a className="hp-day__explore" href={href}>
            {uiT('atlasPage.exploreWorld', locale)}
          </a>
          {/* odkaz a doba čtení spolu: na telefonu stojí doba čtení pod odkazem, ne osiřelá na dalším řádku */}
          <span className="hp-day__read">
            <a href={withBase(base, worldPath(world.id, 'chronicle'))}>{uiT('home.readChronicle', locale).replace(/\s*→$/, '')}</a>
            {facts?.minutes ? <span className="hp-day__minutes">{uiT('home2.dayMinutes', locale).replace('{m}', String(facts.minutes))}</span> : null}
          </span>
        </p>
      </div>
    </article>
  );
}

export type HomeNewsItem = {
  kind: 'world' | 'journey' | 'essay' | 'page';
  /** u nové stránky znak pohledu (site-nav.tsx) nebo `sea` = loď ze znaku */
  glyph?: string;
  title: string;
  path: string;
  date: string;
  /** archetyp u světa */
  label?: { en: string; cs?: string };
  accent?: ChapterCardData['accent'];
  image?: TrailImage | null;
  /** krátký lákavý text: jádro světa, otázka putování nebo eseje (2026-12-16, majitel) */
  teaser?: string;
};

/** Pod Světem dne: tři poslední novinky atlasu (světy, putování, eseje) oddělené svislými linkami;
    co se chystá a RSS v řádku nad nimi (2026-12-15, majitel). */
function NewsRow({
  news,
  charting,
  locale,
  base,
}: {
  news: HomeNewsItem[];
  charting?: { writing: string | null; reveal: string | null };
  locale: Locale;
  base: string;
}) {
  const date = (iso?: string) =>
    iso ? new Date(`${iso}T12:00:00`).toLocaleDateString(locale === 'en' ? 'en-GB' : 'cs-CZ', { day: 'numeric', month: 'long' }) : '';
  if (!news.length) return null;
  const kindLabel = (item: HomeNewsItem) =>
    item.kind === 'world'
      ? item.label
        ? t(item.label, locale)
        : ''
      : uiT(item.kind === 'journey' ? 'home2.newsJourney' : item.kind === 'page' ? 'home2.newsPage' : 'home2.newsEssay', locale);
  return (
    <div className="hp-news">
      <div className="hp-news__head">
        <p className="hp-news__label hp-part">
          {uiT('home2.newsTitle', locale)}
        </p>
        {charting?.writing || charting?.reveal ? (
          <p className="hp-news__next">
            {charting?.writing ? (
              <span>
                {uiT('about.nextWriting', locale)} <strong>{charting.writing}</strong>.
              </span>
            ) : null}
            {charting?.reveal ? <span>{uiT('about.nextReveal', locale).replace('{date}', date(charting.reveal))}</span> : null}
          </p>
        ) : null}
      </div>
      <NewsSignup locale={locale} />
      <ul className="hp-news__list">
        {news.map((item) => {
          const href = withBase(base, item.path);
          return (
            <li key={item.path} style={hueVars(item.accent)} className={item.accent ? undefined : 'is-plain'}>
              {item.image ? (
                <WorldArt image={item.image} href={href} className="hp-news__art" />
              ) : item.glyph ? (
                // nová stránka nemá kresbu: její znak tuší ve zlatě jako v panelu Prozkoumat
                <a className="hp-news__art hp-news__glyph" href={href} tabIndex={-1} aria-hidden="true">
                  {item.glyph === 'sea' ? <ShipMark /> : <ViewGlyph id={item.glyph as (typeof EXPLORE_VIEWS)[number]['id']} />}
                </a>
              ) : null}
              <span className="hp-news__text">
                <span className="hp-news__meta">{[kindLabel(item), date(item.date)].filter(Boolean).join(' · ')}</span>
                <a className="hp-news__name" href={href}>
                  {item.title}
                </a>
                {item.teaser ? <span className="hp-news__teaser">{item.teaser}</span> : null}
              </span>
            </li>
          );
        })}
      </ul>
      {/* odběr přes RSS až na konci oddílu (2026-12-15 večer, majitel), ne hned pod nadpisem */}
      <p className="hp-news__foot">
        <a className="hp-news__rss" href={withBase(base, '/rss.xml')} type="application/rss+xml">
          {uiT('about.rss', locale)}
        </a>
      </p>
    </div>
  );
}

/** Zmapované světy jako polička: archetyp nad řadou kreseb; najetí ukáže jádro ve lístku nad kresbou,
    takže se nic nepřeskládá (2026-12-15, majitel: text pod archetypem poskakoval). */

/** Kolik kreseb se na počítači vejde na jeden řádek poličky; dva archetypy stojí vedle sebe, když se vejdou. */
const SHELF_LINE = 10;

/**
 * Řádky poličky (2026-12-15, majitel: s přibývajícími světy se polička nesmí přeskupovat).
 * Archetypy jdou v pořadí atlasu; dva sousední stojí na řádku vedle sebe, když se jejich světy vejdou.
 * Počítá se se všemi světy včetně těch, které se teprve odkryjí (`total`), takže dvojice i šířky řádků
 * zůstanou stejné od prvního dne a nové světy jen doplňují místo.
 */
function shelfLines(chapters: ChapterCardData[]): ChapterCardData[][] {
  const size = (c: ChapterCardData) => Math.max(c.count, c.total ?? 0);
  const lines: ChapterCardData[][] = [];
  for (const c of chapters) {
    if (size(c) === 0) continue;
    const last = lines[lines.length - 1];
    if (last && last.length === 1 && size(last[0]) + size(c) <= SHELF_LINE) last.push(c);
    else lines.push([c]);
  }
  return lines;
}

function Shelf({
  chapters,
  worlds,
  facts,
  locale,
  base,
}: {
  chapters: ChapterCardData[];
  worlds: World[];
  facts: Record<string, HomeWorldFacts>;
  locale: Locale;
  base: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ id: string; x: number; y: number; below: boolean } | null>(null);
  const show = (id: string, el: HTMLElement) => {
    const box = boxRef.current;
    if (!box) return;
    const r = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const half = 160;
    const x = Math.min(Math.max(r.left + r.width / 2 - b.left, half), b.width - half);
    // lístek nad kresbou; když by nahoře zajel pod hlavičku webu, pod jménem
    const below = r.top < 260;
    setTip({ id, x, y: below ? r.bottom - b.top + 6 : r.top - b.top - 8, below });
  };
  const tipWorld = tip ? worlds.find((w) => w.id === tip.id) : undefined;
  const tipChapter = tipWorld ? chapters.find((c) => c.id === tipWorld.chapterId) : undefined;
  return (
    <div className="hp-shelf" ref={boxRef} onMouseLeave={() => setTip(null)}>
      {shelfLines(chapters).map((line) => (
        <div key={line.map((c) => c.id).join('+')} className={`hp-shelf__line${line.length > 1 ? ' is-pair' : ''}`}>
      {line.map((chapter) => {
        const items = worlds
          .filter((w) => w.chapterId === chapter.id)
          .sort((a, b) => t(a.gameTitle, locale).localeCompare(t(b.gameTitle, locale), 'cs'));
        if (!items.length) return null;
        return (
          <div
            key={chapter.id}
            id={`rejstrik-${chapter.id}`}
            className="hp-shelf__row"
            style={{ ...hueVars(chapter.accent), '--n': Math.max(items.length, chapter.total ?? 0) } as CSSProperties}
          >
            <p className="hp-shelf__head">
              <a className="hp-shelf__name" href={withBase(base, `/archetypy/${chapter.id}/`)}>
                {t(chapter.short ?? chapter.title, locale)}
              </a>
              <span className="hp-shelf__count">{items.length}</span>
              <span className="hp-shelf__core">{t(chapter.thesis, locale)}</span>
            </p>
            <ul className="hp-shelf__items">
              {items.map((w) => {
                const f = facts[w.id];
                const href = withBase(base, worldPath(w.id));
                return (
                  <li key={w.id}>
                    <a
                      className={`hp-shelf__item${tip?.id === w.id ? ' is-lit' : ''}`}
                      href={href}
                      onMouseEnter={(e) => show(w.id, e.currentTarget)}
                      onFocus={(e) => show(w.id, e.currentTarget)}
                      onBlur={() => setTip((cur) => (cur?.id === w.id ? null : cur))}
                    >
                      <span className="hp-shelf__art" aria-hidden="true">
                        {f?.image ? (
                          <img src={f.image.src} alt="" loading="lazy" decoding="async" className={f.image.ink ? 'has-ink' : undefined} style={inkStyle(f.image)} />
                        ) : null}
                      </span>
                      <span className="hp-shelf__title">{t(w.gameTitle, locale).replace(/(\d) (\d{3})/g, '$1\u00a0$2')}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
        </div>
      ))}
      {tip && tipWorld ? (
        <div
          className={`hp-shelf__tip is-night${tip.below ? ' is-below' : ''}`}
          style={{ left: tip.x, top: tip.y, ...hueVars(tipChapter?.accent) }}
          aria-hidden="true"
        >
          <span className="hp-shelf__tip-kicker">
            {[tipChapter ? t(tipChapter.short ?? tipChapter.title, locale) : '', tipWorld.metadata.genreProfile ? t(tipWorld.metadata.genreProfile, locale) : '']
              .filter(Boolean)
              .join(' · ')}
          </span>
          <strong className="hp-shelf__tip-name">{t(tipWorld.gameTitle, locale)}</strong>
          <span className="hp-shelf__tip-core">{t(tipWorld.core, locale)}</span>
          {facts[tipWorld.id]?.minutes ? (
            <span className="hp-shelf__tip-minutes">{uiT('home2.chronicleMinutes', locale).replace('{m}', String(facts[tipWorld.id]?.minutes))}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Úvod titulní strany: nápis, první věta úvodu, hledání a tři tiché odkazy, pod nimi živý řádek (jen na telefonu). */
function IntroCover({
  title, lead, find, random, onRandom, about, aboutHref, todayLine, atlasHref, browse, newcomer,
}: {
  newcomer: { lead: string; link: string; href: string };
  todayLine: ReactNode;
  atlasHref: string;
  browse: string;
  title: ReactNode;
  lead: string;
  find: ReactNode;
  random: string;
  onRandom: () => void;
  about: string;
  aboutHref: string;
}) {
  const short = lead.split(/(?<=\.)\s/)[0];
  return (
    <div className="hp-wrap hp-cover hp-cover--c">
      <div className="hp-cover__main">
        <h1 id="hp-title" className="hp-cover__title">{title}</h1>
        <p className="hp-cover__lead">{short}</p>
      </div>
      <div className="hp-cover__find">
        {find}
        <p className="hp-cover__links">
          <button type="button" className="hp-hero__random" onClick={onRandom}>
            <span className="hp-hero__random-label">{random}</span>
          </button>
          {/* cesta pro toho, kdo nic konkrétního nehledá (2026-12-15 večer) */}
          <a className="hp-hero__atlas hp-cover__browse" href={atlasHref}>{browse}</a>
          <a className="hp-hero__atlas hp-hero__about" href={aboutHref}>{about}</a>
        </p>
        {/* vstup pro čtenáře, který hry nezná (dávka 1 Gemini, 2026-12-16) */}
        <p className="hp-cover__newcomer">
          {newcomer.lead} <a href={newcomer.href}>{newcomer.link}</a>
        </p>
        {todayLine}
      </div>
    </div>
  );
}

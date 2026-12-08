import type { LocalizedString, World } from '../../schemas/world';
import { joinList } from '../../lib/list-join';
import { t, uiT, type Locale } from '../../lib/i18n';

/** Údaje ke světu, které se skládají při sestavení (kronika, putování). */
export type WorldTeaserExtra = {
  minutes: number;
  journeys: number;
};

const FACTS = [
  ['atmosphere', 'card.atmosphere'],
  ['historicalDepth', 'card.historicalDepth'],
  ['spatialScope', 'card.spatialScope'],
  ['sourceOfPower', 'card.sourceOfPower'],
] as const;

/**
 * Box světa na stránce archetypu (2026-11-22): název kroniky, název a podžánr, studio · roky · vesmír,
 * jádro, ústřední dilema, čtyři údaje charakteru, témata a dole odkazy na kroniku a putování.
 * Souřadnice záměrně ne (profil archetypu je v hlavičce stránky).
 */
export default function WorldTeaser({
  world,
  href,
  compareHref,
  locale,
  extra,
  themeLabels,
}: {
  world: World;
  href: string;
  compareHref: string;
  locale: Locale;
  extra?: WorldTeaserExtra;
  themeLabels?: Record<string, LocalizedString>;
}) {
  const genre = t(world.metadata.genreProfile, locale);
  const universe = (world.universe ?? []).slice(0, 2).map((u) => t(u, locale));
  /* studio a roky na jednom řádku, vesmír na druhém (Vlastní hlas 2026-12-08: bez řetězu „A · B · C“) */
  const meta = [joinList(world.studios, locale), world.yearRange].filter(Boolean).join(', ');
  const place = joinList(universe, locale);
  const dilemma = t(world.triad.centralDilemma, locale);
  const themes = themeLabels
    ? world.themes.slice(0, 4).map((slug) => (themeLabels[slug] ? t(themeLabels[slug], locale) : slug))
    : [];
  const journeys = extra?.journeys ?? 0;

  return (
    <article className="world-teaser">
      <div className="world-teaser__top">
        <span className="world-teaser__chronicle">{t(world.chronicleTitle, locale)}</span>
        <a className="catalog-card__compare" href={compareHref}>
          {uiT('home.compareAdd', locale)}
        </a>
      </div>
      <a href={href} className="world-teaser__body">
        <h3 className="world-teaser__title">
          {t(world.gameTitle, locale)}
          {genre ? <span className="world-teaser__genre"> ({genre})</span> : null}
        </h3>
        {meta || place ? (
          <p className="world-teaser__meta">
            {meta}
            {place ? <span className="world-teaser__place">{place}</span> : null}
          </p>
        ) : null}
        <p className="world-teaser__core">{t(world.core, locale)}</p>
        {dilemma ? (
          <div className="world-teaser__dilemma">
            <span className="world-teaser__label">{uiT('card.centralDilemma', locale)}</span>
            <p>{dilemma}</p>
          </div>
        ) : null}
        <dl className="world-teaser__facts">
          {FACTS.map(([field, label]) => {
            const value = t(world.metadata[field], locale);
            return value ? (
              <div key={field}>
                <dt className="world-teaser__label">{uiT(label, locale)}</dt>
                <dd>{value}</dd>
              </div>
            ) : null;
          })}
        </dl>
        {themes.length ? (
          <p className="world-teaser__themes" aria-label={uiT('card.themesHeading', locale)}>
            {joinList(themes, locale)}
          </p>
        ) : null}
      </a>
      <div className="world-teaser__foot">
        <a href={`${href}?view=chronicle`}>
          {uiT('chapterPage.chronicleLink', locale).replace('{m}', String(extra?.minutes ?? ''))}
          
        </a>
        {journeys > 0 ? (
          <a href={`${href}?view=journeys`}>
            {uiT(journeys === 1 ? 'chapterPage.journeysOne' : 'chapterPage.journeysMany', locale).replace(
              '{n}',
              String(journeys),
            )}
            
          </a>
        ) : null}
      </div>
    </article>
  );
}

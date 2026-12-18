import { useState, type CSSProperties } from 'react';
import type { LocalizedString, World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { themePath } from '../../lib/themes';
import type { AtlasWorld } from '../../lib/atlas-facts';
import AxisBars from './AxisBars';
import { worldPath } from '../../lib/paths';

/**
 * Pruhy souřadnic na kartě katalogu (2026-12-10, majitel: zatím bez, rozhodnutí otevřené).
 * Návrat = přepnout na true; karta pak pod tématy ukáže pětidílný pruh jako dřív.
 */
export const CATALOG_AXES = false;

/** Galerie triád (GALLERY_PATH v triad-types.ts; ten modul by do prohlížeče přivezl celé zařazení triád). */
const GALLERY_PATH = '/galerie-triad/';

type Props = {
  world: World;
  facts?: AtlasWorld;
  locale: Locale;
  base: string;
  themeLabels: Record<string, LocalizedString>;
  accent?: { light: string; dark: string };
  isNew?: boolean;
  isFeatured?: boolean;
  /** Jméno světa podle id (nejbližší příbuzní). */
  titleOf?: (id: string) => string;
  /** Téma z filtru: na kartě vždy vidět a tučně. */
  activeTheme?: string;
};

/** Témat na kartě nejvýš tolik (dávka C, 2026-12-11), zbytek za „a další N“. */
const THEMES_SHOWN = 3;

export function moreLabel(n: number, locale: Locale) {
  if (n === 1) return uiT('atlasPage.themesMoreOne', locale);
  return uiT(n <= 4 ? 'atlasPage.themesMoreFew' : 'atlasPage.themesMore', locale).replace('{n}', String(n));
}

/** Ikona Srovnat: dva kruhy jako v hlavičce stránky světa. */
export function CompareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="9" cy="12" r="6" />
      <circle cx="15" cy="12" r="6" />
    </svg>
  );
}

/** Zlatá hvězda „Nově zmapováno“ jako v drobečcích stránky světa. */
export function NewStar({ locale }: { locale: Locale }) {
  return (
    <span className="catalog-card__new">
      <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
        <path d="M6 0.6l1.5 3.9 3.9 1.5-3.9 1.5L6 11.4 4.5 7.5 0.6 6l3.9-1.5z" />
      </svg>
      {uiT('home.newEntry', locale)}
    </span>
  );
}

/** Svět dne: zlatý maják jako na Moři světů a na titulní straně. */
export function FeaturedMark({ locale }: { locale: Locale }) {
  return (
    <span className="catalog-card__day">
      <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
        <path className="catalog-card__day-tower" d="M5.6 13 6.2 6h1.6l.6 7Z" />
        <path className="catalog-card__day-lamp" d="M5.7 3.4h2.6V6H5.7Z" />
        <path className="catalog-card__day-ray" d="M4.6 4.1 1 2.8M4.6 5.3 1 6.6M9.4 4.1 13 2.8M9.4 5.3 13 6.6" />
      </svg>
      {uiT('atlasPage.worldOfDay', locale)}
    </span>
  );
}

/**
 * Karta světa v katalogu (přestavba 2026-12-10): kresba světa nahoře, profil archetypu a vesmír, název, celé jádro,
 * typ prvotního hříchu a ústředního dilematu (odkazy do Galerie triád) a témata (odkazy na stránky témat).
 */
export default function CatalogWorldCard({ world, facts, locale, base, themeLabels, accent, isNew = false, isFeatured = false, titleOf, activeTheme }: Props) {
  const [allThemes, setAllThemes] = useState(false);
  // vybrané téma z filtru dopředu, aby bylo vidět i za třetím místem
  const themes = activeTheme && world.themes.includes(activeTheme) ? [activeTheme, ...world.themes.filter((x) => x !== activeTheme)] : world.themes;
  const shownThemes = allThemes ? themes : themes.slice(0, THEMES_SHOWN);
  const hiddenThemes = themes.length - shownThemes.length;
  const genre = t(world.metadata.genreProfile, locale);
  const universe = world.universe?.[0] ? t(world.universe[0], locale) : '';
  const tag = [genre, universe].filter(Boolean).join(' · ');
  const href = withBase(base, worldPath(world.id));
  const title = t(world.gameTitle, locale);
  const image = facts?.image;
  const hueVars = accent
    ? ({
        '--chapter-hue-light': accent.light,
        '--chapter-hue-dark': accent.dark,
      } as CSSProperties)
    : undefined;

  return (
    <article id={`atlas-card-${world.id}`} className={`catalog-card${image ? ' has-image' : ''}${isFeatured ? ' is-featured' : ''}`} style={hueVars}>
      <a className="catalog-card__body" href={href}>
        {image ? (
          <span className="catalog-card__art" aria-hidden="true">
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
          </span>
        ) : (
          <span className="catalog-card__art is-empty" aria-hidden="true" />
        )}
        <span className="catalog-card__meta">
          {tag ? <span className="catalog-card__tag">{tag}</span> : null}
          {isNew ? <NewStar locale={locale} /> : null}
          {isFeatured ? <FeaturedMark locale={locale} /> : null}
        </span>
        <h3 className="catalog-card__title">{title}</h3>
        <p className="catalog-card__core">{t(world.core, locale)}</p>
      </a>
      <a
        className="catalog-card__compare"
        href={withBase(base, `/srovnani/?w=${world.id}`)}
        title={`${uiT('home.compareAdd', locale)}: ${title}`}
        aria-label={`${uiT('home.compareAdd', locale)}: ${title}`}
      >
        <CompareIcon />
      </a>
      {facts?.sin || facts?.dilemma ? (
        <dl className="catalog-card__triad">
          {facts.sin ? (
            <div>
              <dt>{uiT('card.originalSin', locale)}</dt>
              <dd>
                <a href={withBase(base, `${GALLERY_PATH}#${facts.sin.id}`)}>{t(facts.sin.label, locale)}</a>
              </dd>
            </div>
          ) : null}
          {facts.dilemma ? (
            <div>
              <dt>{uiT('card.centralDilemma', locale)}</dt>
              <dd>
                <a href={withBase(base, `${GALLERY_PATH}#${facts.dilemma.id}`)}>{t(facts.dilemma.label, locale)}</a>
              </dd>
            </div>
          ) : null}
          {facts.memoryLabel || facts.myth ? (
            <div className="catalog-card__memory">
              <dt>{uiT('atlasPage.memory', locale)}</dt>
              <dd>
                <a href={withBase(base, worldPath(world.id, 'card', { hash: 'hlubina-sveta' }))}>
                  {facts.memoryLabel ? t(facts.memoryLabel, locale) : uiT('atlasPage.mythOnly', locale)}
                  {facts.memoryLabel && facts.myth ? <span className="catalog-card__myth">{` · ${uiT('atlasPage.mythOnly', locale)}`}</span> : null}
                </a>
              </dd>
            </div>
          ) : null}
          {facts.kin?.length && titleOf ? (
            <div className="catalog-card__kin">
              <dt>{uiT('atlasPage.kin', locale)}</dt>
              <dd>
                {facts.kin.map((id, i) => (
                  <span key={id}>
                    {i > 0 ? (i === facts.kin.length - 1 ? (locale === 'en' ? ' and ' : ' a ') : ', ') : null}
                    <a href={withBase(base, worldPath(id))}>{titleOf(id)}</a>
                  </span>
                ))}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : (
        <span className="catalog-card__triad is-empty" aria-hidden="true" />
      )}
      {CATALOG_AXES ? <AxisBars world={world} locale={locale} compact /> : null}
      {world.themes.length ? (
        <p className="catalog-card__themes" aria-label={uiT('card.themesHeading', locale)}>
          {shownThemes.map((slug, i) => (
            <span key={slug}>
              {i > 0 ? <span className="catalog-card__sep">, </span> : null}
              <a href={withBase(base, themePath(slug))} className={slug === activeTheme ? 'is-active' : undefined}>
                {themeLabels[slug] ? t(themeLabels[slug], locale) : slug}
              </a>
            </span>
          ))}
          {hiddenThemes > 0 ? (
            <>
              {' '}
              <button type="button" className="catalog-card__more-themes" onClick={() => setAllThemes(true)}>
                {moreLabel(hiddenThemes, locale)}
              </button>
            </>
          ) : null}
        </p>
      ) : (
        <span className="catalog-card__themes is-empty" aria-hidden="true" />
      )}
    </article>
  );
}

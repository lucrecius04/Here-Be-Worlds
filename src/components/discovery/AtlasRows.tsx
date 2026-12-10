/**
 * Rejstřík katalogu atlasu (2026-12-10, rozbor Atlasu bod B1): hustý seznam světů po řádcích jako rejstřík putování.
 * Řádek: tečka v barvě archetypu, název, profil archetypu, studio, roky a paměť světa; na počítači malá kresba světa.
 * Na telefonu název a pod ním profil a roky. Celý řádek je odkaz na stránku světa, vpravo ikona Srovnat.
 */
import type { CSSProperties } from 'react';
import type { World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import type { AtlasWorld } from '../../lib/atlas-facts';
import { CompareIcon, FeaturedMark, NewStar } from './CatalogWorldCard';

type Props = {
  worlds: World[];
  facts: Record<string, AtlasWorld>;
  accentOf: (w: World) => { light: string; dark: string };
  newIds: Set<string>;
  featuredId?: string | null;
  base: string;
  locale: Locale;
  /** Hlavička sloupců jen nad první skupinou. */
  head?: boolean;
};

export default function AtlasRows({ worlds, facts, accentOf, newIds, featuredId, base, locale, head = false }: Props) {
  return (
    <div className="atlas-rows">
      {head ? (
        <div className="atlas-rows__head" aria-hidden="true">
          <span className="atlas-row__cell atlas-row__cell--world">{uiT('atlasPage.colWorld', locale)}</span>
          <span className="atlas-row__cell atlas-row__cell--profile">{uiT('atlasPage.colProfile', locale)}</span>
          <span className="atlas-row__cell atlas-row__cell--studio">{uiT('atlasPage.colStudio', locale)}</span>
          <span className="atlas-row__cell atlas-row__cell--years">{uiT('atlasPage.colYears', locale)}</span>
          <span className="atlas-row__cell atlas-row__cell--memory">{uiT('atlasPage.colMemory', locale)}</span>
        </div>
      ) : null}
      <ul className="atlas-rows__list">
        {worlds.map((w) => {
          const f = facts[w.id];
          const accent = accentOf(w);
          const title = t(w.gameTitle, locale);
          const memory = f?.memoryLabel ? t(f.memoryLabel, locale) : f?.myth ? uiT('atlasPage.mythOnly', locale) : '';
          return (
            <li
              key={w.id}
              className={`atlas-row${featuredId === w.id ? ' is-featured' : ''}`}
              style={{ '--chapter-hue-light': accent.light, '--chapter-hue-dark': accent.dark } as CSSProperties}
            >
              <a className="atlas-row__link" href={withBase(base, `/worlds/${w.id}/`)}>
                <span className="atlas-row__cell atlas-row__cell--world">
                  {f?.image ? (
                    <span className="atlas-row__art" aria-hidden="true">
                      <img
                        src={f.image.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        style={(f.image.ink ? { '--pv-mask-ink': `url("${f.image.ink}")` } : {}) as CSSProperties}
                      />
                    </span>
                  ) : null}
                  <span className="atlas-row__dot" aria-hidden="true" />
                  <span className="atlas-row__title">{title}</span>
                  {newIds.has(w.id) ? <NewStar locale={locale} /> : null}
                  {featuredId === w.id ? <FeaturedMark locale={locale} /> : null}
                </span>
                <span className="atlas-row__cell atlas-row__cell--profile">{t(w.metadata.genreProfile, locale)}</span>
                <span className="atlas-row__cell atlas-row__cell--studio">{f?.studio}</span>
                <span className="atlas-row__cell atlas-row__cell--years">{w.yearRange}</span>
                <span className="atlas-row__cell atlas-row__cell--memory">{memory}</span>
              </a>
              <a
                className="atlas-row__compare"
                href={withBase(base, `/compare/?w=${w.id}`)}
                title={`${uiT('home.compareAdd', locale)}: ${title}`}
                aria-label={`${uiT('home.compareAdd', locale)}: ${title}`}
              >
                <CompareIcon />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

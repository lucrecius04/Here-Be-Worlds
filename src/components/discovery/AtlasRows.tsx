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
import type { SortKey } from '../../lib/atlas-filters';
import { CompareIcon, FeaturedMark, NewStar } from './CatalogWorldCard';
import { worldPath } from '../../lib/paths';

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
  /** Řazení klikem na záhlaví sloupce (dávka C, 2026-12-11): Svět = abeceda, Roky = rok, Paměť = hloubka paměti. */
  sort?: SortKey;
  onSort?: (key: SortKey) => void;
};

/** Hloubka paměti na logaritmické stupnici 1 rok – 1 mld. let jako podíl 0–1 (pásek v rejstříku). */
const depthShare = (years: number | null) => (years && years > 0 ? Math.min(1, Math.max(0.04, Math.log10(years) / 9)) : 0);

export default function AtlasRows({ worlds, facts, accentOf, newIds, featuredId, base, locale, head = false, sort, onSort }: Props) {
  const col = (key: SortKey, label: string, cls: string) =>
    onSort ? (
      <button
        type="button"
        className={`atlas-row__cell ${cls} atlas-rows__sort${sort === key ? ' is-on' : ''}`}
        aria-pressed={sort === key}
        title={uiT('atlasPage.sortBy', locale).replace('{name}', label)}
        onClick={() => onSort(key)}
      >
        {label}
        <span className="atlas-rows__arrow" aria-hidden="true">
          {sort === key ? (key === 'pamet' ? '↓' : '↑') : '↕'}
        </span>
      </button>
    ) : (
      <span className={`atlas-row__cell ${cls}`}>{label}</span>
    );
  return (
    <div className="atlas-rows">
      {head ? (
        <div className="atlas-rows__head">
          {col('abeceda', uiT('atlasPage.colWorld', locale), 'atlas-row__cell--world')}
          <span className="atlas-row__cell atlas-row__cell--profile">{uiT('atlasPage.colProfile', locale)}</span>
          <span className="atlas-row__cell atlas-row__cell--studio">{uiT('atlasPage.colStudio', locale)}</span>
          {col('rok', uiT('atlasPage.colYears', locale), 'atlas-row__cell--years')}
          {col('pamet', uiT('atlasPage.colMemory', locale), 'atlas-row__cell--memory')}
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
              id={`atlas-row-${w.id}`}
              className={`atlas-row${featuredId === w.id ? ' is-featured' : ''}`}
              style={{ '--chapter-hue-light': accent.light, '--chapter-hue-dark': accent.dark } as CSSProperties}
            >
              <a className="atlas-row__link" href={withBase(base, worldPath(w.id))}>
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
                <span className="atlas-row__cell atlas-row__cell--memory">
                  <span className={`atlas-row__depth${f?.myth ? ' is-myth' : ''}`} aria-hidden="true" style={{ '--d': depthShare(f?.memory ?? null) } as CSSProperties} />
                  <span className="atlas-row__memory">{memory}</span>
                </span>
              </a>
              <a
                className="atlas-row__compare"
                href={withBase(base, `/srovnani/?w=${w.id}`)}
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

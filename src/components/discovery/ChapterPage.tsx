import type { CSSProperties } from 'react';
import type { World } from '../../schemas/world';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT, worldCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { isMappedWorld } from '../../lib/atlas-news';
import { axisExtremes, axisSpread } from '../../lib/chapter-portrait';
import AxisRange from './AxisRange';
import WorldTeaser, { type WorldTeaserExtra } from './WorldTeaser';
import { ShareGlyph } from '../narration/glyphs';
import { topRing, zPrep } from '../../lib/archetype-poetics';

type Props = {
  id: string;
  title: LocalizedString;
  thesis: LocalizedString;
  lead?: LocalizedString;
  accent: { light: string; dark: string };
  worlds: World[];
  extras?: Record<string, WorldTeaserExtra>;
  /** Světy jiných archetypů, které sem přesahují. */
  overlapping?: Array<{ id: string; title: LocalizedString; chapter: LocalizedString; accent?: { light: string; dark: string } }>;
  themeLabels?: Record<string, LocalizedString>;
  /** Poetika archetypu: nástroje světů po šesti kruzích (od slova k hráči). */
  poetics?: { counts: number[]; total: number; own: number; rings: LocalizedString[] };
  base: string;
};

export default function ChapterPage({
  id,
  title,
  thesis,
  lead,
  accent,
  worlds,
  extras,
  overlapping = [],
  themeLabels,
  poetics,
  base,
}: Props) {
  const locale = useLocale();
  const hueVars = {
    '--chapter-hue-light': accent.light,
    '--chapter-hue-dark': accent.dark,
  } as CSSProperties;
  const mapped = worlds.filter(isMappedWorld);
  const spread = axisSpread(mapped);
  const extremes = spread ? axisExtremes(mapped, 3) : [];
  const thesisText = t(thesis, locale);
  const leadText = lead ? t(lead, locale) : '';

  return (
    <article className="chapter-page" data-chapter={id} style={hueVars}>
      <header className="chapter-hero page-band">
        <div className="chapter-hero__top">
          <p className="chapter-hero__kicker">{uiT('chapterPage.kicker', locale)}</p>
        </div>
        <div className="chapter-hero__grid">
          <div className="chapter-hero__identity">
            <h1 className="chapter-hero__title display">
              <span className="chapter-hero__name">{t(title, locale)}</span>
            </h1>
            <p className="chapter-hero__thesis">{thesisText}</p>
            {leadText && leadText !== thesisText ? (
              <p className="chapter-hero__lead">{leadText}</p>
            ) : null}
            <p className="chapter-hero__count">{worldCountLabel(mapped.length, locale)}</p>
          </div>
          {spread ? (
            <aside className="chapter-portrait" aria-label={uiT('chapterPage.portrait', locale)}>
              <p className="chapter-portrait__kicker">{uiT('chapterPage.portrait', locale)}</p>
              <AxisRange spread={spread} locale={locale} />
              {extremes.length > 0 ? (
                <ul className="chapter-portrait__extremes">
                  {extremes.map((item) => (
                    <li key={item.axisId}>
                      <span>{uiT(item.labelKey, locale)}</span>
                      <a href={withBase(base, `/worlds/${item.world.id}/`)}>
                        {t(item.world.gameTitle, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </aside>
          ) : null}
        </div>
      </header>
      {worlds.length === 0 ? (
        <p className="catalog-empty">{uiT('chapterPage.empty', locale)}</p>
      ) : (
        <div className="world-grid">
          {worlds.map((world) => (
            <WorldTeaser
              key={world.id}
              world={world}
              href={withBase(base, `/worlds/${world.id}/`)}
              compareHref={withBase(base, `/compare/?w=${world.id}`)}
              locale={locale}
              extra={extras?.[world.id]}
              themeLabels={themeLabels}
            />
          ))}
        </div>
      )}
      {poetics ? (
        <section className="chapter-poetics" aria-labelledby="chapter-poetics-title">
          <ShareGlyph
            counts={poetics.counts}
            own={poetics.own}
            className="chapter-poetics__glyph"
            titles={poetics.rings.map((r, k) => `${t(r, locale)}: ${poetics.counts[k]} ${zPrep(poetics.total, locale)} ${poetics.total}`)}
          />
          <div className="chapter-poetics__text">
            <h2 id="chapter-poetics-title" className="chapter-poetics__label">
              {uiT('chapterPage.poetics', locale)}
            </h2>
            {(() => {
              const top = topRing(poetics.counts);
              const own = poetics.counts.slice(poetics.own).reduce((n, x) => n + x, 0);
              const fill = (key: string, v: Record<string, string>) => uiT(key, locale).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
              const z = zPrep(poetics.total, locale);
              return (
                <p className="chapter-poetics__line">
                  {fill('narrPage.archTop', { ring: t(poetics.rings[top], locale), c: String(poetics.counts[top]), z, n: String(poetics.total) })}{' '}
                  {fill('narrPage.archOwn', { c: String(own), z, n: String(poetics.total) })}
                </p>
              );
            })()}
            <a className="chapter-poetics__go" href={withBase(base, `/poetika-svetu/?archetyp=${id}#od-slova-k-hraci`)}>
              {uiT('chapterPage.poeticsGo', locale)}
            </a>
          </div>
        </section>
      ) : null}
      {overlapping.length ? (
        <section className="chapter-overlap" aria-labelledby="chapter-overlap-title">
          <h2 id="chapter-overlap-title" className="chapter-overlap__label">
            {uiT('chapterPage.overlapsHere', locale)}
          </h2>
          <ul className="chapter-overlap__list">
            {overlapping.map((item) => (
              <li
                key={item.id}
                style={
                  item.accent
                    ? ({ '--hue-l': item.accent.light, '--hue-d': item.accent.dark } as CSSProperties)
                    : undefined
                }
              >
                <a href={withBase(base, `/worlds/${item.id}/`)}>{t(item.title, locale)}</a>
                <span>{t(item.chapter, locale)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

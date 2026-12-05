import type { LocalizedString, World } from '../../schemas/world';
import type { TrailImage } from '../../lib/trail-images';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import WorldImage, { CARD_LAYOUTS, type ImageLayout } from './WorldImage';

type Props = {
  base: string;
  world: World;
  chapterTitle?: LocalizedString;
  /** Název archetypu, do kterého svět přesahuje (`secondaryChapterId`). */
  overlapTitle?: LocalizedString;
  /** Paměť světa slovy (Hlubina času) a zda sahá do mýtického času; odkaz vede na průřez světa v Hlubině. */
  memory?: { span: LocalizedString | null; myth: boolean } | null;
  /** Obrázek světa a jeho uspořádání (useWorldImage ve WorldPageShell). */
  image?: TrailImage | null;
  layout?: ImageLayout;
};

/** Hlavička spisu světa: drobečky, záložka archetypu, velký název a kartotéční údaje. */
export default function WorldPageMasthead({ base, world, chapterTitle, overlapTitle, memory = null, image: worldImage = null, layout = 'jadro' }: Props) {
  const locale = useLocale();
  // v hlavičce jen u variant hlavičky; u jadro / vlevo leží obrázek v kartě
  const image = worldImage && !CARD_LAYOUTS.includes(layout) ? worldImage : null;
  const universe = (world.universe ?? []).map((name) => t(name, locale)).filter(Boolean);
  const genre = t(world.metadata.genreProfile, locale);
  const genreSub = world.metadata.genreProfile.sub ? t(world.metadata.genreProfile.sub, locale) : '';
  const chronicleTitle = t(world.chronicleTitle, locale);
  const facts = [
    world.studios.length ? { label: uiT('world.studio', locale), value: world.studios.join(' · ') } : null,
    world.yearRange ? { label: uiT('world.years', locale), value: world.yearRange } : null,
    universe.length ? { label: uiT('world.universe', locale), value: universe.join(' · ') } : null,
    { label: uiT('world.canonScope', locale), value: t(world.canonScope, locale) },
    memory && (memory.span || memory.myth)
      ? {
          label: uiT('world.memory', locale),
          value: [memory.span ? t(memory.span, locale) : '', memory.myth ? uiT('world.memoryMyth', locale) : ''].filter(Boolean).join(' · '),
          href: withBase(base, `/hlubina-casu/?svet=${world.id}`),
        }
      : null,
  ].filter((item): item is { label: string; value: string; href?: string } => Boolean(item && item.value));
  const archetype = chapterTitle ? t(chapterTitle, locale) : '';

  return (
    <header className={`wp-head${image ? ` has-image wp-head--${layout}` : ''}`}>
      <p className="wp-head__crumbs">
        <a href={withBase(base, '/atlas/')}>{uiT('nav.atlas', locale)}</a>
        {archetype ? (
          <>
            <span aria-hidden="true">/</span>
            <a href={withBase(base, `/chapters/${world.chapterId}/`)} title={uiT('world.genreLine', locale)}>
              {archetype}
            </a>
          </>
        ) : null}
        {/* přesah do druhého archetypu: stejná mluva jako přesah profilu v záložce pod tím */}
        {archetype && overlapTitle && world.secondaryChapterId ? (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {uiT('world.overlap', locale)}{' '}
              <a href={withBase(base, `/chapters/${world.secondaryChapterId}/`)}>{t(overlapTitle, locale)}</a>
            </span>
          </>
        ) : null}
      </p>
      <span className="wp-head__tab" title={uiT('card.genreProfile', locale)}>
        {genre}
        {genreSub ? ` · ${genreSub}` : ''}
      </span>
      <div className="wp-head__main">
        <div className="wp-head__titles">
          <h1 className="wp-head__title">{t(world.gameTitle, locale)}</h1>
          {chronicleTitle ? <p className="wp-head__chronicle">{chronicleTitle}</p> : null}
        </div>
        <dl className="wp-head__facts">
          {facts.map((fact) => (
            <div key={fact.label} className="wp-head__fact">
              <dt>{fact.label}</dt>
              <dd>
                {fact.href ? (
                  <a href={fact.href} className="wp-head__fact-link" title={uiT('world.memoryLink', locale)}>
                    {fact.value}
                  </a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
        {image ? <WorldImage image={image} className="wp-head__image" /> : null}
      </div>
    </header>
  );
}

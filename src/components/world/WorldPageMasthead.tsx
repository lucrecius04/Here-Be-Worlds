import type { ReactNode } from 'react';
import type { LocalizedString, World } from '../../schemas/world';
import { joinList } from '../../lib/list-join';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { worldPath } from '../../lib/paths';

type Props = {
  base: string;
  world: World;
  chapterTitle?: LocalizedString;
  /** Název archetypu, do kterého svět přesahuje (`secondaryChapterId`). */
  overlapTitle?: LocalizedString;
  /** Svět odkrytý v posledních dnech (`isFresh` v atlas-news.ts): štítek „Nově zmapováno“ v drobečcích. */
  fresh?: boolean;
  /** Paměť světa slovy (Hlubina času) a zda sahá do mýtického času; odkaz vede na průřez světa v Hlubině. */
  memory?: { span: LocalizedString | null; myth: boolean } | null;
  /** Akce jako ikony u názvu (jen telefon, dávka H): Srovnat a nabídka Sdílet. */
  actions?: ReactNode;
};

/** Hlavička spisu světa: drobečky, záložka archetypu, velký název a kartotéční údaje. */
export default function WorldPageMasthead({ base, world, chapterTitle, overlapTitle, fresh = false, memory = null, actions = null }: Props) {
  const locale = useLocale();
  const universe = (world.universe ?? []).map((name) => t(name, locale)).filter(Boolean);
  const genre = t(world.metadata.genreProfile, locale);
  const genreSub = world.metadata.genreProfile.sub ? t(world.metadata.genreProfile.sub, locale) : '';
  const chronicleTitle = t(world.chronicleTitle, locale);
  const facts = [
    world.studios.length ? { label: uiT('world.studio', locale), value: joinList(world.studios, locale) } : null,
    world.yearRange ? { label: uiT('world.years', locale), value: world.yearRange } : null,
    universe.length ? { label: uiT('world.universe', locale), value: joinList(universe, locale) } : null,
    { label: uiT('world.canonScope', locale), value: t(world.canonScope, locale) },
    memory && (memory.span || memory.myth)
      ? {
          label: uiT('world.memory', locale),
          value: [memory.span ? t(memory.span, locale) : '', memory.myth ? uiT('world.memoryMyth', locale) : ''].filter(Boolean).join(', '),
          href: withBase(base, worldPath(world.id, 'card', { hash: 'hlubina-sveta' })),
        }
      : null,
  ].filter((item): item is { label: string; value: string; href?: string } => Boolean(item && item.value));
  const archetype = chapterTitle ? t(chapterTitle, locale) : '';
  // na telefonu je blok údajů skrytý; studio a roky zůstanou jako jeden řádek pod názvem kroniky (dávka H)
  const brief = [world.studios.length ? joinList(world.studios, locale) : '', world.yearRange ?? ''].filter(Boolean).join(' · ');

  return (
    <header className="wp-head">
      <p className="wp-head__crumbs">
        <a href={withBase(base, '/atlas/')}>{uiT('nav.atlas', locale)}</a>
        {archetype ? (
          <>
            <span aria-hidden="true">/</span>
            <a href={withBase(base, `/archetypy/${world.chapterId}/`)} title={uiT('world.genreLine', locale)}>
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
              <a href={withBase(base, `/archetypy/${world.secondaryChapterId}/`)}>{t(overlapTitle, locale)}</a>
            </span>
          </>
        ) : null}
        {/* postupné odkrývání: zlaté světlo jako bóje u nově zmapovaných ostrovů na Moři světů */}
        {fresh ? (
          <span className="wp-head__new">
            <span className="wp-head__new-star" aria-hidden="true" />
            {uiT('home2.newWorld', locale)}
          </span>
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
          {brief ? <p className="wp-head__brief">{brief}</p> : null}
        </div>
        {actions}
        <dl className="wp-head__facts">
          {facts.map((fact) => (
            <div key={fact.label} className="wp-head__fact">
              <dt>{fact.label}</dt>
              <dd>
                {fact.href ? (
                  <a href={fact.href} className="wp-head__fact-link" title={uiT('world.deepKicker', locale)}>
                    {fact.value}
                  </a>
                ) : (
                  fact.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

import { useEffect, useState, type CSSProperties } from 'react';
import type { LocalizedString, World } from '../../schemas/world';
import type { TrailImage } from '../../lib/trail-images';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';

type Props = {
  base: string;
  world: World;
  chapterTitle?: LocalizedString;
  /** Název archetypu, do kterého svět přesahuje (`secondaryChapterId`). */
  overlapTitle?: LocalizedString;
  /** Paměť světa slovy (Hlubina času) a zda sahá do mýtického času; odkaz vede na průřez světa v Hlubině. */
  memory?: { span: LocalizedString | null; myth: boolean } | null;
  /** Obrázek světa: první vybraný, další zkušební varianty (?obrazek=2). */
  images?: TrailImage[];
};

/** Hlavička spisu světa: drobečky, záložka archetypu, velký název a kartotéční údaje. */
/** Uspořádání hlavičky s obrázkem světa (zkouška, docs/obrazky-putovani.md → Obrázky světů). */
const HEAD_LAYOUTS = ['pas', 'frontispis', 'medailon', 'vineta'] as const;
type HeadLayout = (typeof HEAD_LAYOUTS)[number];
const DEFAULT_LAYOUT: HeadLayout = 'pas';

export default function WorldPageMasthead({ base, world, chapterTitle, overlapTitle, memory = null, images = [] }: Props) {
  const locale = useLocale();
  // zkouška obrázků světů: ?obrazek=2 ukáže druhou variantu (jen v prohlížeči, výchozí první)
  const [pick, setPick] = useState(0);
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get('obrazek'));
    if (n >= 1 && n <= images.length) setPick(n - 1);
  }, [images.length]);
  const image = images[pick] ?? null;
  // zkouška uspořádání hlavičky s obrázkem (2026-12-05): ?hlavicka=pas|frontispis|medailon|vineta
  const [layout, setLayout] = useState<HeadLayout>(DEFAULT_LAYOUT);
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('hlavicka');
    if (v && (HEAD_LAYOUTS as readonly string[]).includes(v)) setLayout(v as HeadLayout);
  }, []);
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
        {image ? (
          <div className="wp-head__image" aria-hidden="true">
            <img
              src={image.src}
              alt=""
              decoding="async"
              width={800}
              height={800}
              className={`wp-head__light${image.ink ? ' has-ink' : ''}${image.dark ? ' has-dark' : ''}`}
              style={
                {
                  '--pv-mask': `url("${image.mask}")`,
                  ...(image.ink
                    ? { '--pv-mask-ink': `url("${image.ink}")`, '--pv-mask-ink-light': `url("${image.inkLight ?? image.ink}")` }
                    : {}),
                } as CSSProperties
              }
            />
            {/* tmavý motiv: negativ (papír černý, tahy světlé) přes noc v režimu screen, bez masky */}
            {image.dark ? <img className="wp-head__dark" src={image.dark} alt="" decoding="async" width={800} height={800} /> : null}
            {/* tónová křivka jako u Putování dne: krémový papír do bílé, aby po multiply splynul s pásem */}
            <svg className="wp-head__tone" focusable="false">
              <filter id="wp-image-tone" colorInterpolationFilters="sRGB">
                <feComponentTransfer>
                  <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
                  <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
                  <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
                </feComponentTransfer>
              </filter>
            </svg>
          </div>
        ) : null}
      </div>
    </header>
  );
}

/**
 * Dnes v atlasu (dávky A a D shrnutí stavu, 2026-12-11): nad katalogem bez filtru dvě vstupní místa, která
 * jednotvárný proud karet přeruší a dají čtenáři, s čím začít.
 * - Svět dne jako široká deska: kresba, archetyp a profil, jádro, prvotní hřích, ústřední dilema, nejbližší příbuzní
 *   a cesta „Prozkoumat svět →“ (stejný svět jako na titulní straně, featuredWorldIndex).
 * - Začni otázkou: hotové výběry řečené větou (atlas-questions.ts) s počtem světů; klik zapne filtry.
 *   Pod nimi naposledy zmapované světy.
 */
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { World } from '../../schemas/world';
import { t, uiT, worldCountLabel, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import type { AtlasWorld } from '../../lib/atlas-facts';
import type { Filters } from '../../lib/atlas-filters';
import type { AtlasQuestion } from '../../lib/atlas-questions';
import { FeaturedMark } from './CatalogWorldCard';
import type { ChapterInfo } from './AtlasExplorer';
import { worldPath } from '../../lib/paths';

const GALLERY_PATH = '/galerie-triad/';
const PHONE_QUESTIONS = 4;

type Props = {
  world: World | null;
  facts: Record<string, AtlasWorld>;
  titleOf: (id: string) => string;
  chapter?: ChapterInfo;
  questions: Array<{ q: AtlasQuestion; count: number }>;
  latest: World[];
  base: string;
  locale: Locale;
  onAsk: (filters: Filters) => void;
};

export default function AtlasToday({ world, facts, titleOf, chapter, questions, latest, base, locale, onAsk }: Props) {
  const [allQuestions, setAllQuestions] = useState(false);
  const f = world ? facts[world.id] : undefined;
  const href = world ? withBase(base, worldPath(world.id)) : '';
  const hue = chapter ? ({ '--chapter-hue-light': chapter.accent.light, '--chapter-hue-dark': chapter.accent.dark } as CSSProperties) : undefined;
  const link = (id: string) => (
    <a key={id} href={withBase(base, worldPath(id))}>
      {titleOf(id)}
    </a>
  );
  return (
    <section className="atlas-today" aria-label={uiT('atlasPage.todayAria', locale)}>
      {world ? (
        <article className={`atlas-day${f?.image ? ' has-image' : ''}`} style={hue}>
          {f?.image ? (
            <a className="atlas-day__art" href={href} tabIndex={-1} aria-hidden="true">
              <img
                src={f.image.src}
                alt=""
                decoding="async"
                className={f.image.ink ? 'has-ink' : undefined}
                style={
                  {
                    '--pv-mask': `url("${f.image.mask}")`,
                    ...(f.image.ink ? { '--pv-mask-ink': `url("${f.image.ink}")`, '--pv-mask-ink-light': `url("${f.image.inkLight ?? f.image.ink}")` } : {}),
                  } as CSSProperties
                }
              />
            </a>
          ) : null}
          <div className="atlas-day__text">
            <p className="atlas-day__label">
              <FeaturedMark locale={locale} />
              <span className="atlas-day__tag">
                {[chapter ? t(chapter.short ?? chapter.title, locale) : '', t(world.metadata.genreProfile, locale)].filter(Boolean).join(' · ')}
              </span>
            </p>
            <h2 className="atlas-day__title">
              <a href={href}>{t(world.gameTitle, locale)}</a>
            </h2>
            <p className="atlas-day__core">{t(world.core, locale)}</p>
            <dl className="atlas-day__facts">
              {f?.sin ? (
                <div>
                  <dt>{uiT('card.originalSin', locale)}</dt>
                  <dd>
                    <a href={withBase(base, `${GALLERY_PATH}#${f.sin.id}`)}>{t(f.sin.label, locale)}</a>
                  </dd>
                </div>
              ) : null}
              {f?.dilemma ? (
                <div>
                  <dt>{uiT('card.centralDilemma', locale)}</dt>
                  <dd>
                    <a href={withBase(base, `${GALLERY_PATH}#${f.dilemma.id}`)}>{t(f.dilemma.label, locale)}</a>
                  </dd>
                </div>
              ) : null}
              {f?.kin.length ? (
                <div>
                  <dt>{uiT('atlasPage.kin', locale)}</dt>
                  <dd className="atlas-day__kin">{joinParts(f.kin.map(link), locale)}</dd>
                </div>
              ) : null}
            </dl>
            <a className="atlas-day__go" href={href}>
              {uiT('atlasPage.exploreWorld', locale)}
            </a>
          </div>
        </article>
      ) : null}

      <div className={`atlas-questions${allQuestions ? ' is-all' : ''}`}>
        <h2 className="atlas-questions__title">{uiT('atlasPage.questionsTitle', locale)}</h2>
        <ul className="atlas-questions__list">
          {questions.map(({ q, count }, i) => (
            <li key={q.id} className={i >= PHONE_QUESTIONS ? 'is-extra' : undefined}>
              <button type="button" className="atlas-question" onClick={() => onAsk(q.filters)}>
                <span className="atlas-question__text">{t(q.text, locale)}</span>
                <span className="atlas-question__count">
                  <span className="atlas-question__n">{count}</span> {worldCountLabel(count, locale).replace(/^\d+\s*/, '')}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {questions.length > PHONE_QUESTIONS && !allQuestions ? (
          <button type="button" className="atlas-questions__more" onClick={() => setAllQuestions(true)}>
            <span className="atlas-more__sign" aria-hidden="true" />
            {uiT('atlasPage.questionsMore', locale)}
          </button>
        ) : null}
        {latest.length ? (
          <p className="atlas-questions__latest">
            <span className="atlas-questions__latest-label">{uiT('atlasPage.latestTitle', locale)}</span>{' '}
            {joinParts(latest.map((w) => link(w.id)), locale)}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/** Výčet odkazů česky („A, B a C“) jako joinList v list-join.ts, jen pro prvky místo textů. */
function joinParts(parts: ReactNode[], locale: Locale) {
  const and = locale === 'en' ? ' and ' : ' a ';
  return parts.map((p, i) => (
    <span key={i}>
      {i > 0 ? (i === parts.length - 1 ? and : ', ') : null}
      {p}
    </span>
  ));
}

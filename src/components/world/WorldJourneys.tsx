import type { CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { ShipMark } from '../i18n/ShipMark';

export type WorldJourney = {
  id: string;
  slug: string;
  nameKey: string;
  descKey: string;
  tagline?: string;
  minutes: number | null;
  members: Array<{ id: string; title: LocalizedString; accent: { light: string; dark: string } }>;
  image?: { src: string; ink?: string; inkLight?: string; mask: string };
};

type Props = {
  worldId: string;
  journeys: WorldJourney[];
  base: string;
};

/** Záložka Putování: putování, kterými svět prochází, s trasou světů jako na stránce /putovani/. */
export default function WorldJourneys({ worldId, journeys, base }: Props) {
  const locale = useLocale();
  return (
    <div className="wj">
      <ol className="wj-list">
        {journeys.map((journey) => {
          const href = withBase(base, `/putovani/${journey.slug}/`);
          const question = locale === 'cs' && journey.tagline ? journey.tagline : uiT(journey.descKey, locale);
          return (
            <li key={journey.id} className={`wj-item${journey.image ? ' has-image' : ''}`}>
              {journey.image ? (
                <a className="wj-item__img" href={href} tabIndex={-1} aria-hidden="true">
                  <img
                    src={journey.image.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={journey.image.ink ? 'has-ink' : undefined}
                    style={
                      {
                        '--pv-mask': `url("${journey.image.mask}")`,
                        ...(journey.image.ink
                          ? {
                              '--pv-mask-ink': `url("${journey.image.ink}")`,
                              '--pv-mask-ink-light': `url("${journey.image.inkLight ?? journey.image.ink}")`,
                            }
                          : {}),
                      } as CSSProperties
                    }
                  />
                </a>
              ) : null}
              <div className="wj-item__body">
              <div className="wj-item__head">
                <h2 className="wj-item__name display">
                  <a href={href}>{uiT(journey.nameKey, locale)}</a>
                </h2>
                {journey.minutes ? (
                  <span className="wj-item__min">
                    {uiT('compare.essayMin', locale).replace('{m}', String(journey.minutes))}
                  </span>
                ) : null}
              </div>
              <p className="wj-item__question">{question}</p>
              <ol className="wj-route" aria-label={uiT(journey.nameKey, locale)}>
                {journey.members.map((member) => (
                  <li
                    key={member.id}
                    className={`wj-route__stop${member.id === worldId ? ' is-here' : ''}`}
                    style={{ '--hue-l': member.accent.light, '--hue-d': member.accent.dark } as CSSProperties}
                  >
                    {member.id === worldId ? (
                      <span>{t(member.title, locale)}</span>
                    ) : (
                      <a href={withBase(base, `/worlds/${member.id}/`)}>{t(member.title, locale)}</a>
                    )}
                  </li>
                ))}
              </ol>
              <p className="wj-item__ways">
                <a className="wj-item__go" href={href}>
                  {uiT('home2.journeyGo', locale)} →
                </a>
                {/* dávka F, bod 22: druhý tichý odkaz na plavbu po Moři světů (všech 22 putování má scénář) */}
                <a className="wj-item__sea" href={withBase(base, `/more-svetu/?plavba=${journey.slug}`)}>
                  <ShipMark />
                  {uiT('trails.sailOnSea', locale)}
                </a>
              </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * Putování na kartě světa (dávka I, 2026-12-09): v dějství Souvislosti za pozvánkou do kroniky všechna putování,
 * kterými svět prochází (1–5), s první kresbou, názvem, otázkou eseje a dobou čtení. Záložka Putování zůstává
 * (majitel 2026-12-07), karta jen řekne, že svět vede dál.
 */
export function CardJourneys({ journeys, base }: { journeys: WorldJourney[]; base: string }) {
  const locale = useLocale();
  if (!journeys.length) return null;
  return (
    <section className="wc-journeys" aria-labelledby="wc-journeys-title">
      <h2 id="wc-journeys-title" className="wc-h2">
        {uiT('world.viewJourneys', locale)}
      </h2>
      <ol className="wc-journeys__list">
        {journeys.map((journey) => {
          const href = withBase(base, `/putovani/${journey.slug}/`);
          const question = locale === 'cs' && journey.tagline ? journey.tagline : uiT(journey.descKey, locale);
          return (
            <li key={journey.id} className={`wc-journey${journey.image ? ' has-image' : ''}`}>
              <a className="wc-journey__link" href={href}>
                {journey.image ? (
                  <span className="wc-journey__img" aria-hidden="true">
                    <img
                      src={journey.image.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={journey.image.ink ? 'has-ink' : undefined}
                      style={
                        {
                          '--pv-mask': `url("${journey.image.mask}")`,
                          ...(journey.image.ink
                            ? {
                                '--pv-mask-ink': `url("${journey.image.ink}")`,
                                '--pv-mask-ink-light': `url("${journey.image.inkLight ?? journey.image.ink}")`,
                              }
                            : {}),
                        } as CSSProperties
                      }
                    />
                  </span>
                ) : null}
                <span className="wc-journey__body">
                  <span className="wc-journey__name">{uiT(journey.nameKey, locale)}</span>
                  <span className="wc-journey__question">{question}</span>
                  {journey.minutes ? (
                    <span className="wc-journey__min">{uiT('compare.essayMin', locale).replace('{m}', String(journey.minutes))}</span>
                  ) : null}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

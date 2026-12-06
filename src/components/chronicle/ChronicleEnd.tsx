/**
 * Závěr kroniky „Dočteno“ (dávka E, bod 17, 2026-12-07): za posledním oddílem kroniky blok na tónu pásu
 * jako zadní desky spisu. Tři cesty dál: zůstat ve spisu (Faktografie, Anatomie vyprávění), vydat se na
 * putování, kterým svět prochází (první s kresbou), a číst kroniku nejbližšího příbuzného.
 */
import type { CSSProperties } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import type { LocalizedString } from '../../schemas/world';
import type { WorldJourney } from '../world/WorldJourneys';
import { KinPair } from '../world/KinVisuals';

type Accent = { light: string; dark: string };

export type ChronicleRelative = {
  id: string;
  title: LocalizedString;
  chronicle: LocalizedString;
  level: number;
  accent: Accent;
};

type Props = {
  base: string;
  chronicleTitle: LocalizedString;
  journey?: WorldJourney;
  relative?: ChronicleRelative | null;
  selfAccent?: Accent;
  onOpen: (view: 'appendices' | 'analysis') => void;
};

export default function ChronicleEnd({ base, chronicleTitle, journey, relative, selfAccent, onOpen }: Props) {
  const locale = useLocale();
  const journeyHref = journey ? withBase(base, `/putovani/${journey.slug}/`) : '';
  return (
    <section className="ce" aria-labelledby="ce-title">
      <p className="ce__kicker">{uiT('world.ceKicker', locale)}</p>
      <h2 id="ce-title" className="ce__title display">
        {uiT('world.ceTitle', locale).replace('{title}', t(chronicleTitle, locale))}
      </h2>
      <div className="ce__ways">
        <div className="ce__way">
          <p className="ce__label">{uiT('world.ceStay', locale)}</p>
          <button type="button" className="ce__link" onClick={() => onOpen('appendices')}>
            <span className="ce__name">{uiT('world.viewAppendices', locale)}</span>
            <span className="ce__desc">{uiT('world.ceAppendicesDesc', locale)}</span>
          </button>
          <button type="button" className="ce__link" onClick={() => onOpen('analysis')}>
            <span className="ce__name">{uiT('world.viewAnalysis', locale)}</span>
            <span className="ce__desc">{uiT('world.ceAnalysisDesc', locale)}</span>
          </button>
        </div>

        {journey ? (
          <div className="ce__way">
            <p className="ce__label">{uiT('world.ceJourney', locale)}</p>
            {journey.image ? (
              <a className="ce__img wj-item__img" href={journeyHref} tabIndex={-1} aria-hidden="true">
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
            <a className="ce__link" href={journeyHref}>
              <span className="ce__name">{uiT(journey.nameKey, locale)}</span>
              <span className="ce__desc">{locale === 'cs' && journey.tagline ? journey.tagline : uiT(journey.descKey, locale)}</span>
            </a>
            <a className="ce__go" href={journeyHref}>
              {uiT('home2.journeyGo', locale)} <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : null}

        {relative ? (
          <div className="ce__way">
            <p className="ce__label">{uiT('world.ceRelative', locale)}</p>
            <p className="ce__kin">
              <KinPair level={relative.level} a={selfAccent} b={relative.accent} />
              <span>{uiT(`compare.kinLevel${relative.level}`, locale)}</span>
            </p>
            <a className="ce__link" href={withBase(base, `/worlds/${relative.id}/?view=chronicle`)}>
              <span className="ce__name">{t(relative.title, locale)}</span>
              <span className="ce__desc">{t(relative.chronicle, locale)}</span>
            </a>
            <a className="ce__go" href={withBase(base, `/worlds/${relative.id}/?view=chronicle`)}>
              {uiT('world.ceRead', locale)} <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}

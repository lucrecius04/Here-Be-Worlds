/**
 * Závěr kroniky „Kam dál“ (dávka E, bod 17, 2026-12-07; podoba podle majitele téhož dne): za posledním
 * oddílem kroniky tónovaný pás s otázkou „Kam dál z Kroniky …?“ a třemi cestami: zůstat u světa (Anatomie
 * vyprávění, ostrov na Moři světů), vydat se na putování (dvě, první s kresbou) a číst kroniky tří
 * nejbližších příbuzných. Faktografie tu není, odkazů do ní je v textu kroniky dost (marginálie).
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
  worldId: string;
  chronicleTitle: LocalizedString;
  journeys: WorldJourney[];
  relatives: ChronicleRelative[];
  selfAccent?: Accent;
  onOpen: (view: 'analysis') => void;
};

function JourneyImage({ journey, href }: { journey: WorldJourney; href: string }) {
  if (!journey.image) return null;
  return (
    <a className="ce__img wj-item__img" href={href} tabIndex={-1} aria-hidden="true">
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
  );
}

export default function ChronicleEnd({ base, worldId, chronicleTitle, journeys, relatives, selfAccent, onOpen }: Props) {
  const locale = useLocale();
  return (
    <section className="ce" aria-labelledby="ce-title">
      <p className="ce__kicker">{uiT('world.ceKicker', locale)}</p>
      <h2 id="ce-title" className="ce__title display">
        {uiT('world.ceTitle', locale).replace(
          '{title}',
          // všechny kroniky se jmenují „Kronika …“: v otázce 2. pád
          locale === 'cs' ? t(chronicleTitle, locale).replace(/^Kronika /, 'Kroniky ') : t(chronicleTitle, locale),
        )}
      </h2>
      <div className="ce__ways">
        <div className="ce__way">
          <p className="ce__label">{uiT('world.ceStay', locale)}</p>
          <button type="button" className="ce__link" onClick={() => onOpen('analysis')}>
            <span className="ce__name">{uiT('world.viewAnalysis', locale)}</span>
            <span className="ce__desc">{uiT('world.ceAnalysisDesc', locale)}</span>
          </button>
          <a className="ce__link" href={withBase(base, `/more-svetu/?ostrov=${worldId}`)}>
            <span className="ce__name">{uiT('world.ceSea', locale)}</span>
            <span className="ce__desc">{uiT('world.ceSeaDesc', locale)}</span>
          </a>
        </div>

        {journeys.length ? (
          <div className="ce__way">
            <p className="ce__label">{uiT('world.ceJourney', locale)}</p>
            {journeys.map((journey, i) => {
              const href = withBase(base, `/putovani/${journey.slug}/`);
              return (
                <div key={journey.id} className="ce__journey">
                  {i === 0 ? <JourneyImage journey={journey} href={href} /> : null}
                  <a className="ce__link" href={href}>
                    <span className="ce__name">{uiT(journey.nameKey, locale)}</span>
                    <span className="ce__desc">
                      {locale === 'cs' && journey.tagline ? journey.tagline : uiT(journey.descKey, locale)}
                    </span>
                  </a>
                </div>
              );
            })}
          </div>
        ) : null}

        {relatives.length ? (
          <div className="ce__way">
            <p className="ce__label">{uiT('world.ceRelatives', locale)}</p>
            {relatives.map((rel) => (
              <a key={rel.id} className="ce__link ce__rel" href={withBase(base, `/worlds/${rel.id}/?view=chronicle`)}>
                <span className="ce__kin">
                  <KinPair level={rel.level} a={selfAccent} b={rel.accent} />
                  <span>{uiT(`compare.kinLevel${rel.level}`, locale)}</span>
                </span>
                <span className="ce__name">{t(rel.chronicle, locale)}</span>
                <span className="ce__desc">{t(rel.title, locale)}</span>
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

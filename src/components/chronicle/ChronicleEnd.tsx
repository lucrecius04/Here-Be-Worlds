/**
 * Závěr kroniky „Kam dál“ (dávka E, bod 17, 2026-12-07; podoba podle majitele téhož dne): za posledním
 * oddílem kroniky tónovaný pás s otázkou „Kam dál z Kroniky …?“. Nahoře dvě putování vedle sebe, každé
 * s kresbou, vpravo kroniky tří nejbližších příbuzných jako hřbety knih na polici (linka v barvě archetypu).
 * Dole noční proužek „Zůstaň u tohoto světa“: Anatomie vyprávění s podpisem světa a ostrov světa na Moři
 * světů se skutečným tvarem pobřeží. Faktografie tu není, odkazů do ní je v textu kroniky dost.
 */
import { useMemo, type CSSProperties } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { islandRadius, isArchipelago, islandShape } from '../../lib/sea-chart';
import type { LocalizedString } from '../../schemas/world';
import type { WorldJourney } from '../world/WorldJourneys';
import { KinPair } from '../world/KinVisuals';
import RingsGlyph from '../world/RingsGlyph';
import { signatureCounts } from './AnatomyNotes';
import { pagePath, worldPath } from '../../lib/paths';

type Accent = { light: string; dark: string };

export type ChronicleRelative = {
  id: string;
  title: LocalizedString;
  chronicle: LocalizedString;
  level: number;
  accent: Accent;
  /** Jen u nejbližšího: co oba světy pojí (nejsilnější pouto z kin-evidence), Astra D7. */
  bond?: { label: LocalizedString; text: LocalizedString } | null;
};

type Props = {
  base: string;
  worldId: string;
  /** prostorový dosah (anglicky), podle něj velikost ostrova a souostroví */
  scope: string;
  chronicleTitle: LocalizedString;
  journeys: WorldJourney[];
  relatives: ChronicleRelative[];
  selfAccent?: Accent;
};

function JourneyImage({ journey }: { journey: WorldJourney }) {
  if (!journey.image) return null;
  return (
    <span className="ce__img wj-item__img" aria-hidden="true">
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
  );
}

/** Ostrov světa tak, jak leží na Moři světů (pobřeží ze semínka id), se dvěma linkami vody. */
function IslandGlyph({ id, scope }: { id: string; scope: string }) {
  const shape = useMemo(() => {
    const r = islandRadius(scope);
    const arch = isArchipelago(scope);
    const s = islandShape(id, 0, 0, r, arch, { depth: 2 });
    return { ...s, half: (arch ? r * 1.4 : r) + 16 };
  }, [id, scope]);
  const h = shape.half;
  return (
    <svg className="ce-isle" viewBox={`${-h} ${-h} ${2 * h} ${2 * h}`} aria-hidden="true">
      {shape.depths.map((d, i) => (
        <path key={i} className="ce-isle__depth" d={d} />
      ))}
      <path className="ce-isle__coast" d={shape.coast} />
    </svg>
  );
}

export default function ChronicleEnd({ base, worldId, scope, chronicleTitle, journeys, relatives, selfAccent }: Props) {
  const locale = useLocale();
  // všechny kroniky se jmenují „Kronika …“: v otázce 2. pád
  const title =
    locale === 'cs' ? t(chronicleTitle, locale).replace(/^Kronika /, 'Kroniky ') : t(chronicleTitle, locale);
  return (
    <section className="ce" aria-labelledby="ce-title">
      <header className="ce__head">
        <h2 id="ce-title" className="ce__title display">
          {uiT('world.ceTitle', locale).replace('{title}', title)}
        </h2>
      </header>

      <div className="ce__grid">
        {journeys.length ? (
          <div className="ce__journeys">
            <p className="ce__label">{uiT('world.ceJourney', locale)}</p>
            {/* tónová křivka jako u Putování dne: krémový papír kresby do bílé, aby po multiply splynul s pásem */}
            <svg className="ce__tone" focusable="false" aria-hidden="true">
              <filter id="ce-journey-tone" colorInterpolationFilters="sRGB">
                <feComponentTransfer>
                  <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
                  <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
                  <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
                </feComponentTransfer>
              </filter>
            </svg>
            <div className="ce__pair">
              {journeys.map((journey) => (
                <a key={journey.id} className="ce__journey" href={withBase(base, `/putovani/${journey.slug}/`)}>
                  <JourneyImage journey={journey} />
                  <span className="ce__name">{uiT(journey.nameKey, locale)}</span>
                  <span className="ce__desc">
                    {locale === 'cs' && journey.tagline ? journey.tagline : uiT(journey.descKey, locale)}
                  </span>
                </a>
              ))}
            </div>
          </div>
        ) : null}

        {relatives.length ? (
          <div className="ce__shelf">
            <p className="ce__label">{uiT('world.ceRelatives', locale)}</p>
            <ol className="ce__books">
              {relatives.map((rel) => (
                <li key={rel.id} style={{ '--hue-l': rel.accent.light, '--hue-d': rel.accent.dark } as CSSProperties}>
                  <a className="ce__book" href={withBase(base, worldPath(rel.id, 'chronicle'))}>
                    <span className="ce__name">{t(rel.chronicle, locale)}</span>
                    <span className="ce__game">{t(rel.title, locale)}</span>
                    <span className="ce__kin">
                      <KinPair level={rel.level} a={selfAccent} b={rel.accent} />
                      <span>{uiT(`compare.kinLevel${rel.level}`, locale)}</span>
                    </span>
                  </a>
                  {rel.bond ? (
                    <p className="ce__why">
                      <span className="ce__why-text">
                        {uiT('world.kinBond', locale)}: <b>{t(rel.bond.label, locale)}</b> ({t(rel.bond.text, locale)})
                      </span>
                      <a className="ce__why-go" href={withBase(base, pagePath('compare', { query: `w=${worldId},${rel.id}` }))}>
                        {uiT('riddle.moreCompare', locale)}
                      </a>
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>

      <div className="ce__night">
        <p className="ce__night-label">{uiT('world.ceStay', locale)}</p>
        <a className="ce__stay" href={withBase(base, worldPath(worldId, 'analysis'))}>
          <RingsGlyph counts={signatureCounts(worldId)} />
          <span className="ce__stay-text">
            <span className="ce__stay-name">
              {uiT('world.viewAnalysis', locale)}
            </span>
            <span className="ce__stay-desc">{uiT('world.ceAnalysisDesc', locale)}</span>
          </span>
        </a>
        <a className="ce__stay" href={withBase(base, `/more-svetu/?ostrov=${worldId}`)}>
          <IslandGlyph id={worldId} scope={scope} />
          <span className="ce__stay-text">
            <span className="ce__stay-name">
              {uiT('world.ceSea', locale)}
            </span>
            <span className="ce__stay-desc">{uiT('world.ceSeaDesc', locale)}</span>
          </span>
        </a>
      </div>
    </section>
  );
}

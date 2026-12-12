/**
 * Souřadnice výběru v katalogu atlasu (Podoba výběru, 2026-12-10 třetí podoba, majitel: úplně jednoduché a malé,
 * jen osy a průměry). Řádek na souřadnici: póly, stupnice 1–5 s čísly, plný kosočtverec průměru výběru a prázdný
 * průměru celého atlasu, vpravo oba průměry číslem.
 */
import type { World } from '../../schemas/world';
import { uiT, type Locale } from '../../lib/i18n';
import { AXIS_KEYS } from '../../lib/axes';
import axesMeta from '../../../data/meta/axes.json';
import { axisPoleLabel } from './MiniAxes';
import '../../styles/atlas-profile.css';

const NAME_KEY: Record<(typeof AXIS_KEYS)[number], string> = {
  hopeDespair: 'map.nameHopeDespair',
  knownUnknown: 'map.nameKnownUnknown',
  intimateEpic: 'map.nameIntimateEpic',
  moralClarityAmbiguity: 'map.nameMoralClarityAmbiguity',
  realismMetaphysical: 'map.nameRealismMetaphysical',
};

const mean = (list: World[], key: (typeof AXIS_KEYS)[number]) => list.reduce((s, w) => s + w.axes[key].value, 0) / Math.max(1, list.length);
/** Poloha hodnoty na stupnici 1–5. */
const pos = (v: number) => `${((v - 1) / 4) * 100}%`;

type Means = Record<(typeof AXIS_KEYS)[number], number>;

/**
 * Buď seznamy světů (atlas: výběr a celý atlas), nebo hotové průměry (stránka tématu, 2026-12-12: podklad skládá
 * stránka při sestavení, do prohlížeče nejdou světy). `pickLabel` přejmenuje plný kosočtverec (průměr tématu).
 */
export default function AtlasProfile({
  list,
  all,
  means,
  pickLabel,
  locale,
}: {
  list?: World[];
  all?: World[];
  means?: { pick: Means; atlas: Means };
  pickLabel?: string;
  locale: Locale;
}) {
  const pickName = pickLabel ?? uiT('atlasPage.avgPick', locale);
  const fmt = (v: number) => v.toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <div className="atlas-profile" role="group" aria-label={uiT('card.profileWorld', locale)}>
      <div className="atlas-profile__key" aria-hidden="true">
        <span>
          <i className="atlas-profile__dia is-pick" /> {pickName}
        </span>
        <span>
          <i className="atlas-profile__dia is-atlas" /> {uiT('atlasPage.avgAtlas', locale)}
        </span>
      </div>
      {AXIS_KEYS.map((key) => {
        const meta = axesMeta.axes.find((a) => a.id === key) ?? axesMeta.axes[0];
        const m = means ? means.pick[key] : mean(list ?? [], key);
        const a = means ? means.atlas[key] : mean(all ?? [], key);
        return (
          <div key={key} className="atlas-profile__row" title={uiT(NAME_KEY[key], locale)}>
            <span className="atlas-profile__pole">{axisPoleLabel(meta, 'left', locale)}</span>
            <span className="atlas-profile__track" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((v) => (
                <span key={v} className="atlas-profile__tick" style={{ left: pos(v) }}>
                  <i>{v}</i>
                </span>
              ))}
              <i className="atlas-profile__dia is-atlas" style={{ left: pos(a) }} />
              <i className="atlas-profile__dia is-pick" style={{ left: pos(m) }} />
            </span>
            <span className="atlas-profile__pole atlas-profile__pole--right">{axisPoleLabel(meta, 'right', locale)}</span>
            <span className="atlas-profile__vals">
              <b title={pickName}>{fmt(m)}</b>
              <span title={uiT('atlasPage.avgAtlas', locale)}>{fmt(a)}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

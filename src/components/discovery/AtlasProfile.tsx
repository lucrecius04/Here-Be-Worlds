/**
 * Souřadnice výběru v katalogu atlasu (Podoba výběru, 2026-12-10 druhé kolo, majitel: ať je vidět, kolik kdo má bodů,
 * a průměr celého atlasu s čísly). Řádek na souřadnici jako na Mapě souřadnic: pět přihrádek 1–5, v nich světy výběru
 * jako čtverečky v barvě archetypu (najetí ukáže jméno), pod přihrádkami čísla, pod nimi kosočtverec průměru výběru
 * (plný) a celého atlasu (prázdný), vpravo oba průměry číslem.
 */
import type { CSSProperties } from 'react';
import type { World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { AXIS_KEYS } from '../../lib/axes';
import axesMeta from '../../../data/meta/axes.json';
import { axisPoleLabel } from './MiniAxes';

const NAME_KEY: Record<(typeof AXIS_KEYS)[number], string> = {
  hopeDespair: 'map.nameHopeDespair',
  knownUnknown: 'map.nameKnownUnknown',
  intimateEpic: 'map.nameIntimateEpic',
  moralClarityAmbiguity: 'map.nameMoralClarityAmbiguity',
  realismMetaphysical: 'map.nameRealismMetaphysical',
};

const mean = (list: World[], key: (typeof AXIS_KEYS)[number]) => list.reduce((s, w) => s + w.axes[key].value, 0) / Math.max(1, list.length);
/** Poloha hodnoty 1–5 na stupnici přihrádek (střed první až střed páté). */
const pos = (v: number) => `${((v - 0.5) / 5) * 100}%`;

export default function AtlasProfile({
  list,
  all,
  accentOf,
  locale,
}: {
  list: World[];
  all: World[];
  accentOf: (w: World) => { light: string; dark: string };
  locale: Locale;
}) {
  const fmt = (v: number) => v.toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <div className="atlas-profile" role="group" aria-label={uiT('card.profileWorld', locale)}>
      <div className="atlas-profile__key" aria-hidden="true">
        <span>
          <i className="atlas-profile__dia is-pick" /> {uiT('atlasPage.avgPick', locale)}
        </span>
        <span>
          <i className="atlas-profile__dia is-atlas" /> {uiT('atlasPage.avgAtlas', locale)}
        </span>
      </div>
      {AXIS_KEYS.map((key) => {
        const meta = axesMeta.axes.find((a) => a.id === key) ?? axesMeta.axes[0];
        const m = mean(list, key);
        const a = mean(all, key);
        return (
          <div key={key} className="atlas-profile__row">
            <span className="atlas-profile__name">{uiT(NAME_KEY[key], locale)}</span>
            <span className="atlas-profile__pole">{axisPoleLabel(meta, 'left', locale)}</span>
            <span className="atlas-profile__scale">
              <span className="atlas-profile__bins">
                {[1, 2, 3, 4, 5].map((v) => (
                  <span key={v} className="atlas-profile__bin">
                    {list
                      .filter((w) => w.axes[key].value === v)
                      .map((w) => {
                        const ac = accentOf(w);
                        return (
                          <i
                            key={w.id}
                            className="atlas-profile__sq"
                            title={`${t(w.gameTitle, locale)}: ${v}`}
                            style={{ '--chapter-hue-light': ac.light, '--chapter-hue-dark': ac.dark } as CSSProperties}
                          />
                        );
                      })}
                  </span>
                ))}
              </span>
              <span className="atlas-profile__nums" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((v) => (
                  <span key={v}>{v}</span>
                ))}
              </span>
              <span className="atlas-profile__means" aria-hidden="true">
                <i className="atlas-profile__dia is-atlas" style={{ left: pos(a) }} />
                <i className="atlas-profile__dia is-pick" style={{ left: pos(m) }} />
              </span>
            </span>
            <span className="atlas-profile__pole atlas-profile__pole--right">{axisPoleLabel(meta, 'right', locale)}</span>
            <span className="atlas-profile__vals">
              <b title={uiT('atlasPage.avgPick', locale)}>
                <i className="atlas-profile__dia is-pick" aria-hidden="true" />
                {fmt(m)}
              </b>
              <span title={uiT('atlasPage.avgAtlas', locale)}>
                <i className="atlas-profile__dia is-atlas" aria-hidden="true" />
                {fmt(a)}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

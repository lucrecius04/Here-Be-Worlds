import { useMemo, useState } from 'react';
import type { World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { AXIS_KEYS } from '../../lib/axes';
import { partialImprintNeighbors } from '../../lib/imprint';
import axesMeta from '../../../data/meta/axes.json';
import { axisPoleLabel as poleLabel } from './MiniAxes';
import { worldPath } from '../../lib/paths';

type Props = {
  worlds: World[];
  locale: Locale;
  base: string;
  /** Na titulní straně je kompas otevřený rovnou, bez přepínače. */
  alwaysOpen?: boolean;
  /** Otevírání řízené zvenčí (atlas má přepínač v řádku pod filtry). */
  open?: boolean;
  /** Bez vlastního nadpisu a úvodu (titulní strana je má v noční kapitole). */
  bare?: boolean;
};

/* Kompas začíná bez výsledku a má stejný volič jako Mapa souřadnic (rozbor titulní strany 2026-12-14):
   pět řádků s póly a políčky 1–5; výsledek naskočí po první volbě a počítá jen s nastavenými souřadnicemi. */

export default function WorldCompass({ worlds, locale, base, alwaysOpen = false, open: openProp, bare = false }: Props) {
  const [toggled, setOpen] = useState(false);
  const controlled = openProp !== undefined;
  const open = alwaysOpen || (controlled ? openProp : toggled);
  const [values, setValues] = useState<Array<number | null>>(() => AXIS_KEYS.map(() => null));
  const catalog = useMemo(() => worlds.filter((world) => !world.draft), [worlds]);
  const isSet = values.some((v) => v !== null);
  const { nearest, antipode } = useMemo(
    () => (isSet ? partialImprintNeighbors(values, catalog) : { nearest: [], antipode: null }),
    [values, catalog, isSet],
  );
  const compareHref =
    nearest[0] && antipode
      ? withBase(base, `/srovnani/?w=${nearest[0].world.id},${antipode.world.id}`)
      : null;

  if (controlled && !open) return null;

  return (
    <section className={`compass${alwaysOpen ? ' compass--open' : ''}${controlled ? ' compass--inline' : ''}${bare ? ' compass--bare' : ''}`} aria-label={uiT('home.compassTitle', locale)}>
      {alwaysOpen || controlled ? null : (
        <button
          type="button"
          className="compass__toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {uiT('home.compassToggle', locale)}
        </button>
      )}
      {open ? (
        <div className="compass__panel">
          <div className="compass__grid">
            <div className="compass__input">
            {bare ? null : (
              <>
                <h2 className={alwaysOpen ? 'hp-h2' : 'home-section-title'}>
                  {uiT(alwaysOpen ? 'home2.compassTitle' : 'home.compassTitle', locale)}
                </h2>
                <p className="compass__lead">{uiT('home.compassLead', locale)}</p>
              </>
            )}
            <div className="cm-pick compass__pick" role="group" aria-label={uiT('card.axesAria', locale)}>
              {axesMeta.axes.map((axis, ki) => {
                const key = axis.id as (typeof AXIS_KEYS)[number];
                return (
                  <div key={axis.id} className="cm-pick__row">
                    <span className="cm-pick__name" title={t(axis.help, locale)}>
                      {uiT(`map.name${key.charAt(0).toUpperCase()}${key.slice(1)}`, locale)}
                    </span>
                    <span className="cm-pick__pole">{poleLabel(axis, 'left', locale)}</span>
                    <span className="cm-pick__cells">
                      {[1, 2, 3, 4, 5].map((tick) => (
                        <button
                          key={tick}
                          type="button"
                          className="cm-pick__cell"
                          aria-label={`${t(axis.left, locale)} ↔ ${t(axis.right, locale)}: ${tick} / 5`}
                          aria-pressed={values[ki] === tick}
                          onClick={() =>
                            setValues((current) => current.map((v, i) => (i === ki ? (v === tick ? null : tick) : v)))
                          }
                        >
                          {tick}
                        </button>
                      ))}
                    </span>
                    <span className="cm-pick__pole is-right">{poleLabel(axis, 'right', locale)}</span>
                  </div>
                );
              })}
            </div>
            </div>
            {bare ? (
              /* Titulní strana (2026-12-15, majitel: pod kompasem bylo moc volného místa): tři pevná místa vedle voliče,
                 prázdná čekají na první souřadnici, takže se nic nepřeskládá. */
              <div className={`compass__results compass__slots${isSet ? '' : ' is-empty'}`} aria-live="polite">
                {isSet ? null : <p className="compass__empty">{uiT('home.compassEmpty', locale)}</p>}
                {(['home.compassNearest', 'home.compassSecond', 'home.compassAntipode'] as const).map((label, i) => {
                  const hit = i < 2 ? nearest[i] : antipode;
                  return hit ? (
                    <a
                      key={label}
                      className={`compass__card${i === 2 ? ' compass__card--far' : ''}`}
                      href={withBase(base, worldPath(hit.world.id))}
                    >
                      <span className={`compass__badge${i === 2 ? ' compass__badge--far' : ''}`}>{uiT(label, locale)}</span>
                      <strong className="compass__name">{t(hit.world.gameTitle, locale).replace(/(\d) (\d{3})/g, '$1\u00a0$2')}</strong>
                      <span className="compass__core">{t(hit.world.core, locale)}</span>
                    </a>
                  ) : (
                    <div key={label} className="compass__card is-ghost" aria-hidden="true">
                      <span className="compass__badge">{uiT(label, locale)}</span>
                      <span className="compass__ghost" />
                    </div>
                  );
                })}
                {isSet ? (
                  <p className="compass__links">
                    {compareHref ? (
                      <a className="compass__compare" href={compareHref}>
                        {uiT('home.compassCompare', locale)}
                      </a>
                    ) : null}
                    <a
                      className="compass__compare compass__tomap"
                      href={withBase(base, `/mapa-souradnic/?ty=${values.map((v) => v ?? 'x').join('')}#cm-ty`)}
                    >
                      {uiT('home.compassToMap', locale)}
                    </a>
                  </p>
                ) : null}
              </div>
            ) : (
            <div className={`compass__results${isSet ? '' : ' is-empty'}`}>
                {isSet ? null : <p className="compass__empty">{uiT('home.compassEmpty', locale)}</p>}
                {nearest.map((hit, index) => (
                  <a
                    key={hit.world.id}
                    className="compass__card"
                    href={withBase(base, worldPath(hit.world.id))}
                  >
                    <span className="compass__badge">
                      {uiT(index === 0 ? 'home.compassNearest' : 'home.compassSecond', locale)}
                    </span>
                    <strong className="compass__name">{t(hit.world.gameTitle, locale).replace(/(\d) (\d{3})/g, '$1\u00a0$2')}</strong>
                    <span className="compass__core">{t(hit.world.core, locale)}</span>
                  </a>
                ))}
                {antipode ? (
                  <a
                    className="compass__card compass__card--far"
                    href={withBase(base, worldPath(antipode.world.id))}
                  >
                    <span className="compass__badge compass__badge--far">
                      {uiT('home.compassAntipode', locale)}
                    </span>
                    <strong className="compass__name">{t(antipode.world.gameTitle, locale)}</strong>
                    <span className="compass__core">{t(antipode.world.core, locale)}</span>
                  </a>
                ) : null}
                {compareHref ? (
                  <a className="compass__compare" href={compareHref}>
                    {uiT('home.compassCompare', locale)}
                  </a>
                ) : null}
                {isSet ? (
                  <a
                    className="compass__compare compass__tomap"
                    href={withBase(base, `/mapa-souradnic/?ty=${values.map((v) => v ?? 'x').join('')}#cm-ty`)}
                  >
                    {uiT('home.compassToMap', locale)}
                  </a>
                ) : null}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}

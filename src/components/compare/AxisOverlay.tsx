import type { CSSProperties } from 'react';
import type { LocalizedString, World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { AXIS_KEYS } from '../../lib/axes';

type AxisMeta = {
  id: string;
  left: LocalizedString;
  right: LocalizedString;
  help: LocalizedString;
};

type Props = {
  worlds: World[];
  hues: string[];
  axes: AxisMeta[];
  locale: Locale;
};

/** Poloha víc světů na stupnici 1–5: kosočtverce v barvách srovnání, mezi krajními světy tenký pás rozpětí. */
export default function AxisOverlay({ worlds, hues, axes, locale }: Props) {
  return (
    <div className="cmp-rows cmp-axes" aria-label={uiT('card.axesAria', locale)}>
      {axes.map((axis) => {
        const key = axis.id as (typeof AXIS_KEYS)[number];
        const name = uiT(`map.name${key.charAt(0).toUpperCase()}${key.slice(1)}`, locale);
        const left = t(axis.left, locale);
        const right = t(axis.right, locale);
        const marks = worlds.map((world, index) => ({
          id: world.id,
          value: world.axes[key].value,
          hue: hues[index],
          title: t(world.gameTitle, locale),
        }));
        const values = marks.map((mark) => mark.value);
        const min = Math.min(...values);
        const max = Math.max(...values);
        const pos = (value: number) => `${((value - 1) / 4) * 100}%`;
        return (
          <div key={axis.id} className="cmp-grid cmp-row cmp-axis" title={t(axis.help, locale)}>
            <div className="cmp-grid__label">{name}</div>
            <div
              className="cmp-axis__body"
              role="img"
              aria-label={`${name}: ${left} — ${marks.map((mark) => `${mark.title} ${mark.value}/5`).join(', ')} — ${right}`}
            >
              <span className={`cmp-axis__pole${min <= 2 ? ' is-near' : ''}`}>{left}</span>
              <span className="cmp-axis__track" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((tick) => (
                  <i key={tick} className="cmp-axis__tick" style={{ left: pos(tick) }} />
                ))}
                {max > min ? (
                  <span className="cmp-axis__span" style={{ left: pos(min), width: `${((max - min) / 4) * 100}%` }} />
                ) : null}
                {/* Shodné hodnoty stojí nad sebou na stejném místě stupnice (dřív vedle sebe, a vypadaly jako rozdíl)
                    a pod stupnicí je hodnota číslem (dávka 9, 2026-12-18). */}
                {[...new Set(values)].map((v) => (
                  <span key={`v${v}`} className="cmp-axis__val" style={{ left: pos(v) }}>
                    {v}
                  </span>
                ))}
                {/* Shodná hodnota dvou nebo tří světů je jeden kosočtverec rozdělený jejich barvami (vedle sebe
                    posunuté kosočtverce vypadaly jako rozdíl, dávka 9) */}
                {[...new Set(values)].map((v, index) => {
                  const same = marks.filter((mark) => mark.value === v);
                  const n = same.length;
                  const fill =
                    n === 1
                      ? same[0].hue
                      : `linear-gradient(to top right, ${same
                          .map((mark, k) => `${mark.hue} ${(k / n) * 100}% ${((k + 1) / n) * 100}%`)
                          .join(', ')})`;
                  return (
                    <span
                      key={v}
                      className={`cmp-axis__mark${n > 1 ? ' is-shared' : ''}`}
                      style={
                        {
                          left: pos(v),
                          '--slot-hue': same[0].hue,
                          background: fill,
                          zIndex: 3 + index,
                        } as CSSProperties
                      }
                      title={same.map((mark) => `${mark.title}: ${mark.value}/5`).join(', ')}
                    />
                  );
                })}
              </span>
              <span className={`cmp-axis__pole cmp-axis__pole--right${max >= 4 ? ' is-near' : ''}`}>{right}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

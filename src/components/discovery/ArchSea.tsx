/**
 * Sedm krajů na Moři světů v hlavičce stránky Archetypy světů (2026-12-13, majitel: „můžem zkusit moře“).
 * Celá mapa ostrovů v barvách archetypů se jmény krajů; najetí na kraj nebo ostrov rozsvítí jeho archetyp
 * (a kartu archetypu pod hlavičkou), ostatní ustoupí. Jméno kraje vede na stránku archetypu, ostrov na stránku
 * světa. Pobřeží se počítá až v prohlížeči (`islandShape` ze semínka id), stránka nese jen čísla.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { islandShape, type IslandShape } from '../../lib/sea-chart';
import type { ArchSeaData } from '../../lib/archetypes-page';

type Props = {
  sea: ArchSeaData;
  base: string;
  locale: Locale;
  active: string | null;
  onActive: (id: string | null) => void;
};

const VIEW: [number, number, number, number] = [0, 0, 1600, 1000];
const hue = (accent: { light: string; dark: string }) => ({ '--th-hue-d': accent.dark }) as CSSProperties;

export default function ArchSea({ sea, base, locale, active, onActive }: Props) {
  const [vx, vy, vw, vh] = VIEW;
  const u = vw / 700;
  const [mounted, setMounted] = useState(false);
  const [hoverIsle, setHoverIsle] = useState<string | null>(null);
  useEffect(() => setMounted(true), []);
  const shapes = useMemo(
    () =>
      mounted
        ? new Map(sea.islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours })]))
        : new Map<string, IslandShape>(),
    [sea.islands, mounted],
  );
  const isle = hoverIsle ? sea.islands.find((i) => i.id === hoverIsle) : null;
  const regionSize = 30;

  return (
    <figure className="th-sky th-sea ar-sea" style={{ '--u': u } as CSSProperties}>
      <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="group" aria-label={uiT('archetypesPage.seaLabel', locale)} className={active ? 'has-focus' : undefined}>
        {mounted ? (
          <>
            {sea.islands.map((i) => {
              const sh = shapes.get(i.id)!;
              const on = active === i.chapterId;
              return (
                <a
                  key={i.id}
                  href={withBase(base, `/worlds/${i.id}/`)}
                  className={`th-sea__isle ar-sea__isle${on ? ' is-on' : ''}`}
                  style={hue(i.accent)}
                  onMouseEnter={() => {
                    setHoverIsle(i.id);
                    onActive(i.chapterId);
                  }}
                  onMouseLeave={() => {
                    setHoverIsle(null);
                    onActive(null);
                  }}
                  onFocus={() => onActive(i.chapterId)}
                  onBlur={() => onActive(null)}
                >
                  <title>{t(i.title, locale)}</title>
                  {sh.myth ? <path d={sh.myth} className="th-sea__water th-sea__water--myth" /> : null}
                  {sh.depths
                    .map((d, k) => <path key={k} d={d} className="th-sea__water" style={{ '--k': k } as CSSProperties} />)
                    .reverse()}
                  <path d={sh.coast} className="th-sea__glow" />
                  <path d={sh.coast} className="th-sea__land" />
                </a>
              );
            })}
            <g className="ar-sea__regions">
              {sea.regions.map((r) => {
                const lines = locale === 'cs' ? r.cs : r.en;
                return (
                  <a
                    key={r.id}
                    href={withBase(base, `/chapters/${r.id}/`)}
                    className={active === r.id ? 'is-on' : undefined}
                    style={hue(r.accent)}
                    onMouseEnter={() => onActive(r.id)}
                    onMouseLeave={() => onActive(null)}
                    onFocus={() => onActive(r.id)}
                    onBlur={() => onActive(null)}
                  >
                    <text x={r.x} y={r.y - ((lines.length - 1) * regionSize * 1.25) / 2 + regionSize * 0.36} style={{ fontSize: `${regionSize}px` }}>
                      {lines.map((l, k) => (
                        <tspan key={k} x={r.x} dy={k === 0 ? 0 : regionSize * 1.25}>
                          {l}
                        </tspan>
                      ))}
                    </text>
                  </a>
                );
              })}
            </g>
            {isle ? (
              <text
                className="ar-sea__name"
                x={isle.x}
                y={(shapes.get(isle.id)?.foot ?? isle.y + isle.r) + 15 * u}
                style={{ fontSize: `${13 * u}px`, strokeWidth: `${3.6 * u}px` }}
              >
                {t(isle.title, locale)}
              </text>
            ) : null}
          </>
        ) : null}
      </svg>
      <p className="th-sea__go">
        <a href={withBase(base, '/more-svetu/')}>
          {uiT('archetypesPage.seaGo', locale)} <span aria-hidden="true">→</span>
        </a>
      </p>
    </figure>
  );
}

/**
 * Mapa plaveb v rejstříku putování (2026-12-09). Třetí kolo podle majitele: na mapě je vždy jen jedna
 * trasa, nic se nemění pouhým pohybem myši (najetí na ostrov ukáže jen jeho jméno) a nic nevede
 * nečekaně pryč:
 * - klik na ostrov otevře u ostrova malou nabídku plaveb, které jím vedou; teprve klik na plavbu ji
 *   rozsvítí (ostrov s jedinou plavbou ji rozsvítí rovnou); dole v nabídce tichý odkaz na stránku světa;
 * - klik na putování v seznamu pod mapou ho rozsvítí; seznam ani stránka se přitom neposouvají;
 * - vyplout (?plavba=) a číst esej se dá z řádku pod mapou.
 * Pobřeží se počítá až v prohlížeči. Ve světlém motivu rytina tuší na tónu pásu, v tmavém noc.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { depthReach, islandShape, type IslandShape } from '../../lib/sea-chart';
import type { VoyagesChart } from '../../lib/trail-end';
import { ShipMark } from '../i18n/ShipMark';
import { worldPath } from '../../lib/paths';
import { joinList } from '../../lib/list-join';

type Props = {
  base: string;
  chart: VoyagesChart;
  groups: Array<{ key: string; trails: Array<{ id: string; slug: string; nameKey: string }> }>;
  initial?: string;
};

const W = 1600;
const H = 1000;
const fx = (v: number) => Math.round(v * 10) / 10;
const hueVars = (a: { light: string; dark: string }) => ({ '--ts-hue-l': a.light, '--ts-hue-d': a.dark }) as CSSProperties;

/** „Vede zde jediná plavba“, „Vedou zde 3 plavby“, „Vede zde 5 plaveb“ (2026-12-10, majitel) */
function voyagesCount(n: number, locale: string): string {
  if (locale === 'en') return n === 0 ? 'No voyage passes through' : n === 1 ? 'One voyage passes through' : `${n} voyages pass through`;
  if (n === 0) return 'Nevede zde žádná plavba';
  if (n === 1) return 'Vede zde jediná plavba';
  if (n < 5) return `Vedou zde ${n} plavby`;
  return `Vede zde ${n} plaveb`;
}

export default function TrailsSea({ base, chart, groups, initial }: Props) {
  const locale = useLocale();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [trail, setTrail] = useState(initial ?? chart.routes[0]?.id ?? '');
  // ostrov s otevřenou nabídkou plaveb a ostrov pod kurzorem (jen kvůli jménu)
  const [menu, setMenu] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(window.matchMedia('(hover: none)').matches), []);
  const menuRef = useRef<HTMLDivElement>(null);

  const names = useMemo(() => {
    const m = new Map<string, string>();
    groups.forEach((g) => g.trails.forEach((tr) => m.set(tr.id, uiT(tr.nameKey, locale))));
    return m;
  }, [groups, locale]);

  // výřez jen kolem ostrovů (mapa 1600 × 1000 má po okrajích prázdné moře)
  const view = useMemo(() => {
    const pad = 60;
    const x0 = Math.max(0, Math.min(...chart.islands.map((i) => i.x - i.r * 1.4)) - pad);
    const x1 = Math.min(W, Math.max(...chart.islands.map((i) => i.x + i.r * 1.4)) + pad);
    const y0 = Math.max(0, Math.min(...chart.islands.map((i) => i.y - i.r * 1.4)) - pad);
    const y1 = Math.min(H, Math.max(...chart.islands.map((i) => i.y + i.r * 1.4)) + pad);
    return [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)] as const;
  }, [chart.islands]);
  const u = view[2] / 900;

  const route = chart.routes.find((r) => r.id === trail);
  const lit = useMemo(() => new Set(route?.stops ?? []), [route]);
  const through = (id: string) => chart.routes.filter((r) => r.stops.includes(id));

  const shapes = useMemo(() => {
    if (!mounted) return new Map<string, { plain: IslandShape; full: IslandShape }>();
    return new Map(
      chart.islands.map((i) => [
        i.id,
        {
          plain: islandShape(i.id, i.x, i.y, i.r, i.arch, { harbours: i.harbours }),
          full: islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours }),
        },
      ]),
    );
  }, [chart.islands, mounted]);

  // jména ostrovů trasy: pod ostrovem, když se tam srazí, nad ním nebo vedle
  const labels = useMemo(() => {
    const out = new Map<string, { x: number; y: number; anchor: 'middle' | 'start' | 'end' }>();
    if (!mounted) return out;
    const size = 14 * u;
    const boxes: Array<[number, number, number, number]> = [];
    const hit = (b: [number, number, number, number]) =>
      boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) ||
      chart.islands.some((i) => {
        const rr = i.r * (i.arch ? 1.3 : 1);
        const cx = Math.max(b[0], Math.min(i.x, b[2]));
        const cy = Math.max(b[1], Math.min(i.y, b[3]));
        return Math.hypot(cx - i.x, cy - i.y) < rr;
      });
    const place = (i: (typeof chart.islands)[number], full: boolean) => {
      const text = t(i.title, locale);
      const w = text.length * size * 0.52;
      const reach = full ? depthReach(i.depth, i.myth) * 0.7 : 0;
      const sh = shapes.get(i.id)?.[full ? 'full' : 'plain'];
      const foot = (sh?.foot ?? i.y + i.r) + reach;
      const top = i.y - i.r * (i.arch ? 1.32 : 1.04) - reach;
      const rr = i.r * (i.arch ? 1.3 : 1) + reach;
      const tries: Array<{ x: number; y: number; anchor: 'middle' | 'start' | 'end'; b: [number, number, number, number] }> = [
        { x: i.x, y: foot + size * 1.1, anchor: 'middle', b: [i.x - w / 2, foot + size * 0.15, i.x + w / 2, foot + size * 1.35] },
        { x: i.x, y: top - size * 0.4, anchor: 'middle', b: [i.x - w / 2, top - size * 1.4, i.x + w / 2, top - size * 0.1] },
        { x: i.x + rr + 6, y: i.y + size * 0.35, anchor: 'start', b: [i.x + rr + 6, i.y - size * 0.7, i.x + rr + 6 + w, i.y + size * 0.5] },
        { x: i.x - rr - 6, y: i.y + size * 0.35, anchor: 'end', b: [i.x - rr - 6 - w, i.y - size * 0.7, i.x - rr - 6, i.y + size * 0.5] },
      ];
      const pick = tries.find((o) => !hit(o.b)) ?? tries[0];
      boxes.push(pick.b);
      out.set(i.id, { x: fx(pick.x), y: fx(pick.y), anchor: pick.anchor });
    };
    chart.islands
      .filter((i) => lit.has(i.id))
      .sort((a, b) => b.r - a.r)
      .forEach((i) => place(i, true));
    // ostrov pod kurzorem nebo s nabídkou dostane jméno taky
    [hover, menu].forEach((id) => {
      const i = id && !lit.has(id) ? chart.islands.find((x) => x.id === id) : undefined;
      if (i && !out.has(i.id)) place(i, false);
    });
    return out;
  }, [mounted, chart.islands, lit, shapes, u, locale, hover, menu]);

  // nabídka se zavře klávesou Esc a klikem mimo ni
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(null);
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element | null;
      if (menuRef.current?.contains(el) || el?.closest?.('.tsea__isle')) return;
      setMenu(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [menu]);

  const pickIsle = (id: string) => {
    const list = through(id);
    if (list.length === 1) {
      setTrail(list[0].id);
      setMenu(null);
      return;
    }
    setMenu((m) => (m === id ? null : id));
  };
  // vybrat putování bez posunu stránky (tlačítka neberou fokus po kliknutí myší, viz onMouseDown)
  const choose = (id: string) => {
    setTrail(id);
    setMenu(null);
  };

  const menuIsle = menu ? chart.islands.find((i) => i.id === menu) : undefined;
  const menuPos = menuIsle
    ? {
        x: (menuIsle.x - view[0]) / view[2],
        y: (menuIsle.y - view[1]) / view[3],
        r: (menuIsle.r * (menuIsle.arch ? 1.3 : 1)) / view[3],
      }
    : null;

  const sailHref = (slug: string) => withBase(base, `/more-svetu/?plavba=${slug}`);
  const essayHref = (slug: string) => withBase(base, `/putovani/${slug}/`);

  return (
    <section className="tsea" aria-labelledby="plavby-po-mori">
      <h2 id="plavby-po-mori" className="tsea__title">
        {uiT('trailsPage.seaTitle', locale)}
      </h2>
      <figure className="tsea__map">
        <div className="tsea__stage">
          <svg viewBox={view.join(' ')} role="group" aria-label={uiT('trailsPage.seaAria', locale)} style={{ '--u': u } as CSSProperties}>
            {mounted ? (
              <>
                <g className="tsea__wakes" aria-hidden="true">
                  {chart.routes.map((r) => (
                    <g key={r.id}>
                      {r.d.map((d, k) => (
                        <path key={k} d={d} />
                      ))}
                    </g>
                  ))}
                </g>
                {route ? (
                  <g className="tsea__route" key={route.id} aria-hidden="true">
                    {route.d.map((d, k) => (
                      <path key={k} d={d} style={{ '--k': k } as CSSProperties} />
                    ))}
                  </g>
                ) : null}
                {chart.islands.map((i) => {
                  const sh = shapes.get(i.id);
                  if (!sh) return null;
                  const on = lit.has(i.id);
                  const s = on ? sh.full : sh.plain;
                  return (
                    <g
                      key={i.id}
                      className={`tsea__isle${on ? ' is-lit' : ''}${i.id === menu ? ' is-picked' : ''}`}
                      style={hueVars(i.accent)}
                      role="button"
                      tabIndex={0}
                      aria-label={`${t(i.title, locale)}: ${voyagesCount(through(i.id).length, locale)}`}
                      aria-haspopup="menu"
                      aria-expanded={i.id === menu}
                      onMouseEnter={touch ? undefined : () => setHover(i.id)}
                      onMouseLeave={touch ? undefined : () => setHover((h) => (h === i.id ? null : h))}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => pickIsle(i.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          pickIsle(i.id);
                        }
                      }}
                    >
                      <circle cx={i.x} cy={i.y} r={Math.max(i.r * (i.arch ? 1.35 : 1.1), 16 * u)} className="tsea__hit" />
                      {on && s.myth ? <path d={s.myth} className="tsea__water tsea__water--myth" /> : null}
                      {on
                        ? s.depths.map((d, k) => <path key={k} d={d} className="tsea__water" style={{ '--k': k } as CSSProperties} />).reverse()
                        : null}
                      <path d={s.coast} className="tsea__land" />
                    </g>
                  );
                })}
                <g className="tsea__names" aria-hidden="true">
                  {chart.islands
                    .filter((i) => labels.has(i.id))
                    .map((i) => (
                      <text
                        key={i.id}
                        className={lit.has(i.id) ? undefined : 'is-hover'}
                        x={labels.get(i.id)!.x}
                        y={labels.get(i.id)!.y}
                        style={{ fontSize: `${14 * u}px`, strokeWidth: `${4 * u}px`, textAnchor: labels.get(i.id)!.anchor }}
                      >
                        {t(i.title, locale)}
                      </text>
                    ))}
                </g>
              </>
            ) : null}
          </svg>
          {menuIsle && menuPos ? (
            <div
              ref={menuRef}
              className={`tsea__menu${menuPos.x > 0.68 ? ' is-left' : menuPos.x < 0.32 ? ' is-right' : ''}${menuPos.y > 0.55 ? ' is-up' : ''}`}
              role="menu"
              aria-label={t(menuIsle.title, locale)}
              style={
                {
                  '--mx': `${menuPos.x * 100}%`,
                  '--my': `${menuPos.y * 100}%`,
                  '--mr': `${menuPos.r * 100}%`,
                } as CSSProperties
              }
            >
              <p className="tsea__menu-head">
                <span className="tsea__menu-name">{t(menuIsle.title, locale)}</span>
                <span className="tsea__menu-count">{voyagesCount(through(menuIsle.id).length, locale)}</span>
              </p>
              <ul>
                {through(menuIsle.id).map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      role="menuitem"
                      className={r.id === trail ? 'is-on' : undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(r.id)}
                    >
                      {names.get(r.id)}
                    </button>
                  </li>
                ))}
              </ul>
              <a className="tsea__menu-world" href={withBase(base, worldPath(menuIsle.id))}>
                {uiT('trailsPage.seaWorld', locale)}
              </a>
            </div>
          ) : null}
        </div>
        {/* řádek pod mapou má pevnou výšku, aby se stránka při výběru nehýbala */}
        <figcaption className="tsea__caption" aria-live="polite">
          {route ? (
            <>
              <span className="tsea__caption-text">
                <em>{names.get(route.id)}</em>
                {/* na telefonu jsou jména v mapě moc malá: zastávky vypsané pod názvem (dávka 9) */}
                <span className="tsea__caption-stops">
                  {joinList(
                    [...new Set(route.stops)].map((id) => {
                      const i = chart.islands.find((x) => x.id === id);
                      return i ? t(i.title, locale) : id;
                    }),
                    locale,
                  )}
                </span>
                <span className="tsea__caption-hint">{uiT(touch ? 'trailsPage.seaHintTouch' : 'trailsPage.seaHint', locale)}</span>
              </span>
              <span className="tsea__caption-go">
                <a className="tsea__essay" href={essayHref(route.slug)}>
                  {uiT('trailsPage.seaEssay', locale)}
                </a>
                <a className="tsea__go" href={sailHref(route.slug)}>
                  <ShipMark />
                  {uiT('trailsPage.sailTitle', locale)}
                </a>
              </span>
            </>
          ) : null}
        </figcaption>
      </figure>
      <div className="tsea__list" role="group" aria-label={uiT('trailsPage.seaTitle', locale)}>
        {groups.map((g) => (
          <div key={g.key} className="tsea__group">
            <p className="tsea__group-name">{uiT(`trailsPage.group${g.key[0].toUpperCase()}${g.key.slice(1)}`, locale)}</p>
            <ul>
              {g.trails.map((tr) => (
                <li key={tr.id}>
                  <button
                    type="button"
                    className={`tsea__trail${tr.id === trail ? ' is-on' : ''}`}
                    aria-pressed={tr.id === trail}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(tr.id)}
                  >
                    {uiT(tr.nameKey, locale)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

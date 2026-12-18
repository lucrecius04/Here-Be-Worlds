import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import { islandShape } from '../../lib/sea-chart';
import { t, uiT } from '../../lib/i18n';
import { joinList } from '../../lib/list-join';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { useRoving } from '../../lib/use-roving';
import type { KinDot, SeaView } from '../../lib/world-visuals';
import { worldPath } from '../../lib/paths';
import { fitFont, useSvgScale } from '../../lib/use-svg-scale';

type Accent = { light: string; dark: string };
const hue = (a: Accent | undefined, k: string) => (a ? ({ [`--${k}-l`]: a.light, [`--${k}-d`]: a.dark } as CSSProperties) : {});

/** Vzdálenost středů kruhů v poloměrech podle stupně (jako na Srovnání): Sourozenci se skoro kryjí, Cizí se nedotknou. */
const EMBLEM_GAP: Record<number, number> = { 5: 0.45, 4: 0.8, 3: 1.15, 2: 1.55, 1: 2.3 };

/** Znak příbuznosti: dva kruhy v barvách archetypů obou světů, překryv podle stupně. */
export function KinPair({ level, a, b }: { level: number; a?: Accent; b?: Accent }) {
  const r = 30;
  const span = 2 * r + EMBLEM_GAP[1] * r;
  const shift = ((EMBLEM_GAP[level] ?? 2.3) * r) / 2;
  const cx = span / 2 + 2;
  return (
    <svg className={`kin-pair is-l${level}`} viewBox={`0 0 ${span + 4} ${2 * r + 4}`} style={{ ...hue(a, 'a'), ...hue(b, 'b') }} aria-hidden="true">
      <circle className="kin-pair__a" cx={cx - shift} cy={r + 2} r={r} />
      <circle className="kin-pair__b" cx={cx + shift} cy={r + 2} r={r} />
    </svg>
  );
}

/**
 * Výřez Moře světů nad Příbuzenstvem: ostrov světa uprostřed, tři nejbližší příbuzní se jmény a linkami
 * podle stupně, okolní ostrovy tlumeně. Klik na ostrov otevře jeho stránku.
 */
export function KinSea({ sea, narrow, selfId, base }: { sea: SeaView; narrow?: SeaView | null; selfId: string; base: string }) {
  const locale = useLocale();
  /* mapa se kreslí až v prohlížeči (pobřeží ze semínka id), do HTML jde jen prázdné místo s poměrem stran */
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) {
    return (
      <figure className="kin-sea">
        <div className="kin-sea__wait" style={{ aspectRatio: `${sea.box[2]} / ${sea.box[3]}` }} />
      </figure>
    );
  }
  return (
    <figure className="kin-sea">
      <SeaSvg sea={sea} selfId={selfId} base={base} className={narrow ? 'kin-sea__wide' : ''} />
      {narrow ? <SeaSvg sea={narrow} selfId={selfId} base={base} className="kin-sea__narrow" /> : null}
      <a className="kin-sea__go" href={withBase(base, `/more-svetu/?ostrov=${selfId}`)}>
        {uiT('world.showOnSea', locale)}
      </a>
    </figure>
  );
}

function SeaSvg({ sea, selfId, base, className }: { sea: SeaView; selfId: string; base: string; className: string }) {
  const locale = useLocale();
  const [x, y, w, h] = sea.box;
  const fs = w / (w < 700 ? 30 : 62);
  // jména okolních ostrovů aspoň 12 px na obrazovce (dávka 9; na telefonu měla 9,5 px)
  const [svgRef, k] = useSvgScale<SVGSVGElement>(w);
  const fsOther = fitFont(fs * 0.8, k, 12.5);
  const shapes = useMemo(
    () => new Map(sea.islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch)])),
    [sea],
  );
  /* Jména bez překryvů (2026-12-16: u vzdálených příbuzných ukazuje výřez skoro celé Moře a jména se slévala):
     svět a jeho příbuzní pod ostrovem, a když tam už jméno stojí, nad ostrovem; okolní ostrovy jen tam, kde nic
     nepřekryjí. */
  const labels = useMemo(() => {
    type B = readonly [number, number, number, number];
    const hit = (bx: B, list: B[]) => list.some((o) => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]);
    type Anchor = 'middle' | 'start' | 'end';
    const boxAt = (i: SeaView['islands'][number], size: number, yy: number, xx = i.x, anchor: Anchor = 'middle'): B => {
      const len = t(i.title, locale).length * size * 0.58;
      const x0 = anchor === 'start' ? xx : anchor === 'end' ? xx - len : xx - len / 2;
      return [x0, yy - size, x0 + len, yy + size * 0.3];
    };
    const taken: B[] = [];
    const kinY = new Map<string, { x: number; y: number; anchor: Anchor }>();
    for (const i of sea.islands.filter((o) => o.rank !== null).sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))) {
      const size = fs * (i.id === selfId ? 1.3 : 1.08);
      const reach = i.r * (i.arch ? 1.3 : 1.05);
      const spots: Array<{ x: number; y: number; anchor: Anchor }> = [
        { x: i.x, y: shapes.get(i.id)!.foot + fs * 1.4, anchor: 'middle' },
        { x: i.x, y: i.y - reach - fs * 0.45, anchor: 'middle' },
        { x: i.x - reach - fs * 0.4, y: i.y + size * 0.35, anchor: 'end' },
        { x: i.x + reach + fs * 0.4, y: i.y + size * 0.35, anchor: 'start' },
      ];
      const land = (bx: B) =>
        sea.islands.some((o) => {
          if (o.id === i.id) return false;
          const rr = o.r * (o.arch ? 1.25 : 0.95);
          const cx = Math.max(bx[0], Math.min(bx[2], o.x));
          const cy = Math.max(bx[1], Math.min(bx[3], o.y));
          return Math.hypot(o.x - cx, o.y - cy) < rr;
        });
      const box = (sp: (typeof spots)[number]) => boxAt(i, size, sp.y, sp.x, sp.anchor);
      const pick = spots.find((sp) => !hit(box(sp), taken) && !land(box(sp))) ?? spots.find((sp) => !hit(box(sp), taken)) ?? spots[0];
      taken.push(box(pick));
      kinY.set(i.id, pick);
    }
    const other = new Set<string>();
    for (const i of [...sea.islands].filter((o) => o.rank === null).sort((a, b) => b.r - a.r)) {
      if (!(i.x > x + w * 0.05 && i.x < x + w * 0.95 && shapes.get(i.id)!.foot + fs * 1.3 < y + h)) continue;
      const bx = boxAt(i, fsOther, shapes.get(i.id)!.foot + fsOther * 1.3);
      if (hit(bx, taken)) continue;
      taken.push(bx);
      other.add(i.id);
    }
    return { kinY, other };
  }, [sea, shapes, fs, fsOther, locale, selfId, x, y, w, h]);
  return (
      <svg ref={svgRef} className={className} viewBox={`${x} ${y} ${w} ${h}`} role="group" aria-label={uiT('world.islandOnSea', locale)}>
        <rect className="kin-sea__water" x={x} y={y} width={w} height={h} />
        {sea.islands
          .filter((i) => i.rank === null)
          .map((i) => (
            <a key={i.id} href={withBase(base, worldPath(i.id))} className="kin-sea__other" style={hue(i.accent, 'hue')}>
              <title>{t(i.title, locale)}</title>
              <path d={shapes.get(i.id)!.coast} />
              {labels.other.has(i.id) ? (
                <text x={i.x} y={shapes.get(i.id)!.foot + fsOther * 1.3} style={{ fontSize: fsOther }} textAnchor="middle">
                  {t(i.title, locale)}
                </text>
              ) : null}
            </a>
          ))}
        {sea.links.map((l) => (
          <line key={l.to} className={`kin-sea__link is-l${l.level}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
        ))}
        {sea.islands
          .filter((i) => i.rank !== null)
          .sort((a, b) => (b.rank ?? 0) - (a.rank ?? 0))
          .map((i) => {
            const self = i.id === selfId;
            const body = (
              <>
                <path d={shapes.get(i.id)!.coast} />
                <text x={labels.kinY.get(i.id)?.x ?? i.x} y={labels.kinY.get(i.id)?.y ?? shapes.get(i.id)!.foot + fs * 1.4} style={{ fontSize: fs * (self ? 1.3 : 1.08) }} textAnchor={labels.kinY.get(i.id)?.anchor ?? 'middle'}>
                  {t(i.title, locale)}
                </text>
              </>
            );
            return self ? (
              <g key={i.id} className="kin-sea__self" style={hue(i.accent, 'hue')}>
                {body}
              </g>
            ) : (
              <a key={i.id} href={withBase(base, worldPath(i.id))} className="kin-sea__kin" style={hue(i.accent, 'hue')}>
                {body}
              </a>
            );
          })}
      </svg>
  );
}

/**
 * Řada příbuzných (jako na Srovnání): všechny ostatní světy jako tečky od nejbližšího po nejvzdálenějšího,
 * čím bližší, tím větší a sytější tečka. Najetí ukáže jméno a stupeň, klik otevře srovnání dvojice;
 * na dotyku první klepnutí ukáže jméno, druhé otevře srovnání.
 */
export function KinRow({ dots, selfId, base, accents }: { dots: KinDot[]; selfId: string; base: string; accents: Record<string, Accent> }) {
  const locale = useLocale();
  const [peek, setPeek] = useState<string | null>(null);
  useEffect(() => {
    if (!peek) return;
    const close = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest?.('.kin-row__line, .kin-row__caption')) setPeek(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [peek]);
  // řada je jedna zastávka tabulátoru, mezi světy se chodí šipkami (audit Astra S-11)
  const line = useRef<HTMLDivElement>(null);
  useRoving(line, '.kin-row__dot');
  if (!dots.length) return null;
  const last = Math.max(1, dots.length - 1);
  const onTap = (id: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
    const coarse = window.matchMedia('(hover: none)').matches;
    if (coarse && peek !== id) {
      e.preventDefault();
      setPeek(id);
    }
  };
  return (
    <div className="kin-row">
      <p className="wc-label">{uiT('world.kinAll', locale)}</p>
      <div ref={line} className="kin-row__line" role="group" aria-label={uiT('world.kinRowAria', locale)}>
        {dots.map((d, i) => {
          const name = t(d.title, locale);
          const pos = i / last;
          const edge = pos < 0.1 ? ' is-start' : pos > 0.9 ? ' is-end' : '';
          return (
            <a
              key={d.id}
              href={withBase(base, `/srovnani/?w=${selfId},${d.id}`)}
              className={`kin-row__dot is-l${d.level}${peek === d.id ? ' is-peek' : ''}`}
              style={{ ...hue(accents[d.ch], 'hue'), '--i': i } as CSSProperties}
              aria-label={`${uiT('world.kinCompareWith', locale)} ${name} · ${uiT(`compare.kinLevel${d.level}`, locale)}`}
              onClick={onTap(d.id)}
            >
              <span className={`kin-row__tip${edge}`} aria-hidden="true">
                <b>{name}</b>
                <span>{uiT(`compare.kinLevel${d.level}`, locale)}</span>
              </span>
            </a>
          );
        })}
      </div>
      {/* jména na koncích řady (dávka J, 2026-12-09): u prvních teček tři nejbližší, u poslední nejvzdálenější svět */}
      {dots.length > 4 ? (
        <p className="kin-row__ends" aria-hidden="true">
          <span>
            <i>{uiT('compare.rankNear', locale)}</i> {joinList(dots.slice(0, 3).map((d) => t(d.title, locale)), locale)}
          </span>
          <span>
            <i>{uiT('compare.rankFar', locale)}</i> {t(dots[dots.length - 1].title, locale)}
          </span>
        </p>
      ) : null}
      {/* na telefonu jméno klepnuté tečky pod mřížkou (popisek u tečky by v mřížce přetékal) */}
      {(() => {
        const d = peek ? dots.find((x) => x.id === peek) : null;
        return (
          <p className="kin-row__caption" aria-live="polite">
            {d ? (
              <>
                <i style={hue(accents[d.ch], 'hue') as CSSProperties} aria-hidden="true" />
                <b>{t(d.title, locale)}</b>
                <span>{uiT(`compare.kinLevel${d.level}`, locale)}</span>
                <a href={withBase(base, `/srovnani/?w=${selfId},${d.id}`)}>{uiT('compare.compareWith', locale)}</a>
              </>
            ) : null}
          </p>
        );
      })()}
    </div>
  );
}

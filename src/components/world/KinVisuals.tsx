import { useEffect, useMemo, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from 'react';
import { islandShape } from '../../lib/sea-chart';
import { t, uiT } from '../../lib/i18n';
import { joinList } from '../../lib/list-join';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import type { KinDot, SeaView } from '../../lib/world-visuals';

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
  const shapes = useMemo(
    () => new Map(sea.islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch)])),
    [sea],
  );
  return (
      <svg className={className} viewBox={`${x} ${y} ${w} ${h}`} role="group" aria-label={uiT('world.islandOnSea', locale)}>
        <rect className="kin-sea__water" x={x} y={y} width={w} height={h} />
        {sea.islands
          .filter((i) => i.rank === null)
          .map((i) => (
            <a key={i.id} href={withBase(base, `/worlds/${i.id}/`)} className="kin-sea__other" style={hue(i.accent, 'hue')}>
              <title>{t(i.title, locale)}</title>
              <path d={shapes.get(i.id)!.coast} />
              {i.x > x + w * 0.05 && i.x < x + w * 0.95 && shapes.get(i.id)!.foot + fs * 1.3 < y + h ? (
                <text x={i.x} y={shapes.get(i.id)!.foot + fs * 1.05} style={{ fontSize: fs * 0.8 }} textAnchor="middle">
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
                <text x={i.x} y={shapes.get(i.id)!.foot + fs * 1.4} style={{ fontSize: fs * (self ? 1.3 : 1.08) }} textAnchor="middle">
                  {t(i.title, locale)}
                </text>
              </>
            );
            return self ? (
              <g key={i.id} className="kin-sea__self" style={hue(i.accent, 'hue')}>
                {body}
              </g>
            ) : (
              <a key={i.id} href={withBase(base, `/worlds/${i.id}/`)} className="kin-sea__kin" style={hue(i.accent, 'hue')}>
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
      <div className="kin-row__line">
        {dots.map((d, i) => {
          const name = t(d.title, locale);
          const pos = i / last;
          const edge = pos < 0.1 ? ' is-start' : pos > 0.9 ? ' is-end' : '';
          return (
            <a
              key={d.id}
              href={withBase(base, `/compare/?w=${selfId},${d.id}`)}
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
          <span>{joinList(dots.slice(0, 3).map((d) => t(d.title, locale)), locale)}</span>
          <span>{t(dots[dots.length - 1].title, locale)}</span>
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
                <a href={withBase(base, `/compare/?w=${selfId},${d.id}`)}>{uiT('compare.compareWith', locale)}</a>
              </>
            ) : null}
          </p>
        );
      })()}
    </div>
  );
}

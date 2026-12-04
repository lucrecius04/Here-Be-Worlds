/**
 * Rejstřík plaveb v liště Moře světů (2026-12-03, majitel): místo rozbalovacího seznamu panel se všemi plavbami,
 * u každé otázka eseje, počet ostrovů, doba čtení a malá trasa po mapě. Nahoře úvodní plavba Jak plout po Moři
 * (průvodce mapou, 2026-12-04), oddělená od plaveb po putováních.
 */
import { useEffect, useRef } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t } from '../../lib/i18n';

type VoyageItem = {
  id: string;
  title: LocalizedString;
  question: LocalizedString;
  minutes: number | null;
  stops: string[];
};

type Point = { id: string; x: number; y: number };

const islandsWord = (n: number, cs: boolean) => (cs ? (n >= 5 ? `${n} ostrovů` : `${n} ostrovy`) : `${n} islands`);

/** Malá trasa: všechny ostrovy jako tečky, ostrovy plavby zlatě a mezi nimi linka v pořadí plavby. */
function MiniRoute({ stops, points, byId }: { stops: string[]; points: Point[]; byId: Map<string, Point> }) {
  const route = stops.map((id) => byId.get(id)).filter((p): p is Point => Boolean(p));
  return (
    <svg className="sc-voyages__route" viewBox="-40 -40 1680 1080" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {points.map((p) => (
        <circle key={p.id} cx={p.x} cy={p.y} r={20} className="sc-voyages__dot" />
      ))}
      <polyline points={route.map((p) => `${p.x},${p.y}`).join(' ')} className="sc-voyages__line" />
      {route.map((p, k) => (
        <circle key={p.id} cx={p.x} cy={p.y} r={k === 0 ? 50 : 38} className="sc-voyages__stop" />
      ))}
    </svg>
  );
}

/** Znak průvodce: větrná růžice se střelkou (rytý tah jako značky mapy). */
export function GuideRose({ className = 'sc-voyages__rose' }: { className?: string }) {
  return (
    <svg className={className} viewBox="-24 -24 48 48" aria-hidden="true">
      <circle r={19} className="sc-rose__ring" />
      <circle r={14.5} className="sc-rose__ring is-thin" />
      <path d="M0 -21L3.2 -3.2L0 0L-3.2 -3.2Z" className="sc-rose__north" />
      <path d="M0 21L3.2 3.2L0 0L-3.2 3.2Z M21 0L3.2 3.2L0 0L3.2 -3.2Z M-21 0L-3.2 3.2L0 0L-3.2 -3.2Z" className="sc-rose__point" />
      <circle r={1.6} className="sc-rose__pin" />
    </svg>
  );
}

export default function VoyagePicker({
  trails,
  intro,
  points,
  voyage,
  open,
  setOpen,
  onPick,
  onPrefetch,
  loading = false,
  locale,
}: {
  trails: VoyageItem[];
  /** Úvodní plavba Jak plout po Moři (průvodce mapou), nebo null. */
  intro: VoyageItem | null;
  points: Point[];
  voyage: string | null;
  open: boolean;
  setOpen: (v: boolean) => void;
  onPick: (id: string | null) => void;
  /** Najetí na plavbu: stáhnout scénář dopředu, aby vyplutí nečekalo. */
  onPrefetch?: (id: string) => void;
  /** Scénář se stahuje (tlačítko to ukáže). */
  loading?: boolean;
  locale: 'cs' | 'en';
}) {
  const cs = locale === 'cs';
  const ref = useRef<HTMLDivElement>(null);
  const byId = new Map(points.map((p) => [p.id, p]));
  const current = voyage ? (trails.find((tr) => tr.id === voyage) ?? (intro?.id === voyage ? intro : null)) : null;
  const sorted = [...trails].sort((a, b) => t(a.title, locale).localeCompare(t(b.title, locale), locale));

  /* klik mimo panel ho zavře */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, setOpen]);

  return (
    <div
      className={`sc-voyage-pick${open ? ' is-open' : ''}`}
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <span className="sc-voyage-pick__label">{cs ? 'Plavba' : 'Voyage'}</span>
      <button
        type="button"
        className="sc-voyage-pick__btn"
        aria-expanded={open}
        aria-controls="sc-voyages"
        aria-busy={loading || undefined}
        data-loading={loading || undefined}
        onClick={() => setOpen(!open)}
      >
        {current ? t(current.title, locale) : cs ? 'Vyber putování' : 'Choose a journey'}
      </button>
      {open ? (
        <div className="sc-voyages" id="sc-voyages" role="dialog" aria-label={cs ? 'Plavby po putováních' : 'Voyages along journeys'}>
          <div className="sc-voyages__head">
            <span>{cs ? `Všech ${trails.length} plaveb` : `All ${trails.length} voyages`}</span>
            {current ? (
              <button
                type="button"
                className="sc-voyages__end"
                onClick={() => {
                  setOpen(false);
                  onPick(null);
                }}
              >
                {cs ? 'Ukončit plavbu' : 'End the voyage'}
              </button>
            ) : null}
          </div>
          {intro ? (
            <button
              type="button"
              className={`sc-voyages__guide${intro.id === voyage ? ' is-current' : ''}`}
              aria-current={intro.id === voyage ? 'true' : undefined}
              onPointerEnter={() => onPrefetch?.(intro.id)}
              onFocus={() => onPrefetch?.(intro.id)}
              onClick={() => {
                setOpen(false);
                onPick(intro.id);
              }}
            >
              <GuideRose />
              <span className="sc-voyages__text">
                <span className="sc-voyages__kicker">
                  {cs ? 'Poprvé na Moři?' : 'First time at sea?'}
                  <span className="sc-voyages__kicker-meta">
                    {' '}
                    · {cs ? 'průvodce mapou' : 'a guide to the map'} · {islandsWord(intro.stops.length, cs)}
                  </span>
                </span>
                <span className="sc-voyages__title">{t(intro.title, locale)}</span>
                <span className="sc-voyages__q">{t(intro.question, locale)}</span>
              </span>
            </button>
          ) : null}
          <ul className="sc-voyages__list">
            {sorted.map((tr) => (
              <li key={tr.id}>
                <button
                  type="button"
                  className={`sc-voyages__item${tr.id === voyage ? ' is-current' : ''}`}
                  aria-current={tr.id === voyage ? 'true' : undefined}
                  onPointerEnter={() => onPrefetch?.(tr.id)}
                  onFocus={() => onPrefetch?.(tr.id)}
                  onClick={() => {
                    setOpen(false);
                    onPick(tr.id);
                  }}
                >
                  <MiniRoute stops={tr.stops} points={points} byId={byId} />
                  <span className="sc-voyages__text">
                    <span className="sc-voyages__title">{t(tr.title, locale)}</span>
                    <span className="sc-voyages__q">{t(tr.question, locale)}</span>
                    <span className="sc-voyages__meta">
                      {islandsWord(tr.stops.length, cs)}
                      {tr.minutes ? ` · ${cs ? 'esej' : 'essay'} ${tr.minutes} min` : ''}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

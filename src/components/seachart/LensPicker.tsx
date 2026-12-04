/**
 * Výběr pohledu na telefonu (2026-12-03, majitel): místo dlouhého řádku do strany tlačítko „Pohled“ s rozbalovacím
 * seznamem po skupinách (Na hladině · Nad ostrovem · Souřadnice · Mezi ostrovy · Pod hladinou).
 */
import { useEffect, useRef, useState } from 'react';
import { t } from '../../lib/i18n';
import { LENSES, LENS_GROUPS } from '../../lib/sea-signs';
import type { LensId } from '../../lib/sea-signs';
import { LensIcon } from './lenses';

export default function LensPicker({
  lens,
  active,
  hasMonsters,
  onPick,
  locale,
}: {
  lens: LensId;
  /** Pohled je zapnutý (ne při plavbě). */
  active: boolean;
  hasMonsters: boolean;
  onPick: (id: LensId) => void;
  locale: 'cs' | 'en';
}) {
  const cs = locale === 'cs';
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = LENSES.filter((l) => l.id !== 'prisery' || hasMonsters);
  const groups = [...new Set(list.map((l) => l.group))];
  const cur = LENSES.find((l) => l.id === lens)!;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  return (
    <div
      className={`sc-lens-pick${open ? ' is-open' : ''}`}
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
        }
      }}
    >
      <span className="sc-voyage-pick__label">{cs ? 'Pohled' : 'Lens'}</span>
      <button type="button" className="sc-lens-pick__btn" aria-expanded={open} aria-controls="sc-lens-list" onClick={() => setOpen(!open)}>
        <LensIcon id={active ? lens : 'mapa'} />
        {t((active ? cur : LENSES[0]).label, locale)}
      </button>
      {open ? (
        <div className="sc-lens-pick__panel" id="sc-lens-list" role="dialog" aria-label={cs ? 'Pohledy mapy' : 'Chart lenses'}>
          {groups.map((g) => (
            <div key={g} className="sc-lens-pick__group">
              <p className="sc-lens-pick__head">{t(LENS_GROUPS[g], locale)}</p>
              {list
                .filter((l) => l.group === g)
                .map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`sc-lens-pick__item${active && lens === l.id ? ' is-active' : ''}`}
                    aria-pressed={active && lens === l.id}
                    onClick={() => {
                      setOpen(false);
                      onPick(l.id);
                    }}
                  >
                    <LensIcon id={l.id} />
                    <span className="sc-lens-pick__name">{t(l.label, locale)}</span>
                    {l.measures ? <span className="sc-lens-pick__measures">{t(l.measures, locale)}</span> : null}
                  </button>
                ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

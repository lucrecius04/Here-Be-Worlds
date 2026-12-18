/**
 * Marginálie kroniky (dávka E, bod 15, 2026-12-07): první zmínka postavy, místa, frakce nebo pojmu
 * má tečkované podtržení a na počítači poznámku na pravém okraji ve výšce řádku (druh, heslo, jedna věta
 * z Faktografie). Na užší obrazovce poznámka není; klepnutí na jméno otevře list zespodu. Najetí na jméno
 * rozsvítí jeho poznámku a naopak. Klik na jméno na počítači otevře heslo ve Faktografii.
 */
import { mentionId } from '../../lib/remark-glossary';
import { useEffect, useLayoutEffect, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import type { Candidate } from '../../lib/glossary-match';
import { WORLD_PART_SLUGS } from '../../lib/paths';

export type GlossEntry = { id: string; term: string; note: string; kind: Candidate['kind'] };

/** Na jaké šířce stojí poznámky na okraji (stejně jako v chronicle.css). */
export const MARGIN_QUERY = '(min-width: 1261px)';

const KIND_KEY: Record<string, string> = {
  people: 'world.mgPeople',
  places: 'world.mgPlaces',
  terms: 'world.mgTerms',
  factions: 'world.mgFactions',
};

export function glossEntries(cands: Candidate[]): Map<string, GlossEntry> {
  const out = new Map<string, GlossEntry>();
  for (const c of cands) if (!out.has(c.id)) out.set(c.id, { id: c.id, term: c.term, note: c.note, kind: c.kind });
  return out;
}

/** Heslo ve Faktografii: kronika je od dávky 4 vlastní stránka vedle Faktografie (/svety/<id>/kronika/). */
export const glossHref = (id: string) => `../${WORLD_PART_SLUGS.cs.appendices}/#${id}`;

/** Jak daleko pod svým jménem smí poznámka stát (px); dál by se k němu už nevztahovala. */
const MAX_DRIFT = 200;

/**
 * Hustý odstavec (pět jmen za sebou) by poznámky posunul daleko pod jejich řádek: poznámka, která by stála
 * víc než MAX_DRIFT pod svým jménem, se schová (jméno zůstane odkazem s popiskem). Měří se postupně, protože
 * schovaná poznámka uvolní místo následujícím.
 */
export function useMarginFit(root: RefObject<HTMLElement | null>, active: boolean, dep: unknown) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!active || !el) return;
    const mq = window.matchMedia(MARGIN_QUERY);
    let raf = 0;
    const fit = () => {
      const anchors = [...el.querySelectorAll<HTMLElement>('.mg-anchor')];
      for (const a of anchors) a.classList.remove('is-far');
      if (!mq.matches) return;
      for (const a of anchors) {
        const note = a.querySelector('.mg-note');
        const ref = a.querySelector('.mg-ref');
        if (!note || !ref) continue;
        if (note.getBoundingClientRect().top - ref.getBoundingClientRect().top > MAX_DRIFT) a.classList.add('is-far');
      }
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };
    fit();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    mq.addEventListener('change', schedule);
    document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener('change', schedule);
    };
  }, [root, active, dep]);
}

function Kind({ kind }: { kind: string }) {
  const locale = useLocale();
  return <span className="mg-note__kind">{uiT(KIND_KEY[kind] ?? 'world.mgOther', locale)}</span>;
}

/** Jméno v textu kroniky s poznámkou na okraji. */
export function GlossRef({ entry, children, onOpen }: { entry: GlossEntry; children: ReactNode; onOpen: (id: string) => void }) {
  const onClick = (e: MouseEvent) => {
    // na užším okně poznámka na okraji není: klepnutí otevře list zespodu, na počítači vede na heslo
    if (!window.matchMedia(MARGIN_QUERY).matches) {
      e.preventDefault();
      onOpen(entry.id);
    }
  };
  return (
    <span className="mg-anchor">
      <span className="mg-note" role="note">
        <Kind kind={entry.kind} />
        <a className="mg-note__term" href={glossHref(entry.id)} tabIndex={-1}>
          {entry.term}
        </a>
        {entry.note ? <span className="mg-note__text">{entry.note}</span> : null}
      </span>
      {/* kotva první zmínky: z hesla ve Faktografii sem vede „V kronice“ (dávka J) */}
      <a className="mg-ref" id={mentionId(entry.id)} href={glossHref(entry.id)} onClick={onClick} title={entry.note || entry.term}>
        {children}
      </a>
    </span>
  );
}

/** List zespodu s poznámkou (telefon, úzké okno). */
export function GlossSheet({ entry, onClose }: { entry: GlossEntry; onClose: () => void }) {
  const locale = useLocale();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest('.mg-sheet') && !t.closest('.mg-ref')) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [onClose]);
  return (
    <aside className="mg-sheet" role="dialog" aria-label={entry.term}>
      <button type="button" className="mg-sheet__close" onClick={onClose} aria-label={uiT('world.plateClose', locale)}>
        ×
      </button>
      <Kind kind={entry.kind} />
      <p className="mg-sheet__term">{entry.term}</p>
      {entry.note ? <p className="mg-sheet__text">{entry.note}</p> : null}
      <a className="mg-sheet__go" href={glossHref(entry.id)}>
        {uiT('world.mgOpen', locale)}
      </a>
    </aside>
  );
}

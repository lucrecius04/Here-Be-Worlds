/**
 * Marginálie eseje (rozbor Putování, dávka A, 2026-12-09): první zmínka světa atlasu a autora z Teoretického
 * zázemí má v textu tečkované podtržení a na počítači poznámku na pravém okraji ve výšce řádku. Svět: archetyp
 * a profil v barvě archetypu, jméno jako odkaz na stránku světa a první věta jádra. Pramen: „Pramen atlasu“,
 * nadpis oddílu Teoretického zázemí jako odkaz a první věta oddílu. Na užším okně poznámka není a klepnutí
 * na jméno otevře list zespodu. Stejné chování jako marginálie kroniky.
 */
import { useEffect, useLayoutEffect, type CSSProperties, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import type { EssayNote } from '../../lib/trail-end';

/** Od jaké šířky stojí poznámky na okraji (stejně jako v essay.css). */
export const ESSAY_MARGIN_QUERY = '(min-width: 1261px)';
/** Jak daleko pod svým jménem smí poznámka stát (px). */
const MAX_DRIFT = 180;

const hue = (n: EssayNote) =>
  (n.accent ? { '--en-hue-l': n.accent.light, '--en-hue-d': n.accent.dark } : {}) as CSSProperties;

/** Poznámka, která by stála daleko pod svým jménem (hustý odstavec), se schová; jméno zůstane odkazem. */
export function useNotesFit(root: RefObject<HTMLElement | null>, dep: unknown) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mq = window.matchMedia(ESSAY_MARGIN_QUERY);
    let raf = 0;
    const fit = () => {
      const anchors = [...el.querySelectorAll<HTMLElement>('.en-anchor')];
      for (const a of anchors) a.classList.remove('is-far');
      if (!mq.matches) return;
      for (const a of anchors) {
        const note = a.querySelector('.en-note');
        const ref = a.querySelector('.en-ref');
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
  }, [root, dep]);
}

/** Text poznámky: *kurzíva* (názvy knih) zůstává kurzívou. */
function NoteText({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return <>{parts.map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</>;
}

/** Jméno v textu eseje s poznámkou na okraji. */
export function EssayNoteRef({ note, base, children, onOpen }: { note: EssayNote; base: string; children: ReactNode; onOpen: (key: string) => void }) {
  const href = withBase(base, note.href);
  // svět bez poznámky na okraji (Anatomie herního lore, Teoretické zázemí): jen odkaz v textu
  if (note.inline)
    return (
      <span className={`en-anchor en-anchor--${note.kind} is-inline`} style={hue(note)}>
        <a className="en-ref" href={href} title={(note.text || note.term).replace(/\*/g, '')}>
          {children}
        </a>
      </span>
    );
  const onClick = (e: MouseEvent) => {
    if (!window.matchMedia(ESSAY_MARGIN_QUERY).matches) {
      e.preventDefault();
      onOpen(note.key);
    }
  };
  return (
    <span className={`en-anchor en-anchor--${note.kind}`} style={hue(note)}>
      <span className="en-note" role="note">
        <span className="en-note__kicker">{note.kicker}</span>
        <a className="en-note__term" href={href} tabIndex={-1}>
          {note.term}
        </a>
        {note.text ? (
          <span className="en-note__text">
            <NoteText text={note.text} />
          </span>
        ) : null}
      </span>
      <a className="en-ref" href={href} onClick={onClick} title={(note.text || note.term).replace(/\*/g, '')}>
        {children}
      </a>
    </span>
  );
}

/** List zespodu s poznámkou (telefon, užší okno). */
export function EssayNoteSheet({ note, base, onClose }: { note: EssayNote; base: string; onClose: () => void }) {
  const locale = useLocale();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest('.en-sheet') && !t.closest('.en-ref')) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [onClose]);
  return (
    <aside className={`en-sheet en-sheet--${note.kind}`} style={hue(note)} role="dialog" aria-label={note.term}>
      <button type="button" className="en-sheet__close" onClick={onClose} aria-label={uiT('world.plateClose', locale)}>
        ×
      </button>
      <span className="en-note__kicker">{note.kicker}</span>
      <p className="en-sheet__term">{note.term}</p>
      {note.text ? (
        <p className="en-sheet__text">
          <NoteText text={note.text} />
        </p>
      ) : null}
      <a className="en-sheet__go" href={withBase(base, note.href)}>
        {uiT(note.kind === 'world' ? 'essay.noteWorld' : 'essay.noteSource', locale)}
        {/* šipka jen u cesty do světa (pravidlo šipek), ne u odkazu do Teoretického zázemí */}
        {note.kind === 'world' ? <span aria-hidden="true"> →</span> : null}
      </a>
    </aside>
  );
}

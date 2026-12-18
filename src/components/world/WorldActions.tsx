import { useEffect, useRef, useState } from 'react';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';

type Props = {
  base: string;
  worldId: string;
  /** `text`: Srovnat a Sdílet v řádku záložek (počítač a tablet); `icons`: dvě ikony u názvu světa (telefon). */
  variant: 'text' | 'icons';
  onShare: () => void;
  shared: boolean;
  onImage: () => void;
  imageBusy: boolean;
};

/**
 * Akce stránky světa (dávka H, 2026-12-09): Srovnat zůstává samostatně, sdílení odkazu, obrázek světa a tisk
 * jsou v jedné nabídce Sdílet, takže se hlavička zklidní a na telefonu se vejde celá (tam jako dvě ikony u názvu).
 */
export default function WorldActions({ base, worldId, variant, onShare, shared, onImage, imageBusy }: Props) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [touch, setTouch] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setTouch(window.matchMedia('(hover: none)').matches && typeof navigator.share === 'function');
  }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // zaměření se vrátí na Sdílet, ne na začátek stránky (audit Astra K-11)
      const inside = boxRef.current?.contains(document.activeElement);
      setOpen(false);
      if (inside) triggerRef.current?.focus();
    };
    // po otevření stojí zaměření na první položce nabídky
    menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus();
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const compareHref = withBase(base, `/srovnani/?w=${worldId}`);
  const compareLabel = uiT('home.compareAdd', locale);
  const shareLabel = uiT('world.actionShare', locale);
  const run = (fn: () => void) => () => {
    fn();
    // po zkopírování odkazu nabídka chvíli zůstane, aby bylo vidět „Adresa zkopírována“
    if (fn !== onShare || touch) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const menu = open ? (
    <span
      className="wp-share__menu"
      role="menu"
      ref={menuRef}
      onKeyDown={(e) => {
        // šipky nahoru a dolů, Home a End mezi položkami; Tab nabídku zavře
        if (e.key === 'Tab') {
          setOpen(false);
          return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
        const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')];
        const at = items.indexOf(document.activeElement as HTMLButtonElement);
        e.preventDefault();
        const next =
          e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
      }}
    >
      <button type="button" role="menuitem" className="wp-share__item" onClick={run(onShare)}>
        {shared ? uiT('world.actionShared', locale) : uiT(touch ? 'world.actionShareLink' : 'world.actionCopy', locale)}
      </button>
      <button type="button" role="menuitem" className="wp-share__item" onClick={run(onImage)} disabled={imageBusy}>
        {imageBusy ? uiT('compare.imageBusy', locale) : uiT('world.actionWorldImage', locale)}
      </button>
      <button type="button" role="menuitem" className="wp-share__item" onClick={run(() => window.print())}>
        {uiT('world.actionPrint', locale)}
      </button>
    </span>
  ) : null;

  if (variant === 'icons') {
    return (
      <span className="wp-icons" ref={boxRef}>
        <a className="wp-icon" href={compareHref} aria-label={compareLabel} title={compareLabel}>
          {/* dva kruhy jako znak příbuznosti na Srovnání */}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="9" cy="12" r="6" />
            <circle cx="15" cy="12" r="6" />
          </svg>
        </a>
        <span className="wp-share">
          <button
            ref={triggerRef}
            type="button"
            className={`wp-icon${open ? ' is-open' : ''}`}
            aria-label={uiT('world.actionMenuAria', locale)}
            title={shareLabel}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {/* list, ze kterého vede šipka ven */}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 5H6v14h12v-4" />
              <path d="M13 4h7v7M20 4l-9 9" />
            </svg>
          </button>
          {menu}
        </span>
      </span>
    );
  }

  return (
    <span className="wp-actions" ref={boxRef}>
      <a className="wp-tabs__compare" href={compareHref}>
        {compareLabel}
      </a>
      <span className="wp-share">
        <button
          ref={triggerRef}
          type="button"
          className={`wp-tabs__compare wp-actions__more${open ? ' is-open' : ''}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={uiT('world.actionMenuAria', locale)}
          onClick={() => setOpen((v) => !v)}
        >
          {shareLabel}
          <span className="wp-share__caret" aria-hidden="true" />
        </button>
        {menu}
      </span>
    </span>
  );
}

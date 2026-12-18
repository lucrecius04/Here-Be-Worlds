import { useEffect, useRef, type RefObject } from 'react';

/*
 * Zaměření v panelech a listech (audit Astra X-101, A-101, G-101, PO-101 a K-9, K-10, 2026-12-18).
 * Po otevření zůstane tabulátor uvnitř panelu (u modálních), Esc panel zavře a po zavření se zaměření vrátí
 * na prvek, ze kterého čtenář panel otevřel. Klávesu Esc, kterou už obsloužil prvek uvnitř (pole hledání
 * nejdřív maže dotaz), hák nechá být.
 */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function focusablesIn(box: HTMLElement): HTMLElement[] {
  return [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
  );
}

type Options = {
  /** Esc zavře panel (když ho nezpracoval prvek uvnitř). */
  onEscape?: () => void;
  /** Držet tabulátor uvnitř panelu (modální panel); funkce se ptá při každém stisku, např. podle šířky okna. */
  trap?: boolean | (() => boolean);
  /** Po zavření vrátit zaměření na prvek, ze kterého se panel otevřel. */
  restore?: boolean;
};

export function useDialogFocus(ref: RefObject<HTMLElement | null>, active: boolean, options: Options = {}): void {
  const opts = useRef(options);
  opts.current = options;

  useEffect(() => {
    if (!active) return undefined;
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      const box = ref.current;
      if (!box) return;
      const { onEscape, trap = true } = opts.current;
      if (e.key === 'Escape') {
        if (onEscape && !e.defaultPrevented) {
          e.preventDefault();
          onEscape();
        }
        return;
      }
      if (e.key !== 'Tab') return;
      if (!(typeof trap === 'function' ? trap() : trap)) return;
      const items = focusablesIn(box);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (!box.contains(current)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && (current === first || current === box)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opts.current.restore === false || !opener || !opener.isConnected) return;
      const now = document.activeElement;
      // zaměření vracíme, jen když zůstalo v zavřeném panelu nebo nikde (čtenář mezitím nekliknul jinam)
      if (!now || now === document.body || !now.isConnected || ref.current?.contains(now)) opener.focus({ preventScroll: true });
    };
  }, [active, ref]);
}

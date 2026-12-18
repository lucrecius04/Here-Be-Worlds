import type { KeyboardEvent } from 'react';

/*
 * Řada záložek jako jeden ovládací prvek (audit Astra K-11, 2026-12-18), stejně jako záložky stránky světa:
 * do řady vede jedna zastávka tabulátoru (vybraná záložka má tabIndex 0, ostatní -1), šipky vlevo a vpravo,
 * Home a End přepnou záložku. Alt, Ctrl a Meta patří prohlížeči (Alt+šipka je Zpět a Vpřed).
 */
export function onTablistKey(e: KeyboardEvent<HTMLElement>): void {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
  const list = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const at = list.indexOf(document.activeElement as HTMLButtonElement);
  if (at < 0) return;
  e.preventDefault();
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : (at + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
  list[next].focus();
  list[next].click();
}

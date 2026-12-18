import { useEffect, type RefObject } from 'react';

/*
 * Husté grafy jako jedna zastávka tabulátoru (audit Astra X-5, T-4, A-3, S-11, MS-101 a K-12, 2026-12-18).
 * Mapa na titulní straně, otisk atlasu nebo řada příbuzných mají desítky drobných odkazů; tabulátorem se
 * do grafu vstoupí jednou a mezi body se chodí šipkami (Home a End na začátek a konec), další Tab graf
 * opustí. Body zůstávají odkazy a tlačítka, myš i čtečka je používají jako dřív. S `group` platí totéž
 * pro každou skupinu zvlášť (pás souřadnice na Mapě souřadnic je jedna zastávka).
 */
type Box = HTMLElement | SVGElement;

function setStop(items: Element[], at: number): void {
  items.forEach((el, i) => {
    const node = el as HTMLElement;
    node.tabIndex = i === at ? 0 : -1;
    node.dataset.roving = i === at ? 'on' : 'off';
  });
}

export function useRoving(ref: RefObject<Box | null>, selector: string, group?: string): void {
  const groupsOf = (root: Box): Element[] => (group ? [...root.querySelectorAll(group)] : [root]);

  // po každém vykreslení: v každé skupině právě jedna zastávka (nové body dostanou -1)
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    for (const g of groupsOf(root)) {
      const items = [...g.querySelectorAll(selector)];
      if (!items.length) continue;
      const at = items.findIndex((el) => (el as HTMLElement).dataset.roving === 'on');
      setStop(items, at >= 0 ? at : 0);
    }
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const scope = (target: Element) => (group ? target.closest(group) : root);
    const onKey = (e: Event) => {
      const k = e as KeyboardEvent;
      const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
      if (!keys.includes(k.key) || k.altKey || k.ctrlKey || k.metaKey) return;
      const target = document.activeElement;
      if (!target || !root.contains(target)) return;
      const g = scope(target);
      if (!g) return;
      const items = [...g.querySelectorAll(selector)];
      const at = items.indexOf(target);
      if (at < 0) return;
      k.preventDefault();
      const step = k.key === 'ArrowRight' || k.key === 'ArrowDown' ? 1 : -1;
      const next = k.key === 'Home' ? 0 : k.key === 'End' ? items.length - 1 : Math.min(items.length - 1, Math.max(0, at + step));
      setStop(items, next);
      (items[next] as HTMLElement).focus();
    };
    // zastávka se posune i po kliknutí, aby se Tab vracel tam, kde čtenář skončil
    const onFocus = (e: Event) => {
      const target = e.target as Element;
      const g = scope(target);
      if (!g) return;
      const items = [...g.querySelectorAll(selector)];
      const at = items.indexOf(target);
      if (at >= 0) setStop(items, at);
    };
    root.addEventListener('keydown', onKey);
    root.addEventListener('focusin', onFocus);
    return () => {
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('focusin', onFocus);
    };
  }, [ref, selector, group]);
}

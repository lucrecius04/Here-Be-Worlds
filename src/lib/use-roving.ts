import { useEffect, type RefObject } from 'react';

/*
 * Husté grafy jako jedna zastávka tabulátoru (audit Astra X-5, T-4, A-3, S-11, MS-101 a K-12, 2026-12-18).
 * Mapa na titulní straně, otisk atlasu nebo řada příbuzných mají desítky drobných odkazů; tabulátorem se
 * do grafu vstoupí jednou a mezi body se chodí šipkami (Home a End na začátek a konec), další Tab graf
 * opustí. Body zůstávají odkazy a tlačítka, myš i čtečka je používají jako dřív. S `group` platí totéž
 * pro každou skupinu zvlášť (pás souřadnice na Mapě souřadnic je jedna zastávka).
 */
type Box = HTMLElement | SVGElement;

/* Nápověda, jak se v grafu chodí (audit Astra X-202): čtečka ji slyší jako popis bodu, na kterém je zastávka,
   a kdo do grafu vstoupí klávesnicí, ji jednou za návštěvu stránky uvidí dole na obrazovce. */
const HINT_ID = 'roving-hint';
const HINTS: Record<string, string> = {
  cs: 'Mezi body přejdeš šipkami, Tab pokračuje dál.',
  en: 'Move between points with the arrow keys; Tab moves on.',
};
let tipShown = false;

function hintText(): string {
  return HINTS[document.documentElement.lang?.slice(0, 2)] ?? HINTS.cs;
}

function ensureHint(): void {
  if (document.getElementById(HINT_ID)) return;
  const hint = document.createElement('span');
  hint.id = HINT_ID;
  hint.className = 'visually-hidden';
  hint.textContent = hintText();
  document.body.append(hint);
}

function showTip(): void {
  if (tipShown) return;
  tipShown = true;
  const tip = document.createElement('div');
  tip.className = 'roving-tip';
  tip.setAttribute('aria-hidden', 'true');
  tip.textContent = hintText();
  document.body.append(tip);
  requestAnimationFrame(() => tip.classList.add('is-on'));
  window.setTimeout(() => {
    tip.classList.remove('is-on');
    window.setTimeout(() => tip.remove(), 400);
  }, 4200);
}

function setStop(items: Element[], at: number): void {
  ensureHint();
  items.forEach((el, i) => {
    const node = el as HTMLElement;
    node.tabIndex = i === at ? 0 : -1;
    node.dataset.roving = i === at ? 'on' : 'off';
    if (i === at) node.setAttribute('aria-describedby', HINT_ID);
    else if (node.getAttribute('aria-describedby') === HINT_ID) node.removeAttribute('aria-describedby');
  });
}

/** `cols`: body tvoří mřížku po řádcích o `cols` sloupcích; šipky nahoru a dolů pak jdou o řádek (Mapa souřadnic). */
export function useRoving(ref: RefObject<Box | null>, selector: string, group?: string, cols?: number): void {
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
      const vertical = k.key === 'ArrowDown' || k.key === 'ArrowUp';
      const step = (k.key === 'ArrowRight' || k.key === 'ArrowDown' ? 1 : -1) * (cols && vertical ? cols : 1);
      if (cols && vertical && (at + step < 0 || at + step >= items.length)) {
        k.preventDefault();
        return;
      }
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
      if (at < 0) return;
      setStop(items, at);
      if (items.length > 1 && target.matches(':focus-visible')) showTip();
    };
    root.addEventListener('keydown', onKey);
    root.addEventListener('focusin', onFocus);
    return () => {
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('focusin', onFocus);
    };
  }, [ref, selector, group, cols]);
}

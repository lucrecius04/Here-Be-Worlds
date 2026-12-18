/**
 * Lístky pojmů (bod 9 auditu Fable a Gemini, 2026-12-17, majitel: na zkoušku).
 * Odkaz do Vysvětlivek s kotvou (`/vysvetlivky/#triada`, „Co je triáda?“) neodvede čtenáře pryč, ale otevře na místě
 * lístek: „Pojem atlasu“, název, nejvýš dvě věty hesla a odkaz Celé heslo ve Vysvětlivkách. Na počítači u odkazu,
 * na telefonu zespodu (jako hesla v kronice). Esc, křížek a klik mimo zavřou. Ctrl/⌘/Shift-klik a střední tlačítko
 * dál otevřou Vysvětlivky. Texty skládá při sestavení `/pojmy.json`. Na samotné stránce Vysvětlivek se nespouští.
 */
import { safeHash } from '../lib/safe-hash';

type Concept = { t: string; x: string };

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
let data: Record<string, Concept> | null = null;
let loading: Promise<Record<string, Concept>> | null = null;
let sheet: HTMLElement | null = null;
let opener: HTMLElement | null = null;

function load() {
  if (data) return Promise.resolve(data);
  loading ??= fetch(`${base}pojmy.json`)
    .then((r) => (r.ok ? r.json() : {}))
    .then((d) => (data = d as Record<string, Concept>))
    .catch(() => (data = {}));
  return loading;
}

function close() {
  if (!sheet) return;
  sheet.remove();
  sheet = null;
  document.removeEventListener('keydown', onKey, true);
  document.removeEventListener('pointerdown', onOutside, true);
  window.removeEventListener('scroll', place, true);
  opener?.focus({ preventScroll: true });
  opener = null;
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    close();
  }
}

function onOutside(e: PointerEvent) {
  if (sheet && !sheet.contains(e.target as Node) && e.target !== opener && !opener?.contains(e.target as Node)) close();
}

const phone = () => window.matchMedia('(max-width: 720px)').matches;

function place() {
  if (!sheet || !opener || phone()) return;
  const r = opener.getBoundingClientRect();
  const w = sheet.offsetWidth;
  const h = sheet.offsetHeight;
  let left = Math.min(Math.max(12, r.left), window.innerWidth - w - 12);
  let top = r.bottom + 8;
  if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - 8);
  sheet.style.left = `${left}px`;
  sheet.style.top = `${top}px`;
}

function open(link: HTMLAnchorElement, concept: Concept, href: string) {
  close();
  opener = link;
  const el = document.createElement('div');
  el.className = `concept-sheet${phone() ? ' is-sheet' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', concept.t);
  const kicker = document.createElement('p');
  kicker.className = 'concept-sheet__kicker';
  kicker.textContent = 'Pojem atlasu';
  const title = document.createElement('p');
  title.className = 'concept-sheet__title';
  title.textContent = concept.t;
  const text = document.createElement('p');
  text.className = 'concept-sheet__text';
  text.textContent = concept.x;
  const more = document.createElement('a');
  more.className = 'concept-sheet__more';
  more.href = href;
  more.textContent = 'Celé heslo ve Vysvětlivkách';
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'concept-sheet__close';
  x.setAttribute('aria-label', 'Zavřít');
  x.textContent = '×';
  x.addEventListener('click', close);
  el.append(x, kicker, title, text, more);
  document.body.append(el);
  sheet = el;
  place();
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('pointerdown', onOutside, true);
  window.addEventListener('scroll', place, true);
  more.focus({ preventScroll: true });
}

function conceptLink(target: EventTarget | null): { link: HTMLAnchorElement; id: string } | null {
  const link = (target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!link || link.closest('.concept-sheet')) return null;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || !/\/(vysvetlivky|notes)\/?$/.test(url.pathname) || !url.hash) return null;
  return { link, id: safeHash(url.hash) };
}

if (!/\/(vysvetlivky|notes)\/?$/.test(location.pathname)) {
  // data stáhnout při prvním najetí na odkaz do Vysvětlivek
  document.addEventListener(
    'pointerover',
    (e) => {
      if (conceptLink(e.target)) void load();
    },
    { passive: true },
  );
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const hit = conceptLink(e.target);
    if (!hit) return;
    const known = data?.[hit.id];
    if (data && !known) return; // pojem bez lístku: odkaz vede do Vysvětlivek jako dřív
    e.preventDefault();
    if (opener === hit.link && sheet) {
      close();
      return;
    }
    void load().then((d) => {
      const c = d[hit.id];
      if (c) open(hit.link, c, hit.link.href);
      else location.href = hit.link.href;
    });
  });
}

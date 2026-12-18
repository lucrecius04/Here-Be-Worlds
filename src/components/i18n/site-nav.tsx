/* Stavba hlavní navigace (dávka A rozboru „Stavba celého webu“, 2026-12-14):
   pět položek Atlas · Putování · Moře světů · Prozkoumat · Srovnání; Prozkoumat otevře
   šest pohledů napříč světy. Sdílí hlavička (panel i menu na telefonu) a patička. */

export type NavSection = 'atlas' | 'trails' | 'sea' | 'explore' | 'compare';

export type ExploreView = {
  id: 'archetypes' | 'themes' | 'deep' | 'triads' | 'poetics' | 'map';
  to: string;
  title: string;
  desc: string;
  match: (path: string) => boolean;
};

const starts = (...prefixes: string[]) => (path: string) => prefixes.some((p) => path.startsWith(p));

export const EXPLORE_VIEWS: ExploreView[] = [
  { id: 'archetypes', to: '/archetypy/', title: 'archetypesPage.title', desc: 'nav.descArchetypes', match: starts('/archetypy/') },
  { id: 'themes', to: '/temata/', title: 'footer.themes', desc: 'nav.descThemes', match: starts('/temata/') },
  { id: 'deep', to: '/hlubina-casu/', title: 'footer.deepTime', desc: 'nav.descDeep', match: starts('/hlubina-casu/') },
  { id: 'triads', to: '/galerie-triad/', title: 'triads.title', desc: 'nav.descTriads', match: starts('/galerie-triad/', '/mapa-neznama/') },
  { id: 'poetics', to: '/poetika-svetu/', title: 'narrPage.title', desc: 'nav.descPoetics', match: starts('/poetika-svetu/') },
  { id: 'map', to: '/mapa-souradnic/', title: 'nav.map', desc: 'nav.descMap', match: starts('/mapa-souradnic/') },
];

/** Oddíl hlavní navigace, ke kterému adresa patří (bez základu webu). */
export function navSection(path: string): NavSection | null {
  if (path.startsWith('/atlas/') || path.startsWith('/svety/')) return 'atlas';
  if (path.startsWith('/putovani/') || path.startsWith('/stezky/')) return 'trails';
  if (path.startsWith('/more-svetu/')) return 'sea';
  if (path.startsWith('/srovnani/')) return 'compare';
  if (EXPLORE_VIEWS.some((view) => view.match(path))) return 'explore';
  return null;
}

/** Malý znak pohledu tuší: tvary, které čtenář na té stránce potká. */
export function ViewGlyph({ id }: { id: ExploreView['id'] }) {
  return (
    <svg className="site-explore__glyph" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
        {id === 'archetypes' && (
          <>
            <rect x="3" y="7" width="4.4" height="4.4" />
            <rect x="9.5" y="7" width="4.4" height="4.4" fill="currentColor" />
            <rect x="16" y="7" width="4.4" height="4.4" />
            <rect x="22.5" y="7" width="4.4" height="4.4" />
            <rect x="6.2" y="15.5" width="4.4" height="4.4" />
            <rect x="12.7" y="15.5" width="4.4" height="4.4" />
            <rect x="19.2" y="15.5" width="4.4" height="4.4" />
          </>
        )}
        {id === 'themes' && (
          <>
            <path d="M3 8c3-2.6 5.5-2.6 8.5 0s5.5 2.6 8.5 0 4.6-2 5 0" />
            <path d="M3 14c3-2.6 5.5-2.6 8.5 0s5.5 2.6 8.5 0 4.6-2 5 0" />
            <path d="M3 20c3-2.6 5.5-2.6 8.5 0s5.5 2.6 8.5 0 4.6-2 5 0" />
          </>
        )}
        {id === 'deep' && (
          <>
            <path d="M3 4.5h22" />
            <rect x="10" y="4.5" width="8" height="19" />
            <path d="M10 9.5h8M10 13.5h8" />
            <path d="M10 18l2 -1.4 2 1.4 2 -1.4 2 1.4" />
            <rect x="10" y="4.5" width="8" height="3.2" fill="currentColor" stroke="none" />
          </>
        )}
        {id === 'triads' && (
          <>
            <path d="M14 4.5L24 22H4z" />
            <circle cx="14" cy="4.5" r="2.1" fill="currentColor" />
            <circle cx="4" cy="22" r="2.1" />
            <circle cx="24" cy="22" r="2.1" />
          </>
        )}
        {id === 'poetics' && (
          <>
            <path d="M2.5 22h23" />
            <path d="M5 22a9 9 0 0 1 18 0" />
            <path d="M9 22a5 5 0 0 1 10 0" />
            <path d="M12.6 22a1.4 1.4 0 0 1 2.8 0" fill="currentColor" />
          </>
        )}
        {id === 'map' && (
          <>
            <path d="M3 7h22M3 14h22M3 21h22" />
            <path d="M9 4.8l2.2 2.2-2.2 2.2-2.2-2.2z" fill="currentColor" />
            <path d="M19 11.8l2.2 2.2-2.2 2.2-2.2-2.2z" fill="currentColor" />
            <path d="M13 18.8l2.2 2.2-2.2 2.2-2.2-2.2z" fill="currentColor" />
          </>
        )}
      </g>
    </svg>
  );
}

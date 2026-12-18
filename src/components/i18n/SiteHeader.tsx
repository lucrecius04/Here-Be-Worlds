import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '../../lib/locale-store';
import { uiT } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import LanguageSwitcher from './LanguageSwitcher';
import { EN_ENABLED } from '../../lib/site-config';
import ThemeSwitcher from './ThemeSwitcher';
import SiteSearch from './SiteSearch';
import BrandMark, { Wordmark } from './BrandMark';
import { EXPLORE_VIEWS, ViewGlyph, navSection, type NavSection } from './site-nav';

type Props = { base: string; path?: string };

const COMPACT_QUERY = '(max-width: 720px), (max-height: 540px) and (pointer: coarse)';

export default function SiteHeader({ base, path = '/' }: Props) {
  const locale = useLocale();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [tucked, setTucked] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const exploreBtnRef = useRef<HTMLButtonElement>(null);

  // Kde čtenář je: adresa bez základu webu (GitHub Pages) → oddíl hlavní navigace.
  // Základ přichází s lomítkem na konci i bez něj (nasazení má HBW_BASE /Here-Be-Worlds/),
  // adresa uvnitř webu má vždy začínat lomítkem.
  const root = base.replace(/\/+$/, '');
  const rest = root && path.startsWith(root) ? path.slice(root.length) : path;
  const local = rest.startsWith('/') ? rest : `/${rest}`;
  const section: NavSection | null = navSection(local);
  const currentView = EXPLORE_VIEWS.find((view) => view.match(local))?.id ?? null;

  const closeExplore = useCallback((focusButton: boolean) => {
    setExploreOpen(false);
    if (focusButton) exploreBtnRef.current?.focus();
  }, []);

  // Mobilní menu i panel Prozkoumat: zavře je Escape a klik mimo hlavičku; menu i přechod na desktop.
  useEffect(() => {
    if (!menuOpen && !exploreOpen) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (exploreOpen) closeExplore(true);
      setMenuOpen(false);
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target as Element | null)?.closest('.site-header')) {
        setMenuOpen(false);
        setExploreOpen(false);
      }
    };
    const compact = window.matchMedia(COMPACT_QUERY);
    const onChange = () => {
      setMenuOpen(false);
      setExploreOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    compact.addEventListener('change', onChange);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      compact.removeEventListener('change', onChange);
    };
  }, [menuOpen, exploreOpen, closeExplore]);

  // Na titulní straně hlavička splývá s nočním pásem; po posunu ji od obsahu oddělí linka.
  // Na telefonu se hlavička při čtení dolů schová a při posunu nahoru vrátí (jako pruh na stránce
  // světa). Výšku, kterou právě zabírá, dává do --site-header-height, aby lepivé pruhy (obsah eseje,
  // lišta Srovnání…) stály pod ní, ne pod ní schované. Stránka světa má vlastní pruh, tam ne.
  useEffect(() => {
    const compact = window.matchMedia(COMPACT_QUERY);
    const own = !!document.querySelector('.world-card--page');
    const root = document.documentElement;
    let lastY = window.scrollY;
    let shown = true;
    const publish = () => {
      if (!compact.matches || own) {
        root.style.removeProperty('--site-header-height');
        return;
      }
      const h = headerRef.current?.offsetHeight ?? 0;
      root.style.setProperty('--site-header-height', shown ? `${h}px` : '0px');
    };
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (compact.matches && !own) {
        const h = headerRef.current?.offsetHeight ?? 56;
        let next = shown;
        if (y <= h) next = true;
        else if (y > lastY + 6) next = false;
        else if (y < lastY - 6) next = true;
        if (Math.abs(y - lastY) > 6 || y <= h) lastY = y;
        if (next !== shown) {
          shown = next;
          setTucked(!shown);
          publish();
        }
      } else if (!shown) {
        shown = true;
        setTucked(false);
      }
    };
    const onMedia = () => {
      shown = true;
      setTucked(false);
      publish();
    };
    onScroll();
    publish();
    window.addEventListener('scroll', onScroll, { passive: true });
    compact.addEventListener('change', onMedia);
    return () => {
      window.removeEventListener('scroll', onScroll);
      compact.removeEventListener('change', onMedia);
      root.style.removeProperty('--site-header-height');
    };
  }, []);

  // Otevřené menu drží hlavičku vidět.
  useEffect(() => {
    if (menuOpen) setTucked(false);
  }, [menuOpen]);

  const link = (to: string, key: string, id: NavSection) => (
    <a
      href={withBase(base, to)}
      className={section === id ? 'is-current' : undefined}
      aria-current={section === id ? (local === to ? 'page' : 'true') : undefined}
    >
      {uiT(key, locale)}
    </a>
  );

  const views = (variant: 'panel' | 'menu') => (
    <ul className={`site-explore__list site-explore__list--${variant}`}>
      {EXPLORE_VIEWS.map((view) => (
        <li key={view.id}>
          <a
            href={withBase(base, view.to)}
            className={`site-explore__item${currentView === view.id ? ' is-current' : ''}`}
            aria-current={currentView === view.id ? (local === view.to ? 'page' : 'true') : undefined}
            onClick={() => {
              setExploreOpen(false);
              setMenuOpen(false);
            }}
          >
            <ViewGlyph id={view.id} />
            <span className="site-explore__text">
              <span className="site-explore__name">{uiT(view.title, locale)}</span>
              <span className="site-explore__desc">{uiT(view.desc, locale)}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );

  // stránky o atlasu a metodě: tichý řádek v panelu Prozkoumat a v menu telefonu (dávka 1 Gemini, 2026-12-16)
  const method = (variant: 'panel' | 'menu') => {
    const pages =
      variant === 'panel'
        ? [['/o-atlasu/', 'nav.about'], ['/vysvetlivky/', 'nav.notes'], ['/anatomie-herniho-lore/', 'nav.anatomy']]
        : [['/o-atlasu/', 'nav.about'], ['/vysvetlivky/', 'nav.notes'], ['/kontakt/', 'nav.contact']];
    return (
      <div className={`site-method site-method--${variant}`}>
        <p className="site-method__label">{uiT('nav.method', locale)}</p>
        <ul className="site-method__list">
          {pages.map(([to, key]) => (
            <li key={to}>
              <a
                href={withBase(base, to)}
                aria-current={local === to ? 'page' : undefined}
                onClick={() => {
                  setExploreOpen(false);
                  setMenuOpen(false);
                }}
              >
                {uiT(key, locale)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}${
        exploreOpen ? ' is-explore-open' : ''
      }${tucked ? ' is-tucked' : ''}`}
    >
      <a href={withBase(base, '/')} className="site-header__brand">
        <BrandMark size={28} className="brand-mark site-header__mark" />
        <Wordmark className="site-header__name" />
        <span className="site-header__tagline">{uiT('footer.tagline', locale)}</span>
      </a>
      <div className="site-header__end">
        {/* Na desktopu řádek odkazů a jazyků; na mobilu rozbalovací panel pod hlavičkou. */}
        <div id="site-menu" className="site-menu">
          <nav className="site-nav" aria-label={uiT('nav.main', locale)}>
            {link('/atlas/', 'nav.atlas', 'atlas')}
            {link('/putovani/', 'nav.trails', 'trails')}
            {link('/more-svetu/', 'nav.sea', 'sea')}
            <button
              ref={exploreBtnRef}
              type="button"
              className={`site-nav__explore${section === 'explore' ? ' is-current' : ''}`}
              aria-expanded={exploreOpen}
              aria-controls="site-explore"
              onClick={() => setExploreOpen((open) => !open)}
            >
              {uiT('nav.explore', locale)}
              <svg className="site-nav__chev" viewBox="0 0 10 6" aria-hidden="true">
                <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <div id="site-explore" className="site-explore" hidden={!exploreOpen}>
              <div className="site-explore__inner">
                <div className="site-explore__lead">
                  <p className="site-explore__title">{uiT('nav.explore', locale)}</p>
                  <p className="site-explore__intro">{uiT('nav.exploreLead', locale)}</p>
                </div>
                {views('panel')}
                {method('panel')}
              </div>
            </div>
            {link('/srovnani/', 'nav.compare', 'compare')}
          </nav>
          {/* Na telefonu jsou pohledy přímo v menu, bez dalšího rozbalování. */}
          <div className="site-menu__explore">
            <p className="site-menu__label">{uiT('nav.explore', locale)}</p>
            {views('menu')}
            {method('menu')}
          </div>
          {EN_ENABLED ? <LanguageSwitcher /> : null}
        </div>
        <SiteSearch base={base} />
        <ThemeSwitcher />
        <button
          type="button"
          className="site-header__menu-btn"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={uiT(menuOpen ? 'nav.menuClose' : 'nav.menuOpen', locale)}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

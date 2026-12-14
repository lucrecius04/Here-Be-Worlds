import { useLocale } from '../../lib/locale-store';
import { uiT } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { EXPLORE_VIEWS } from './site-nav';

/* Dál v atlasu (dávka C rozboru „Stavba celého webu“, 2026-12-14): jeden blok na konci hlavních
   stránek, které dřív končily slepě (Moře světů, Srovnání, Putování, Témata, Hlubina času, Kontakt).
   Nahoře dva až tři odkazy, které z té stránky vyplývají, pod linkou tichý řádek všech ostatních
   hlavních stránek. Vzhled jako Dál v atlasu na stránce tématu a v Galerii triád. */

type Link = { to: string; cs: string; en: string; journey?: boolean };

const MAIN: { to: string; key: string }[] = [
  { to: '/atlas/', key: 'nav.atlas' },
  { to: '/putovani/', key: 'nav.trails' },
  { to: '/more-svetu/', key: 'nav.sea' },
  { to: '/compare/', key: 'nav.compare' },
  ...EXPLORE_VIEWS.map((view) => ({ to: view.to, key: view.title })),
];

type Props = { base: string; current: string; links: Link[] };

export default function AtlasOnward({ base, current, links }: Props) {
  const locale = useLocale();
  const taken = new Set([current, ...links.map((l) => l.to.split(/[?#]/)[0])]);
  const rest = MAIN.filter((m) => !taken.has(m.to));
  return (
    <nav className="onward" aria-labelledby="onward-h">
      <p className="onward__label" id="onward-h">
        {uiT('themesPage.more', locale)}
      </p>
      <ul className="onward__main">
        {links.map((l) => (
          <li key={l.to}>
            <a href={withBase(base, l.to)}>
              {locale === 'en' ? l.en : l.cs}
              {l.journey ? <span aria-hidden="true"> →</span> : null}
            </a>
          </li>
        ))}
      </ul>
      <div className="onward__rest">
        <p className="onward__rest-label">{uiT('nav.otherViews', locale)}</p>
        <ul>
          {rest.map((m) => (
            <li key={m.to}>
              <a href={withBase(base, m.to)}>{uiT(m.key, locale)}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

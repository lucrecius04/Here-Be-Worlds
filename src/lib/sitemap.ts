/* Adresy pro mapu webu (sitemap.xml): hlavní stránky, světy, archetypy, témata, putování, kruhy Poetiky světů a oblasti Teoretického zázemí.
   Bez přesměrování, náhledů (`navrh`), sdílecích adres ostrovů a plakátu. Jen při sestavení. */
import { worlds, chapters } from './worlds';
import { THEMES, themePageSlug } from './themes';
import { trailPages } from './trail-pages';
import { NARR_RINGS, ringPath } from './narrative-taxonomy';
import { THEORY_AREAS, theoryPath } from './theory-paths';

const MAIN = [
  '/',
  '/atlas/',
  '/putovani/',
  '/more-svetu/',
  '/compare/',
  '/archetypy/',
  '/temata/',
  '/hlubina-casu/',
  '/galerie-triad/',
  '/poetika-svetu/',
  '/map/',
  '/about/',
  '/notes/',
  '/anatomie-herniho-lore/',
  '/teoreticke-zazemi/',
  '/contact/',
];

export function sitemapPaths(): string[] {
  const published = worlds.filter((w) => !w.draft);
  return [
    ...MAIN,
    ...published.map((w) => `/worlds/${w.id}/`),
    ...chapters.map((c) => `/chapters/${c.id}/`),
    ...THEMES.filter((th) => published.some((w) => w.themes.includes(th.slug))).map(
      (th) => `/temata/${themePageSlug(th.slug)}/`,
    ),
    ...trailPages.map(({ slug }) => `/putovani/${slug}/`),
    ...NARR_RINGS.map((r) => ringPath(r.id)),
    ...THEORY_AREAS.map((a) => theoryPath(a)),
  ];
}

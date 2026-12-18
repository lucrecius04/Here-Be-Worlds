/* Adresy pro mapu webu (sitemap.xml): hlavní stránky, světy se čtyřmi částmi, archetypy, témata, putování, kruhy Poetiky světů a oblasti Teoretického zázemí.
   Bez přesměrování, náhledů (`navrh`), sdílecích adres ostrovů a plakátu. Jen při sestavení. */
import { worlds, chapters } from './worlds';
import { THEMES, themePageSlug } from './themes';
import { trailPages } from './trail-pages';
import { NARR_RINGS, ringPath } from './narrative-taxonomy';
import { THEORY_AREAS, theoryPath } from './theory-paths';
import { WORLD_PARTS, chapterPath, worldPath } from './paths';

const MAIN = [
  '/',
  '/atlas/',
  '/putovani/',
  '/more-svetu/',
  '/srovnani/',
  '/archetypy/',
  '/temata/',
  '/hlubina-casu/',
  '/galerie-triad/',
  '/poetika-svetu/',
  '/mapa-souradnic/',
  '/o-atlasu/',
  '/vysvetlivky/',
  '/anatomie-herniho-lore/',
  '/teoreticke-zazemi/',
  '/kontakt/',
];

export function sitemapPaths(): string[] {
  const published = worlds.filter((w) => !w.draft);
  return [
    ...MAIN,
    // od dávky 4 každá část stránky světa (Charakter, Kronika, Faktografie, Anatomie vyprávění) svou adresou
    ...published.flatMap((w) => WORLD_PARTS.map((part) => worldPath(w.id, part))),
    ...chapters.map((c) => chapterPath(c.id)),
    ...THEMES.filter((th) => published.some((w) => w.themes.includes(th.slug))).map(
      (th) => `/temata/${themePageSlug(th.slug)}/`,
    ),
    ...trailPages.map(({ slug }) => `/putovani/${slug}/`),
    ...NARR_RINGS.map((r) => ringPath(r.id)),
    ...THEORY_AREAS.map((a) => theoryPath(a)),
  ];
}

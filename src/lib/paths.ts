/**
 * Adresy webu na jednom místě (dávka 4, 2026-12-18).
 *
 * Každá stránka má českou adresu bez jazykové předpony a připravený anglický protějšek s předponou /en
 * (angličtina zatím není zapnutá, `EN_ENABLED` v site-config.ts). Kdo skládá odkaz na stránku světa nebo na
 * hlavní stránku, bere ho odsud: `worldPath`, `pagePath`, `chapterPath`. Cesty jsou bez základu webu, ten
 * přidá `withBase`.
 *
 * Staré adresy (/worlds/…?view=…, /compare/, /map/, /chapters/…, /notes/, /about/, /contact/) převádí
 * `canonicalPath`. Používá ho `withBase`, takže odkazy v textech kronik, esejí a v datech (Markdown, plavby)
 * vedou na nové adresy, i když soubory nesou starý tvar; na starých adresách navíc stojí přesměrování.
 */

export type PathLocale = 'cs' | 'en';

/** Části stránky světa: domov (Charakter světa) a tři stránky ke čtení. */
export type WorldPart = 'card' | 'chronicle' | 'appendices' | 'analysis';

export const WORLD_PARTS: WorldPart[] = ['card', 'chronicle', 'appendices', 'analysis'];

const LOCALE_PREFIX: Record<PathLocale, string> = { cs: '', en: '/en' };

/** Hlavní stránky webu. Klíč je interní jméno, hodnota cesta v daném jazyce. */
export const PAGE_PATHS = {
  home: { cs: '/', en: '/' },
  atlas: { cs: '/atlas/', en: '/atlas/' },
  worlds: { cs: '/svety/', en: '/worlds/' },
  trails: { cs: '/putovani/', en: '/journeys/' },
  sea: { cs: '/more-svetu/', en: '/sea-of-worlds/' },
  compare: { cs: '/srovnani/', en: '/compare/' },
  map: { cs: '/mapa-souradnic/', en: '/coordinate-map/' },
  archetypes: { cs: '/archetypy/', en: '/archetypes/' },
  themes: { cs: '/temata/', en: '/themes/' },
  deepTime: { cs: '/hlubina-casu/', en: '/deep-time/' },
  triads: { cs: '/galerie-triad/', en: '/triad-gallery/' },
  poetics: { cs: '/poetika-svetu/', en: '/poetics-of-worlds/' },
  sources: { cs: '/teoreticke-zazemi/', en: '/theory/' },
  anatomy: { cs: '/anatomie-herniho-lore/', en: '/anatomy-of-game-lore/' },
  notes: { cs: '/vysvetlivky/', en: '/notes/' },
  about: { cs: '/o-atlasu/', en: '/about/' },
  contact: { cs: '/kontakt/', en: '/contact/' },
} as const satisfies Record<string, Record<PathLocale, string>>;

export type PageKey = keyof typeof PAGE_PATHS;

/** Slovo části stránky světa v adrese. */
export const WORLD_PART_SLUGS: Record<PathLocale, Record<WorldPart, string>> = {
  cs: { card: '', chronicle: 'kronika', appendices: 'faktografie', analysis: 'anatomie-vypraveni' },
  en: { card: '', chronicle: 'chronicle', appendices: 'factography', analysis: 'narrative-anatomy' },
};

const prefixed = (locale: PathLocale, path: string) => (path === '/' && locale !== 'cs' ? `${LOCALE_PREFIX[locale]}/` : `${LOCALE_PREFIX[locale]}${path}`);

const withHash = (hash?: string | null) => (hash ? `#${hash.replace(/^#/, '')}` : '');

export function pagePath(key: PageKey, opts: { hash?: string | null; query?: string; locale?: PathLocale } = {}): string {
  const locale = opts.locale ?? 'cs';
  const query = opts.query ? (opts.query.startsWith('?') ? opts.query : `?${opts.query}`) : '';
  return `${prefixed(locale, PAGE_PATHS[key][locale])}${query}${withHash(opts.hash)}`;
}

/**
 * Stránka světa nebo její část: `/svety/dark-souls/`, `/svety/dark-souls/kronika/#kniha-treti`,
 * `/svety/dark-souls/kronika/?resume=1`. Anglicky `/en/worlds/dark-souls/chronicle/`.
 */
export function worldPath(
  id: string,
  part: WorldPart = 'card',
  opts: { hash?: string | null; resume?: boolean; locale?: PathLocale } = {},
): string {
  const locale = opts.locale ?? 'cs';
  const slug = WORLD_PART_SLUGS[locale][part];
  const path = `${PAGE_PATHS.worlds[locale]}${id}/${slug ? `${slug}/` : ''}`;
  return `${prefixed(locale, path)}${opts.resume ? '?resume=1' : ''}${withHash(opts.hash)}`;
}

/** Stránka archetypu: `/archetypy/fantasy/`. */
export function chapterPath(id: string, opts: { hash?: string | null; locale?: PathLocale } = {}): string {
  const locale = opts.locale ?? 'cs';
  return `${prefixed(locale, `${PAGE_PATHS.archetypes[locale]}${id}/`)}${withHash(opts.hash)}`;
}

/** Část stránky světa podle cesty (pro hlavičku webu a testy); `null`, když cesta stránkou světa není. */
export function worldPartOf(path: string, locale: PathLocale = 'cs'): { id: string; part: WorldPart } | null {
  const root = prefixed(locale, PAGE_PATHS.worlds[locale]);
  if (!path.startsWith(root)) return null;
  const [id, slug = ''] = path.slice(root.length).split(/[/?#]/);
  if (!id) return null;
  const part = (Object.entries(WORLD_PART_SLUGS[locale]) as Array<[WorldPart, string]>).find(([, s]) => s === slug)?.[0];
  return part ? { id, part } : null;
}

/* ---------- staré adresy ---------- */

const LEGACY_VIEW: Record<string, WorldPart | 'journeys'> = {
  card: 'card',
  chronicle: 'chronicle',
  appendices: 'appendices',
  analysis: 'analysis',
  journeys: 'journeys',
};

const LEGACY_PAGES: Array<[string, PageKey]> = [
  ['/compare/', 'compare'],
  ['/map/', 'map'],
  ['/notes/', 'notes'],
  ['/about/', 'about'],
  ['/contact/', 'contact'],
];

/** Kotva oddílu Putování na stránce světa (dřív záložka ?view=journeys). */
export const JOURNEYS_ANCHOR = 'putovani';

/**
 * Převede starou adresu na novou; jinou cestu vrátí beze změny. Bere cestu bez základu webu, s parametry
 * i kotvou: `/worlds/dark-souls/?view=chronicle&resume=1#kniha-treti` → `/svety/dark-souls/kronika/?resume=1#kniha-treti`.
 * Jiné parametry než view a resume u stránky světa zahodí (nic jiného nenesla).
 */
export function canonicalPath(path: string): string {
  if (!path.startsWith('/')) return path;
  const hashAt = path.indexOf('#');
  const hash = hashAt >= 0 ? path.slice(hashAt + 1) : '';
  const beforeHash = hashAt >= 0 ? path.slice(0, hashAt) : path;
  const queryAt = beforeHash.indexOf('?');
  const pathname = queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash;
  const query = queryAt >= 0 ? beforeHash.slice(queryAt + 1) : '';

  const world = /^\/worlds\/([a-z0-9-]+)\/?$/.exec(pathname);
  if (world) {
    const params = new URLSearchParams(query);
    const view = LEGACY_VIEW[params.get('view') ?? 'card'] ?? 'card';
    if (view === 'journeys') return worldPath(world[1], 'card', { hash: hash || JOURNEYS_ANCHOR });
    return worldPath(world[1], view, { hash, resume: view === 'chronicle' && params.get('resume') === '1' });
  }
  const chapter = /^\/chapters\/([a-z0-9-]+)\/?$/.exec(pathname);
  if (chapter) return chapterPath(chapter[1], { hash });
  for (const [old, key] of LEGACY_PAGES) {
    if (pathname === old || pathname === old.slice(0, -1)) return pagePath(key, { query, hash });
  }
  return path;
}

/**
 * Česká cesta v jiném jazyce (příprava na angličtinu): `/svety/dark-souls/kronika/` → `/en/worlds/dark-souls/chronicle/`.
 * Cesta, kterou tabulka nezná, dostane jen předponu jazyka.
 */
export function localizePath(csPath: string, locale: PathLocale): string {
  if (locale === 'cs') return csPath;
  const canon = canonicalPath(csPath);
  const tailAt = canon.search(/[?#]/);
  const pathname = tailAt >= 0 ? canon.slice(0, tailAt) : canon;
  const tail = tailAt >= 0 ? canon.slice(tailAt) : '';
  const world = worldPartOf(pathname, 'cs');
  if (world) return `${worldPath(world.id, world.part, { locale })}${tail}`;
  const chapter = /^\/archetypy\/([a-z0-9-]+)\/$/.exec(pathname);
  if (chapter) return `${chapterPath(chapter[1], { locale })}${tail}`;
  // nejdelší shoda: /archetypy/ musí prohrát s konkrétnější stránkou, kdyby nějaká byla
  const page = (Object.entries(PAGE_PATHS) as Array<[PageKey, Record<PathLocale, string>]>)
    .filter(([, p]) => p.cs !== '/' && pathname.startsWith(p.cs))
    .sort((a, b) => b[1].cs.length - a[1].cs.length)[0];
  if (page) return `${prefixed(locale, page[1][locale])}${pathname.slice(page[1].cs.length)}${tail}`;
  return `${prefixed(locale, pathname)}${tail}`;
}

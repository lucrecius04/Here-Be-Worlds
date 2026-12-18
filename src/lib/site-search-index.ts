/**
 * Rejstřík pro hledání v hlavičce webu (lupa). Skládá se při sestavení z dat atlasu
 * a vychází jako /search-index.json (src/pages/search-index.json.ts); prohlížeč ho
 * načte až při prvním otevření hledání. Odkazy jsou bez `base`, ten přidá klient.
 */
import { worlds, chapters, themeTaxonomy } from './worlds';
import { TRAILS, trailSlug } from './trails';
import { publishedEssayFor } from './trail-pages';
import { uiT } from './i18n';
import { noteIndex } from './notes-index';
import { MYSTERY_HOLDERS, MYSTERY_KINDS } from './triad-types';
import { themePath } from './themes';
import { NARR_FAMILIES, NARR_RINGS, NARR_TECHNIQUES, narrTools } from './narrative-tools';
import { poeticsPath, ringPath } from './narrative-taxonomy';
import type { SearchEntry } from './site-search';
import { worldPath } from './paths';

const CHRONICLES = import.meta.glob('../../content/chronicles/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
/** Věta z obálky kroniky (coverRange ve frontmatteru). */
const coverRange = (slug: string) => {
  const md = CHRONICLES[`../../content/chronicles/${slug}.md`] ?? '';
  const head = /^---\n([\s\S]*?)\n---/.exec(md.replace(/\r\n/g, '\n'))?.[1] ?? '';
  return /^coverRange:\s*"?(.+?)"?\s*$/m.exec(head)?.[1];
};

const both = (key: string) => ({ cs: uiT(key, 'cs'), en: uiT(key, 'en') });
const loc = (value: { en: string; cs?: string } | undefined) =>
  value ? { cs: value.cs ?? value.en, en: value.en } : undefined;

export function buildSearchEntries(): SearchEntry[] {
  const published = worlds.filter((w) => !w.draft);
  const chapterById = new Map(chapters.map((c) => [c.id, c]));
  const themeLabel = new Map(themeTaxonomy.map((th) => [th.slug, th.label]));
  const entries: SearchEntry[] = [];

  for (const w of published) {
    const chapter = chapterById.get(w.chapterId);
    const meta = w.metadata;
    entries.push({
      kind: 'world',
      id: w.id,
      title: loc(w.gameTitle)!,
      sub: loc(meta.genreProfile),
      ...(coverRange(w.chronicleSlug) ? { tagline: { cs: coverRange(w.chronicleSlug)!, en: '' } } : {}),
      href: worldPath(w.id),
      hue: chapter?.accent,
      keys: [
        w.gameTitle.en,
        w.gameTitle.cs,
        w.chronicleTitle.cs,
        w.chronicleTitle.en,
        ...(w.universe ?? []).flatMap((u) => [u.cs, u.en]),
        ...w.studios,
        meta.keyActors?.cs,
        meta.keyActors?.en,
        meta.genreProfile?.cs,
        meta.genreProfile?.sub?.cs,
      ]
        .filter(Boolean)
        .join(' · '),
    });
  }

  for (const trail of TRAILS) {
    const essay = publishedEssayFor(trail.id);
    const members = trail.members
      .map((id) => published.find((w) => w.id === id))
      .filter((w): w is (typeof published)[number] => Boolean(w));
    entries.push({
      kind: 'trail',
      id: trail.id,
      title: both(trail.nameKey),
      sub: { cs: essay?.tagline ?? uiT(trail.descKey, 'cs'), en: uiT(trail.descKey, 'en') },
      href: `/putovani/${trailSlug(trail.id)}/`,
      keys: [
        ...trail.themes.flatMap((slug) => [themeLabel.get(slug)?.cs, themeLabel.get(slug)?.en]),
        ...members.flatMap((w) => [w.gameTitle.cs, w.gameTitle.en]),
      ]
        .filter(Boolean)
        .join(' · '),
    });
  }

  const trailThemes = new Set(TRAILS.flatMap((tr) => tr.themes));
  for (const th of themeTaxonomy) {
    const count = published.filter((w) => w.themes.includes(th.slug)).length;
    if (!count) continue;
    entries.push({
      kind: 'theme',
      id: th.slug,
      title: loc(th.label)!,
      href: themePath(th.slug),
      altHref: trailThemes.has(th.slug) ? `/putovani/?tema=${th.slug}` : undefined,
      count,
      keys: [th.label.en, th.label.cs].filter(Boolean).join(' · '),
    });
  }

  // Poetika světů (druhé kolo rozboru, C1): kruhy na svou stránku (od 2026-12-18), způsoby na svůj oddíl, nástroje přímo na nástroj.
  const familyLabel = new Map(NARR_FAMILIES.map((f) => [f.id, f.label]));
  for (const ring of NARR_RINGS) {
    entries.push({
      kind: 'poetics',
      id: ring.id,
      title: loc(ring.label)!,
      sub: { cs: 'Kruh Poetiky světů', en: 'Ring of the Poetics of worlds' },
      href: ringPath(ring.id),
      keys: [ring.label.cs, ring.label.en, ring.short.cs, ring.short.en, 'kruh poetika'].filter(Boolean).join(' · '),
    });
  }
  for (const tech of NARR_TECHNIQUES) {
    entries.push({
      kind: 'poetics',
      id: tech.id,
      title: loc(tech.label)!,
      sub: loc(familyLabel.get(tech.family)),
      href: poeticsPath(tech.id),
      keys: [tech.label.cs, tech.label.en, 'způsob poetika'].filter(Boolean).join(' · '),
    });
  }
  const techLabel = new Map(NARR_TECHNIQUES.map((t) => [t.id, t.label]));
  for (const tool of narrTools) {
    const w = published.find((x) => x.id === tool.world);
    if (!w) continue;
    const tech = techLabel.get(tool.technique);
    entries.push({
      kind: 'poetics',
      id: `n-${tool.world}-${tool.index}`,
      title: { cs: tool.title, en: tool.title },
      sub: { cs: `${w.gameTitle.cs ?? w.gameTitle.en} · ${tech?.cs ?? tech?.en ?? ''}`, en: `${w.gameTitle.en} · ${tech?.en ?? ''}` },
      href: poeticsPath(`n-${tool.world}-${tool.index}`),
      hue: chapterById.get(w.chapterId)?.accent,
      keys: [tool.title, tool.aside, tech?.cs, tech?.en].filter(Boolean).join(' · '),
    });
  }

  // Zkratky, kterými lidé archetypy hledají (všechny archetypy mají navíc slovo „archetyp“).
  const chapterAliases: Record<string, string> = {
    fantasy: 'fantasy fantazy',
    'science-fiction': 'scifi sci-fi sf vědecká',
    'post-apocalypse': 'postapo post-apo postapokalyptický apokalypsa',
    horror: 'horor horror hrůza',
    dystopia: 'dystopie dystopický utopie',
    historical: 'historie historický alternativní alternate',
    metaphysical: 'metafyzika metafyzický experimentální experimental',
  };
  for (const c of chapters) {
    entries.push({
      kind: 'chapter',
      id: c.id,
      title: loc(c.title)!,
      sub: loc(c.thesis),
      href: `/archetypy/${c.id}/`,
      hue: c.accent,
      keys: [c.title.en, c.title.cs, chapterAliases[c.id], 'archetyp archetype'].filter(Boolean).join(' · '),
    });
  }

  // Pojmy z Vysvětlivek: vedou na oddíl, kde je výklad.
  const notes = both('notes.title');
  const term = (id: string, title: { cs: string; en: string }, anchor: string, keys = '') =>
    entries.push({ kind: 'term', id, title, sub: notes, href: `/vysvetlivky/#${anchor}`, keys });
  // každé heslo vede přímo na svou kotvu (2026-12-14)
  for (const e of noteIndex()) term(`note-${e.id}`, loc(e.term)!, e.id);
  term('coordinates', both('home.axesTitle'), 'stupnice', 'souřadnice coordinates profil světa world profile');
  term('triad', both('notes.triadTitle'), 'triada', 'triáda triad jádro příběhu');
  // Druhy tajemství a kdo drží mezeru vedou do Galerie triád, kde je jejich výklad.
  for (const x of [...MYSTERY_KINDS, ...MYSTERY_HOLDERS])
    entries.push({ kind: 'term', id: `triad-${x.id}`, title: loc(x.label)!, sub: both('triads.title'), href: '/galerie-triad/#hlavni-tajemstvi', keys: 'tajemství mystery mezera gap' });
  term('narration', both('notes.narrationTitle'), 'poetika', 'poetika poetics vyprávění narration storytelling kruhy rings šest kruhů nástroje tools způsoby techniques');
  term('kinship', both('notes.kinshipTitle'), 'pribuznost', 'příbuznost kinship index pilíře pillars');
  term('canon', both('notes.canonTitle'), 'kanon', 'kánon canon výklad');

  const page = (id: string, title: { cs: string; en: string }, href: string, keys = '') =>
    entries.push({ kind: 'page', id, title, href, keys });
  page('atlas', both('atlasPage.title'), '/atlas/', 'atlas katalog catalog světy worlds');
  page('trails', both('trailsPage.title'), '/putovani/', 'putování journeys stezky eseje');
  page('compare', both('compare.title'), '/srovnani/', 'srovnání compare porovnat příbuznost');
  page('sea', both('nav.sea'), '/more-svetu/', 'moře světů sea of worlds mapa ostrovy islands plavba voyage lodní deník počasí moc tajemství vody kompas proudy');
  page('map', both('nav.map'), '/mapa-souradnic/', 'mapa souřadnic coordinate map');
  page('archetypes', both('archetypesPage.title'), '/archetypy/', 'archetypy archetypes srovnání archetypů kraje fantasy sci-fi horor dystopie postapokalypsa');
  page('themes', both('themesPage.title'), '/temata/', 'témata themes otázky');
  page('deep-time', both('deepTime.title'), '/hlubina-casu/', 'hlubina času deep time časová osa timeline dějiny stáří světa');
  page('triads', both('triads.title'), '/galerie-triad/', 'galerie triád triáda prvotní hřích hříchy ústřední dilema dilemata od viny k otázce tah original sin dilemma from guilt to question');
  page('narration', both('narrPage.title'), '/poetika-svetu/', 'poetika poetics jak světy vyprávějí vyprávění vypravěčské nástroje storytelling narrative tools šest kruhů slovo obraz prostor stopy čin zákulisí hráč mechanika čtvrtá stěna průnik spoluvina prostorové vyprávění popisky předmětů deníky nahrávky');
  page('unknown', both('triads.mysteriesTitle'), '/galerie-triad/#hlavni-tajemstvi', 'hlavní tajemství mapa neznáma tajemstvi záhady nosná mezera řízená mezera mystery unknown');
  page('essay', { cs: 'Anatomie herního lore', en: 'Anatomy of game lore' }, '/anatomie-herniho-lore/', 'esej essay metoda method');
  page('theory', both('footer.theory'), '/teoreticke-zazemi/', 'prameny literatura sources teorie theory');
  page('notes', notes, '/vysvetlivky/', 'vysvětlivky notes metoda pojmy glossary');
  page('about', both('about.title'), '/o-atlasu/', 'o atlasu o projektu about');
  page('contact', both('contact.title'), '/kontakt/', 'kontakt contact napiš');

  return entries;
}

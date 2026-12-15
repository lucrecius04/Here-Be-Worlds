/**
 * Rejstřík hledání (/search-index.json) se načte jednou za návštěvu stránky; sdílí ho lupa v hlavičce
 * (`SiteSearch`) a pole hledání v úvodu titulní strany (`HeroFind`). Smí do prohlížeče.
 */
import { withBase } from './base-url';
import { createSiteIndex, type SearchEntry, type SiteIndex } from './site-search';

export type LoadedIndex = { index: SiteIndex; entries: SearchEntry[] };

let indexPromise: Promise<LoadedIndex> | null = null;

export function loadSiteIndex(base: string): Promise<LoadedIndex> {
  if (!indexPromise) {
    indexPromise = fetch(withBase(base, '/search-index.json'))
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<SearchEntry[]>;
      })
      .then((entries) => ({ index: createSiteIndex(entries), entries }))
      .catch((err) => {
        indexPromise = null;
        throw err;
      });
  }
  return indexPromise;
}

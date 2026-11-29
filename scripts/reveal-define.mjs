// Konstanty pro postupné odkrývání světů (src/lib/reveal.ts), které Vite vloží do kódu při sestavení:
// __HBW_TODAY__ = pražské datum sestavení (zkouška přes HBW_TODAY=YYYY-MM-DD),
// __HBW_HIDDEN__ = světy, které ten den ještě nejsou zveřejněné (draft nebo budoucí publishAt).
// Používá astro.config.mjs i vitest.config.ts, aby stránky, prohlížeč i testy viděly stejný stav.
import { readFileSync } from 'node:fs';

export function revealDefine() {
  const today =
    process.env.HBW_TODAY ??
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const { worlds } = JSON.parse(readFileSync(new URL('../data/worlds.json', import.meta.url), 'utf8'));
  const hidden = worlds.filter((w) => w.draft || (w.publishAt && w.publishAt > today)).map((w) => w.id);
  return { __HBW_TODAY__: JSON.stringify(today), __HBW_HIDDEN__: JSON.stringify(hidden) };
}

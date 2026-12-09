/**
 * Podklady stránky Hlubina času, skládané při sestavení: světy s barvou archetypu,
 * hlubinou z data/meta/deep-time.json a kotvou časové osy ve Faktografii.
 */
import type { LocalizedString } from '../schemas/world';
import { worlds, chapters } from './worlds';
import { slugifyChronicleHeading } from './chronicle-toc';
import { DEEP_TIME, type DeepWorld } from './deep-time';
import { themeChapters, type ThemeChapter } from './theme-pages';
import { worldWrecks } from './sea-wrecks';

export type DeepTimeWorld = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  accent: { light: string; dark: string };
  number: number;
  deep: DeepWorld;
  /** Kotva časové osy ve Faktografii (?view=appendices#…). */
  anchor: string | null;
  /** Vraky z Moře světů s výňatkem (klíč = `when` události): text a kotva v kronice nebo ve Faktografii. */
  wrecks: Record<string, DeepWreck>;
};

export type DeepWreck = { title: string; excerpt: string; view: 'chronicle' | 'appendices'; anchor: string };

function wrecksOf(id: string): Record<string, DeepWreck> {
  const out: Record<string, DeepWreck> = {};
  for (const w of worldWrecks(id)) {
    if (!w.excerpt) continue;
    out[w.key] = { title: w.title, excerpt: w.excerpt, view: w.source === 'faktografie' ? 'appendices' : 'chronicle', anchor: w.anchor };
  }
  return out;
}

const CHRONICLES = import.meta.glob('../../content/chronicles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function timelineAnchor(chronicleSlug: string): string | null {
  const raw = CHRONICLES[`../../content/chronicles/${chronicleSlug}.md`] ?? '';
  const line = raw.split('\n').find((l) => /^###\s+.*([Čč]asov|[Cc]hronolog)/.test(l));
  return line ? slugifyChronicleHeading(line.replace(/^#+\s+/, '').trim()) : null;
}

export const deepTimeWorlds: DeepTimeWorld[] = worlds
  .filter((w) => !w.draft && DEEP_TIME[w.id])
  .map((w) => ({
    id: w.id,
    title: w.gameTitle,
    chapterId: w.chapterId,
    accent: chapters.find((c) => c.id === w.chapterId)?.accent ?? { light: '#57534d', dark: '#c9ceda' },
    number: w.number,
    deep: DEEP_TIME[w.id],
    anchor: timelineAnchor(w.chronicleSlug),
    wrecks: wrecksOf(w.id),
  }));

export const deepTimeChapters: ThemeChapter[] = themeChapters;

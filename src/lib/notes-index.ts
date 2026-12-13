/**
 * Všechna hesla Vysvětlivek s kotvou (2026-12-14): pro rejstřík A–Z v hlavičce stránky a pro hledání v lupě,
 * aby výsledek vedl přímo na heslo, ne na začátek oddílu. Smí do prohlížeče (texty bez kronik).
 */
import { NOTE_SECTIONS } from '../../data/meta/notes';
import axesMeta from '../../data/meta/axes.json';
import { NARR_RINGS } from './narrative-taxonomy';
import { uiT } from './i18n';
import type { LocalizedString } from '../schemas/world';

export type NoteIndexEntry = { id: string; term: LocalizedString; section: string };

/** Slug bez diakritiky (stejný jako v atlas-filters.ts, tady bez jeho závislostí). */
const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const both = (key: string): LocalizedString => ({ cs: uiT(key, 'cs'), en: uiT(key, 'en') });

/** Kotva souřadnice podle českého názvu (vyhlidka, poznatelnost…). */
export const axisAnchor = (axisId: string) => slugify(uiT(`map.name${axisId.charAt(0).toUpperCase()}${axisId.slice(1)}`, 'cs'));
/** Kotva kruhu poetiky. */
export const ringAnchor = (ringId: string) => `kruh-${ringId}`;
/** Kotva stupně příbuznosti (sourozenci, blizci-pribuzni…). */
export const kinAnchor = (level: number) => slugify(uiT(`compare.kinLevel${level}`, 'cs'));

export function noteIndex(): NoteIndexEntry[] {
  const out: NoteIndexEntry[] = [];
  for (const section of NOTE_SECTIONS) {
    for (const block of section.blocks) {
      if (block.kind === 'terms') {
        // pilíře příbuznosti opakují jména polí (Archetyp, Témata…), do rejstříku nejdou
        for (const term of block.terms) if (!term.id.startsWith('pilir-')) out.push({ id: term.id, term: term.term, section: section.id });
      } else if (block.kind === 'axes') {
        for (const axis of axesMeta.axes)
          out.push({ id: axisAnchor(axis.id), term: both(`map.name${axis.id.charAt(0).toUpperCase()}${axis.id.slice(1)}`), section: section.id });
      } else if (block.kind === 'rings') {
        for (const ring of NARR_RINGS) out.push({ id: ringAnchor(ring.id), term: { cs: ring.label.cs ?? ring.label.en, en: ring.label.en }, section: section.id });
      } else if (block.kind === 'kinLevels') {
        for (const level of [5, 4, 3, 2, 1]) out.push({ id: kinAnchor(level), term: both(`compare.kinLevel${level}`), section: section.id });
      }
    }
  }
  return out;
}

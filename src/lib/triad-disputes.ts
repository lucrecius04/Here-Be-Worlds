/**
 * Spory o zařazení (dávka 7, 2026-12-18): proč svět nemá svůj hraniční typ triády jako hlavní.
 * Text v `data/meta/triad-disputes.json` (Gemini napsal, Claude ověřil a upravil); smí do prohlížeče, je malý.
 */
import raw from '../../data/meta/triad-disputes.json';
import { DILEMMA_TYPES, SIN_TYPES, WORLD_TRIAD_TYPES } from './triad-types';

export type TriadDispute = {
  worldId: string;
  part: 'sin' | 'dilemma';
  /** Hraniční typ, o kterém spor je. */
  alsoId: string;
  /** Text po odstavcích, *kurzíva* pro názvy typů. */
  text: string[];
  /** Nadpis na stránce O atlasu (jen u velké ukázky). */
  aboutTitle?: string;
};

type Raw = { part: 'sin' | 'dilemma'; text: string[]; aboutTitle?: string };

export const TRIAD_DISPUTES: Record<string, TriadDispute> = Object.fromEntries(
  Object.entries(raw as Record<string, Raw | string>)
    .filter((e): e is [string, Raw] => !e[0].startsWith('_'))
    .map(([worldId, d]) => {
      const w = WORLD_TRIAD_TYPES[worldId];
      const alsoId = (d.part === 'sin' ? w?.sinAlso : w?.dilemmaAlso) ?? '';
      return [worldId, { worldId, part: d.part, alsoId, text: d.text, aboutTitle: d.aboutTitle }];
    }),
);

/** Spor u světa a části triády, nebo nic. */
export function disputeFor(worldId: string, part: 'sin' | 'dilemma' | string): TriadDispute | undefined {
  const d = TRIAD_DISPUTES[worldId];
  return d && d.part === part ? d : undefined;
}

/** „Proč ne „Svoboda, nebo správce“?“; u názvu typu, který sám končí otazníkem, se druhý nepřidává. */
export function disputeTitle(d: TriadDispute, locale: 'cs' | 'en' = 'cs'): string {
  const type = (d.part === 'sin' ? SIN_TYPES : DILEMMA_TYPES).find((x) => x.id === d.alsoId);
  const label = type ? (type.label[locale] ?? type.label.en) : d.alsoId;
  return locale === 'en' ? `Why not “${label}”${label.endsWith('?') ? '' : '?'}` : `Proč ne „${label}“${label.endsWith('?') ? '' : '?'}`;
}

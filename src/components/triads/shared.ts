import type { CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import type { TriadPart } from '../../lib/triad-types';

/** Svět v Galerii triád (všechny tři oddíly: prvotní hříchy, ústřední dilemata, hlavní tajemství). */
export type TriadWorld = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  /** Profil archetypu (štítek v listu triády světa). */
  profile: LocalizedString;
  accent: { light: string; dark: string };
  originalSin: LocalizedString;
  centralDilemma: LocalizedString;
  ultimateMystery: LocalizedString;
  /** Kotvy oddílů triády v Anatomii vyprávění (odkazy „V Anatomii vyprávění“). */
  sinAnchor?: string | null;
  dilemmaAnchor?: string | null;
  mysteryAnchor?: string | null;
};

export type TriadChapter = { id: string; title: LocalizedString; short?: LocalizedString; accent: { light: string; dark: string } };

/** Příšera z Moře světů, která nese typ triády. */
export type GalleryLegend = {
  id: string;
  creature: string;
  epithet: LocalizedString;
  part: TriadPart;
  type: string;
  worlds: string[];
};

/** Mosty od typu jinam (skládá triad-pages.ts při sestavení). */
export type TypeFacts = {
  /** nejvzdálenější dvojice světů téhož typu podle indexu příbuznosti */
  far: { a: string; b: string } | null;
  /** putování, ve kterých leží aspoň tři světy typu a aspoň polovina putování */
  trails: { slug: string; nameKey: string; shared: number; size: number }[];
};

export const hueVars = (accent: { light: string; dark: string }) =>
  ({ '--tg-hue-l': accent.light, '--tg-hue-d': accent.dark }) as CSSProperties;

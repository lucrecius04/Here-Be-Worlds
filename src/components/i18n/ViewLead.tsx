import type { ReactNode } from 'react';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';

/**
 * Úvod pohledu napříč atlasem (audit Fable 10.1, 2026-12-17): začne otázkou, na kterou odpovídá jen tento
 * pohled, a skončí odkazem na souseda, který odpovídá na příbuznou otázku. Dvojice si odkazují navzájem
 * (Archetypy a Mapa souřadnic, Galerie triád a Poetika světů, Moře světů a Srovnání), takže čtenář
 * rozdíl vidí z obou stran. Původní text úvodu zůstává uprostřed.
 */
export type ViewId = 'archetypes' | 'map' | 'themes' | 'deep' | 'triads' | 'poetics' | 'sea';

const NEXT: Record<ViewId, string> = {
  archetypes: '/mapa-souradnic/',
  map: '/archetypy/',
  themes: '/galerie-triad/',
  deep: '/more-svetu/',
  triads: '/poetika-svetu/',
  poetics: '/galerie-triad/',
  sea: '/srovnani/',
};

export default function ViewLead({ id, base, children }: { id: ViewId; base: string; children: ReactNode }) {
  const locale = useLocale();
  return (
    <>
      <span className="view-q">{uiT(`views.${id}Q`, locale)}</span> {children}{' '}
      <a className="atlas-page__lead-link view-next" href={withBase(base, NEXT[id])}>
        {uiT(`views.${id}Next`, locale)}
      </a>
      .
    </>
  );
}

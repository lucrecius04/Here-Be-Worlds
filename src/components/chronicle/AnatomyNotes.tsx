/**
 * Anatomie vyprávění: údaje z dat na okraji (dávka D, bod 20, 2026-12-07). Oddíly rozboru kroniky mají
 * vedle sebe to, co o nich atlas ví jinde: 1 → typ ústředního dilematu, 2 → typ prvotního hříchu,
 * 4 → druh tajemství a kdo drží mezeru, 5 → u každého nástroje jeho kruh, způsob a „Vzniká až hraním“.
 * Nahoře podpis světa. Na počítači poznámky leží na pravém okraji, na užší obrazovce nad textem oddílu.
 * Texty kroniky se nemění; pořadí nástrojů v oddílu 5 je stejné jako v `narrative-tools.json`.
 */
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { GALLERY_PATH, UNKNOWN_PATH, mysteryAnchor, triadTypesOf } from '../../lib/triad-types';
import { NARR_ASSIGNMENTS, NARR_FAMILIES, NARR_RINGS, familyIndex, poeticsPath, techniqueOf, type NarrAssignment } from '../../lib/narrative-taxonomy';
import { HolderIcon } from '../triads/HolderIcon';
import RingsGlyph from '../world/RingsGlyph';
export { toolLines } from '../../lib/anatomy-notes';

const href = (path: string) => withBase(import.meta.env.BASE_URL, path);

export function anatomyAssignments(worldId: string): NarrAssignment[] {
  return NARR_ASSIGNMENTS[worldId] ?? [];
}

/** Počet nástrojů světa v každém ze šesti kruhů (podpis světa). */
export function signatureCounts(worldId: string): number[] {
  const tools = anatomyAssignments(worldId);
  return NARR_RINGS.map((ring) => tools.filter((a) => techniqueOf(a.t)?.family === ring.id).length);
}

/** Podpis světa nahoře na okraji (šest půlkruhů, tloušťka podle počtu nástrojů v kruhu). */
export function SignatureNote({ worldId }: { worldId: string }) {
  const locale = useLocale();
  const tools = anatomyAssignments(worldId);
  if (!tools.length) return null;
  const counts = signatureCounts(worldId);
  return (
    <aside className="an-note an-note--sig">
      <span className="an-note__kicker">{uiT('card.narrationHeading', locale)}</span>
      <a className="an-note__sig" href={href('/poetika-svetu/#svety')}>
        <RingsGlyph counts={counts} />
        <span>
          {uiT('world.anSignature', locale)}
        </span>
      </a>
      <span className="an-note__hint">{uiT('world.anSignatureHint', locale)}</span>
    </aside>
  );
}

/** Poznámka k číslovanému oddílu rozboru (1, 2, 4); u ostatních nic. */
export function SectionNote({ worldId, n }: { worldId: string; n: number }) {
  const locale = useLocale();
  const types = triadTypesOf(worldId);
  if (!types) return null;
  if (n === 1 && types.dilemma) {
    return (
      <aside className="an-note">
        <span className="an-note__kicker">{uiT('card.centralDilemma', locale)}</span>
        <a className="an-note__link" href={href(`${GALLERY_PATH}#${types.dilemma.id}`)}>
          {t(types.dilemma.label, locale)}
        </a>
        {types.dilemmaAlso ? (
          <span className="an-note__also">
            {uiT('narrPage.also', locale)}: {t(types.dilemmaAlso.label, locale)}
          </span>
        ) : null}
      </aside>
    );
  }
  if (n === 2 && types.sin) {
    return (
      <aside className="an-note">
        <span className="an-note__kicker">{uiT('card.originalSin', locale)}</span>
        <a className="an-note__link" href={href(`${GALLERY_PATH}#${types.sin.id}`)}>
          {t(types.sin.label, locale)}
        </a>
        {types.sinAlso ? (
          <span className="an-note__also">
            {uiT('narrPage.also', locale)}: {t(types.sinAlso.label, locale)}
          </span>
        ) : null}
      </aside>
    );
  }
  if (n === 4 && types.mystery && types.holder) {
    return (
      <aside className="an-note">
        <span className="an-note__kicker">{uiT('card.ultimateMystery', locale)}</span>
        <a className="an-note__link" href={href(`${UNKNOWN_PATH}#${mysteryAnchor(worldId)}`)}>
          {t(types.mystery.label, locale)}
        </a>
        {types.mysteryAlso ? (
          <span className="an-note__also">
            {uiT('narrPage.also', locale)}: {t(types.mysteryAlso.label, locale)}
          </span>
        ) : null}
        <span className="an-note__holder">
          <HolderIcon id={types.holder.id} className="an-note__icon" />
          {t(types.holder.label, locale)}
        </span>
      </aside>
    );
  }
  return null;
}

/** Poznámka u nástroje vyprávění: znak kruhu, kruh, způsob (odkaz na Poetiku světů), „Vzniká až hraním“, „také“. */
export function ToolNote({ a }: { a: NarrAssignment }) {
  const locale = useLocale();
  const tech = techniqueOf(a.t);
  if (!tech) return null;
  const fam = NARR_FAMILIES.find((f) => f.id === tech.family);
  const ring = familyIndex(tech.family);
  const also = a.also ? NARR_FAMILIES.find((f) => f.id === a.also) : undefined;
  return (
    <aside className="an-note an-note--tool">
      <span className="an-note__kicker">
        {ring >= 0 ? <RingsGlyph counts={NARR_RINGS.map((_, k) => (k === ring ? 1 : 0))} mark /> : null}
        {fam ? t(ring >= 0 ? fam.label : fam.short, locale) : null}
      </span>
      <a className="an-note__link" href={href(poeticsPath(tech.id))}>
        {t(tech.label, locale)}
        <span className="an-note__where">
          {uiT('world.anInPoetics', locale)}
        </span>
      </a>
      {a.m === 'E' ? <span className="an-note__emergent">↻ {uiT('card.emergent', locale)}</span> : null}
      {also ? (
        <span className="an-note__also">
          {uiT('narrPage.also', locale)}: {t(also.label, locale)}
        </span>
      ) : null}
    </aside>
  );
}

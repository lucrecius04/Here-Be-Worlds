import type { ReactNode } from 'react';
import { useState, type CSSProperties } from 'react';
import type { LocalizedString, RelatedWorld } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import type { KinDot, SeaView } from '../../lib/world-visuals';
import { KinPair, KinRow, KinSea } from './KinVisuals';

export type ChapterAccentMap = Record<string, { light: string; dark: string; title?: LocalizedString; short?: LocalizedString }>;

/** Pouto dvojice: čeho se týká (pilíř nebo přesnější úvod) a co světy sdílejí či v čem se rozcházejí. */
type Tie = { label: LocalizedString; text: LocalizedString };

export type RelatedItem = RelatedWorld & {
  href?: string;
  level?: number;
  number?: number;
  chapterId?: string;
  /** Nejsilnější pouto (kin-evidence.ts). */
  bond?: Tie;
  /** Nejslabší pouto; chybí, když světy nic výrazného nedělí. */
  rift?: Tie | null;
};

type Props = {
  items: RelatedItem[];
  sourceId?: string;
  base?: string;
  chapterAccents?: ChapterAccentMap;
  /** Výřez Moře světů s ostrovem a třemi příbuznými. */
  sea?: SeaView | null;
  seaNarrow?: SeaView | null;
  /** Všechny ostatní světy od nejbližšího příbuzného. */
  kinDots?: KinDot[];
  /** Barva archetypu tohoto světa (levý kruh znaku příbuznosti). */
  selfAccent?: { light: string; dark: string };
  /** Pod výřezem Moře: příšery, které svět sdílí se sousedními ostrovy (2026-12-17). */
  afterSea?: ReactNode;
};

/** Příbuzenstvo: tři nejbližší světy podle indexu příbuznosti (compare.ts) se slovním stupněm,
 *  pod jménem nejsilnější pouto („Pojí je“) a nejslabší („Dělí je“). */
export default function SimilarWorlds({ items, sourceId, base = '', chapterAccents = {}, sea = null, seaNarrow = null, kinDots = [], selfAccent, afterSea }: Props) {
  const locale = useLocale();
  // telefon (dávka H): řádek ukáže jméno, stupeň a Pojí je; Dělí je a Srovnat až po klepnutí na Víc o dvojici
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  if (items.length === 0) return null;
  return (
    <section className="related-worlds" aria-labelledby="related-worlds-title">
      <div className="related-worlds__head">
        <h2 id="related-worlds-title" className="wc-h2">
          {uiT('world.similarWorlds', locale)}
        </h2>
        {sourceId ? (
          <span className="related-worlds__links">
            {sea ? null : (
              <a className="related-worlds__map" href={withBase(base, `/more-svetu/?ostrov=${sourceId}`)}>
                {uiT('world.showOnSea', locale)}
              </a>
            )}
          </span>
        ) : null}
      </div>
      {sea && sourceId ? <KinSea sea={sea} narrow={seaNarrow} selfId={sourceId} base={base} /> : null}
      {afterSea ? <div className="related-worlds__monsters">{afterSea}</div> : null}
      <div className="related-worlds__grid">
        {items.map((item) => {
          const title = t(item.title, locale);
          const note = t(item.note, locale);
          const accent = item.chapterId ? chapterAccents[item.chapterId] : undefined;
          const style = accent
            ? ({ '--hue-l': accent.light, '--hue-d': accent.dark } as CSSProperties)
            : undefined;
          const compareHref =
            sourceId && item.id && item.href ? withBase(base, `/srovnani/?w=${sourceId},${item.id}`) : null;
          const inner = (
            <>
              <span className="related-worlds__meta">
                {/* archetyp · profil archetypu v barvě archetypu (2026-12-14, majitel) */}
                <span className="related-worlds__genre">
                  {accent ? t(accent.short ?? accent.title ?? { en: '' }, locale) : ''}
                  {item.genreProfile ? <> · {t(item.genreProfile, locale)}</> : null}
                </span>
                {item.level ? (
                  <span className="related-worlds__kin">
                    <KinPair level={item.level} a={selfAccent} b={accent} />
                    {uiT(`compare.kinLevel${item.level}`, locale)}
                  </span>
                ) : null}
              </span>
              <span className="related-worlds__name">{title}</span>
              {item.bond ? (
                <span className="related-worlds__ties">
                  <span className="related-worlds__tie is-bond">
                    <span className="related-worlds__tie-label">
                      <b>{uiT('world.kinBond', locale)}</b>{' '}
                      {t(item.bond.label, locale)}
                    </span>
                    <span className="related-worlds__tie-text">{t(item.bond.text, locale)}</span>
                  </span>
                  {item.rift ? (
                    <span className="related-worlds__tie is-rift">
                      <span className="related-worlds__tie-label">
                        <b>{uiT('world.kinRift', locale)}</b>{' '}
                        {t(item.rift.label, locale)}
                      </span>
                      <span className="related-worlds__tie-text">{t(item.rift.text, locale)}</span>
                    </span>
                  ) : null}
                </span>
              ) : note ? (
                <span className="related-worlds__note">{note}</span>
              ) : null}
            </>
          );
          const key = item.id ?? title;
          const isOpen = open.has(key);
          const hasMore = Boolean(item.rift || compareHref);
          return (
            <div key={key} className={`related-worlds__item${isOpen ? ' is-open' : ''}`} style={style}>
              {item.href ? (
                <a className="related-worlds__card" href={item.href}>
                  {inner}
                </a>
              ) : (
                <div className="related-worlds__card related-worlds__card--static">{inner}</div>
              )}
              {compareHref ? (
                <a className="related-worlds__compare" href={compareHref}>
                  {uiT('compare.compareWith', locale)}
                </a>
              ) : null}
              {hasMore ? (
                <button
                  type="button"
                  className="related-worlds__more"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpen((prev) => {
                      const next = new Set(prev);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      return next;
                    })
                  }
                >
                  {uiT(isOpen ? 'world.kinLess' : 'world.kinMore', locale)}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      {kinDots.length && sourceId ? <KinRow dots={kinDots} selfId={sourceId} base={base} accents={chapterAccents} /> : null}
    </section>
  );
}

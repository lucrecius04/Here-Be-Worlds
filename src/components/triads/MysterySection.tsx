import { useState } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { MYSTERY_HOLDERS, MYSTERY_KINDS, WORLD_TRIAD_TYPES, mysteryAnchor, subtypesOf } from '../../lib/triad-types';
import { hueVars, type TriadWorld } from './shared';
import { HolderIcon } from './HolderIcon';
import { TypeGlyph } from './glyphs';
import { AlsoBox, AlsoMain, AlsoReach, TypeClose, TypeHead, TypeIllustration, WorldLink, WorldsLabel, typeAnchor, useGallery } from './parts';
import '../../styles/triads.css';

/**
 * Hlavní tajemství (dřív samostatná Mapa neznáma, od 2026-11-25 třetí oddíl Galerie triád):
 * mřížka druh tajemství × kdo drží mezeru a rejstřík tajemství. Filtr archetypu je společný pro celou galerii.
 * Od 2026-12-10 se dvě největší druhy (Postava bez tváře, Síla bez jména) v rejstříku dělí na podtypy.
 * Od 2026-12-10 se znaky druhů, hraničními případy (čárkovaně) a mosty jinam jako u hříchů a dilemat.
 */
type Props = { sorted: TriadWorld[]; arch: string | null; title: string; open: Set<string>; onToggle: (anchor: string) => void };

export { HolderIcon };

export const MYSTERIES_ID = 'hlavni-tajemstvi';

export default function MysterySection({ sorted, arch, title, open, onToggle }: Props) {
  const locale = useLocale();
  const { base, images, openType } = useGallery();
  const allArt = MYSTERY_KINDS.every((k) => images[k.id]);
  const [holder, setHolder] = useState<string | null>(null);
  const archDim = (w: TriadWorld) => arch !== null && w.chapterId !== arch;
  const cell = (kind: string, h: string) => sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mystery === kind && WORLD_TRIAD_TYPES[w.id]?.holder === h);
  const cellAlso = (kind: string, h: string) =>
    sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mysteryAlso === kind && WORLD_TRIAD_TYPES[w.id]?.holder === h);
  const holderLabel = (id: string) => {
    const h = MYSTERY_HOLDERS.find((x) => x.id === id);
    return h ? t(h.label, locale) : id;
  };
  const visible = sorted.filter((w) => holder === null || WORLD_TRIAD_TYPES[w.id]?.holder === holder);

  /* záznam tajemství; hraniční případ (svět patří hlavně k jinému druhu) nemá kotvu, ta patří hlavnímu záznamu */
  const entry = (w: TriadWorld, kind: string) => {
    const tt = WORLD_TRIAD_TYPES[w.id];
    const isAlso = tt.mystery !== kind;
    const h = tt.holder;
    const analysis = withBase(base, `/worlds/${w.id}/?view=analysis${w.mysteryAnchor ? `#${w.mysteryAnchor}` : ''}`);
    return (
      <li
        key={`${isAlso ? 'a-' : ''}${w.id}`}
        id={isAlso ? undefined : mysteryAnchor(w.id)}
        className={`tg-entry un-item${isAlso ? ' tg-entry--also' : ''}${archDim(w) ? ' is-dim' : ''}`}
        style={hueVars(w.accent)}
      >
        <p className="tg-entry__world">
          <WorldLink id={w.id}>{t(w.title, locale)}</WorldLink>
        </p>
        <p className="un-item__q">{t(w.ultimateMystery, locale)}</p>
        <p className="un-item__meta">
          <span className="un-item__holder">
            <HolderIcon id={h} />
            {holderLabel(h)}
          </span>
          <a className="un-item__read" href={analysis}>
            {uiT('unknown.readings', locale)}
          </a>
        </p>
        {isAlso ? (
          <p className="tg-entry__also">
            <AlsoMain part="mystery" main={tt.mystery} />
          </p>
        ) : tt.mysteryAlso ? (
          <p className="tg-entry__also">
            <AlsoReach part="mystery" also={tt.mysteryAlso} />
          </p>
        ) : null}
      </li>
    );
  };

  return (
    <section className="tg-section un-section" id={MYSTERIES_ID} aria-labelledby={`${MYSTERIES_ID}-h`}>
      <h2 className="tg-section__title" id={`${MYSTERIES_ID}-h`}>
        {title}
        <span className="tg-section__sub">{uiT('triads.sectionKinds', locale).replace('{n}', String(MYSTERY_KINDS.length))}</span>
      </h2>
      {/* mapa druhů jako u hříchů a dilemat (od 2026-12-10, s obrázky) */}
      <ol className={`tg-tiles tg-tiles--mystery${allArt ? ' has-art' : ''}`} aria-label={uiT('triads.typeMap', locale)}>
        {MYSTERY_KINDS.map((k) => {
          const members = sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mystery === k.id);
          const lit = members.filter((w) => !archDim(w));
          const anchor = typeAnchor('mystery', k.id);
          return (
            <li key={k.id} className="tg-tile">
              <a href={`#${anchor}`} onClick={() => openType(anchor)}>
                {allArt ? <TypeIllustration image={images[k.id]} className="tg-art tg-art--tile" /> : null}
                <span className="tg-tile__top">
                  <TypeGlyph id={k.id} className="tg-glyph tg-tile__glyph" />
                  <span className="tg-tile__n">
                    {arch ? uiT('triads.ofType', locale).replace('{n}', String(lit.length)).replace('{total}', String(members.length)) : members.length}
                  </span>
                </span>
                <span className="tg-tile__name">{t(k.label, locale)}</span>
                <span className="tg-tile__q">{t(k.desc, locale)}</span>
                <span className="tg-tile__worlds">
                  {members.map((w, i) => (
                    <span key={w.id} className={archDim(w) ? 'is-dim' : undefined}>
                      {t(w.title, locale)}
                      {i < members.length - 1 ? (i === members.length - 2 ? ` ${uiT('triads.and', locale)} ` : ', ') : ''}
                    </span>
                  ))}
                </span>
              </a>
            </li>
          );
        })}
      </ol>

      <div className="tg-filter un-holders" role="group" aria-label={uiT('unknown.filter', locale)}>
        <span className="tg-filter__label" aria-hidden="true">
          {uiT('unknown.filter', locale)}
        </span>
        <button type="button" className="tg-filter__btn" aria-pressed={holder === null} onClick={() => setHolder(null)}>
          {uiT('unknown.all', locale)}
        </button>
        {MYSTERY_HOLDERS.map((h) => (
          <button
            key={h.id}
            type="button"
            className="tg-filter__btn"
            aria-pressed={holder === h.id}
            onClick={() => setHolder(holder === h.id ? null : h.id)}
          >
            <HolderIcon id={h.id} />
            {t(h.label, locale)}
          </button>
        ))}
      </div>

      <p className="tg-type__kicker un-grid__kicker">{uiT('unknown.title', locale)}</p>
      {/* Mřížka: druh tajemství × kdo drží mezeru (na telefonu skrytá, stačí rejstřík) */}
      <div className="un-grid-wrap">
        <table className={`un-grid${holder ? ' has-focus' : ''}`}>
          <caption className="visually-hidden">{uiT('unknown.gridCaption', locale)}</caption>
          <thead>
            <tr>
              <td className="un-grid__corner">
                <span>{uiT('unknown.kindHead', locale)}</span>
              </td>
              {MYSTERY_HOLDERS.map((h) => {
                const n = sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.holder === h.id).length;
                return (
                  <th key={h.id} scope="col" className={`un-grid__col${holder && holder !== h.id ? ' is-dim' : ''}`}>
                    <span className="un-grid__col-name">
                      <HolderIcon id={h.id} />
                      {t(h.label, locale)}
                      <span className="un-grid__n">{n}</span>
                    </span>
                    <span className="un-grid__col-desc">{t(h.desc, locale)}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {MYSTERY_KINDS.map((k) => (
              <tr key={k.id}>
                <th scope="row" className="un-grid__row">
                  <a href={`#${typeAnchor('mystery', k.id)}`}>
                    <TypeGlyph id={k.id} className="tg-glyph un-grid__glyph" />
                    <span className="un-grid__row-name">{t(k.label, locale)}</span>
                  </a>
                  <span className="un-grid__row-q">{t(k.desc, locale)}</span>
                </th>
                {MYSTERY_HOLDERS.map((h) => {
                  const list = cell(k.id, h.id);
                  const also = cellAlso(k.id, h.id);
                  const off = holder !== null && holder !== h.id;
                  return (
                    <td key={h.id} className={`un-cell${list.length || also.length ? '' : ' is-empty'}${off ? ' is-dim' : ''}`}>
                      {list.length || also.length ? (
                        <ul>
                          {list.map((w) => (
                            <li key={w.id} style={hueVars(w.accent)} className={archDim(w) ? 'is-dim' : undefined}>
                              <a href={`#${mysteryAnchor(w.id)}`} tabIndex={off ? -1 : undefined}>
                                <span className="tg-dot" aria-hidden="true" />
                                {t(w.title, locale)}
                              </a>
                            </li>
                          ))}
                          {also.map((w) => (
                            <li key={`a-${w.id}`} style={hueVars(w.accent)} className={`is-also${archDim(w) ? ' is-dim' : ''}`}>
                              <a href={`#${mysteryAnchor(w.id)}`} tabIndex={off ? -1 : undefined}>
                                <span className="tg-dot" aria-hidden="true" />
                                {t(w.title, locale)}
                                <i> {uiT('triads.borderline', locale)}</i>
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <em>{uiT('unknown.empty', locale)}</em>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="un-register" aria-labelledby="rejstrik-tajemstvi">
        <h3 className="tg-type__kicker un-register__title" id="rejstrik-tajemstvi">
          {uiT('unknown.registerTitle', locale)}
        </h3>
        <p className="visually-hidden" aria-live="polite">
          {uiT('unknown.shown', locale).replace('{n}', String(visible.length))}
        </p>
        {MYSTERY_KINDS.map((k) => {
          const list = visible.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mystery === k.id);
          const alsoHere = visible.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mysteryAlso === k.id);
          if (!list.length && !alsoHere.length) return null;
          const anchor = typeAnchor('mystery', k.id);
          const isOpen = open.has(anchor);
          const subs = subtypesOf(k.id);
          return (
            <section key={k.id} className={`tg-type${isOpen ? ' is-open' : ''}`} id={anchor} aria-labelledby={`${anchor}-h`}>
              <TypeHead
                part="mystery"
                type={k}
                count={sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mystery === k.id).length}
                open={isOpen}
                onToggle={() => onToggle(anchor)}
              />
              <div className="tg-type__body" id={`${anchor}-body`}>
                {subs.length ? (
                  subs.map((st) => {
                    const group = list.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mysterySub === st.id);
                    if (!group.length) return null;
                    return (
                      <div key={st.id} className="tg-subgroup" id={`podtyp-${st.id}`}>
                        <h4 className="tg-subgroup__title">
                          {t(st.label, locale)}
                          <span className="tg-subgroup__n">{group.length}</span>
                        </h4>
                        <p className="tg-subgroup__desc">{t(st.desc, locale)}</p>
                        <ol className="tg-list un-list">{group.map((w) => entry(w, k.id))}</ol>
                      </div>
                    );
                  })
                ) : (
                  <>
                    <WorldsLabel />
                    <ol className="tg-list un-list">{list.map((w) => entry(w, k.id))}</ol>
                  </>
                )}
                {alsoHere.length ? <AlsoBox list="ol">{alsoHere.map((w) => entry(w, k.id))}</AlsoBox> : null}
                <TypeClose anchor={anchor} onClose={() => onToggle(anchor)} />
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

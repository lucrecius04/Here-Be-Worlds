import { useMemo, useState } from 'react';
import { t, uiT, worldCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { DILEMMA_TYPES, SIN_TYPES, WORLD_TRIAD_TYPES } from '../../lib/triad-types';
import { TypeGlyph } from './glyphs';
import { TypeLink, WorldLink, fill, useGallery } from './parts';
import { hueVars, type TriadWorld } from './shared';

/** Telefon: kolik nejčastějších tahů je vidět, než čtenář rozbalí ostatní. */
const PHONE_TOP = 3;

/**
 * Od viny k otázce (dávka 1 rozboru Galerie triád): mřížka prvotní hřích × ústřední dilema ve stejném jazyce
 * jako Mapa neznáma. V buňce světy, kterým hřích otevřel právě tuto otázku; hraniční případy („také“)
 * čárkovaně. Najetí na buňku rozsvítí její řádek a sloupec. Na telefonu seznam tahů od nejčastějšího.
 */
export const PAIRS_ID = 'od-viny-k-otazce';

type Cell = { main: TriadWorld[]; also: TriadWorld[] };

export default function PairMap({ sorted, arch, title }: { sorted: TriadWorld[]; arch: string | null; title: string }) {
  const locale = useLocale();
  useGallery();
  const [cross, setCross] = useState<{ r: string; c: string } | null>(null);
  const [more, setMore] = useState(false);

  const cells = useMemo(() => {
    const map = new Map<string, Cell>();
    const key = (r: string, c: string) => `${r}|${c}`;
    for (const s of SIN_TYPES) for (const d of DILEMMA_TYPES) map.set(key(s.id, d.id), { main: [], also: [] });
    for (const w of sorted) {
      const tt = WORLD_TRIAD_TYPES[w.id];
      if (!tt) continue;
      map.get(key(tt.sin, tt.dilemma))?.main.push(w);
      const extra = new Set<string>();
      if (tt.sinAlso) extra.add(key(tt.sinAlso, tt.dilemma));
      if (tt.dilemmaAlso) extra.add(key(tt.sin, tt.dilemmaAlso));
      if (tt.sinAlso && tt.dilemmaAlso) extra.add(key(tt.sinAlso, tt.dilemmaAlso));
      for (const k of extra) map.get(k)?.also.push(w);
    }
    return { get: (r: string, c: string) => map.get(key(r, c)) as Cell };
  }, [sorted]);

  const rowCount = (r: string) => sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.sin === r).length;
  const colCount = (c: string) => sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.dilemma === c).length;
  const dim = (w: TriadWorld) => arch !== null && w.chapterId !== arch;

  // tahy od nejčastějšího (telefon a věta nad mřížkou)
  const pairs = useMemo(() => {
    const list: { r: string; c: string; cell: Cell }[] = [];
    for (const s of SIN_TYPES) for (const d of DILEMMA_TYPES) {
      const cell = cells.get(s.id, d.id);
      if (cell.main.length) list.push({ r: s.id, c: d.id, cell });
    }
    return list.sort((a, b) => b.cell.main.length - a.cell.main.length);
  }, [cells]);
  const best = pairs[0] && (!pairs[1] || pairs[1].cell.main.length < pairs[0].cell.main.length) ? pairs[0] : null;

  const names = (cell: Cell) => (
    <ul className="tp-names">
      {cell.main.map((w) => (
        <li key={w.id} style={hueVars(w.accent)} className={dim(w) ? 'is-dim' : undefined}>
          <WorldLink id={w.id}>
            <span className="tg-dot" aria-hidden="true" />
            <span>{t(w.title, locale)}</span>
          </WorldLink>
        </li>
      ))}
      {cell.also.map((w) => (
        <li key={`a-${w.id}`} style={hueVars(w.accent)} className={`is-also${dim(w) ? ' is-dim' : ''}`}>
          <WorldLink id={w.id}>
            <span className="tg-dot" aria-hidden="true" />
            <span>
              {t(w.title, locale)} <i>{uiT('triads.borderline', locale)}</i>
            </span>
          </WorldLink>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="tg-section tp-section" id={PAIRS_ID} aria-labelledby={`${PAIRS_ID}-h`}>
      <h2 className="tg-section__title" id={`${PAIRS_ID}-h`}>
        {title}
      </h2>
      {best ? (
        <p className="tp-top">
          {fill(uiT('triads.pairsTop', locale), {
            sin: <TypeLink part="sin" id={best.r} />,
            dilemma: <TypeLink part="dilemma" id={best.c} />,
            n: worldCountLabel(best.cell.main.length, locale),
          })}
        </p>
      ) : null}

      {/* mřížka: na počítači a tabletu */}
      <div className="tp-wrap" onMouseLeave={() => setCross(null)}>
        <table className={`tp-grid${cross ? ' has-cross' : ''}`}>
          <caption className="visually-hidden">{uiT('triads.pairsCaption', locale)}</caption>
          <thead>
            <tr>
              <td className="tp-corner">
                <span className="tp-corner__col">{uiT('card.centralDilemma', locale)}</span>
                <span className="tp-corner__row">{uiT('card.originalSin', locale)}</span>
              </td>
              {DILEMMA_TYPES.map((d) => (
                <th key={d.id} scope="col" className={`tp-col${cross?.c === d.id ? ' is-lit' : ''}`}>
                  <a href={`#${d.id}`}>
                    <TypeGlyph id={d.id} className="tg-glyph tp-col__glyph" />
                    <span className="tp-col__name">{t(d.label, locale)}</span>
                  </a>
                  <span className="tp-n">{colCount(d.id)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SIN_TYPES.map((s) => (
              <tr key={s.id}>
                <th scope="row" className={`tp-row${cross?.r === s.id ? ' is-lit' : ''}`}>
                  <a href={`#${s.id}`}>
                    <TypeGlyph id={s.id} className="tg-glyph tp-row__glyph" />
                    <span className="tp-row__name">{t(s.label, locale)}</span>
                  </a>
                  <span className="tp-n">{rowCount(s.id)}</span>
                </th>
                {DILEMMA_TYPES.map((d) => {
                  const cell = cells.get(s.id, d.id);
                  const n = cell.main.length;
                  const lit = cross && (cross.r === s.id || cross.c === d.id);
                  const cls = [
                    'tp-cell',
                    !n && !cell.also.length ? 'is-empty' : '',
                    n >= 3 ? 'is-strong' : n === 2 ? 'is-mid' : '',
                    lit ? 'is-lit' : '',
                    cross && cross.r === s.id && cross.c === d.id ? 'is-here' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <td key={d.id} className={cls} onMouseEnter={() => setCross({ r: s.id, c: d.id })}>
                      {n || cell.also.length ? names(cell) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="tp-legend">
        <span>
          <span className="tp-legend__dot" aria-hidden="true" /> {uiT('triads.legendMain', locale)}
        </span>
        <span>
          <span className="tp-legend__dot is-also" aria-hidden="true" />
          <span>
            <i>{uiT('triads.borderline', locale)}</i>: {uiT('triads.legendAlso', locale)}
          </span>
        </span>
      </p>

      {/* telefon: tři nejčastější tahy, ostatní pod tlačítkem; vlevo počet světů, vpravo hřích a dilema pod sebou */}
      <ol className="tp-list">
        {(more ? pairs : pairs.slice(0, PHONE_TOP)).map((p) => (
          <li key={`${p.r}|${p.c}`} className="tp-pair">
            <span className="tp-pair__n" aria-label={worldCountLabel(p.cell.main.length, locale)}>
              {p.cell.main.length}
            </span>
            <div className="tp-pair__body">
              <p className="tp-pair__type">
                <span className="tp-pair__label">{uiT('triads.pairSin', locale)}:</span> <TypeLink part="sin" id={p.r} />
              </p>
              <p className="tp-pair__type">
                <span className="tp-pair__label">{uiT('triads.pairDilemma', locale)}:</span> <TypeLink part="dilemma" id={p.c} />
              </p>
              {names(p.cell)}
            </div>
          </li>
        ))}
      </ol>
      {pairs.length > PHONE_TOP ? (
        <button type="button" className="tp-more" aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? uiT('triads.pairsLess', locale) : uiT('triads.pairsMore', locale).replace('{n}', String(pairs.length - PHONE_TOP))}
        </button>
      ) : null}
    </section>
  );
}

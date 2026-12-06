import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { newestFirst, type AxisMark, type TimelineRowMeta, type TimelineTable } from '../../lib/timeline-axis';
import { matchesQuery, normText } from '../../lib/appendix-index';
import { useAppendixQuery } from './AppendixIndex';

type Props = {
  table: TimelineTable;
  rows: TimelineRowMeta[];
  /** odkaz na průřez světa v Hlubině času (jen u první osy kroniky) */
  deepHref?: string;
  /** legenda jen u první osy kroniky; značky ze všech os */
  legend?: AxisMark[] | null;
  legendEst?: boolean;
};

/** Text buňky: řádkový markdown kroniky (kurzíva, tučné) bez odstavce. */
function Cell({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ children }) => <>{children}</> }}>
      {text}
    </ReactMarkdown>
  );
}

const LEGEND: Array<{ key: AxisMark | 'history' | 'est'; label: string }> = [
  { key: 'game', label: 'world.tlPlayed' },
  { key: 'history', label: 'world.tlHistory' },
  { key: 'fault', label: 'world.tlSeam' },
  { key: 'est', label: 'world.tlEstimate' },
  { key: 'myth', label: 'world.tlMyth' },
  { key: 'present', label: 'world.tlPresent' },
  { key: 'laterGame', label: 'world.tlLater' },
];

function Glyph({ k }: { k: string }) {
  return <span className={`tl-glyph tl-glyph--${k}`} aria-hidden="true" />;
}

/**
 * Časová osa Faktografie (dávka C, bod 18, 2026-12-06): nejmladší nahoře a dolů do minulosti jako
 * v Hlubině času (úprava téhož dne), období vlevo na tónu pásu, text vpravo, mezi nimi svislá osa
 * ve vrstvách Hlubiny času (mýtický čas tečkovaně, dějiny před hrou bledě, období her plnou barvou
 * archetypu, pozdější díly čárkovaně) a na ní značky: tušový zlom u fundamentální události, ryska
 * u hraného dílu, mýtický kroužek, šrafování u odhadu, kosočtverec přítomnosti. Texty řádků zůstávají
 * doslova z kroniky.
 */
export default function TimelineAxis({ table, rows, deepHref, legend, legendEst }: Props) {
  const locale = useLocale();
  // hledání v rejstříku: řádky bez shody se ztlumí (osa zůstane celá)
  const { q } = useAppendixQuery();
  const cols = table.header.length;
  // u tabulek se třemi sloupci, kde druhý je krátký název (Warhammer: Název éry, Deus Ex: Hra / událost),
  // je druhý sloupec titulkem a třetí textem
  const avg = table.rows.reduce((n, r) => n + (r[1] ?? '').length, 0) / Math.max(1, table.rows.length);
  const titled = cols >= 3 && avg < 60;
  const mainAt = titled ? 2 : 1;

  const legendItems = legend
    ? LEGEND.filter((item) =>
        item.key === 'history'
          ? rows.some((r) => r.line === 'history')
          : item.key === 'est'
            ? legendEst
            : legend.includes(item.key as AxisMark) || (item.key === 'laterGame' && legend.includes('later')),
      )
    : [];

  return (
    <figure className="tl" aria-label={table.heading}>
      {legend ? (
        <figcaption className="tl__head">
          <ul className="tl__legend">
            {legendItems.map((item) => (
              <li key={item.key}>
                <Glyph k={item.key} />
                {uiT(item.label, locale)}
              </li>
            ))}
          </ul>
          {deepHref ? (
            <a className="tl__open" href={deepHref}>
              {uiT('world.deepOpen', locale)} <span aria-hidden="true">→</span>
            </a>
          ) : null}
        </figcaption>
      ) : null}
      <ol className="tl__rows">
        {newestFirst(table.rows, rows).map(({ cells, meta }, i) => {
          const extra: ReactNode[] = [];
          for (let c = mainAt + 1; c < cells.length; c++) {
            if (!cells[c]) continue;
            extra.push(
              <p key={c} className="tl__extra">
                <span className="tl__label">{table.header[c]}</span> <Cell text={cells[c]} />
              </p>,
            );
          }
          const marks = meta.marks;
          return (
            <li key={i} className={`tl__row is-${meta.line}${q && !matchesQuery(normText(cells.join(' ')), q) ? ' is-dim' : ''}`}>
              <div className="tl__when">
                <span className="tl__period">
                  <Cell text={cells[0] ?? ''} />
                </span>
                {meta.age ? (
                  <span className="tl__age">{t(meta.age, locale)}</span>
                ) : /\d/.test(cells[0] ?? '') ? null : (
                  // období bez letopočtu a bez stáří v Hlubině času (2026-12-06, majitel); „2165“ datum nese samo
                  <span className="tl__age is-undated">{uiT('world.tlUndated', locale)}</span>
                )}
              </div>
              <div className="tl__axis" aria-hidden="true">
                <span className="tl__line" />
                {meta.est ? <span className="tl__est" /> : null}
                {marks.includes('crack') ? <span className="tl__crack" /> : null}
                {marks.includes('game') ? <span className={`tl__part${marks.includes('fault') ? ' is-after' : ''}`} /> : null}
                {marks.includes('fault') ? <span className="tl__fault" /> : null}
                {marks.includes('myth') ? <span className="tl__myth" /> : null}
                {marks.includes('laterGame') ? <span className="tl__later is-game" /> : marks.includes('later') ? <span className="tl__later" /> : null}
                {marks.includes('present') ? <span className="tl__present" /> : null}
              </div>
              <div className="tl__body">
                {titled ? (
                  <p className="tl__title">
                    <Cell text={cells[1] ?? ''} />
                  </p>
                ) : null}
                <p className="tl__text">
                  <Cell text={cells[mainAt] ?? ''} />
                </p>
                {extra}
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

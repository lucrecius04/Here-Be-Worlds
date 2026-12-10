import { useState, type CSSProperties } from 'react';
import { t, uiT, type Locale } from '../../lib/i18n';
import { agoMid, formatDuration, isRange } from '../../lib/deep-time';
import type { Item } from './DeepIndex';

/**
 * Jak velký kus dějin hraješ (dřív Kolik dějin si zahraješ; 2026-12-10, třetí podoba téhož dne podle majitele): **pruhy v pravém poměru**.
 * Celý pruh je paměť světa (od nejstarší vzpomínky vlevo po přítomnost vpravo), plná část je čas, který zažiješ
 * ve hrách, v lineárním měřítku, takže čtvrtina je opravdu čtvrtina. To je to, co logaritmický graf nahoře ukázat
 * neumí (tam vypadá čtvrtina Elder Scrolls jako tři čtvrtiny a tři roky Mass Effectu jako viditelný kus).
 * Svislé linky dělí pruh na čtvrtiny; rysky dílů, zlomy fundamentálních událostí a mýtický čas (kroužek na niti
 * vlevo = dějiny sahají ještě hlouběji, bez letopočtu) jsou stejné značky jako jinde. Řazení podle podílu
 * (skupiny s nadpisem) nebo podle délky hraní. Jsou tu všechny světy, i ty s jediným okamžikem a jen s mýtem.
 */

type Sort = 'share' | 'length';

const hue = (accent: { light: string; dark: string }) =>
  ({ '--dt-hue-l': accent.light, '--dt-hue-d': accent.dark }) as CSSProperties;

const SHARES: Array<[number, string]> = [
  [1, 'deepTime.shareAll'],
  [3 / 4, 'deepTime.share34'],
  [1 / 2, 'deepTime.share12'],
  [1 / 3, 'deepTime.share13'],
  [1 / 4, 'deepTime.share14'],
  [1 / 6, 'deepTime.share16'],
  [1 / 10, 'deepTime.share110'],
];

/** Podíl slovy: nejbližší zlomek na logaritmické stupnici, pod 6 % „zlomek“. */
export function shareKey(share: number): string {
  if (share >= 0.97) return 'deepTime.shareAll';
  if (share < 0.06) return 'deepTime.shareBit';
  let best = SHARES[0];
  for (const s of SHARES) if (Math.abs(Math.log(share / s[0])) < Math.abs(Math.log(share / best[0]))) best = s;
  return best[1];
}

/** Skupina světa: podíl slovy, jediný okamžik, nebo dějiny jen v mýtu. */
/** Skupiny podle podílu jsou zaokrouhlené, v nadpisu skupiny proto „přibližně“ (majitel 2026-12-10). */
const APPROX = new Set(['34', '12', '13', '14', '16', '110'].map((k) => `deepTime.share${k}`));

function groupOf(w: Item): string {
  if (w.sum.deepest <= 0) return 'deepTime.shareMyth';
  if (w.sum.played <= 0) return 'deepTime.shareMoment';
  return shareKey(Math.min(1, w.sum.played / w.sum.deepest));
}

const W = 640;
const H = 22;
const X0 = 18;
const R = W - 8;
const SPAN = R - X0;
/** Lineární poloha: přítomnost vpravo, nejstarší vzpomínka světa vlevo. */
const linX = (ago: number, deepest: number) => R - Math.min(1, Math.max(0, ago / deepest)) * SPAN;
const QUARTERS: Array<[number, string]> = [
  [0.25, 'deepTime.shareQ1'],
  [0.5, 'deepTime.shareQ2'],
  [0.75, 'deepTime.shareQ3'],
];

/** Pruh světa v pravém poměru. */
function RatioBar({ w }: { w: Item }) {
  const cy = H / 2;
  const bh = 10;
  const d = w.sum.deepest;
  const grid = QUARTERS.map(([q]) => R - q * SPAN);
  if (d <= 0) {
    // dějiny jen jako mýtus: nit přes celý pruh a kroužek vlevo
    return (
      <svg className="dt-share__bar-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {grid.map((x, i) => <line key={i} className="dt-share__grid" x1={x} x2={x} y1={0} y2={H} />)}
        <line className="dt-thread dt-share__thread" x1={11} x2={R - 6} y1={cy} y2={cy} />
        <circle className="dt-myth" cx={6} cy={cy} r={3.6} />
        <rect className="dt-ix__now" x={R - 4} y={cy - 4} width={8} height={8} transform={`rotate(45 ${R} ${cy})`} />
      </svg>
    );
  }
  const de = w.sum.deepestEvent;
  const range = de && isRange(de.ago) ? de.ago : null;
  const solidFrom = range ? linX(range[0], d) : X0;
  const played = w.sum.played > 0 ? linX(w.sum.played, d) : R;
  const tiny = w.sum.played > 0 && R - played < 2.5;
  const seams = w.deep.events
    .filter((e) => e.kind === 'catastrophe' && (agoMid(e.ago) ?? 0) > 0)
    .map((e) => linX(agoMid(e.ago)!, d));
  return (
    <svg className="dt-share__bar-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <linearGradient id={`dt-share-fade-${w.id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="dt-fade-1" />
          <stop offset="1" className="dt-fade-0" />
        </linearGradient>
      </defs>
      {grid.map((x, i) => <line key={i} className="dt-share__grid" x1={x} x2={x} y1={0} y2={H} />)}
      {w.sum.hasMyth ? (
        <>
          <line className="dt-thread dt-share__thread" x1={11} x2={X0 - 3} y1={cy} y2={cy} />
          <circle className="dt-myth" cx={6} cy={cy} r={3.6} />
        </>
      ) : null}
      <rect className="dt-layer" x={solidFrom} y={cy - bh / 2} width={R - solidFrom} height={bh} />
      {range ? <rect x={X0} y={cy - bh / 2} width={Math.max(solidFrom - X0, 1)} height={bh} fill={`url(#dt-share-fade-${w.id})`} /> : null}
      {w.sum.played > 0 ? (
        <rect className="dt-played" x={tiny ? R - 2.5 : played} y={cy - bh / 2 - (tiny ? 3 : 0)} width={tiny ? 2.5 : R - played} height={bh + (tiny ? 6 : 0)} />
      ) : null}
      {!tiny
        ? w.parts.map((p, i) =>
            p.ago > 0 && linX(p.ago, d) > played + 1.5 && linX(p.ago, d) < R - 1.5 ? (
              <line key={i} className="dt-ix__part" x1={linX(p.ago, d)} x2={linX(p.ago, d)} y1={cy - bh / 2} y2={cy + bh / 2} />
            ) : null,
          )
        : null}
      {seams.map((x, i) => (
        <rect key={i} className="dt-seam" x={Math.max(x, X0) - 1} y={cy - bh / 2 - 2} width={2} height={bh + 4} />
      ))}
      <rect className="dt-ix__now" x={R - 4} y={cy - 4} width={8} height={8} transform={`rotate(45 ${R} ${cy})`} />
    </svg>
  );
}

export default function PlayedShare({
  items,
  locale,
  picked,
  hover,
  onPick,
  onHover,
}: {
  items: Item[];
  locale: Locale;
  compact: boolean;
  picked: string | null;
  hover: string | null;
  onPick: (id: string | null) => void;
  onHover: (id: string | null) => void;
}) {
  const [sort, setSort] = useState<Sort>('share');
  const share = (w: Item) => (w.sum.deepest > 0 ? Math.min(1, w.sum.played / w.sum.deepest) : -1);
  const rows = [...items].sort((a, b) =>
    sort === 'share'
      ? share(b) - share(a) || b.sum.played - a.sum.played || b.sum.deepest - a.sum.deepest
      : b.sum.played - a.sum.played || share(b) - share(a) || b.sum.deepest - a.sum.deepest,
  );
  const focus = picked ?? hover;
  const cs = locale === 'cs';
  const len = (w: Item) =>
    w.sum.deepest <= 0
      ? ''
      : w.sum.played <= 0
        ? `${cs ? 'paměť' : 'memory'} ${formatDuration(w.sum.deepest, locale)}`
        : `${formatDuration(w.sum.played, locale)} ${cs ? 'z' : 'of'} ${formatDuration(w.sum.deepest, locale)}`;
  return (
    <section className="dt-share" id="kus-dejin" aria-labelledby="dt-share-h">
      <h2 className="dt-ours__title" id="dt-share-h">
        {uiT('deepTime.shareTitle', locale)}
      </h2>
      <div className="dt-share__bar">
        <p className="dt-share__key" aria-hidden="true">
          <span className="dt-share__k is-bar">{uiT('deepTime.shareKeyBar', locale)}</span>
          <span className="dt-share__k">
            <span className="dt-share__glyph is-played" /> {uiT('deepTime.shareKeyPlayed', locale)}
          </span>
          <span className="dt-share__k">
            <span className="dt-share__glyph is-layers" /> {uiT('deepTime.keyLayers', locale)}
          </span>
          <span className="dt-share__k">
            <span className="dt-share__glyph is-myth" /> {uiT('deepTime.shareKeyMyth', locale)}
          </span>
        </p>
        <div className="dt-share__sort" role="group" aria-label={uiT('deepTime.sort', locale)}>
          {(['share', 'length'] as const).map((key) => (
            <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)}>
              {uiT(key === 'share' ? 'deepTime.shareByShare' : 'deepTime.shareByLength', locale)}
            </button>
          ))}
        </div>
      </div>
      <div className={`dt-share__list${sort === 'share' ? ' is-grouped' : ''}${focus && rows.some((w) => w.id === focus) ? ' has-focus' : ''}`}>
        <div className="dt-share__scale" aria-hidden="true">
          <span />
          <svg viewBox={`0 0 ${W} 20`}>
            <text x={X0} y={14} className="dt-share__edge">
              {uiT('deepTime.shareOldest', locale)}
            </text>
            {QUARTERS.map(([q, key]) => (
              <text key={q} className={q === 0.5 ? 'is-main' : undefined} x={R - q * SPAN} y={14} textAnchor="middle">
                {uiT(key, locale)}
              </text>
            ))}
            <text x={R + 4} y={14} textAnchor="end" className="dt-share__edge">
              {uiT('deepTime.now', locale)}
            </text>
          </svg>
          <span />
        </div>
        {rows.map((w, i) => {
          const g = groupOf(w);
          const head = sort === 'share' && (i === 0 || groupOf(rows[i - 1]) !== g);
          return (
            <div key={w.id} className={`dt-share__item${head ? ' is-head' : ''}`}>
              {head ? <p className="dt-share__group">{uiT(APPROX.has(g) ? `${g}Approx` : g, locale)}</p> : null}
              <button
                type="button"
                className={`dt-share__row${focus === w.id ? ' is-focus' : ''}`}
                style={hue(w.accent)}
                aria-pressed={picked === w.id}
                onClick={() => onPick(picked === w.id ? null : w.id)}
                onMouseEnter={() => onHover(w.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(w.id)}
                onBlur={() => onHover(null)}
              >
                <span className="dt-share__name">
                  {t(w.title, locale)}
                  <span className="dt-share__len">{len(w)}</span>
                </span>
                <RatioBar w={w} />
                <span className="dt-share__word">{sort === 'length' ? uiT(g, locale) : ''}</span>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

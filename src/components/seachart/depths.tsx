/**
 * Co leží pod hladinou Moře světů (návrh B17 v docs/mapa-pohledy-a-grafika.md, rozhodnutí majitele 2026-11-29):
 *   Vraky   = co se stalo: fundamentální události jednoho světa, každá na lince hloubky podle svého stáří
 *   Příšery = o čem se šeptá: legenda o motivu, který sdílejí tři blízké ostrovy
 * Tajemství (co se neví) je vlastní pohled. Tady jsou značky ve vrchní vrstvě SVG, okno u vraku a list legendy.
 */
import type { CSSProperties } from 'react';
import { t } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { LENS_HUES } from '../../lib/sea-signs';
import type { LocalizedString } from '../../schemas/world';
import { CREATURE_NAMES, CreatureGlyph, ShrineGlyph, WreckGlyph } from './glyphs';
import type { Legend, LensIsland, WreckMark } from './lenses';
import { worldPath } from '../../lib/paths';

type Locale = 'cs' | 'en';

const tone = (value: string): CSSProperties | undefined => {
  const h = LENS_HUES[value];
  return h ? ({ '--hue-l': h.light, '--hue-d': h.dark } as CSSProperties) : undefined;
};

/** Nejmenší velikost vraku a příšery na obrazovce (px): aby šly číst i z celé mapy a trefit prstem. */
export const WRECK_PX = 17;
export const CREATURE_PX = 46;

/* ---------- vraky ---------- */

type WreckMarksProps = {
  islands: LensIsland[];
  upp: number;
  /** Pásmo z legendy (najetí nebo filtr): ostatní vraky ustoupí. */
  band: string | null;
  /** Otevřený vrak (ostrov a klíč). */
  open: { island: string; key: string } | null;
  /** Ostrov s otevřeným oknem: jeho vraky zůstanou plné, ostatní ustoupí. */
  island: string | null;
};

/** Kresba vraků ve vrchní vrstvě (ta nic nechytá; klepnutí bere `WreckHits` v základní vrstvě). */
export function WreckMarks({ islands, upp, band, open, island }: WreckMarksProps) {
  const size = Math.max(13, WRECK_PX * upp);
  return (
    <g className="sc-wrecks" aria-hidden="true">
      {islands.map((i) =>
        i.wrecks.map((w) => {
          const isOpen = open?.island === i.id && open.key === w.key;
          /* otevřený ostrov ukáže všechny své vraky i přes filtr pásma (2026-12-01, majitel: při listování
             se jinak kroužek u vraků mimo filtr ztrácel a nebylo jasné proč) */
          const focus = open?.island ?? island;
          const dim = focus ? focus !== i.id : Boolean(band && w.band !== band);
          return (
            <g key={`${i.id}:${w.key}`} className={`sc-wreck sc-wreck--${w.band}${dim ? ' is-dim' : ''}${isOpen ? ' is-open' : ''}`} style={tone(w.band)}>
              {isOpen ? <circle className="sc-wreck__ring" cx={w.x} cy={w.y - size * 0.12} r={size * 0.72} /> : null}
              {w.myth ? <ShrineGlyph x={w.x} y={w.y} size={size} /> : <WreckGlyph x={w.x} y={w.y} size={size} />}
            </g>
          );
        }),
      )}
    </g>
  );
}

/** Místa ke klepnutí na vraky v základní vrstvě (`data-wreck` = „ostrov|klíč“), s klávesnicí. */
export function WreckHits({ islands, upp, locale, onPick }: { islands: LensIsland[]; upp: number; locale: Locale; onPick: (island: string, key: string) => void }) {
  const size = Math.max(13, WRECK_PX * upp);
  return (
    <g className="sc-wreck-hits">
      {islands.map((i) =>
        i.wrecks.map((w) => (
          <circle
            key={`${i.id}:${w.key}`}
            className="sc-beacon-hit"
            data-wreck={`${i.id}|${w.key}`}
            cx={w.x}
            cy={w.y - size * 0.12}
            r={size * 0.62}
            role="button"
            tabIndex={0}
            aria-label={`${w.title} · ${t(i.title, locale)} · ${t(w.age, locale)}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onPick(i.id, w.key);
              }
            }}
          />
        )),
      )}
    </g>
  );
}

type WreckNoteProps = {
  island: LensIsland;
  wreck: WreckMark;
  locale: Locale;
  base: string;
  /** Poloha vraku v pixelech rámu. */
  at: { x: number; y: number };
  frame: { w: number; h: number };
  /** Svislá poloha středu ostrova v pixelech rámu: okno jde na stranu od ostrova, aby ho nezakrylo. */
  islandY?: number;
  /** Kam až od vraku sahá jeho kresba s bublinou kalu (px); okno začíná až za ní. */
  reach?: number;
  onStep: (dir: -1 | 1) => void;
  onIsland: () => void;
  onClose: () => void;
};

/** Okno u vraku: jméno události, kdy se stala, výňatek z kroniky, odkazy. Šipky projdou vraky ostrova po řadě. */
/** Jak dlouho před přítomností světa se to stalo, slovy pro okno vraku. */
function sinceText(w: WreckMark, locale: Locale): string {
  const cs = locale === 'cs';
  if (w.myth) return cs ? 'Mýtický čas, mimo letopočet' : 'Mythic time, outside any calendar';
  const age = t(w.age, locale);
  if (/^(datum neuvedeno|bez data|date not given|undated)$/i.test(age)) return cs ? 'Kronika neuvádí' : 'Not given in the chronicle';
  if (/^0(\s|$)/.test(age)) return cs ? 'V přítomnosti světa' : 'In the world’s present';
  return age;
}

export function WreckNote({ island: i, wreck: w, locale, base, at, frame, islandY, reach = 18, onStep, onIsland, onClose }: WreckNoteProps) {
  const cs = locale === 'cs';
  const k = i.wrecks.findIndex((x) => x.key === w.key);
  // na úzkém rámu (telefon) okno přes celou šířku: nahoře, když je vrak v dolní polovině, jinak dole přes ovládání
  const narrow = frame.w < 560;
  const half = Math.min(160, (frame.w - 16) / 2);
  const left = narrow ? frame.w / 2 : Math.min(Math.max(at.x, half + 8), Math.max(half + 8, frame.w - half - 8));
  // okno nesmí zakrýt bublinu kolem vraku (2026-12-01, majitel)
  const gap = Math.max(18, reach);
  // na počítači jde okno na stranu od ostrova (vraky leží na severním oblouku; okno pod vrakem zakrylo ostrov,
  // 2026-12-03), když se tam vejde aspoň 240 px; jinak tam, kde je víc místa
  const roomAbove = at.y - gap - 8;
  const roomBelow = frame.h - at.y - gap - 8;
  const below = narrow
    ? at.y < frame.h * 0.5
    : islandY === undefined
      ? at.y < frame.h * 0.48
      : islandY > at.y
        ? roomAbove < 240 && roomBelow > roomAbove
        : roomBelow >= 240 || roomBelow >= roomAbove;
  const top = narrow ? 8 : Math.min(at.y + gap, frame.h - 80);
  const bottom = narrow ? 8 : Math.max(frame.h - at.y + gap, 8);
  const style: CSSProperties = narrow
    ? below
      ? { left, bottom, width: frame.w - 16, maxHeight: frame.h * 0.5 }
      : { left, top, width: frame.w - 16, maxHeight: frame.h * 0.5 }
    : below
      ? { left, top, maxHeight: Math.max(160, frame.h - top - 8) }
      : { left, bottom, maxHeight: Math.max(160, frame.h - bottom - 8) };
  const appendix = w.source === 'faktografie';
  const chronicle = withBase(base, worldPath(i.id, appendix ? 'appendices' : 'chronicle', { hash: w.anchor }));
  return (
    <aside className={`sc-note sc-wnote${below ? ' is-below' : ''}${narrow ? ' is-sheet' : ''}`} style={{ ...style, ...tone(w.band) }} aria-live="polite">
      <button type="button" className="sc-note__close" onClick={onClose} aria-label={cs ? 'Zavřít' : 'Close'}>
        ×
      </button>
      <p className="sc-note__kicker">
        {w.myth ? (cs ? 'Zatopená svatyně' : 'Sunken shrine') : cs ? 'Vrak' : 'Wreck'} ·{' '}
        <button type="button" className="sc-wnote__island" onClick={onIsland}>
          {t(i.title, locale)}
        </button>
      </p>
      <h2 className="sc-note__title">{w.title}</h2>
      {/* kdy se to stalo a jak dlouho to bylo před přítomností světa, každé na svém řádku se štítkem
          (2026-11-30, majitel: dřív dvě čísla vedle sebe bez vysvětlení) */}
      <dl className="sc-wnote__when">
        {w.when !== w.title && !/^před\s/i.test(w.when) ? (
          <div>
            <dt>{cs ? 'Datace v kronice' : 'Chronicle date'}</dt>
            <dd>{w.when}</dd>
          </div>
        ) : null}
        <div>
          <dt>{w.myth ? (cs ? 'Doba' : 'Time') : cs ? 'Před přítomností světa' : 'Before the world’s present'}</dt>
          <dd>{sinceText(w, locale)}</dd>
        </div>
      </dl>
      <p className="sc-wnote__text">{w.excerpt}</p>
      <p className="sc-wnote__src">
        {w.source === 'atlas' ? (cs ? 'Text atlasu podle kroniky' : 'Atlas text based on the chronicle') : appendix ? (cs ? 'Z Faktografie kroniky' : 'From the chronicle factography') : cs ? 'Z kroniky' : 'From the chronicle'}
      </p>
      <div className="sc-wnote__links">
        <a href={chronicle}>{appendix ? (cs ? 'Časová osa ve Faktografii' : 'Timeline in the Factography') : cs ? 'Číst v kronice' : 'Read in the chronicle'}</a>
        <a href={withBase(base, `/hlubina-casu/?svet=${i.id}`)}>{cs ? 'Ve Hlubině času' : 'In the Deep Time'}</a>
      </div>
      {i.wrecks.length > 1 ? (
        <div className="sc-wnote__steps">
          <button type="button" onClick={() => onStep(-1)} disabled={k <= 0} aria-label={cs ? 'Starší vrak' : 'Older wreck'}>
            ‹ {cs ? 'starší' : 'older'}
          </button>
          <span>
            {k + 1} / {i.wrecks.length}
          </span>
          <button type="button" onClick={() => onStep(1)} disabled={k >= i.wrecks.length - 1} aria-label={cs ? 'Mladší vrak' : 'Newer wreck'}>
            {cs ? 'mladší' : 'newer'} ›
          </button>
        </div>
      ) : null}
    </aside>
  );
}

/* ---------- příšery ---------- */

type LegendMarksProps = {
  legends: Legend[];
  byId: Map<string, { x: number; y: number; r: number; arch: boolean }>;
  upp: number;
  active: string | null;
  hover: string | null;
  locale: Locale;
};

/** Kresba příšer ve vrchní vrstvě; u vybrané nebo podržené příšery nitky k jejím třem ostrovům. */
const BOB_VALUES = '0 0;0 -0.5;0 -1.1;0 -1.6;0 -1.1;0 -0.5';
const BOB_TIMES = '0;0.167;0.333;0.5;0.667;0.833';
const BOB_DUR = [7.2, 8.8, 10.2];
const BOB_DELAY = [0, 1.3, 2.2];

export function LegendMarks({ legends, byId, upp, active, hover, locale }: LegendMarksProps) {
  const size = Math.max(30, CREATURE_PX * upp);
  const bob = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lit = active ?? hover;
  return (
    <g className="sc-legends" style={tone('prisera')} aria-hidden="true">
      {legends.map((l) =>
        l.id === lit
          ? l.worlds.map((id) => {
              const o = byId.get(id);
              if (!o) return null;
              const d = Math.hypot(o.x - l.x, o.y - l.y) || 1;
              const reach = (o.arch ? o.r * 1.3 : o.r) + 6;
              const ex = o.x - ((o.x - l.x) / d) * reach;
              const ey = o.y - ((o.y - l.y) / d) * reach;
              const sx = l.x + ((o.x - l.x) / d) * size * 0.5;
              const sy = l.y + ((o.y - l.y) / d) * size * 0.3;
              return <line key={`${l.id}:${id}`} className="sc-legend__thread" x1={sx} y1={sy} x2={ex} y2={ey} />;
            })
          : null,
      )}
      {legends.map((l, k) => (
        <g key={l.id} className={`sc-legend${l.id === lit ? ' is-lit' : ''}${lit && l.id !== lit ? ' is-dim' : ''}`}>
          {/* pohupování přes SMIL po krocích, ne přes CSS transform: animovaný CSS transform si prohlížeč
              vyrastruje do vlastní vrstvy a po přiblížení mapy ji jen zvětší, takže kresba byla rozmazaná */}
          <g className="sc-legend__bob">
            {bob ? (
              <animateTransform attributeName="transform" type="translate" values={BOB_VALUES} keyTimes={BOB_TIMES} calcMode="discrete" dur={`${BOB_DUR[k % 3]}s`} begin={`-${BOB_DELAY[k % 3]}s`} repeatCount="indefinite" />
            ) : null}
            <CreatureGlyph kind={l.creature} x={l.x} y={l.y} size={size} />
          </g>
          {l.id === lit ? (
            <text className="sc-legend__name" x={l.x} y={l.y + size * 0.44} fontSize={11 * upp}>
              {CREATURE_NAMES[l.creature][locale === 'cs' ? 'cs' : 'en']}
            </text>
          ) : null}
        </g>
      ))}
    </g>
  );
}

/** Místa ke klepnutí na příšery v základní vrstvě (`data-legend`), s klávesnicí a najetím myši. */
export function LegendHits({ legends, upp, locale, onPick, onHover }: { legends: Legend[]; upp: number; locale: Locale; onPick: (id: string) => void; onHover: (id: string | null) => void }) {
  const size = Math.max(30, CREATURE_PX * upp);
  return (
    <g className="sc-legend-hits">
      {legends.map((l) => (
        <ellipse
          key={l.id}
          className="sc-beacon-hit"
          data-legend={l.id}
          cx={l.x}
          cy={l.y - size * 0.08}
          rx={size * 0.6}
          ry={size * 0.42}
          role="button"
          tabIndex={0}
          aria-label={`${CREATURE_NAMES[l.creature][locale === 'cs' ? 'cs' : 'en']} · ${t(l.motif.label, locale)}`}
          onPointerEnter={(e) => (e.pointerType === 'mouse' ? onHover(l.id) : undefined)}
          onPointerLeave={() => onHover(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPick(l.id);
            }
          }}
        />
      ))}
    </g>
  );
}

type TaleProps = {
  legend: Legend;
  islands: Map<string, { title: LocalizedString; chapterId: string }>;
  hues: Map<string, CSSProperties>;
  locale: Locale;
  base: string;
  draft: boolean;
  onIsland: (id: string) => void;
  onClose: () => void;
};

/** List legendy: motiv, jméno tvora, úvod, jak se motiv objevuje v každém ze tří světů, závěr, odkazy dál. */
export function TalePanel({ legend: l, islands, hues, locale, base, draft, onIsland, onClose }: TaleProps) {
  const cs = locale === 'cs';
  return (
    <aside className="sc-card sc-tale" style={tone('prisera')} aria-live="polite">
      <button type="button" className="sc-card__close" onClick={onClose} aria-label={cs ? 'Zavřít' : 'Close'}>
        ×
      </button>
      <p className="sc-card__kicker">
        {cs ? 'Příšera' : 'Monster'} · {t(l.motif.kind, locale)}
        {draft && !l.approved ? <span className="sc-tale__draft"> · {cs ? 'návrh' : 'draft'}</span> : null}
      </p>
      <div className="sc-tale__head">
        <svg viewBox="-19 -15 38 22" className="sc-tale__art" aria-hidden="true">
          <CreatureGlyph kind={l.creature} x={0} y={0} size={32} />
        </svg>
        <div>
          <h2 className="sc-card__title">{t(l.motif.label, locale)}</h2>
          <p className="sc-tale__epithet">{t(l.epithet, locale)}</p>
        </div>
      </div>
      <p className="sc-tale__lead">{t(l.lead, locale)}</p>
      <ul className="sc-tale__parts">
        {l.worlds.map((id) => {
          const o = islands.get(id);
          if (!o) return null;
          return (
            <li key={id} style={hues.get(o.chapterId)}>
              <button type="button" className="sc-tale__world" onClick={() => onIsland(id)}>
                <span className="sc-tab__dot" aria-hidden="true" />
                {t(o.title, locale)}
              </button>
              <p>{l.parts[id] ? t(l.parts[id], locale) : ''}</p>
            </li>
          );
        })}
      </ul>
      <p className="sc-tale__close">{t(l.close, locale)}</p>
      <div className="sc-tale__links">
        <a href={withBase(base, l.motif.href)}>
          {t(l.motif.kind, locale)}: {t(l.motif.label, locale)}
        </a>
        <a href={withBase(base, `/srovnani/?w=${l.worlds.join(',')}`)}>{l.worlds.length === 2 ? (cs ? 'Srovnat tyto dva světy' : 'Compare these two worlds') : cs ? 'Srovnat tyto tři světy' : 'Compare these three worlds'}</a>
      </div>
    </aside>
  );
}

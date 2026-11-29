/**
 * Pohledy Mapy známých světů (2026-11-29, pravidla v docs/mapa-pohledy-a-grafika.md): základní mapa je čistá
 * a každý pohled ukáže přes celou mapu jedinou kategorii. Tady je kostra: značky pohledu ve vrchní vrstvě SVG,
 * legenda vpravo dole (zároveň filtr) a malé okno s odpovědí pohledu u ostrova.
 *
 * Značky jsou zatím statické ryté znaky z `glyphs.tsx`. Pohled Počasí je přijde nahradit kresbou v Canvasu
 * (styl „noční monotypie“), další pohledy po něm.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t } from '../../lib/i18n';
import type { FogSpec, IslandShape } from '../../lib/sea-chart';
import { CLIMATES, COMPASS_DEVIATION, COMPASS_WORDS, LANDMARKS, LENSES, WATER_WORDS } from '../../lib/sea-signs';
import type { Climate, Landmark, LensId } from '../../lib/sea-signs';
import { ClimateGlyph, Compass, LandmarkGlyph, MysteryGlyph, Seal, SurveyFlag } from './glyphs';
import type { MysteryKind } from './glyphs';

type Locale = 'cs' | 'en';

/** Co pohledy potřebují o ostrově vědět (podmnožina dat ostrova z mapy). */
export type LensIsland = {
  id: string;
  title: LocalizedString;
  chapterId: string;
  x: number;
  y: number;
  r: number;
  fog: FogSpec | null;
  mystery: { id: string; kind: LocalizedString | null; holder: LocalizedString | null; question: LocalizedString } | null;
  climate: Climate | null;
  mood: { main: LocalizedString; second: LocalizedString | null };
  landmark: Landmark | null;
  power: LocalizedString;
  moral: number;
  real: number;
  deviation: number;
  themes: string[];
};

export type LensRegion = { id: string; title: LocalizedString; short?: LocalizedString; light: string; dark: string; count: number };

const MYSTERY_KINDS: MysteryKind[] = ['postava-bez-tvare', 'sila-bez-jmena', 'ztracena-udalost', 'za-koncem'];
const HOLDERS = ['zamceno-tvurci', 'ceka-na-pokracovani', 'otevreno-vykladu'] as const;

const LANDMARK_SHORT: Record<Locale, Record<Landmark, string>> = {
  cs: { zvonice: 'mysl, víra a duše', vez: 'magie', obelisk: 'božské a kosmické', komin: 'technologie', hrad: 'lidské síly', kostra: 'biologie' },
  en: { zvonice: 'mind, faith and souls', vez: 'magic', obelisk: 'divine and cosmic', komin: 'technology', hrad: 'human means', kostra: 'biology' },
};

const POLES: Record<'vody' | 'kompas', Record<Locale, [string, string]>> = {
  vody: { cs: ['jednoznačná', 'komplexní'], en: ['clear-cut', 'complex'] },
  kompas: { cs: ['realismus', 'metafyzično'], en: ['realism', 'metaphysical'] },
};

/** Hodnoty ostrova v daném pohledu (podle nich legenda počítá a filtruje). */
export function lensValues(i: LensIsland, lens: LensId): string[] {
  switch (lens) {
    case 'mapa':
      return [i.chapterId];
    case 'pocasi':
      return i.climate ? [i.climate] : [];
    case 'moc':
      return i.landmark ? [i.landmark] : [];
    case 'tajemstvi':
      return [i.mystery?.id, i.fog?.holder].filter((v): v is string => Boolean(v));
    case 'vody':
      return [`m${i.moral}`];
    case 'kompas':
      return [`r${i.real}`];
    case 'proudy':
      return i.themes;
  }
}

/* ---------- značka pohledu v přepínači: drobná rytá kresba ---------- */

export function LensIcon({ id }: { id: LensId }) {
  const art: Record<LensId, ReactNode> = {
    mapa: (
      <>
        <path d="M5.2 10.4c0-2.6 2.2-4.2 5-4.2s4.6 1.5 4.6 3.9-2 4-4.9 4-4.7-1.3-4.7-3.7Z" />
        <path d="M2.4 10.3c0-4.2 3.4-6.7 7.8-6.7s7.4 2.4 7.4 6.4-3.2 6.6-7.7 6.6-7.5-2.3-7.5-6.3Z" opacity="0.5" />
      </>
    ),
    pocasi: (
      <>
        <path d="M4.2 9.6h10.9a2.6 2.6 0 0 0 .3-5.2 4 4 0 0 0-7.6-.9 3.1 3.1 0 0 0-3.6 6.1Z" />
        <path d="M6.6 12.2l-1.3 4M10 12.2l-1.3 4M13.4 12.2l-1.3 4" />
      </>
    ),
    moc: (
      <>
        <path d="M7.6 16.5V8.2h4.8v8.3M6.4 8.2L10 3.4l3.6 4.8Z" />
        <path d="M3 16.5h14" />
      </>
    ),
    tajemstvi: (
      <>
        <path d="M3.4 12.6c.4 2.6 3.2 4 6.6 4s6.2-1.4 6.6-4" />
        <path d="M3.4 12.6c0-4.6 2.8-8.4 6.6-8.4s6.6 3.8 6.6 8.4" strokeDasharray="0.1 2.6" />
      </>
    ),
    vody: <path d="M2.6 6.2c2.4-2 4.9 2 7.4 0s4.9 2 7.4 0M2.6 10.4c2.4-2 4.9 2 7.4 0s4.9 2 7.4 0M2.6 14.6c2.4-2 4.9 2 7.4 0s4.9 2 7.4 0" />,
    kompas: (
      <>
        <circle cx="10" cy="10" r="6.8" />
        <path d="M12.6 4.8L11 11 7.4 15.2 9 9Z" />
      </>
    ),
    proudy: (
      <>
        <path d="M2.6 13.4c4.2-7.6 8-1.4 14.6-7.4" />
        <path d="M13.6 5.6l3.6.4-1.2 3.4" />
        <path d="M3.6 16.6c3.6-3.6 6.4-1.2 9.6-3.2" opacity="0.5" />
      </>
    ),
  };
  return (
    <svg className="sc-lens__icon" viewBox="0 0 20 20" aria-hidden="true">
      {art[id]}
    </svg>
  );
}

/* ---------- značky pohledu na mapě (vrchní vrstva SVG) ---------- */

type MarksProps = {
  lens: LensId;
  islands: LensIsland[];
  shapes: Map<string, IslandShape>;
  /** Jednotek mapy na pixel: značky mají nejmenší velikost na obrazovce, aby se pohled dal číst i z celé mapy. */
  upp: number;
  focusIds: Set<string> | null;
  /** Zastávka plavby: u tohoto ostrova se ukáže dominanta, počasí i kompas najednou. */
  stopIsland: string | null;
};

export function LensMarks({ lens, islands, shapes, upp, focusIds, stopIsland }: MarksProps) {
  return (
    <g className={`sc-marks sc-marks--${lens}`}>
      {islands.map((i) => {
        const sh = shapes.get(i.id);
        if (!sh) return null;
        const atStop = stopIsland === i.id;
        if (lens === 'mapa' && !atStop) return null;
        const on = (l: LensId) => lens === l || (atStop && (l === 'pocasi' || l === 'moc' || l === 'kompas'));
        const dim = !atStop && focusIds ? !focusIds.has(i.id) : false;
        // směr od středu ostrova: větší značka se odsune ven, aby nezakryla ostrov
        const away = (p: [number, number], by: number): [number, number] => {
          const dx = p[0] - i.x;
          const dy = p[1] - i.y;
          const d = Math.hypot(dx, dy) || 1;
          return [p[0] + (dx / d) * by, p[1] + (dy / d) * by];
        };
        const parts: ReactNode[] = [];
        if (on('vody')) {
          parts.push(
            <g key="vody" className={`sc-vody sc-vody--${i.moral}`}>
              {sh.waters.map((d, k) => (
                <path key={k} d={d} />
              ))}
            </g>,
          );
        }
        if (on('tajemstvi') && sh.fog && i.fog) {
          const mark = Math.max(sh.fog.markSize, 12 * upp);
          parts.push(
            <g key="tajemstvi" className={`sc-fog sc-fog--${i.fog.holder ?? 'none'}`}>
              <ellipse cx={sh.fog.cx} cy={sh.fog.cy} rx={sh.fog.rx} ry={sh.fog.ry} className="sc-fog__veil" />
              {sh.fog.alts.map((d, k) => (
                <path key={k} d={d} className="sc-fog__alt" />
              ))}
              <path d={sh.fog.shore} className="sc-fog__shore" />
              {i.mystery ? <MysteryGlyph kind={i.mystery.id as MysteryKind} x={sh.fog.mark[0]} y={sh.fog.mark[1]} size={mark} /> : null}
              {i.fog.holder === 'zamceno-tvurci' ? <Seal x={sh.fog.cx} y={sh.fog.cy} size={Math.max(4.6, sh.fog.markSize * 0.62, 8 * upp)} /> : null}
              {i.fog.holder === 'ceka-na-pokracovani' ? <SurveyFlag x={sh.fog.end[0]} y={sh.fog.end[1]} size={Math.max(6, sh.fog.markSize * 0.95, 11 * upp)} /> : null}
            </g>,
          );
        }
        if (on('moc') && i.landmark) {
          parts.push(<LandmarkGlyph key="moc" kind={i.landmark} x={sh.crest[0]} y={sh.crest[1]} size={Math.max(sh.crestSize * 1.7, 22 * upp)} />);
        }
        if (on('pocasi') && i.climate) {
          const base = Math.max(15, sh.crestSize * 1.55);
          const size = Math.max(base, 27 * upp);
          const [x, y] = away(sh.sky, (size - base) * 0.5);
          parts.push(<ClimateGlyph key="pocasi" kind={i.climate} x={x} y={y} size={size} />);
        }
        if (on('kompas')) {
          const size = Math.max(13, 18 * upp);
          const [x, y] = away(sh.compass, (size - 13) * 0.75);
          parts.push(<Compass key="kompas" x={x} y={y} size={size} deviation={i.deviation} level={i.real} />);
        }
        if (!parts.length) return null;
        return (
          <g key={i.id} className={`sc-mark${dim ? ' is-dim' : ''}${atStop ? ' is-stop' : ''}`}>
            {parts}
          </g>
        );
      })}
    </g>
  );
}

/* ---------- legenda vpravo dole: hodnoty pohledu s počty, klik = filtr ---------- */

export type KeyRow = { value: string; label: string; note?: string; count: number; glyph: ReactNode; style?: CSSProperties };
export type KeyGroup = { title?: string; rows: KeyRow[]; poles?: [string, string] };

const hue = (light: string, dark: string) => ({ '--hue-l': light, '--hue-d': dark }) as CSSProperties;

/** Řádky legendy pro pohled: značka, název hodnoty, počet ostrovů. */
export function lensGroups(lens: LensId, islands: LensIsland[], regions: LensRegion[], locale: Locale): KeyGroup[] {
  const count = (value: string) => islands.filter((i) => lensValues(i, lens).includes(value)).length;
  const label = (pick: (i: LensIsland) => LocalizedString | null | undefined, value: string) => {
    const hit = islands.find((i) => lensValues(i, lens).includes(value));
    const l = hit ? pick(hit) : null;
    return l ? t(l, locale) : value;
  };
  switch (lens) {
    case 'mapa':
      return [
        {
          title: locale === 'cs' ? 'Kraje · archetypy' : 'Regions · archetypes',
          rows: regions.map((r) => ({
            value: r.id,
            label: t(r.short ?? r.title, locale),
            count: r.count,
            glyph: <span className="sc-tab__dot" />,
            style: hue(r.light, r.dark),
          })),
        },
      ];
    case 'pocasi':
      return [
        {
          rows: CLIMATES.map((c) => ({
            value: c.id,
            label: t(c.label, locale),
            count: count(c.id),
            glyph: (
              <svg viewBox="-14 -14 28 28">
                <ClimateGlyph kind={c.id} x={0} y={0} size={24} />
              </svg>
            ),
          })),
        },
      ];
    case 'moc':
      return [
        {
          rows: LANDMARKS.map((l) => ({
            value: l.id,
            label: LANDMARK_SHORT[locale][l.id],
            count: count(l.id),
            glyph: (
              <svg viewBox="-12 -25 24 28">
                <LandmarkGlyph kind={l.id} x={0} y={0} size={20} />
              </svg>
            ),
          })),
        },
      ];
    case 'tajemstvi':
      return [
        {
          title: locale === 'cs' ? 'Druh tajemství' : 'Kind of mystery',
          rows: MYSTERY_KINDS.map((k) => ({
            value: k,
            label: label((i) => i.mystery?.kind, k),
            count: count(k),
            glyph: (
              <svg viewBox="-8 -8 16 16">
                <MysteryGlyph kind={k} x={0} y={0} size={13} />
              </svg>
            ),
          })),
        },
        {
          title: locale === 'cs' ? 'Kdo mezeru drží' : 'Who holds the gap',
          rows: HOLDERS.map((h) => ({
            value: h,
            label: label((i) => i.mystery?.holder, h),
            count: count(h),
            glyph:
              h === 'zamceno-tvurci' ? (
                <svg viewBox="-8 -7 16 16">
                  <Seal x={0} y={-1} size={9} />
                </svg>
              ) : h === 'ceka-na-pokracovani' ? (
                <svg viewBox="-6 -12 16 14">
                  <SurveyFlag x={0} y={0} size={11} />
                </svg>
              ) : (
                <svg viewBox="0 0 22 14">
                  <path d="M2 11C6 4 15 4 20 11" className="lg-alt" />
                  <path d="M2 11C7 6 13 2 20 11" className="lg-alt" />
                  <path d="M2 11C5 7 16 7 20 11" className="lg-myth" />
                </svg>
              ),
          })),
        },
      ];
    case 'vody':
      return [
        {
          poles: POLES.vody[locale],
          rows: WATER_WORDS.map((w, k) => ({
            value: `m${k}`,
            label: t(w, locale),
            count: count(`m${k}`),
            glyph: (
              <svg viewBox="0 0 28 16" className={`sc-vody sc-vody--${k}`}>
                <path d="M2 5.2C8 2.4 20 2.4 26 5.2" />
                <path d="M2 10.8C8 8 20 8 26 10.8" />
              </svg>
            ),
          })),
        },
      ];
    case 'kompas':
      return [
        {
          poles: POLES.kompas[locale],
          rows: COMPASS_WORDS.map((w, k) => ({
            value: `r${k}`,
            label: t(w, locale),
            count: count(`r${k}`),
            glyph: (
              <svg viewBox="-9 -10 18 19">
                <Compass x={0} y={0.5} size={14} deviation={COMPASS_DEVIATION[k]} level={k} />
              </svg>
            ),
          })),
        },
      ];
    case 'proudy':
      return [];
  }
}

type KeyProps = {
  lens: LensId;
  locale: Locale;
  groups: KeyGroup[];
  /** Zapnutý filtr (hodnota řádku), nebo null. */
  active: string | null;
  open: boolean;
  onOpen: () => void;
  onHover: (value: string | null) => void;
  onToggle: (value: string) => void;
  /** Vlastní obsah místo řádků (plavba) nebo pod nimi (značky základní mapy, výběr tématu). */
  heading?: string;
  children?: ReactNode;
};

export function LensKey({ lens, locale, groups, active, open, onOpen, onHover, onToggle, heading, children }: KeyProps) {
  const def = LENSES.find((l) => l.id === lens)!;
  const activeLabel = active ? groups.flatMap((g) => g.rows).find((r) => r.value === active)?.label : null;
  return (
    <section className={`sc-key${open ? ' is-open' : ''}`} aria-label={locale === 'cs' ? 'Legenda' : 'Legend'}>
      <button type="button" className="sc-key__head" onClick={onOpen} aria-expanded={open}>
        <span className="sc-key__title">
          {heading ?? t(def.label, locale)}
          {!open && activeLabel ? <span className="sc-key__picked"> · {activeLabel}</span> : null}
        </span>
        <svg className="sc-key__chev" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open ? (
        <div className="sc-key__body">
          {!heading && lens !== 'mapa' ? <p className="sc-key__q">{t(def.question, locale)}</p> : null}
          {groups.map((g, gi) => (
            <div key={gi} className="sc-key__group">
              {g.title ? <p className="sc-key__h">{g.title}</p> : null}
              {g.poles ? <p className="sc-key__pole">{g.poles[0]}</p> : null}
              <ul>
                {g.rows.map((r) => (
                  <li key={r.value} style={r.style}>
                    <button
                      type="button"
                      className={`sc-key__row${active === r.value ? ' is-on' : ''}${active && active !== r.value ? ' is-off' : ''}`}
                      aria-pressed={active === r.value}
                      disabled={r.count === 0}
                      onPointerEnter={(e) => (e.pointerType === 'mouse' ? onHover(r.value) : undefined)}
                      onPointerLeave={() => onHover(null)}
                      onFocus={() => onHover(r.value)}
                      onBlur={() => onHover(null)}
                      onClick={() => onToggle(r.value)}
                    >
                      <span className="sc-key__glyph" aria-hidden="true">
                        {r.glyph}
                      </span>
                      <span className="sc-key__label">{r.label}</span>
                      <span className="sc-key__count">{r.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {g.poles ? <p className="sc-key__pole">{g.poles[1]}</p> : null}
            </div>
          ))}
          {children}
        </div>
      ) : null}
    </section>
  );
}

/* ---------- okno u ostrova: odpověď pohledu ---------- */

function Scale({ value, poles }: { value: number; poles: [string, string] }) {
  return (
    <span className="sc-note__scale">
      <span>{poles[0]}</span>
      <span className="sc-note__bar" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((k) => (
          <i key={k} className={k === value ? 'is-on' : undefined} />
        ))}
      </span>
      <span>{poles[1]}</span>
    </span>
  );
}

type NoteProps = {
  lens: LensId;
  island: LensIsland;
  locale: Locale;
  /** Poloha ostrova v pixelech rámu a jeho poloměr. */
  at: { x: number; top: number; bottom: number };
  frame: { w: number; h: number };
  themes: Array<{ slug: string; label: LocalizedString }>;
  current: string | null;
  mysteryHref: string;
  onTheme: (slug: string) => void;
  onCard: () => void;
  onClose: () => void;
};

export function LensNote({ lens, island: i, locale, at, frame, themes, current, mysteryHref, onTheme, onCard, onClose }: NoteProps) {
  const cs = locale === 'cs';
  const def = LENSES.find((l) => l.id === lens)!;
  const half = 140;
  const left = Math.min(Math.max(at.x, half + 8), Math.max(half + 8, frame.w - half - 8));
  const below = at.top < 190;
  const style: CSSProperties = below
    ? { left, top: Math.min(at.bottom + 10, frame.h - 60) }
    : { left, bottom: Math.max(frame.h - at.top + 10, 8) };
  let body: ReactNode = null;
  if (lens === 'pocasi' && i.climate) {
    body = (
      <>
        <p className="sc-note__value">{t(CLIMATES.find((c) => c.id === i.climate)!.label, locale)}</p>
        <p className="sc-note__sub">
          {cs ? 'Nálada' : 'Mood'}: {t(i.mood.main, locale)}
          {i.mood.second ? ` · ${t(i.mood.second, locale)}` : ''}
        </p>
      </>
    );
  } else if (lens === 'moc') {
    body = (
      <>
        <p className="sc-note__value">{t(i.power, locale)}</p>
        {i.landmark ? (
          <p className="sc-note__sub">
            {cs ? 'Dominanta' : 'Landmark'}: {t(LANDMARKS.find((l) => l.id === i.landmark)!.label, locale)}
          </p>
        ) : null}
      </>
    );
  } else if (lens === 'tajemstvi' && i.mystery) {
    body = (
      <>
        <p className="sc-note__quote">{t(i.mystery.question, locale)}</p>
        {i.mystery.kind && i.mystery.holder ? (
          <p className="sc-note__sub">
            {t(i.mystery.kind, locale)} · {t(i.mystery.holder, locale).toLocaleLowerCase(locale)}
          </p>
        ) : null}
        <a className="sc-note__link" href={mysteryHref}>
          {cs ? 'Hlavní tajemství' : 'Ultimate mystery'} →
        </a>
      </>
    );
  } else if (lens === 'vody') {
    body = (
      <>
        <p className="sc-note__value">{t(WATER_WORDS[i.moral], locale)}</p>
        <p className="sc-note__sub">{cs ? 'Morálka' : 'Morality'}</p>
        <Scale value={i.moral} poles={POLES.vody[locale]} />
      </>
    );
  } else if (lens === 'kompas') {
    body = (
      <>
        <p className="sc-note__value">{cs ? 'Střelka' : 'The needle'} {t(COMPASS_WORDS[i.real], locale)}</p>
        <p className="sc-note__sub">{cs ? 'Realita' : 'Reality'}</p>
        <Scale value={i.real} poles={POLES.kompas[locale]} />
      </>
    );
  } else if (lens === 'proudy') {
    const own = themes.filter((th) => i.themes.includes(th.slug));
    body = (
      <ul className="sc-note__themes">
        {own.map((th) => (
          <li key={th.slug}>
            <button type="button" className={current === th.slug ? 'is-on' : undefined} onClick={() => onTheme(th.slug)}>
              {t(th.label, locale)}
            </button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <aside className={`sc-note${below ? ' is-below' : ''}`} style={style} aria-live="polite">
      <button type="button" className="sc-note__close" onClick={onClose} aria-label={cs ? 'Zavřít' : 'Close'}>
        ×
      </button>
      <p className="sc-note__kicker">{t(def.label, locale)}</p>
      <h2 className="sc-note__title">{t(i.title, locale)}</h2>
      {body}
      <button type="button" className="sc-note__card" onClick={onCard}>
        {cs ? 'Karta světa' : 'World card'} <span aria-hidden="true">→</span>
      </button>
    </aside>
  );
}

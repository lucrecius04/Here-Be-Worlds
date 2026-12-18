import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { useRoving } from '../../lib/use-roving';
import type { DeepBand, DeepMark } from '../../lib/world-visuals';

/** Kolik šířky pásu patří měřitelné stupnici (vpravo, hladina na pravém okraji); vlevo za mezerou mýtický čas. */
const MEASURED = 86;
const MYTH_TO = 10;

type Props = {
  band: DeepBand;
  /** Historická hloubka ze šesti údajů (pás na ni navazuje). */
  depth?: string;
  worldId: string;
  base: string;
  /** Otevře kroniku nebo Faktografii na kotvě (vrak z Moře světů). */
  onOpen?: (view: 'chronicle' | 'appendices', anchor: string) => void;
};

/**
 * Pás Hlubiny světa (dávka B, 2026-12-05): sloupec světa z Hlubiny času položený vodorovně, vlevo hladina
 * (přítomnost světa), doprava do hloubky na společné logaritmické stupnici. Bledé dějiny, plné období her
 * s ryskami dílů, tušové zlomy fundamentálních událostí, šrafovaný odhad, mýtický čas za mezerou.
 * Najetí na značku ukáže událost; u fundamentální události výňatek z kroniky a odkaz na místo v kronice.
 */
export default function DeepBandView({ band, depth, worldId, base, onOpen }: Props) {
  const locale = useLocale();
  const [open, setOpen] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  // hra pod kurzorem v řádku her: její ryska na pásu se rozsvítí (dávka I)
  const [litGame, setLitGame] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);
  // značky pásu jsou jedna zastávka tabulátoru, mezi událostmi se chodí šipkami (audit Astra K-12)
  useRoving(ref, '.wd__hit');
  // zavření popisku s malým zpožděním, aby šlo myší přejet z pásu na popisek (odkaz do kroniky)
  const timer = useRef<number | null>(null);
  const show = (key: string) => {
    if (timer.current) window.clearTimeout(timer.current);
    setOpen(key);
  };
  const hide = () => {
    if (pinned) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(null), 220);
  };
  /* čas plyne zleva doprava jako na naší časové ose v Hlubině času: hluboká minulost vlevo, přítomnost vpravo */
  const pos = (x: number) => 100 - x * MEASURED;
  const at = (x: number) => `${pos(x).toFixed(2)}%`;
  const span = (x: number) => `${(x * MEASURED).toFixed(2)}%`;

  useEffect(() => {
    if (!pinned) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setPinned(false);
        setOpen(null);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false);
        setOpen(null);
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', key);
    };
  }, [pinned]);

  const facts: Array<{ label: string; value: string }> = [
    depth ? { label: uiT('card.historicalDepth', locale), value: depth } : null,
    band.memory ? { label: uiT('world.memory', locale), value: t(band.memory, locale) } : null,
    band.playedSpan ? { label: uiT('world.deepPlayedLabel', locale), value: t(band.playedSpan, locale) } : null,
    // jak velký kus dějin hraješ (2026-12-10, stejně jako oddíl na stránce Hlubina času)
    band.share ? { label: uiT('world.deepShareLabel', locale), value: uiT(`deepTime.shareShort${band.share}`, locale) } : null,
  ].filter((f): f is { label: string; value: string } => Boolean(f));
  const marks = [band.myth.length ? 'myth' : null, band.cycle ? 'cycle' : null].filter(Boolean) as Array<'myth' | 'cycle'>;

  const mythStep = band.myth.length ? (MYTH_TO - 2) / band.myth.length : 0;
  const markKey = (m: DeepMark, i: number) => `${m.when}-${i}`;
  // bod pro najetí leží vždy na své značce: u odhadu uprostřed, kde je ryska dílu i prasklina (majitel 2026-12-06)
  const all: Array<{ m: DeepMark; key: string; left: number }> = [
    ...band.marks.map((m, i) => ({ m, key: markKey(m, i), left: pos(m.x2 !== undefined ? (m.x + m.x2) / 2 : m.x) })),
    ...band.myth.map((m, i) => ({ m, key: `myth-${markKey(m, i)}`, left: 1 + mythStep * (i + 0.5) })),
  ];
  const current = all.find((a) => a.key === open) ?? null;
  const [breakLo, breakHi] = band.breakAt ? [Math.min(...band.breakAt), Math.max(...band.breakAt)] : [2, 2];
  const inBreak = (m: DeepMark) => {
    const x = m.x2 !== undefined ? (m.x + m.x2) / 2 : m.x;
    return x > breakLo && x < breakHi;
  };

  return (
    <section className="wd" id="hlubina-sveta" aria-labelledby="wd-title" ref={ref}>
      <div className="wd__head">
        <h2 id="wd-title" className="wd__kicker">
          {uiT('world.deepKicker', locale)}
        </h2>
        <a className="wd__open" href={`${base}/hlubina-casu/?svet=${worldId}`}>
          {uiT('world.deepOpen', locale)}
        </a>
      </div>
      <dl className="wd__facts">
        {facts.map((f) => (
          <div key={f.label} className="wd__fact">
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
        {marks.map((m) => (
          <div key={m} className="wd__fact is-mark" title={m === 'cycle' ? band.cycle ?? undefined : undefined}>
            <dt>
              {m === 'myth' ? <span className="wd__mythmark" aria-hidden="true" /> : <span className="wd__cyclemark" aria-hidden="true">↻</span>}
            </dt>
            <dd>{uiT(m === 'myth' ? 'world.deepMythLabel' : 'world.deepCycleLabel', locale)}</dd>
          </div>
        ))}
      </dl>

      <div className="wd__band" style={{ '--measured': `${MEASURED}%` } as CSSProperties}>
        {/* dějiny před hrou, nejhlubší odhad se ztrácí do ztracena */}
        {band.deepest > 0 ? (
          <span
            className={`wd__history${band.fadeFrom !== null ? ' is-fading' : ''}`}
            style={{ width: span(band.deepest), '--fade': band.fadeFrom !== null ? `${((band.fadeFrom / band.deepest) * 100).toFixed(1)}%` : '100%' } as CSSProperties}
          />
        ) : null}
        {band.marks
          .filter((m) => m.x2 !== undefined)
          .map((m, i) => (
            <span key={`est-${i}`} className="wd__estimate" style={{ left: at(m.x), width: span(m.x - m.x2!) }} />
          ))}
        <span className="wd__played" style={{ width: span(Math.max(band.played, 0.006)) }} />
        {/* díl v přítomnosti nese kosočtverec, zuby by ho zakryly (jako v Hlubině času) */}
        {band.parts
          .filter((x) => x > 0)
          .map((x) => (
            <span key={x} className="wd__part" style={{ left: at(x) }} />
          ))}
        {band.marks
          // každá událost, na kterou jde najet, má na pásu značku (majitel 2026-12-05: žádný bod bez rysky):
          // fundamentální událost tušový zlom, ostatní prasklina, i uvnitř období her (Elder Scrolls: Tiber Septim před 634 lety);
          // hry nesou rysky dílů (band.parts)
          .filter((m) => m.kind !== 'game' && !inBreak(m))
          .map((m, i) => (
            <span
              key={`m-${i}`}
              className={m.kind === 'catastrophe' ? 'wd__fault' : `wd__crack${m.x <= band.played ? ' is-played' : ''}`}
              style={{ left: at(m.x2 !== undefined ? (m.x + m.x2) / 2 : m.x) }}
            />
          ))}
        {/* zlom stupnice: 100 000 let – milion */}
        {band.breakAt ? (
          <span className="wd__break" style={{ left: at(band.breakAt[1]), width: span(band.breakAt[1] - band.breakAt[0]) }} aria-hidden="true">
            <svg viewBox="0 0 10 40" preserveAspectRatio="none">
              {/* papír zlomu je vykousnutý podle klikatých linek (2026-12-06, majitel), tón kanálu sahá až k nim */}
              <polygon points="2,0 4,5 1,10 4,15 1,20 4,25 1,30 4,35 2,40 8,40 10,35 7,30 10,25 7,20 10,15 7,10 10,5 8,0" />
              <polyline points="2,0 4,5 1,10 4,15 1,20 4,25 1,30 4,35 2,40" />
              <polyline points="8,0 10,5 7,10 10,15 7,20 10,25 7,30 10,35 8,40" />
            </svg>
          </span>
        ) : null}
        {/* oříznutá stupnice (dávka I): vlevo úzký zlom, hlouběji by stupnice pokračovala až k miliardě let */}
        {band.cropped ? (
          <span className="wd__break wd__break--crop" style={{ left: at(1) }} title={t(band.cropped, locale)} aria-hidden="true">
            <svg viewBox="0 0 10 40" preserveAspectRatio="none">
              <polygon points="2,0 4,5 1,10 4,15 1,20 4,25 1,30 4,35 2,40 8,40 10,35 7,30 10,25 7,20 10,15 7,10 10,5 8,0" />
              <polyline points="2,0 4,5 1,10 4,15 1,20 4,25 1,30 4,35 2,40" />
              <polyline points="8,0 10,5 7,10 10,15 7,20 10,25 7,30 10,35 8,40" />
            </svg>
          </span>
        ) : null}
        {litGame !== null && band.games[litGame]?.x !== null ? (
          <span className="wd__part is-lit" style={{ left: at(band.games[litGame].x as number) }} aria-hidden="true" />
        ) : null}
        {/* události ve zlomu stupnice se kreslí přes papír zlomu jako na stránce Hlubina času (Halo, Outer Wilds):
            fundamentální událost tušovou spárou, jiné linkou v barvě archetypu */}
        {band.marks
          .filter((m) => m.kind !== 'game' && inBreak(m))
          .map((m, i) => (
            <span
              key={`b-${i}`}
              className={m.kind === 'catastrophe' ? 'wd__fault is-break' : 'wd__crack is-break'}
              style={{ left: at(m.x2 !== undefined ? (m.x + m.x2) / 2 : m.x) }}
            />
          ))}
        {/* přítomnost světa */}
        <span className="wd__present" title={band.present} aria-hidden="true" />
        {/* mýtický čas: podklad pásma jako v Hlubině času (tón pásu), aby bylo vidět, kde mýtus leží (2026-12-09) */}
        {band.myth.length ? <span className="wd__mythband" style={{ width: `${MYTH_TO}%` }} aria-hidden="true" /> : null}
        {/* mýtický čas: nit jen mezi kroužky, od posledního už nic nevede (je to počátek světa) */}
        {band.myth.length > 1 ? (
          <span className="wd__myth" style={{ left: `${1 + mythStep * 0.5}%`, width: `${mythStep * (band.myth.length - 1)}%` }} />
        ) : null}

        {/* body pro najetí a klepnutí */}
        {all.map(({ m, key, left }) => (
          <button
            key={key}
            type="button"
            className={`wd__hit${key.startsWith('myth-') ? ' is-myth' : ''}${m.kind === 'catastrophe' || m.kind === 'origin' ? ' is-deep' : ''}${open === key ? ' is-open' : ''}`}
            style={{ left: `${left.toFixed(2)}%` }}
            aria-label={`${m.when}: ${m.text}`}
            onMouseEnter={() => !pinned && show(key)}
            onMouseLeave={hide}
            onFocus={() => setOpen(key)}
            onClick={() => {
              // druhé klepnutí na tutéž značku popisek zavře (2026-12-09, majitel nevěděl, jak ho zrušit)
              if (pinned && open === key) {
                setPinned(false);
                setOpen(null);
                return;
              }
              setOpen(key);
              setPinned(true);
            }}
          />
        ))}
      </div>

      {/* pravítko: základní linka měřitelné stupnice s ryskami po řádech (popsané delší) */}
      <div className="wd__ruler" style={{ marginLeft: `${(100 - MEASURED).toFixed(2)}%` }} aria-hidden="true">
        {band.ticks.map((tick) => (
          <span key={`M${tick.x}`} className="is-major" style={{ left: `${((1 - tick.x) * 100).toFixed(2)}%` }} />
        ))}
        {(band.minor ?? []).map((x) => (
          <span key={`m${x}`} style={{ left: `${((1 - x) * 100).toFixed(2)}%` }} />
        ))}
        <span className="is-now" style={{ left: '100%' }} />
      </div>
      <div className={`wd__scale${band.cropped ? ' is-cropped' : ''}`} aria-hidden="true">
        {band.ticks.map((tick) => (
          <span key={tick.x} className={tick.phone ? undefined : 'is-phone-hidden'} style={{ left: at(tick.x) }}>
            {t(tick.label, locale)}
            {/* u světů s naším letopočtem i rok, ve kterém ryska leží (2026-12-09, majitel) */}
            {tick.year !== undefined ? <em className="wd__scale-year">{formatYear(tick.year, locale)}</em> : null}
          </span>
        ))}
        {band.myth.length ? <span className="wd__scale-myth">{uiT('world.deepMyth', locale)}</span> : null}
        <span className="wd__scale-now">
          {uiT('world.deepNow', locale)}
          {band.presentYear !== null ? <em className="wd__scale-year">{formatYear(band.presentYear, locale)}</em> : null}
        </span>
      </div>

      {/* hry kánonu v pořadí kroniky s rokem děje; najetí rozsvítí rysku dílu na pásu (dávka I, 2026-12-09) */}
      {band.games.length ? (
        <p className="wd__games">
          <span className="wd__games-label">{uiT('world.deepGames', locale)}</span>
          {band.games.map((g, i) => (
            <span key={g.name}>
              <span
                className={`wd__game${g.x !== null ? ' is-dated' : ''}${litGame === i ? ' is-lit' : ''}`}
                onMouseEnter={() => g.x !== null && setLitGame(i)}
                onMouseLeave={() => setLitGame(null)}
              >
                {g.name}
                {g.when ? <span className="wd__game-when"> {g.when}</span> : null}
              </span>
              {i < band.games.length - 1 ? ', ' : ''}
            </span>
          ))}
        </p>
      ) : null}

      {current ? (
        <div
          className={`wd__tip${current.left > 62 ? ' is-right' : ''}`}
          style={{ left: `${current.left.toFixed(2)}%` }}
          role="status"
          onMouseEnter={() => show(current.key)}
          onMouseLeave={hide}
        >
          {pinned ? (
            <button
              type="button"
              className="wd__tip-close"
              aria-label={uiT('world.deepClose', locale)}
              onClick={() => {
                setPinned(false);
                setOpen(null);
              }}
            >
              ×
            </button>
          ) : null}
          <p className="wd__tip-age">
            {t(current.m.age, locale)}
            {/* když nadpis nese jméno vraku, datum z kroniky (u našeho letopočtu rok) stojí u stáří */}
            {current.m.wreck?.title && current.m.when ? <span className="wd__tip-date"> · {current.m.when}</span> : null}
            {current.m.year ? <span className="wd__tip-date"> · {current.m.year}</span> : null}
          </p>
          <p className="wd__tip-when">{current.m.wreck?.title ?? current.m.when}</p>
          <p className="wd__tip-text">{current.m.wreck?.excerpt || current.m.text}</p>
          {current.m.wreck && onOpen ? (
            <button
              type="button"
              className="wd__tip-go"
              onClick={() => onOpen(current.m.wreck!.view, current.m.wreck!.anchor)}
            >
              {uiT(current.m.wreck.view === 'appendices' ? 'world.deepToTimeline' : 'world.deepToChronicle', locale)}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** Rok našeho letopočtu na stupnici: 2067, u roků před naším letopočtem „8 001 př. n. l.“ */
function formatYear(year: number, locale: string): string {
  if (year > 0) return String(year);
  const bc = (1 - year).toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB').replace(/\u00a0/g, ' ');
  return locale === 'cs' ? `${bc} př. n. l.` : `${bc} BC`;
}

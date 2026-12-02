/**
 * Postupné odkrývání na Moři světů (2026-11-29, bod 3 z nápadů na Moře; mechanika v src/lib/reveal.ts).
 *
 * - **Ostrov, který právě mapujeme**: příští svět, který se má odkrýt, leží na svém místě jako tečkovaný obrys
 *   v mlze, bez jména a bez barvy. Po pobřeží obchází pero kartografa (plátno), mlha se pomalu převaluje.
 *   Nad obrysem štítek „PRÁVĚ MAPUJEME“ a datum. Klepnutí otevře malé okno s datem a krajem.
 * - **Nově zmapováno**: ostrov odkrytý v posledních dnech má u pobřeží zlatou bóji se štítkem; při první návštěvě
 *   po odkrytí se vynoří z mlhy (ostrov se rozsvítí po krocích ve vrstvě SVG, mlhu nad ním rozhání plátno).
 *
 * Plynulý pohyb patří do plátna (docs/mapa-pohledy-a-grafika.md, B13); ve vrstvách SVG jen kresba a animace po krocích.
 */
import { useEffect, useRef, type CSSProperties, type MutableRefObject } from 'react';
import type { FxFrame } from './fx/engine';
import { cssColor } from './Beacon';
import { withBase } from '../../lib/base-url';
import type { Locale } from '../../lib/i18n';

export type ChartingIsle = {
  x: number;
  y: number;
  r: number;
  arch: boolean;
  /** Pobřeží budoucího ostrova (tvar ze semínka id, takže sedí na pozdější ostrov). */
  coast: string;
  /** Nejnižší bod obrysu (pod ním štítek). */
  foot: number;
  /** Kraj (archetyp). */
  region: string;
  /** Den odkrytí YYYY-MM-DD. */
  date: string;
  /** Jen náhled (?navrh): id světa, který se kvůli náhledu z mapy schová. */
  id?: string;
};

export type Emerging = { x: number; y: number; r: number; arch: boolean };

type RGB = [number, number, number];
const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Jak dlouho se nově zmapovaný ostrov vynořuje (stejné číslo drží animace v sea-chart.css). */
export const EMERGE_MS = 3600;
/** Jedna obchůzka pera kolem pobřeží. */
const TRACE_MS = 18000;

/** Datum odkrytí slovy: „6. prosince“, s dnem v týdnu, když je do týdne. */
export function revealDate(date: string, locale: Locale, today = new Date()): string {
  const at = new Date(`${date}T12:00:00`);
  const days = Math.round((at.getTime() - new Date(today.toDateString() + ' 12:00').getTime()) / 86400000);
  const lang = locale === 'cs' ? 'cs' : 'en-GB';
  if (days <= 0) return locale === 'cs' ? 'dnes' : 'today';
  if (days === 1) return locale === 'cs' ? 'zítra' : 'tomorrow';
  const opts: Intl.DateTimeFormatOptions = days < 7 ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long' };
  const text = new Intl.DateTimeFormat(lang, opts).format(at);
  // „v sobotu 6. prosince“: den v týdnu ve čtvrtém pádě
  if (locale === 'cs' && days < 7) {
    const acc: Record<string, string> = { pondělí: 'v pondělí', úterý: 'v úterý', středa: 've středu', čtvrtek: 've čtvrtek', pátek: 'v pátek', sobota: 'v sobotu', neděle: 'v neděli' };
    const [wd, ...rest] = text.replace(',', '').split(' ');
    return `${acc[wd] ?? wd} ${rest.join(' ')}`;
  }
  return text;
}

/** Body po pobřeží v rovnoměrném kroku (pro pero kartografa): přes SVG cestu mimo stránku. */
function sampleCoast(d: string): Array<[number, number]> {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  el.setAttribute('d', d);
  const len = el.getTotalLength();
  const step = 1.6;
  const out: Array<[number, number]> = [];
  for (let at = 0; at < len; at += step) {
    const p = el.getPointAtLength(at);
    out.push([p.x, p.y]);
  }
  return out;
}

/* ---------- vrchní vrstva SVG: obrys, praporek a štítek ---------- */

export function ChartingMark({ isle, upp, label, date }: { isle: ChartingIsle; upp: number; label: string; date: string }) {
  const fs = 9.5 * upp;
  const y = isle.foot + 13 * upp;
  return (
    <g className="sc-charting" aria-hidden="true">
      <path d={isle.coast} className="sc-charting__coast" />
      <text className="sc-charting__label" x={isle.x} y={y} textAnchor="middle" style={{ fontSize: fs, strokeWidth: 3 * upp }}>
        {label}
      </text>
      <text className="sc-charting__date" x={isle.x} y={y + fs * 1.4} textAnchor="middle" style={{ fontSize: fs * 0.95, strokeWidth: 3 * upp }}>
        {date}
      </text>
    </g>
  );
}

/** Bóje „Nově zmapováno“: rytý kužel se zlatým pruhem a hvězdičkou na vrcholu, pod ní hladina. */
export function BuoyGlyph({ x, y, size, label }: { x: number; y: number; size: number; label?: string }) {
  const k = size / 12;
  return (
    <>
      <g className="sc-buoy" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(3)})`} aria-hidden="true">
        <path className="sc-buoy__sea" d="M-7 1.2q1.75-1.2 3.5 0t3.5 0t3.5 0t3.5 0M-4.4 3.2q1.1-.8 2.2 0t2.2 0t2.2 0t2.2 0" />
        <g className="sc-buoy__bob">
          <path className="sc-buoy__body" d="M-3.4 .4L-1.6-6.4H1.6L3.4 .4Z" />
          <path className="sc-buoy__band" d="M-2.75-1.9L-2.25-3.9H2.25L2.75-1.9Z" />
          <path className="sc-buoy__line" d="M0-6.4V-8.6" />
          {/* světlo bóje bliká jako skutečná světelná bóje: dva záblesky a pauza (Fl(2) 6 s) */}
          <g className="sc-buoy__flash">
            <circle cx="0" cy="-9.8" r="6.5" className="sc-buoy__halo" />
            <circle cx="0" cy="-9.8" r="3.4" className="sc-buoy__core" />
          </g>
          <path className="sc-buoy__star" d="M0-12.2L.55-10.4L2.3-9.8L.55-9.2L0-7.4L-.55-9.2L-2.3-9.8L-.55-10.4Z" />
        </g>
      </g>
      {/* štítek mimo zvětšenou skupinu (viz LighthouseGlyph) */}
      {label ? (
        <text className="sc-buoy__label" x={x} y={y - 14.6 * k} textAnchor="middle" style={{ fontSize: 4.2 * k, strokeWidth: 0.9 * k }}>
          {label}
        </text>
      ) : null}
    </>
  );
}

/* ---------- plátno: mlha nad mapovaným ostrovem, pero kartografa a mlha, která se zvedá ---------- */

type FogProps = {
  charting: ChartingIsle | null;
  emerging: Emerging[];
  /** Kdy (performance.now) se nově zmapované ostrovy začnou vynořovat; 0 = zatím ne (mlha leží). */
  emergeFrom: number;
  frame: MutableRefObject<FxFrame>;
};

export function ChartingFog({ charting, emerging, emergeFrom, frame }: FogProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const props = useRef({ charting, emerging, emergeFrom });
  props.current = { charting, emerging, emergeFrom };
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const root = canvas.closest('.sc-page') ?? document.body;
    let paper = cssColor(root, '--sc-chart');
    let ink = cssColor(root, '--sc-ink');
    let raf = 0;
    let onScreen = true;
    let last = '';
    let trace: { d: string; pts: Array<[number, number]> } | null = null;
    const still = reducedMotion();
    const themeWatch = new MutationObserver(() => {
      paper = cssColor(root, '--sc-chart');
      ink = cssColor(root, '--sc-ink');
      last = '';
      kick();
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    /** Měkký chomáč mlhy (souřadnice mapy); `c` = barva (papír zakrývá, tuš dává mlze tělo). */
    const puff = (x: number, y: number, r: number, a: number, c: RGB = paper) => {
      if (a <= 0.004 || r <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(c, a));
      g.addColorStop(0.55, rgba(c, a * 0.62));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    /** Vrátí true, dokud je co hýbat (mlha mapovaného ostrova nebo vynořování). */
    const draw = (now: number): boolean => {
      const f = frame.current;
      if (f.width < 10) return true;
      const { charting: c, emerging: em, emergeFrom: ef } = props.current;
      const rising = em.length > 0 && (ef === 0 || now - ef < EMERGE_MS);
      const key = `${f.x.toFixed(2)},${f.y.toFixed(2)},${f.w.toFixed(3)},${f.width}x${f.height},${c ? c.x : '-'},${em.length},${ef}`;
      if ((still || (!c && !rising)) && key === last) return Boolean(c) || rising;
      last = key;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(f.width * dpr);
      const H = Math.round(f.height * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const u = f.w / f.width; // jednotek mapy na pixel
      ctx.setTransform(dpr / u, 0, 0, dpr / u, (-f.x * dpr) / u, (-f.y * dpr) / u);

      if (c) {
        const R = c.arch ? c.r * 1.35 : c.r;
        const t = still ? 0 : now;
        // mlha má tělo: jemný šedý opar z tuše, přes něj chomáče papíru, které pomalu krouží a dýchají,
        // takže se opar trhá a pobřeží v něm místy mizí
        for (let i = 0; i < 5; i += 1) {
          const ang = (i / 5) * Math.PI * 2 + t * 0.00002 + 1.3;
          puff(c.x + Math.cos(ang) * R * 0.5, c.y + Math.sin(ang) * R * 0.4, Math.max(R * 1.5, 34), 0.07, ink);
        }
        for (let i = 0; i < 8; i += 1) {
          const dir = i % 2 ? 1 : -1;
          const ang = (i / 8) * Math.PI * 2 + dir * t * 0.000045 + i * 0.7;
          const dist = R * (0.25 + 0.55 * (((i * 37) % 10) / 10));
          const breathe = 1 + 0.12 * Math.sin(t * 0.0006 + i * 1.9);
          puff(c.x + Math.cos(ang) * dist, c.y + Math.sin(ang) * dist * 0.8, R * (0.62 + 0.08 * (i % 3)) * breathe, 0.5);
        }
        // pero kartografa: obchází břeh a za sebou kreslí tečky, které se pak ztrácejí v mlze;
        // na hrotu krátký plný tah a kapka inkoustu (majitel 2026-11-29: aby bylo vidět, že se mapuje)
        if (!still) {
          if (!trace || trace.d !== c.coast) trace = { d: c.coast, pts: sampleCoast(c.coast) };
          const pts = trace.pts;
          const n = pts.length;
          if (n > 4) {
            // hrot jede plynule (mezi body se dopočítá), tečky leží na pevných místech břehu: pero je klade
            // a ony zůstávají, jen se postupně ztrácejí v mlze
            const pos = ((now % TRACE_MS) / TRACE_MS) * n;
            const head = Math.floor(pos);
            const frac = pos - head;
            const at = (idx: number) => pts[((idx % n) + n) % n];
            const hp0 = at(head);
            const hp1 = at(head + 1);
            const hx = hp0[0] + (hp1[0] - hp0[0]) * frac;
            const hy = hp0[1] + (hp1[1] - hp0[1]) * frac;
            const tail = Math.floor(n * 0.62);
            ctx.fillStyle = rgba(ink, 1);
            for (let k = 0; k < tail; k += 1) {
              const idx = head - k;
              if ((((idx % n) + n) % n) % 3 !== 0) continue;
              const p = at(idx);
              // čerstvé tečky naskočí plynule, staré pomalu blednou
              const age = (k + frac) / tail;
              const fresh = Math.min(1, (k + frac) / 2.5);
              ctx.globalAlpha = 0.85 * fresh * (1 - age) ** 1.5;
              ctx.beginPath();
              ctx.arc(p[0], p[1], 1.25 * u, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
            // plný tah těsně za hrotem, končí přesně na hrotu
            ctx.strokeStyle = rgba(ink, 0.88);
            ctx.lineWidth = 2 * u;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            let prev: [number, number] = [hx, hy];
            for (let k = 0; k <= 12; k += 1) {
              const p = at(head - k);
              if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 6) break;
              ctx.lineTo(p[0], p[1]);
              prev = p;
            }
            ctx.stroke();
            ctx.fillStyle = rgba(ink, 1);
            ctx.beginPath();
            ctx.arc(hx, hy, 2.5 * u, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // nově zmapované ostrovy: mlha leží, dokud vynoření nezačne, pak se rozestoupí a rozplyne
      if (em.length) {
        const k = ef === 0 ? 0 : Math.min(1, (now - ef) / EMERGE_MS);
        const fade = 1 - k * k * (3 - 2 * k);
        for (const e of em) {
          const R = (e.arch ? e.r * 1.35 : e.r) + 14;
          // šedý opar z tuše, aby bylo vidět, že se zvedá mlha (ne že ostrov jen bledne)
          for (let i = 0; i < 4; i += 1) {
            const ang = (i / 4) * Math.PI * 2 + 0.9;
            const dist = R * (0.35 + k * 0.8);
            puff(e.x + Math.cos(ang) * dist, e.y + Math.sin(ang) * dist * 0.8, R * 1.1, 0.08 * fade, ink);
          }
          puff(e.x, e.y, R * 1.15, 0.92 * fade);
          for (let i = 0; i < 6; i += 1) {
            const ang = (i / 6) * Math.PI * 2 + 0.4;
            const dist = R * (0.45 + k * 0.9);
            puff(e.x + Math.cos(ang) * dist, e.y + Math.sin(ang) * dist * 0.8, R * 0.7, 0.8 * fade);
          }
        }
      }
      return Boolean(c) || rising;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      // při omezeném pohybu smyčka běží dál, ale kreslí jen po posunu mapy (klíč v draw)
      if (draw(now)) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
    };
    kickRef.current = kick;
    const io = new IntersectionObserver((e) => {
      onScreen = e.some((x) => x.isIntersecting);
      kick();
    });
    io.observe(canvas);
    const onVisible = () => kick();
    document.addEventListener('visibilitychange', onVisible);
    kick();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      themeWatch.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [frame]);

  // nový stav (posun mapy, začátek vynoření): rozběhnout smyčku znovu
  useEffect(() => {
    kickRef.current();
  });

  return <canvas ref={ref} className="sc-fx sc-charting-fog" aria-hidden="true" />;
}

/* ---------- okno po klepnutí na mapovaný ostrov ---------- */

type NoteProps = {
  isle: ChartingIsle;
  regionTitle: string;
  hue: CSSProperties;
  locale: Locale;
  base: string;
  /** Kde okno ukazuje (px v rámu). */
  at: { x: number; y: number };
  frame: { w: number; h: number };
  onClose: () => void;
};

export function ChartingNote({ isle, regionTitle, hue, locale, base, at, frame, onClose }: NoteProps) {
  const cs = locale === 'cs';
  const narrow = frame.w < 560;
  const half = Math.min(150, (frame.w - 16) / 2);
  const left = narrow ? frame.w / 2 : Math.min(Math.max(at.x, half + 8), Math.max(half + 8, frame.w - half - 8));
  const below = at.y < frame.h * 0.5;
  const style: CSSProperties = narrow
    ? below
      ? { left, bottom: 8, width: frame.w - 16 }
      : { left, top: 8, width: frame.w - 16 }
    : below
      ? { left, top: Math.min(at.y + 22, frame.h - 80) }
      : { left, bottom: Math.max(frame.h - at.y + 22, 8) };
  const when = revealDate(isle.date, locale);
  return (
    <aside className={`sc-note sc-cnote${below ? ' is-below' : ''}${narrow ? ' is-sheet' : ''}`} style={{ ...style, ...hue }} aria-live="polite">
      <button type="button" className="sc-note__close" onClick={onClose} aria-label={cs ? 'Zavřít' : 'Close'}>
        ×
      </button>
      <p className="sc-note__kicker">{cs ? 'Právě mapujeme' : 'Being charted'}</p>
      <h2 className="sc-note__title">{cs ? 'Ostrov v mlze' : 'An island in the fog'}</h2>
      <p className="sc-wnote__text">
        {cs
          ? `Kartografové tu dokreslují pobřeží dalšího světa. Leží v kraji ${regionTitle} a z mlhy se vynoří ${when}.`
          : `The cartographers are still drawing the coast of the next world. It lies in the ${regionTitle} region and will rise from the fog ${when === 'today' || when === 'tomorrow' ? when : `on ${when}`}.`}
      </p>
      <div className="sc-wnote__links">
        <a href={withBase(base, '/rss.xml')}>{cs ? 'Novinky (RSS)' : 'News (RSS)'} →</a>
      </div>
    </aside>
  );
}

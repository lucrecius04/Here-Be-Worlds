/**
 * Maják Světa dne a úvodní vynoření mapy (2026-11-29).
 *
 * Maják stojí na skalce u ostrova, který je dnes Světem dne (stejný výpočet jako na titulní straně,
 * `featuredWorldIndex`). Věž je rytá kresba ve vrchní vrstvě SVG; světlo kreslí vlastní plátno, protože
 * plynulý pohyb patří do plátna (docs/mapa-pohledy-a-grafika.md, B13): dva protilehlé paprsky se pomalu
 * otáčejí, v každém několik rytých paprsků s čárkami, které běží od lucerny ven, a ostrovy, přes které paprsek
 * přejde, se na chvíli rozzáří.
 *
 * Vynoření: při první návštěvě v relaci leží přes mapu čistý papír a od majáku se rozběhne čelo, za kterým se
 * mapa „vyryje“ (šrafovaný lem jako rydlo v mědi, na čele tenká zlatá linka). Klepnutí nebo tah ho dokončí hned.
 */
import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import type { FxFrame } from './fx/engine';

type RGB = [number, number, number];
const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

/** Barva z proměnné CSS (color-mix vrací color(srgb …) v rozsahu 0–1). */
export function cssColor(root: Element, name: string): RGB {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  probe.style.color = `var(${name})`;
  root.append(probe);
  const raw = getComputedStyle(probe).color;
  probe.remove();
  const m = raw.match(/[\d.]+/g) ?? ['0', '0', '0'];
  const k = raw.startsWith('color(') ? 255 : 1;
  return [Number(m[0]) * k, Number(m[1]) * k, Number(m[2]) * k];
}

const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Výška věže majáku na obrazovce (px). */
export const BEACON_PX = 26;
/** Lucerna leží v této části výšky věže (od paty). */
export const LANTERN = 0.72;

/* ---------- věž (rytá kresba, souřadnice v násobcích výšky, pata v 0,0) ---------- */

export function LighthouseGlyph({ x, y, h, label }: { x: number; y: number; h: number; label?: string }) {
  return (
    <g className="sc-beacon" transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${h.toFixed(3)})`} aria-hidden="true">
      {/* skalka */}
      <path className="sc-beacon__rock" d="M-.46.04C-.4-.05-.29-.07-.2-.05-.14-.11-.05-.12.02-.08.1-.13.22-.11.3-.04.37-.05.44-.01.47.04Z" />
      <path className="sc-beacon__hatch" d="M-.3.0L-.24-.05M-.18.01L-.1-.06M-.04.02L.04-.06M.1.01L.18-.06M.24.02L.31-.03" />
      {/* věž se dvěma pásy */}
      <path className="sc-beacon__tower" d="M-.14-.06L-.085-.6H.085L.14-.06Z" />
      <path className="sc-beacon__band" d="M-.125-.2L-.115-.29H.115L.125-.2ZM-.103-.4L-.095-.48H.095L.103-.4Z" />
      {/* ochoz se zábradlím */}
      <path className="sc-beacon__line" d="M-.15-.6H.15M-.13-.6V-.65M0-.6V-.65M.13-.6V-.65M-.14-.65H.14" />
      {/* lucerna a kopule */}
      <rect className="sc-beacon__lamp" x="-.07" y="-.79" width=".14" height=".14" />
      <path className="sc-beacon__line" d="M-.07-.79H.07M0-.79V-.65" />
      <path className="sc-beacon__roof" d="M-.1-.79Q0-.93.1-.79ZM0-.89V-.97" />
      {label ? (
        <text className="sc-beacon__label" x="0" y="-1.12" textAnchor="middle" style={{ fontSize: 0.36 }}>
          {label}
        </text>
      ) : null}
    </g>
  );
}

/* ---------- světlo ---------- */

type LightProps = {
  /** Pata majáku v jednotkách mapy. */
  at: [number, number];
  /** Ostrovy, které paprsek rozzáří (střed a poloměr). */
  islands: Array<{ x: number; y: number; r: number }>;
  frame: MutableRefObject<FxFrame>;
  /** Kdy (performance.now) se má světlo začít rozsvěcovat; do té doby nic nekreslí. */
  startAt: number;
  /** Výška věže v jednotkách mapy (lucerna leží v 70 % výšky). */
  tower: number;
};

/** Doba jedné otáčky paprsků. */
const TURN_MS = 13000;
/** Polovina úhlu paprsku. */
const HALF = (7 * Math.PI) / 180;

export function BeaconLight({ at, islands, frame, startAt, tower }: LightProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const props = useRef({ at, islands, startAt, tower });
  props.current = { at, islands, startAt, tower };

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const root = canvas.closest('.sc-page') ?? document.body;
    let gold = cssColor(root, '--sc-gold');
    let dark = isDark();
    const recolor = () => {
      gold = cssColor(root, '--sc-gold');
      dark = isDark();
      last = '';
    };
    const themeWatch = new MutationObserver(recolor);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    let raf = 0;
    let onScreen = true;
    let last = '';
    let dpr = 1;
    const still = reducedMotion();

    const draw = (now: number) => {
      const f = frame.current;
      if (f.width < 10) return;
      const { at: [bx, by], islands: isl, startAt: s, tower } = props.current;
      const ramp = Math.max(0, Math.min(1, (now - s) / 1400));
      const key = `${f.x.toFixed(2)},${f.y.toFixed(2)},${f.w.toFixed(3)},${f.width}x${f.height},${ramp},${tower.toFixed(2)}`;
      // při omezeném pohybu světlo stojí: kreslí se jen po posunu mapy
      if (still && key === last) return;
      last = key;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(f.width * dpr);
      const H = Math.round(f.height * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (ramp <= 0) return;
      const u = f.w / f.width; // jednotek mapy na pixel
      // lucerna: pata majáku a kus výšky věže
      const lx = (bx - f.x) / u;
      const ly = (by - LANTERN * tower - f.y) / u;
      const len = Math.max(150, Math.min(560, 250 / u));
      if (lx < -len || ly < -len || lx > f.width + len || ly > f.height + len) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const turn = still ? 0.62 : ((now % TURN_MS) / TURN_MS) * Math.PI * 2;
      const a = (dark ? 1 : 0.78) * ramp;
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';

      // ostrovy v paprsku se rozzáří (měkká záře přes zemi, slábne se vzdáleností)
      for (const i of isl) {
        const ix = (i.x - f.x) / u;
        const iy = (i.y - f.y) / u;
        const d = Math.hypot(ix - lx, iy - ly);
        if (d > len || d < 4) continue;
        const ang = Math.atan2(iy - ly, ix - lx);
        let off = Infinity;
        for (const b of [turn, turn + Math.PI]) off = Math.min(off, Math.abs(Math.atan2(Math.sin(ang - b), Math.cos(ang - b))));
        const spread = HALF * 1.7 + Math.atan2(i.r / u, d) * 0.6;
        if (off > spread) continue;
        const k = (1 - off / spread) * (1 - d / len);
        const rr = (i.r / u) * 1.35 + 6;
        const g = ctx.createRadialGradient(ix, iy, 0, ix, iy, rr);
        g.addColorStop(0, rgba(gold, 0.34 * k * a));
        g.addColorStop(1, rgba(gold, 0));
        ctx.fillStyle = g;
        ctx.fillRect(ix - rr, iy - rr, rr * 2, rr * 2);
      }

      // dva protilehlé paprsky
      for (const b of [turn, turn + Math.PI]) {
        const cos = Math.cos(b);
        const sin = Math.sin(b);
        const grad = ctx.createLinearGradient(lx, ly, lx + cos * len, ly + sin * len);
        grad.addColorStop(0, rgba(gold, 0.3 * a));
        grad.addColorStop(0.35, rgba(gold, 0.13 * a));
        grad.addColorStop(1, rgba(gold, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(b - HALF) * len, ly + Math.sin(b - HALF) * len);
        ctx.lineTo(lx + Math.cos(b + HALF) * len, ly + Math.sin(b + HALF) * len);
        ctx.closePath();
        ctx.fill();
        // ryté paprsky: tenké linky s čárkami, které běží od lucerny ven
        const rays = ctx.createLinearGradient(lx, ly, lx + cos * len * 0.92, ly + sin * len * 0.92);
        rays.addColorStop(0, rgba(gold, 0.75 * a));
        rays.addColorStop(1, rgba(gold, 0));
        ctx.strokeStyle = rays;
        ctx.lineWidth = 0.8;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = still ? 0 : -((now / 28) % 12);
        ctx.beginPath();
        for (let r = -2; r <= 2; r += 1) {
          const ra = b + (r / 2.6) * HALF;
          const reach = len * (0.92 - Math.abs(r) * 0.1);
          ctx.moveTo(lx + Math.cos(ra) * 9, ly + Math.sin(ra) * 9);
          ctx.lineTo(lx + Math.cos(ra) * reach, ly + Math.sin(ra) * reach);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // záře lucerny (pomalý dech)
      const breath = still ? 1 : 0.88 + 0.12 * Math.sin(now / 900);
      const gr = 18 * breath;
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, gr);
      glow.addColorStop(0, rgba(gold, 0.85 * a));
      glow.addColorStop(0.35, rgba(gold, 0.35 * a));
      glow.addColorStop(1, rgba(gold, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(lx - gr, ly - gr, gr * 2, gr * 2);
      ctx.globalCompositeOperation = 'source-over';
    };

    const loop = (now: number) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(loop);
    };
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

  return <canvas ref={ref} className="sc-fx sc-beam" aria-hidden="true" />;
}

/* ---------- vynoření mapy ---------- */

type RevealProps = {
  /** Odkud se mapa vynořuje (px v rámu); čte se v každém snímku, aby čelo drželo u majáku i při usazování pohledu. */
  origin: () => [number, number];
  /** Kdo chce vynoření zkrátit (klepnutí, tah, kolečko): zavolá vrácenou funkci. */
  skipRef: MutableRefObject<(() => void) | null>;
  onDone: () => void;
};

/** Délka vynoření (bez záblesku a doznění). */
const REVEAL_MS = 4400;
const FLASH_MS = 700;
/** Šířka šrafovaného lemu za čelem (px). */
const BAND = 78;

export function SeaReveal({ origin, skipRef, onDone }: RevealProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const root = canvas.closest('.sc-page') ?? document.body;
    const paper = cssColor(root, '--sc-chart');
    const rule = cssColor(root, '--sc-rhumb');
    const gold = cssColor(root, '--sc-gold');
    const box = canvas.getBoundingClientRect();
    const w = Math.max(1, box.width);
    const h = Math.max(1, box.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    let ox = 0;
    let oy = 0;
    let far = 0;
    const place = () => {
      [ox, oy] = origin();
      far = Math.max(Math.hypot(ox, oy), Math.hypot(w - ox, oy), Math.hypot(ox, h - oy), Math.hypot(w - ox, h - oy)) + BAND + 20;
    };
    // nepravidelné čelo: součet několika vln (stejné při každém snímku, mění se jen poloměr)
    const waves = Array.from({ length: 5 }, (_, i) => ({ k: 3 + i * 2 + (i % 2), a: 0.05 / (i + 1), p: i * 1.7 + 0.4 }));
    const edge = (ang: number, t: number) => 1 + waves.reduce((s, v) => s + v.a * Math.sin(ang * v.k + v.p + t * 0.0013 * (v.k % 3)), 0);
    const t0 = performance.now();
    let speedFrom = -1;
    let progressAtSkip = 0;
    let raf = 0;
    let fading = 0;
    // rychlý rozběh, dlouhé doznění: čelo vyrazí od majáku a ke krajům mapy zpomalí (šrafy jsou tam nejlépe vidět)
    const ease = (x: number) => 1 - Math.pow(1 - x, 1.8);

    const shape = (R: number, now: number) => {
      ctx.beginPath();
      const n = 120;
      for (let i = 0; i <= n; i += 1) {
        const ang = (i / n) * Math.PI * 2;
        const rr = Math.max(0, R * edge(ang, now));
        const x = ox + Math.cos(ang) * rr;
        const y = oy + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    let first = true;
    const frame = (now: number) => {
      raf = 0;
      place();
      let p: number;
      if (speedFrom >= 0) p = Math.min(1, progressAtSkip + (now - speedFrom) / 300);
      else p = Math.max(0, (now - t0 - FLASH_MS * 0.6) / REVEAL_MS);
      const R = ease(Math.min(1, p)) * far;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      // čistý papír s jemnými loxodromami od majáku (prázdná mapa, na kterou kartograf teprve ryje)
      ctx.fillStyle = rgba(paper, 1);
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = rgba(rule, 0.9);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(a) * far, oy + Math.sin(a) * far);
      }
      ctx.stroke();

      // vyrytá plocha: plné vymazání uvnitř, šrafovaný lem za čelem (tahy řídnou a tenčí směrem ven)
      ctx.globalCompositeOperation = 'destination-out';
      if (R > 0) {
        shape(Math.max(0, R - BAND), now);
        ctx.fillStyle = '#000';
        ctx.fill();
        const steps = 6;
        for (let s = 0; s < steps; s += 1) {
          const inner = Math.max(0, R - BAND + (BAND * s) / steps);
          const outer = Math.max(0, R - BAND + (BAND * (s + 1)) / steps);
          if (outer <= 0) continue;
          ctx.save();
          ctx.beginPath();
          // mezikruží jako ořez (vnější tvar a vnitřní tvar opačně)
          const n = 72;
          for (let i = 0; i <= n; i += 1) {
            const ang = (i / n) * Math.PI * 2;
            const rr = outer * edge(ang, now);
            const x = ox + Math.cos(ang) * rr;
            const y = oy + Math.sin(ang) * rr;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          for (let i = n; i >= 0; i -= 1) {
            const ang = (i / n) * Math.PI * 2;
            const rr = inner * edge(ang, now);
            const x = ox + Math.cos(ang) * rr;
            const y = oy + Math.sin(ang) * rr;
            if (i === n) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.clip('evenodd');
          ctx.lineWidth = 3.6 * (1 - s / steps) + 0.4;
          ctx.strokeStyle = '#000';
          ctx.beginPath();
          const reach = outer * 1.1 + 4;
          const x0 = Math.max(0, ox - reach);
          const x1 = Math.min(w, ox + reach);
          const y0 = Math.max(0, oy - reach);
          const y1 = Math.min(h, oy + reach);
          // šrafy pod úhlem 30° jako rydlo; vnější kroky přidají křížové šrafy
          const gap = 4.2;
          for (let c = x0 - (y1 - y0); c < x1; c += gap) {
            ctx.moveTo(c, y1);
            ctx.lineTo(c + (y1 - y0) * 0.58, y0);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      // na čele tenká zlatá linka a v úvodu záblesk lucerny
      ctx.globalCompositeOperation = 'source-over';
      if (R > 0 && p < 1) {
        shape(R, now);
        ctx.strokeStyle = rgba(gold, 0.55 * (1 - p));
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      const fl = Math.min(1, (now - t0) / FLASH_MS);
      const flash = fl < 1 ? Math.sin(fl * Math.PI) : Math.max(0, 1 - (now - t0 - FLASH_MS) / 900);
      if (flash > 0) {
        const gr = 26 + 30 * fl;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, gr);
        g.addColorStop(0, rgba(gold, 0.9 * flash));
        g.addColorStop(0.4, rgba(gold, 0.3 * flash));
        g.addColorStop(1, rgba(gold, 0));
        ctx.fillStyle = g;
        ctx.fillRect(ox - gr, oy - gr, gr * 2, gr * 2);
      }

      // papír už leží přes mapu: skrytí mapy z úvodu stránky se může zrušit
      if (first) {
        first = false;
        document.documentElement.classList.remove('sc-intro');
      }
      if (p >= 1) {
        if (!fading) fading = now;
        const k = (now - fading) / 240;
        canvas.style.opacity = String(Math.max(0, 1 - k));
        if (k >= 1) {
          done.current();
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    skipRef.current = () => {
      if (speedFrom >= 0) return;
      const now = performance.now();
      progressAtSkip = Math.max(0, (now - t0 - FLASH_MS * 0.6) / REVEAL_MS);
      speedFrom = now;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      skipRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      canvas.width = 0;
      canvas.height = 0;
    };
    // vynoření běží jednou, odkud začalo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className="sc-reveal" aria-hidden="true" />;
}

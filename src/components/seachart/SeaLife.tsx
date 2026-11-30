/**
 * Život na hladině (2026-11-29, majitel: „aby stránka žila a dýchala, něco se objeví tu a tam a zase zmizí“).
 *
 * Řídké drobnosti na volném moři, které přijdou a odejdou: kruhy na hladině (ryba, kapka) a záblesky na hřebenu
 * vlny (na noci měsíční světlo, ve dne drobná tušová jiskra). Místa bere z vlnek (`waves`), které už leží mimo
 * ostrovy a popisky. Kreslí vlastní plátno (plynulý pohyb patří do plátna, docs/mapa-pohledy-a-grafika.md B13);
 * při omezeném pohybu nic nekreslí.
 */
import { useEffect, useRef, type MutableRefObject } from 'react';
import type { FxFrame } from './fx/engine';
import { cssColor } from './Beacon';

type RGB = [number, number, number];
const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

/** Jedna drobnost: kruhy na hladině, nebo záblesk. */
type Spark = { kind: 'ripple' | 'glint'; x: number; y: number; born: number; life: number; size: number };

/** Průměrný odstup mezi drobnostmi (ms); na celou mapu jich je naráz jen pár. */
const RIPPLE_EVERY = 800;
const GLINT_EVERY = 1100;

/** `quiet`: v ostatních pohledech moře žije dál, ale tišeji (méně často a slaběji), aby nepřehlušilo kresbu pohledu. */
export function SeaLife({ spots, frame, on, quiet = false }: { spots: Array<[number, number]>; frame: MutableRefObject<FxFrame>; on: boolean; quiet?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const props = useRef({ spots, on, quiet });
  props.current = { spots, on, quiet };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const root = canvas.closest('.sc-page') ?? document.body;
    let ink = cssColor(root, '--sc-ink');
    let glow = cssColor(root, '--mark-light');
    let dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const themeWatch = new MutationObserver(() => {
      ink = cssColor(root, '--sc-ink');
      glow = cssColor(root, '--mark-light');
      dark = document.documentElement.getAttribute('data-theme') === 'dark';
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const live: Spark[] = [];
    let nextRipple = performance.now() + 900;
    let nextGlint = performance.now() + 400;
    let raf = 0;
    let onScreen = true;
    let blank = false;

    /** Místo na moři: jen ve výřezu, který je vidět (jinak by drobnost proběhla mimo obrazovku). */
    const pick = (): [number, number] | null => {
      const f = frame.current;
      const { spots: sp } = props.current;
      const h = f.w * (f.height / Math.max(1, f.width));
      const seen = sp.filter(([x, y]) => x > f.x + 20 && x < f.x + f.w - 20 && y > f.y + 20 && y < f.y + h - 20);
      if (!seen.length) return null;
      return seen[Math.floor(Math.random() * seen.length)];
    };

    const loop = (now: number) => {
      raf = 0;
      if (!onScreen || document.hidden) return;
      const f = frame.current;
      const { on: active, quiet: hush } = props.current;
      const calm = hush ? 2 : 1;
      const dim = hush ? 0.6 : 1;
      if (f.width < 10) {
        raf = requestAnimationFrame(loop);
        return;
      }
      // nové drobnosti (ve všech pohledech, mimo Ostrovy tišeji; rozjeté doběhnou)
      if (active && now > nextRipple) {
        const at = pick();
        // občas větší kruh (něco většího pod hladinou), ten se rozbíhá déle
        const big = Math.random() < 0.3;
        if (at)
          live.push({
            kind: 'ripple',
            x: at[0] + (Math.random() - 0.5) * 30,
            y: at[1] + (Math.random() - 0.5) * 16,
            born: now,
            life: big ? 3800 : 2600,
            size: big ? 1.9 + Math.random() * 0.8 : 0.8 + Math.random() * 0.6,
          });
        nextRipple = now + RIPPLE_EVERY * calm * (0.5 + Math.random());
      }
      if (active && now > nextGlint) {
        const at = pick();
        if (at) live.push({ kind: 'glint', x: at[0] + (Math.random() - 0.5) * 10, y: at[1] - 1, born: now, life: 900, size: 0.7 + Math.random() * 0.6 });
        nextGlint = now + GLINT_EVERY * calm * (0.5 + Math.random());
      }
      for (let k = live.length - 1; k >= 0; k -= 1) if (now - live[k].born > live[k].life) live.splice(k, 1);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(f.width * dpr);
      const H = Math.round(f.height * dpr);
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      if (live.length || !blank) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, W, H);
        blank = !live.length;
        const u = f.w / f.width; // jednotek mapy na pixel
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const s of live) {
          const k = (now - s.born) / s.life;
          const px = (s.x - f.x) / u;
          const py = (s.y - f.y) / u;
          if (s.kind === 'ripple') {
            // dva soustředné kruhy (zploštělé jako na hladině), rostou a slábnou
            ctx.lineWidth = 0.8;
            for (const lag of s.size > 1.6 ? [0, 0.22, 0.44] : [0, 0.28]) {
              const q = k - lag;
              if (q <= 0 || q >= 1) continue;
              const r = (3 + q * 13) * s.size;
              ctx.strokeStyle = dark ? rgba(glow, 0.55 * dim * (1 - q)) : rgba(ink, 0.42 * dim * (1 - q));
              ctx.beginPath();
              ctx.ellipse(px, py, r, r * 0.42, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          } else {
            // záblesk: čtyřcípá jiskra, která rozkvete a zhasne
            const a = Math.sin(Math.PI * k);
            const len = (2.5 + 4.5 * a) * s.size;
            ctx.strokeStyle = dark ? rgba(glow, 0.9 * dim * a) : rgba(ink, 0.5 * dim * a);
            ctx.lineWidth = dark ? 1 : 0.8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px - len, py);
            ctx.lineTo(px + len, py);
            ctx.moveTo(px, py - len * 0.7);
            ctx.lineTo(px, py + len * 0.7);
            ctx.stroke();
            if (dark) {
              const g = ctx.createRadialGradient(px, py, 0, px, py, len * 1.4);
              g.addColorStop(0, rgba(glow, 0.35 * a));
              g.addColorStop(1, rgba(glow, 0));
              ctx.fillStyle = g;
              ctx.fillRect(px - len * 1.4, py - len * 1.4, len * 2.8, len * 2.8);
            }
          }
        }
      }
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

  return <canvas ref={ref} className="sc-fx sc-life" aria-hidden="true" />;
}

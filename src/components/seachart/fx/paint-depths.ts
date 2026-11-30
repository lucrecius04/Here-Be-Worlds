/**
 * Pohled Vraky v plátně (návrh B17 v docs/mapa-pohledy-a-grafika.md): vrak sám je rytá značka ve vrstvě SVG
 * (`depths.tsx`), plátno mu dává hloubku a dech. Pod vrakem se rozlije tmavší voda v barvě jeho stáří
 * a z trosek pomalu stoupají bublinky k hladině, kde se ztratí. U zatopené svatyně (mýtický čas) stoupají
 * pomaleji a po hladině nad ní se jednou za čas rozběhne kruh.
 */
import { noise, seg } from './engine';
import { CHART_H, CHART_W } from '../../../lib/sea-chart';
import type { Painter } from './engine';

/** Stejná nejmenší velikost jako značka vraku ve vrstvě SVG (WRECK_PX v depths.tsx). */
const WRECK_PX = 17;

const dot = (b: number[], x: number, y: number, u: number) => seg(b, x, y, x + 0.01 * u, y);

export const paintWrecks: Painter = (p, c) => {
  const { i, seed, u, gu, time, quiet } = c;
  const list = i.wrecks;
  if (!list?.length) return;
  const size = Math.max(13, WRECK_PX * gu);
  list.forEach((w, k) => {
    const hue = p.hue(w.band);
    // hluboká voda nad vrakem a kolem něj zakalená mlha v barvě jeho stáří (2026-11-30, majitel: víc mlhy)
    p.stamp(p.washOf(hue, 0.7), w.x, w.y + size * 0.15, size * 2.8, size * 1.7, p.dark ? 0.62 : 0.6);
    p.stamp(p.washOf(hue, 0.55), w.x, w.y + size * 0.2, size * 1.9, size * 1.05, p.dark ? 0.7 : 0.75);
    if (quiet) return;
    // chuchvalce kalu pomalu obtékají vrak
    for (let j = 0; j < 3; j += 1) {
      const a = time * 0.18 * (j % 2 ? 1 : -1) + j * 2.1 + k;
      const ox = Math.cos(a) * size * 0.85;
      const oy = Math.sin(a) * size * 0.32 + size * 0.15;
      p.stamp(p.washOf(hue, 0.65), w.x + ox, w.y + oy, size * 1.1, size * 0.6, p.dark ? 0.45 : 0.5);
    }
    const line = p.lineOf(hue);
    const myth = w.band === 'myth';
    const speed = myth ? 0.16 : 0.27;
    const bubbles = p.pen(line, 4);
    for (let j = 0; j < 3; j += 1) {
      const ph = (time * speed + j / 3 + (seed % 7) * 0.13 + k * 0.37) % 1;
      if (ph > 0.9) continue;
      const sway = (noise(time * 0.6 + j * 3.1 + k, seed) - 0.5) * size * 0.32;
      dot(bubbles, w.x + (j - 1) * size * 0.14 + sway, w.y + size * 0.1 - ph * size * 1.05, u);
    }
    if (myth) {
      // kruh po hladině nad svatyní, jednou za několik sekund
      const ph = (time * 0.12 + k * 0.29 + (seed % 5) * 0.17) % 1;
      if (ph < 0.6) {
        const r = size * (0.35 + ph * 1.1);
        const ring = p.pen(line, ph < 0.3 ? 2 : 3);
        const n = 28;
        for (let a = 0; a < n; a += 2) {
          const a0 = (a / n) * Math.PI * 2;
          const a1 = ((a + 1) / n) * Math.PI * 2;
          seg(ring, w.x + Math.cos(a0) * r, w.y + 1.4 * (size / 24) + Math.sin(a0) * r * 0.32, w.x + Math.cos(a1) * r, w.y + 1.4 * (size / 24) + Math.sin(a1) * r * 0.32);
        }
      }
    }
  });
};

/** Stejná velikost jako kresba příšery ve vrstvě SVG (CREATURE_PX v depths.tsx). */
const CREATURE_PX = 46;

/**
 * Pohled Příšery v plátně (2026-11-30, majitel: příšery víc vytáhnout): pod tvorem dýchá záře v barvě příšer
 * a od něj se po hladině rozbíhají kruhy, jako když se pod vodou něco pohne. Vybraná příšera září víc,
 * ostatní při výběru ustoupí.
 */
export const paintMonsters: Painter = (p, c) => {
  const { i, seed, u, gu, time, quiet } = c;
  const m = i.monster;
  if (!m) return;
  const hue = p.hue('prisera');
  const size = Math.max(30, CREATURE_PX * gu);
  const lit = m.state === 1;
  const dim = m.state === 2;
  const k = dim ? 0.35 : lit ? 1.35 : 1;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.5 + seed);
  // záře pod tvorem, dýchá
  p.stamp(p.dark ? hue : p.washOf(hue, 0.55), i.x, i.y - size * 0.08, size * (2.3 + 0.5 * pulse), size * (1.45 + 0.3 * pulse), (p.dark ? 0.4 : 0.42) * k * (0.65 + 0.35 * pulse));
  if (quiet || dim) return;
  // kruhy na vodě: rozbíhají se od tvora a blednou; kde narazí na ostrov nebo okraj mapy, přeruší se
  const line = p.lineOf(hue);
  const wy = i.y + size * 0.07;
  const n = 3;
  const reach = Math.min(1.25, 115 / size);
  const wet = (x: number, y: number) => {
    if (x < 30 || x > CHART_W - 30 || y < 30 || y > CHART_H - 30) return false;
    for (const [ax, ay, ar] of m.avoid) if (Math.hypot(x - ax, y - ay) < ar) return false;
    return true;
  };
  for (let j = 0; j < n; j += 1) {
    const ph = (time * (lit ? 0.3 : 0.2) + j / n + (seed % 7) * 0.11) % 1;
    const r = size * (0.55 + ph * reach);
    const ring = p.pen(line, ph < 0.3 ? 1 : ph < 0.65 ? 2 : 3);
    const steps = 48;
    for (let s = 0; s < steps; s += 1) {
      const a0 = (s / steps) * Math.PI * 2;
      const a1 = ((s + 1) / steps) * Math.PI * 2;
      const x0 = i.x + Math.cos(a0) * r;
      const y0 = wy + Math.sin(a0) * r * 0.34;
      const x1 = i.x + Math.cos(a1) * r;
      const y1 = wy + Math.sin(a1) * r * 0.34;
      if (!wet(x0, y0) || !wet(x1, y1)) continue;
      seg(ring, x0, y0, x1, y1);
    }
  }
  void u;
};

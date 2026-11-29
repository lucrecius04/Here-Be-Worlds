/**
 * Pohled Vraky v plátně (návrh B17 v docs/mapa-pohledy-a-grafika.md): vrak sám je rytá značka ve vrstvě SVG
 * (`depths.tsx`), plátno mu dává hloubku a dech. Pod vrakem se rozlije tmavší voda v barvě jeho stáří
 * a z trosek pomalu stoupají bublinky k hladině, kde se ztratí. U zatopené svatyně (mýtický čas) stoupají
 * pomaleji a po hladině nad ní se jednou za čas rozběhne kruh.
 */
import { noise, seg } from './engine';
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
    // hluboká voda nad vrakem
    p.stamp(p.washOf(hue, 0.55), w.x, w.y + size * 0.2, size * 1.9, size * 1.05, p.dark ? 0.6 : 0.7);
    if (quiet) return;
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

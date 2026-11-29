/**
 * Pohled Počasí: kresba v plátně nad základní mapou (2026-11-29, styl „noční monotypie“).
 * Pravidla: docs/mapa-pohledy-a-grafika.md, oddíly B3–B7 a B12–B13. Předlohou je panel C vzorníku stylů.
 *
 * Dvě vrstvy, každá má svou práci:
 *   - mlha (nálada): zrnitá razítka setřené tuše, předkreslená jednou; stín ztmavuje (bouře, dusno),
 *     světlo zakrývá papírem (mlha);
 *   - čára (informace): déšť, blesk, tečkování mlhy, paprsky, poklice dusna, poryvy. Vždy ostrá, stálé tloušťky
 *     na obrazovce (0,75 / 1,1 / 1,6 px) a kreslená po dávkách: jedna cesta na styl přes všechny ostrovy.
 *
 * Každé podnebí má vlastní siluetu a směr tahu, aby se poznalo i ze stojícího snímku: bouře šikmo, mlha vodorovné
 * tečkované pásy, slunce paprsčitě, dusno plné vodorovné linky jako poklice, větry oblouky.
 * Poloha se hýbe plynule, kresba se „chvěje“ jen pár krát za sekundu; každý ostrov má fázi ze svého semínka.
 */
import type { Climate } from '../../../lib/sea-signs';

export type WxIsland = { id: string; x: number; y: number; r: number; climate: Climate };
export type WxFrame = { x: number; y: number; w: number; width: number; height: number };

type RGB = [number, number, number];
type Pal = { ink: RGB; muted: RGB; paper: RGB; gold: RGB; shade: RGB; veil: RGB; dark: boolean };

const rnd = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
/** Spojitý šum 1D: hladká náhoda v čase (náhoda po snímcích bliká, šum plyne). */
const noise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const h = (n: number) => {
    const s = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
};
const hashId = (id: string) => {
  let h = 2166136261;
  for (let k = 0; k < id.length; k += 1) h = Math.imul(h ^ id.charCodeAt(k), 16777619);
  return (h >>> 0) % 100000;
};
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Styly čar: tři tloušťky, tuš ve třech sytostech, zlato jen pro blesk a slunce. Jedna cesta na styl a snímek. */
const STYLES = {
  ink: { color: 'ink', alpha: 0.82, width: 1.1 },
  inkSoft: { color: 'ink', alpha: 0.5, width: 0.75 },
  inkFaint: { color: 'ink', alpha: 0.3, width: 0.75 },
  inkBold: { color: 'ink', alpha: 0.9, width: 1.6 },
  muted: { color: 'muted', alpha: 0.7, width: 1.1 },
  dot: { color: 'ink', alpha: 0.6, width: 1.6 },
  gold: { color: 'gold', alpha: 1, width: 1.6 },
  goldSoft: { color: 'gold', alpha: 0.6, width: 0.75 },
} as const;
type StyleId = keyof typeof STYLES;

type Stamp = { sprite: 'shade' | 'veil'; x: number; y: number; w: number; h: number; a: number };

type Wind = { x: number[]; y: number[]; life: number }[];

export function createWeather(canvas: HTMLCanvasElement, root: HTMLElement, getFrame: () => WxFrame) {
  const ctx = canvas.getContext('2d')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let islands: WxIsland[] = [];
  /** Ostrovy, které pracují naplno; ostatní jsou tichý náčrt (pětina tahů, stojí). null = všechny. */
  let lit: Set<string> | null = null;
  let pal: Pal;
  let sprites: Record<'shade' | 'veil', HTMLCanvasElement>;
  let dpr = 1;
  let t = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let onScreen = true;
  let lastDraw = 0;
  let movedAt = 0;
  let lastKey = '';
  /* samočinné ubírání: klouzavý průměr času snímku řídí hustotu tahů */
  let cost = 4;
  let quality = 1;
  let calmSince = 0;
  const seeds = new Map<string, number>();
  const winds = new Map<string, Wind>();
  const windRnd = rnd(4711);
  const buckets = Object.fromEntries(Object.keys(STYLES).map((k) => [k, [] as number[]])) as Record<StyleId, number[]>;
  /* tichý náčrt (ostrovy mimo filtr): všechny tahy jdou do nejslabší tuše, bez zlata */
  const quietBuckets = Object.fromEntries(Object.keys(STYLES).map((k) => [k, buckets.inkFaint])) as Record<StyleId, number[]>;
  const stamps: Stamp[] = [];

  /* ---------- barvy z CSS a razítka ---------- */
  const probe = document.createElement('span');
  probe.style.display = 'none';
  root.append(probe);
  const cssColor = (name: string): RGB => {
    probe.style.color = `var(${name})`;
    const raw = getComputedStyle(probe).color;
    const m = raw.match(/[\d.]+/g) ?? ['0', '0', '0'];
    // color-mix se vrací jako color(srgb r g b) v rozsahu 0–1
    const k = raw.startsWith('color(') ? 255 : 1;
    return [Number(m[0]) * k, Number(m[1]) * k, Number(m[2]) * k];
  };
  /** Razítko setřené tuše: nepravidelná skvrna z několika otisků, hrubé zrno papíru, vodorovné stopy po hadru. */
  const blob = (c: RGB, size: number, grain: number): HTMLCanvasElement => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const x = cv.getContext('2d')!;
    const r = rnd(size * 7 + Math.round(grain * 100));
    for (let i = 0; i < 7; i += 1) {
      const cx = size * (0.34 + r() * 0.32);
      const cy = size * (0.36 + r() * 0.28);
      const rad = size * (0.12 + r() * 0.09);
      const g = x.createRadialGradient(cx, cy, rad * 0.35, cx, cy, rad);
      g.addColorStop(0, rgba(c, 0.42));
      g.addColorStop(1, rgba(c, 0));
      x.fillStyle = g;
      x.save();
      x.translate(cx, cy);
      x.scale(1.35, 0.85);
      x.translate(-cx, -cy);
      x.fillRect(0, 0, size, size);
      x.restore();
    }
    const img = x.getImageData(0, 0, size, size);
    const half = (size >> 1) + 1;
    const cell = new Float32Array(half * half);
    for (let i = 0; i < cell.length; i += 1) cell[i] = r();
    for (let y = 0; y < size; y += 1) {
      const row = 0.72 + 0.28 * noise(y * 0.22, 3);
      for (let px = 0; px < size; px += 1) {
        const k = (y * size + px) * 4 + 3;
        const coarse = cell[(y >> 1) * half + (px >> 1)];
        const edge = Math.min(1, Math.min(px, size - 1 - px, y, size - 1 - y) / (size * 0.14));
        let a = img.data[k] * edge * row * (1 - grain * coarse * 1.25) * (0.86 + 0.14 * r());
        if (a < 14) a = 0; // skvrna končí, nerozplývá se donekonečna
        img.data[k] = a;
      }
    }
    x.putImageData(img, 0, 0);
    return cv;
  };
  const readTheme = () => {
    const paper = cssColor('--sc-chart');
    const ink = cssColor('--sc-ink');
    const dark = paper[0] + paper[1] + paper[2] < 380;
    pal = {
      ink,
      paper,
      muted: cssColor('--sc-muted'),
      gold: cssColor('--sc-gold'),
      // stín: na papíře tmavé indigo kreseb putování, na noci tón tmavší než moře
      shade: dark ? [2, 4, 10] : [27, 37, 71],
      // světlo: papír, který zakryje ostrov; na noci s nádechem světlého indiga
      veil: dark ? mix(paper, [150, 168, 236], 0.34) : mix(paper, [27, 37, 71], 0.13),
      dark,
    };
    sprites = { shade: blob(pal.shade, 160, 0.45), veil: blob(pal.veil, 160, 0.25) };
    lastKey = '';
  };
  readTheme();
  const themeWatch = new MutationObserver(() => {
    readTheme();
    draw();
  });
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- pomůcky kresby ---------- */
  const seg = (b: number[], x1: number, y1: number, x2: number, y2: number) => {
    b.push(x1, y1, x2, y2);
  };
  /** Přerušovaná linka od A do B: střídá úseky a mezery (v pixelech), posunuté o `shift`. */
  const dashed = (b: number[], x1: number, y1: number, x2: number, y2: number, pattern: number[], shift: number, u: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len <= 0) return;
    const dx = (x2 - x1) / len;
    const dy = (y2 - y1) / len;
    let period = 0;
    for (const p of pattern) period += p * u;
    let pos = -(((shift * u) % period) + period) % period;
    let k = 0;
    while (pos < len) {
      const step = pattern[k % pattern.length] * u;
      if (k % 2 === 0) {
        const a = Math.max(0, pos);
        const z = Math.min(len, pos + step);
        if (z > a) b.push(x1 + dx * a, y1 + dy * a, x1 + dx * z, y1 + dy * z);
      }
      pos += step;
      k += 1;
    }
  };

  /* ---------- podnebí ---------- */
  type Cell = { i: WxIsland; seed: number; u: number; w: number; cx: number; top: number; den: number; time: number; quiet: boolean; b: Record<StyleId, number[]> };

  const storm = (c: Cell) => {
    const { i, seed, u, w, cx, top, den, time } = c;
    const boil = Math.floor(time * 6);
    const cloudY = top - 16 * u;
    const a = pal.dark ? 0.9 : 0.72;
    const flash = flashOf(seed, time);
    // těžká mlha oblaku a stín, který padá na ostrov pod ním
    for (let k = 0; k < 3; k += 1) {
      const nx = (noise(time * 0.18 + k * 3.1, seed + k) - 0.5) * 0.16 * w;
      const ny = (noise(time * 0.14 + k * 1.7, seed + k + 20) - 0.5) * 0.08 * w;
      stamps.push({ sprite: 'shade', x: cx + (k - 1) * 0.3 * w + nx, y: cloudY + ny, w: w * 0.86, h: w * 0.56, a: (flash > 0.5 ? 0.4 : a) * (c.quiet ? 0.3 : 1) });
    }
    stamps.push({ sprite: 'shade', x: cx - 0.06 * w, y: i.y, w: w * 0.95, h: w * 0.7, a: (pal.dark ? 0.5 : 0.24) * (c.quiet ? 0.3 : 1) });
    // přerušená horní hrana oblaku a krátký šraf základny, ze které padá déšť
    const sway = Math.sin(time * 0.3 + seed) * 2.5 * u;
    const x0 = cx - 0.42 * w;
    const span = 0.84 * w;
    const steps = Math.max(8, Math.round((span / u / 5) * den));
    let px = 0;
    let py = 0;
    for (let k = 0; k <= steps; k += 1) {
      const x = x0 + (span * k) / steps + sway;
      const y = cloudY - 0.14 * w - (7 * Math.abs(Math.sin(k * 0.42 + seed)) + 3.5 * noise(k * 0.4, seed + 2)) * u;
      if (k && (k + boil) % 5 !== 0) seg(c.b.muted, px, py, x, y);
      px = x;
      py = y;
    }
    const baseY = cloudY + 0.1 * w;
    const rb = rnd(seed + boil);
    for (let x = x0; x < x0 + span; x += 3 * u / den) {
      const y = baseY + (rb() - 0.5) * 2.4 * u;
      seg(c.b.inkSoft, x + sway, y - 4 * u, x + sway - 2.4 * u, y + 4 * u);
    }
    // déšť: dlouhé rovné linky v pevném rytmu, přerušené do dvou tří úseků; tři sytosti
    const reach = i.r * 1.15 + 0.2 * w;
    const sets: Array<[StyleId, number, number[], number]> = [
      ['ink', 9.5, [38, 8, 22, 10], 95],
      ['inkSoft', 7.2, [28, 12, 34, 9], 78],
      ['inkFaint', 5.6, [18, 10, 44, 14], 64],
    ];
    sets.forEach(([style, gap, pattern, speed], gi) => {
      let n = 0;
      for (let x = x0 + gi * 3 * u; x < x0 + span; x += (gap * u) / den, n += 1) {
        const far = 0.72 + ((n * 53 + gi * 29) % 28) / 100; // linky končí různě hluboko
        dashed(c.b[style], x, baseY + 2 * u, x - reach * 0.34 * far, baseY + 2 * u + reach * far, pattern, -time * speed - ((n * 37 + gi * 13) % 71), u);
      }
    });
    // blesk: zlatá lomená čára, krátce silná, pak dozvuk tenkou linkou
    if (flash > 0 && !c.quiet) {
      const r = rnd(seed + Math.floor(time / 2));
      let bx = cx + (r() - 0.5) * 0.3 * w;
      let by = baseY;
      const b = flash > 0.5 ? c.b.gold : c.b.goldSoft;
      while (by < i.y + i.r * 0.4) {
        const nx = bx + (r() - 0.42) * 16 * u;
        const ny = by + (9 + r() * 12) * u;
        seg(b, bx, by, nx, ny);
        bx = nx;
        by = ny;
      }
    }
  };
  /** Jak moc právě svítí blesk (1 → 0): nepravidelně jednou za 4–9 s, každá bouře jinak. */
  const flashOf = (seed: number, time: number) => {
    const period = 4 + (seed % 50) / 10;
    const phase = (time + (seed % 97) / 7) % period;
    return phase < 0.42 ? 1 - phase / 0.42 : 0;
  };

  const fog = (c: Cell) => {
    const { i, seed, u, w, den, time } = c;
    // papír vytřený přes ostrov: pásy se sunou do strany různou rychlostí, ostrov pod nimi střídavě mizí
    for (let k = 0; k < 4; k += 1) {
      const span = w * 1.2;
      const drift = (((time * (2.4 + (k % 3) * 1.1) * u + k * 0.31 * span + (seed % 13) * u) % span) + span) % span;
      const y = i.y + (k - 1.5) * i.r * 0.42 + (noise(time * 0.1 + k, seed + k) - 0.5) * 8 * u;
      stamps.push({ sprite: 'veil', x: i.x - span / 2 + drift, y, w: w * 0.7, h: w * 0.36, a: (pal.dark ? 0.8 : 0.88) * (c.quiet ? 0.3 : 1) });
    }
    // vodorovné pásy teček a krátkých čárek; tečkování se obnovuje 8× za sekundu
    const tick = Math.floor(time * 8);
    const rows = Math.max(4, Math.round(((i.r * 2 + 0.25 * w) / u / 11) * Math.min(1, den + 0.2)));
    for (let row = 0; row < rows; row += 1) {
      const y = i.y - i.r - 0.1 * w + ((i.r * 2 + 0.25 * w) * (row + 0.5)) / rows;
      const half = w * (0.36 + 0.14 * noise(row * 1.7, seed));
      const slide = ((time * (5 + (row % 3) * 3) + row * 17) % 22) * u * (row % 2 ? 1 : -1);
      const r = rnd(seed + row * 31 + (row % 2 ? tick : 0));
      for (let x = i.x - half + slide; x < i.x + half + slide; ) {
        const len = (r() < 0.4 ? 0.01 : 4 + r() * 9) * u;
        const yy = y + (r() - 0.5) * 2 * u;
        if (r() < den) seg(len < u ? c.b.dot : row % 2 ? c.b.inkSoft : c.b.muted, x, yy, x + len, yy);
        x += len + (4 + r() * 7) * u;
      }
    }
  };

  const sun = (c: Cell) => {
    const { i, seed, u, w, cx, top, den, time } = c;
    // slunce za okrajem oblaku vlevo nahoře, paprsky se velmi pomalu otáčejí a střídavě slábnou
    const sx = cx - 0.26 * w;
    const sy = top - 0.16 * w;
    const rs = 5.5 * u;
    const turn = time * 0.05 + (seed % 10) * 0.1;
    const rays = Math.max(8, Math.round(14 * Math.min(1, den + 0.15)));
    for (let k = 0; k < rays; k += 1) {
      const a = turn + (k / rays) * Math.PI * 2;
      const glow = 0.5 + 0.5 * Math.sin(time * 0.6 + k * 2.1 + seed);
      const inner = rs + 3 * u;
      const outer = inner + (k % 2 ? 5 : 10) * u * (0.7 + 0.3 * glow);
      seg(k % 2 === 0 && glow > 0.35 ? c.b.gold : c.b.goldSoft, sx + Math.cos(a) * inner, sy + Math.sin(a) * inner, sx + Math.cos(a) * outer, sy + Math.sin(a) * outer);
    }
    // tři přerušené pruhy světla padají od slunce přes ostrov
    for (let k = 0; k < 3; k += 1) {
      const a = 0.62 + k * 0.3 + Math.sin(time * 0.12 + seed + k) * 0.05;
      const from = rs + 18 * u;
      const len = (0.32 + 0.1 * k) * w + i.r * 0.5;
      dashed(c.b.goldSoft, sx + Math.cos(a) * from, sy + Math.sin(a) * from, sx + Math.cos(a) * (from + len), sy + Math.sin(a) * (from + len), [11, 6, 5, 6], time * 4 + k * 9, u);
    }
    const arc = 14;
    for (let k = 0; k < arc; k += 1) {
      const a0 = (k / arc) * Math.PI * 2;
      const a1 = ((k + 1) / arc) * Math.PI * 2;
      seg(c.b.gold, sx + Math.cos(a0) * rs, sy + Math.sin(a0) * rs, sx + Math.cos(a1) * rs, sy + Math.sin(a1) * rs);
    }
    // dva malé oblaky plují přes slunce
    for (let k = 0; k < 2; k += 1) {
      const span = 0.9 * w;
      const drift = (((time * (1.6 + k) * u + k * 0.5 * span + (seed % 7) * 3 * u) % span) + span) % span;
      const ox = cx - span / 2 + drift;
      const oy = top - (0.06 + k * 0.13) * w;
      const cw = (18 + k * 6) * u;
      let px = ox - cw;
      let py = oy;
      for (let s = 1; s <= 8; s += 1) {
        const x = ox - cw + (2 * cw * s) / 8;
        const y = oy - Math.sin((s / 8) * Math.PI) * (5 + 2 * Math.sin(s * 2.1 + k)) * u;
        seg(c.b.muted, px, py, x, y);
        px = x;
        py = y;
      }
      seg(c.b.inkSoft, ox - cw, oy, ox + cw, oy);
    }
    // krátké zlaté odlesky na moři pod ostrovem se rozsvěcují a hasnou
    const r = rnd(seed + 5);
    const glints = Math.round(9 * den);
    for (let k = 0; k < glints; k += 1) {
      const gx = i.x + (r() - 0.5) * w * 0.9;
      const gy = i.y + i.r * (0.75 + r() * 0.7) + 4 * u;
      const on = Math.sin(time * (0.7 + r()) + k * 1.9 + seed);
      if (on > 0.2) seg(c.b.goldSoft, gx - (2 + on * 3) * u, gy, gx + (2 + on * 3) * u, gy);
    }
  };

  const sultry = (c: Cell) => {
    const { i, seed, u, w, cx, top, den, time } = c;
    // nízký těžký strop: plné vodorovné linky jako poklice nad celým ostrovem; sotva znatelně dýchá
    const breathe = Math.sin(time * 0.8 + seed) * 1.6 * u;
    const lidY = top - 3 * u + breathe;
    stamps.push({ sprite: 'shade', x: cx - 0.2 * w, y: lidY - 11 * u, w: w * 0.9, h: w * 0.42, a: (pal.dark ? 0.95 : 0.42) * (c.quiet ? 0.3 : 1) });
    stamps.push({ sprite: 'shade', x: cx + 0.2 * w, y: lidY - 9 * u, w: w * 0.9, h: w * 0.42, a: (pal.dark ? 0.95 : 0.42) * (c.quiet ? 0.3 : 1) });
    stamps.push({ sprite: 'shade', x: cx, y: i.y, w: w * 0.9, h: w * 0.62, a: (pal.dark ? 0.34 : 0.14) * (c.quiet ? 0.3 : 1) });
    const boil = Math.floor(time * 5);
    const lines = Math.max(4, Math.round(8 * Math.min(1, den + 0.25)));
    for (let k = 0; k < lines; k += 1) {
      const y = lidY - k * 3.6 * u;
      const half = w * (0.5 - 0.035 * Math.abs(k - lines * 0.42)) * (0.9 + 0.1 * noise(k * 0.9, seed));
      const r = rnd(seed + k * 13 + ((k + boil) % 4));
      const b = pal.dark ? (k === lines - 1 ? c.b.muted : k % 2 ? c.b.inkFaint : c.b.inkSoft) : k < 2 ? c.b.inkBold : k < 5 ? c.b.ink : c.b.muted;
      // každá linka je dlouhá a téměř plná: jen jedna dvě krátké mezery, které se chvějí
      dashed(b, cx - half, y + (r() - 0.5) * u, cx + half, y + (r() - 0.5) * u, [46 + r() * 50, 4 + r() * 3, 60 + r() * 60, 3 + r() * 4], r() * 90, u);
    }
    // pod poklicí nic neprší: jen pár krátkých svislých tahů tíhy u okrajů
    const r = rnd(seed + 77);
    for (let k = 0; k < Math.round(7 * den); k += 1) {
      const x = cx + (r() - 0.5) * w * 0.9;
      seg(c.b.inkFaint, x, lidY + 3 * u, x, lidY + (7 + r() * 6) * u);
    }
  };

  const wind = (c: Cell, dt: number) => {
    const { i, seed, u, w, den, time } = c;
    // částice se stopou letí polem ze šumu, které se v čase stáčí; u každého ostrova jiný směr
    let parts = winds.get(i.id);
    const want = 22;
    const r = windRnd;
    const spawn = () => ({ x: [i.x + (r() - 0.5) * w], y: [i.y + (r() - 0.5) * w * 0.8], life: 1.6 + r() * 2.2 });
    if (!parts) {
      parts = Array.from({ length: want }, spawn);
      winds.set(i.id, parts);
      // rozběhnout pole, aby stopy nezačínaly jako tečky
      for (let k = 0; k < 14; k += 1) step(parts, 0.05);
    }
    function step(list: Wind, d: number) {
      for (let k = 0; k < list.length; k += 1) {
        const p = list[k];
        const x = p.x[p.x.length - 1];
        const y = p.y[p.y.length - 1];
        const a = (noise((x - i.x) / (w * 0.42) + time * 0.12, seed) * 2 - 1) * 2.4 + (noise((y - i.y) / (w * 0.42) - time * 0.1, seed + 9) * 2 - 1) * 2.4 + (seed % 6);
        const speed = 34 * u;
        p.x.push(x + Math.cos(a) * speed * d);
        p.y.push(y + Math.sin(a) * speed * d);
        if (p.x.length > 10) {
          p.x.shift();
          p.y.shift();
        }
        p.life -= d;
        if (p.life <= 0 || Math.abs(p.x[p.x.length - 1] - i.x) > w * 0.62 || Math.abs(p.y[p.y.length - 1] - i.y) > w * 0.55) list[k] = spawn();
      }
    }
    if (!c.quiet && dt > 0) step(parts, dt);
    const show = Math.max(3, Math.round(parts.length * Math.min(1, den)));
    for (let k = 0; k < show; k += 1) {
      const p = parts[k];
      for (let s = 1; s < p.x.length; s += 1) {
        const b = s > p.x.length - 4 ? c.b.ink : s > p.x.length - 7 ? c.b.inkSoft : c.b.inkFaint;
        seg(b, p.x[s - 1], p.y[s - 1], p.x[s], p.y[s]);
      }
    }
    // hřebínky vln pod ostrovem, pokaždé jinam nakloněné
    const rw = rnd(seed + 3);
    for (let k = 0; k < Math.round(5 * den); k += 1) {
      const x = i.x + (rw() - 0.5) * w * 0.8;
      const y = i.y + i.r * (0.9 + rw() * 0.5) + 6 * u;
      const lean = Math.sin(time * 0.9 + k * 1.3 + seed) * 2.5 * u;
      seg(c.b.inkSoft, x - 5 * u, y + lean, x, y - 2.5 * u);
      seg(c.b.inkSoft, x, y - 2.5 * u, x + 5 * u, y - lean);
    }
  };

  /* ---------- snímek ---------- */
  const fit = (f: WxFrame) => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const key = `${Math.round(f.width * dpr)}x${Math.round(f.height * dpr)}`;
    if (key !== lastKey) {
      canvas.width = Math.round(f.width * dpr);
      canvas.height = Math.round(f.height * dpr);
      lastKey = key;
    }
  };

  function draw(dt = 0) {
    const began = performance.now();
    const f = getFrame();
    if (f.width < 10) return;
    fit(f);
    const u = f.w / f.width; // jednotek mapy na pixel
    const k = dpr / u;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!islands.length) return;
    ctx.setTransform(k, 0, 0, k, -f.x * k, -f.y * k);
    for (const id in buckets) buckets[id as StyleId].length = 0;
    stamps.length = 0;
    const moving = began - movedAt < 150;
    const viewH = (f.w * f.height) / f.width;
    const minPx = Math.max(58, Math.min(104, f.width * 0.16));
    for (const i of islands) {
      // buňka má na obrazovce aspoň 104 px (na telefonu méně); po přiblížení roste s ostrovem, čáry zůstávají stejně silné
      const w = Math.max(i.r * 2.5 + 30, minPx * u);
      if (i.x + w < f.x || i.x - w > f.x + f.w || i.y + w < f.y || i.y - w * 1.2 > f.y + viewH) continue;
      const seed = seeds.get(i.id) ?? 0;
      const quiet = lit ? !lit.has(i.id) : false;
      // tichý náčrt: pětina tahů a stojí; při pohybu mapy poloviční hustota
      const den = (quiet ? 0.2 : 1) * (moving ? 0.6 : 1) * quality;
      const cell: Cell = { i, seed, u, w, cx: i.x, top: i.y - i.r - 6 * u, den, time: quiet || reduce ? seed % 9 : t + (seed % 11), quiet, b: quiet ? quietBuckets : buckets };
      if (i.climate === 'boure') storm(cell);
      else if (i.climate === 'mlha') fog(cell);
      else if (i.climate === 'jasno') sun(cell);
      else if (i.climate === 'dusno') sultry(cell);
      else wind(cell, reduce ? 0 : dt);
    }
    // mlha: razítka (pod čárou)
    for (const s of stamps) {
      ctx.globalAlpha = s.a;
      ctx.drawImage(sprites[s.sprite], s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
    }
    ctx.globalAlpha = 1;
    // čára: jedna cesta na styl
    ctx.lineJoin = 'round';
    for (const id in buckets) {
      const b = buckets[id as StyleId];
      if (!b.length) continue;
      const st = STYLES[id as StyleId];
      ctx.strokeStyle = rgba(pal[st.color], st.alpha);
      ctx.lineWidth = st.width * u;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let n = 0; n < b.length; n += 4) {
        ctx.moveTo(b[n], b[n + 1]);
        ctx.lineTo(b[n + 2], b[n + 3]);
      }
      ctx.stroke();
    }
    // samočinné ubírání hustoty: čtenář nemá vidět trhání, raději řidší déšť
    cost = cost * 0.9 + (performance.now() - began) * 0.1;
    if (cost > 9 && quality > 0.45) {
      quality = quality > 0.7 ? 0.7 : 0.45;
      calmSince = began;
    } else if (cost < 3.5 && quality < 1) {
      if (began - calmSince > 3000) {
        quality = quality < 0.7 ? 0.7 : 1;
        calmSince = began;
      }
    } else calmSince = began;
    lastDraw = began;
  }

  const frame = (now: number) => {
    raf = 0;
    if (!running || !onScreen || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    // strop 60 snímků za sekundu: displej 120 Hz by jinak kreslil dvakrát tolik a zahříval telefon
    if (now - lastDraw >= 15) {
      last = now;
      t += dt;
      draw(dt);
    }
    raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && running && onScreen && !document.hidden && !reduce) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    kick();
  });
  io.observe(canvas);
  const onVisible = () => kick();
  document.addEventListener('visibilitychange', onVisible);

  return {
    setIslands(list: WxIsland[]) {
      islands = list;
      for (const i of list) if (!seeds.has(i.id)) seeds.set(i.id, hashId(i.id));
      for (const id of [...winds.keys()]) if (!list.some((i) => i.id === id)) winds.delete(id);
      running = list.length > 0;
      if (running) kick();
      draw();
    },
    setLit(ids: Set<string> | null) {
      lit = ids;
      draw();
    },
    /** Mapa se pohnula: překreslit hned, aby kresba držela s ostrovy (smyčka by přišla až v dalším snímku). */
    moved() {
      movedAt = performance.now();
      if (running) draw();
    },
    dispose() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      themeWatch.disconnect();
      document.removeEventListener('visibilitychange', onVisible);
      probe.remove();
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}

export type Weather = ReturnType<typeof createWeather>;

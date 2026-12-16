/**
 * Plátno pohledů Mapy známých světů (2026-11-29, styl „noční monotypie“). Pravidla: docs/mapa-pohledy-a-grafika.md,
 * oddíly B3–B7 a B12–B13. Tady je společný stroj: smyčka, barvy, razítka a dávkování čar. Co se kreslí, říkají
 * malíři v `paint-weather.ts` a `paint-lenses.ts`.
 *
 * Dvě vrstvy, každá má svou práci:
 *   - mlha (atmosféra a barva hodnoty): zrnitá razítka setřené tuše, předkreslená jednou pro každou barvu;
 *   - čára (informace): vždy ostrá, stálé tloušťky na obrazovce (0,75 / 1,1 / 1,6 px), kreslená po dávkách:
 *     jedna cesta na barvu a sílu přes všechny ostrovy.
 * Poloha se hýbe plynule, kresba se „chvěje“ jen pár krát za sekundu; každý ostrov má fázi ze svého semínka.
 */
import { dbg, dbgDraw } from '../debug';
import type { Climate, Landmark, Order } from '../../../lib/sea-signs';

export type RGB = [number, number, number];
export type FxLens = 'pocasi' | 'moc' | 'rad' | 'kompas' | 'vody' | 'tajemstvi' | 'proudy' | 'vraky' | 'prisery' | 'tvare';
type Pt = [number, number];
/** Nezmapovaný břeh (pohled Tajemství): závoj, body břehu, jiná pobřeží, kdo mezeru drží. */
export type FxFog = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  angle: number;
  shore: Pt[];
  alts: Pt[][];
  end: Pt;
  mark: Pt;
  holder: string | null;
  /** druh tajemství (barva koule) */
  kind?: string | null;
  /** Poznatelnost 0–4: čím záhadnější svět, tím větší skvrna. */
  known: number;
};
/** Mořský proud (pohled Proudy): jeden úsek mezi dvěma ostrovy s tématem. */
export type FxFlow = { id: string; pts: Pt[] };

/** Vzdálenost každého ostrova k nejbližšímu sousedovi (střed od středu), spočítaná jednou pro danou sadu ostrovů. */
const nearestCache = new WeakMap<object, Map<string, number>>();
function nearestOf(islands: Array<{ id: string; x: number; y: number }>): Map<string, number> {
  const hit = nearestCache.get(islands);
  if (hit) return hit;
  const out = new Map<string, number>();
  for (const a of islands) {
    let d = Infinity;
    for (const b of islands) if (b !== a) d = Math.min(d, Math.hypot(a.x - b.x, a.y - b.y));
    out.set(a.id, d);
  }
  nearestCache.set(islands, out);
  return out;
}
export type FxIsland = {
  id: string;
  x: number;
  y: number;
  r: number;
  climate: Climate | null;
  /** Počasí: slunce za mraky (Vyhlídka 2), slunce proráží těžší mraky. */
  overcast?: boolean;
  landmark: Landmark | null;
  /** Řád společnosti (pohled Řád). */
  order?: Order | null;
  /** Morálka a Realita 0–4, odchylka střelky ve stupních. */
  moral: number;
  real: number;
  deviation: number;
  /** Pata dominanty a její velikost na mapě, střed kompasu, body tří linek vody. */
  crest: [number, number];
  crestSize: number;
  compass: [number, number];
  rings: Array<Array<[number, number]>>;
  fog: FxFog | null;
  /** Vraky u ostrova (pohled Vraky): místo a pásmo stáří. */
  wrecks?: Array<{ x: number; y: number; band: string }>;
  /** Tři tváře (plavba ve scénách): které tváře typologie eseje ostrov nese (indexy, barva `tvar<n>`). */
  faces?: number[];
  /** Příšera (pohled Příšery): 0 klid, 1 vybraná nebo pod kurzorem, 2 ustoupí jiné. */
  monster?: { state: 0 | 1 | 2; avoid: Array<[number, number, number]> };
};
/** `du` = jednotek mapy na pixel, se kterými je právě vykreslená vrstva SVG (značky v ní mají velikost podle `du`);
 *  `mark` = nejmenší velikost dominanty v pixelech. */
export type FxFrame = { x: number; y: number; w: number; width: number; height: number; du: number; mark: number };

/** Síla čáry: 0 silná · 1 běžná · 2 jemná · 3 nejslabší · 4 tečka (kulaté konce). */
export type Level = 0 | 1 | 2 | 3 | 4;
const LEVELS: Array<{ width: number; alpha: number }> = [
  { width: 1.6, alpha: 0.92 },
  { width: 1.1, alpha: 0.84 },
  { width: 0.75, alpha: 0.56 },
  { width: 0.75, alpha: 0.3 },
  { width: 1.9, alpha: 0.72 },
];

export type Cell = {
  i: FxIsland;
  seed: number;
  /** Jednotek mapy na pixel: délky v pixelech se násobí `u`. */
  u: number;
  /** Totéž pro značky ve vrstvě SVG (mezi dvěma překresleními vrstvy se liší od `u`). */
  gu: number;
  /** Nejmenší velikost dominanty v pixelech. */
  mark: number;
  /** Šířka buňky v jednotkách mapy a horní okraj ostrova. */
  w: number;
  top: number;
  /** Hustota tahů 0–1 (pohyb mapy, filtr, výkon). */
  den: number;
  time: number;
  dt: number;
  /** Ostrov mimo filtr: tichý náčrt, stojí. */
  quiet: boolean;
  /** Náběh po přepnutí pohledu nebo po připlutí 0–1 (vlna od středu obrazovky, na zastávce postupně). */
  fade: number;
};

export type FlowCell = {
  flow: FxFlow;
  seed: number;
  u: number;
  den: number;
  time: number;
  fade: number;
};

export type FlowPainter = (p: Pen, c: FlowCell) => void;

export type Pen = {
  dark: boolean;
  ink: RGB;
  muted: RGB;
  gold: RGB;
  paper: RGB;
  /** Dávka čar dané barvy a síly; do ní se úsečky sypou přes `seg` a `dash`. */
  pen(color: RGB, level: Level): number[];
  stamp(color: RGB, x: number, y: number, w: number, h: number, alpha: number): void;
  /** Setření: měkce ohraničená krycí skvrna (v barvě papíru zakryje zemi i pobřeží pod sebou), zrno jen na okraji. */
  wipe(color: RGB, x: number, y: number, w: number, h: number, alpha: number): void;
  /** Kužel světla (jako paprsek majáku): od bodu x, y pod úhlem `angle`, dlouhý `len`, na konci široký `spread`
   *  (polovina). Hladký přechod do ztracena, na noci se světlo sčítá. `glare` 0–1 = kde po kuželi běží jasnější vlna. */
  cone(color: RGB, x: number, y: number, angle: number, len: number, spread: number, alpha: number, glare?: number): void;
  /** Barva hodnoty (podle motivu) a z ní odvozené tóny. */
  hue(value: string | null): RGB;
  /** Barva čáry z barvy hodnoty: na papíře o něco tmavší, na noci tak, jak je. */
  lineOf(hue: RGB): RGB;
  /** Stín: těžká hmota. Na papíře ztmavuje, na noci je to tlumený tón barvy (čistě tmavá by v noci zmizela). */
  shadeOf(hue: RGB): RGB;
  /** Závoj: lehký tón, kterým se barva hodnoty rozlije po papíře. */
  washOf(hue: RGB, strength?: number): RGB;
  /** Stav, který si malíř drží mezi snímky (částice větru). */
  keep<T>(key: string, init: () => T): T;
  random(): number;
};

export type Painter = (p: Pen, c: Cell) => void;

export const rnd = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
/** Spojitý šum 1D: hladká náhoda v čase (náhoda po snímcích bliká, šum plyne). */
export const noise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const h = (n: number) => {
    const s = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u;
};
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hashId = (id: string) => {
  let h = 2166136261;
  for (let k = 0; k < id.length; k += 1) h = Math.imul(h ^ id.charCodeAt(k), 16777619);
  return (h >>> 0) % 100000;
};
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hex = (v: string): RGB => [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];

export const seg = (b: number[], x1: number, y1: number, x2: number, y2: number) => {
  b.push(x1, y1, x2, y2);
};
/** Lomená čára z bodů [x, y, x, y, …]. */
export const poly = (b: number[], pts: number[], closed = false) => {
  for (let k = 2; k < pts.length; k += 2) b.push(pts[k - 2], pts[k - 1], pts[k], pts[k + 1]);
  if (closed && pts.length > 4) b.push(pts[pts.length - 2], pts[pts.length - 1], pts[0], pts[1]);
};
/** Přerušovaná linka od A do B: střídá úseky a mezery (v pixelech), posunuté o `shift`. */
export const dash = (b: number[], x1: number, y1: number, x2: number, y2: number, pattern: number[], shift: number, u: number) => {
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

/** Okraj vrstvy mlhy v pixelech a jak často se překresluje (ms). */
const MIST_PAD = 56;
const MIST_EVERY = 100;
/** Pohledy, jejichž razítka se v čase nemění: vrstva mlhy se obnoví jen po pohybu mapy nebo změně scény. */
const STILL_MIST = new Set<FxLens>(['tajemstvi', 'proudy']);

type Stamp = { sprite: HTMLCanvasElement; x: number; y: number; w: number; h: number; a: number };
type Bucket = { color: RGB; level: Level; fade: number; data: number[] };

export function createFx(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  getFrame: () => FxFrame,
  hues: Record<string, { light: string; dark: string }>,
  painters: Partial<Record<FxLens, Painter>>,
  flowPainter?: FlowPainter,
) {
  const ctx = canvas.getContext('2d')!;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let islands: FxIsland[] = [];
  let lenses: FxLens[] = [];
  let flows: Array<FxFlow & { box: [number, number, number, number]; seed: number }> = [];
  /* náběh: kdy se scéna změnila a jestli se pohledy rozbíhají postupně (zastávka plavby) */
  let sceneKey = '';
  let sceneAt = -1e9;
  /** Náběh po kouscích: `lens` = pohledy jeden po druhém (zastávka plavby), `island` = ostrovy po řadě (plavba ve scénách). */
  let stagger: false | 'lens' | 'island' = false;
  let fadeQ = 1;
  /** Ostrovy, které pracují naplno; ostatní jsou tichý náčrt (pětina tahů, stojí). null = všechny. */
  let lit: Set<string> | null = null;
  let dark = false;
  let ink: RGB = [0, 0, 0];
  let muted: RGB = [0, 0, 0];
  let gold: RGB = [0, 0, 0];
  let paper: RGB = [255, 255, 255];
  let dpr = 1;
  let t = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let onScreen = true;
  let lastDraw = 0;
  let movedAt = 0;
  let nudged = false; // tažení mapy: nakreslit v nejbližším snímku i nad strop 60 snímků
  let owed = 0; // čas, který kresba ještě nedostala (snímky bez kresby)
  let lastKey = '';
  /* samočinné ubírání: klouzavý průměr času snímku řídí hustotu tahů */
  let cost = 4;
  let quality = 1;
  let calmSince = 0;
  let quiet = false;
  const seeds = new Map<string, number>();
  const kept = new Map<string, unknown>();
  const buckets = new Map<string, Bucket>();
  type Cone = { c: RGB; x: number; y: number; a: number; len: number; spread: number; alpha: number; glare: number };
  const cones: Cone[] = [];
  const sprites = new Map<string, HTMLCanvasElement>();
  const stamps: Stamp[] = [];
  /* vrstva mlhy: razítka předkreslená s okrajem, obnovovaná po MIST_EVERY ms nebo když pohled ujede z okraje */
  const layer = document.createElement('canvas');
  const lctx = layer.getContext('2d')!;
  let mist = { valid: false, at: 0, x: 0, y: 0, u: 0 };
  const dice = rnd(4711);
  const parsed = new Map<string, { l: RGB; d: RGB }>();
  for (const [k, v] of Object.entries(hues)) parsed.set(k, { l: hex(v.light), d: hex(v.dark) });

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
    // zrno papíru: měkké skvrny ve dvou měřítkách (hladký šum), ne pixelový šum – ten by po zvětšení vypadal digitálně
    const img = x.getImageData(0, 0, size, size);
    const lat = 40;
    const cells = new Float32Array(lat * lat);
    for (let i = 0; i < cells.length; i += 1) cells[i] = r();
    const soft = (fx: number, fy: number) => {
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const tx = fx - ix;
      const ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const at = (cx: number, cy: number) => cells[(cy % lat) * lat + (cx % lat)];
      return (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy;
    };
    for (let y = 0; y < size; y += 1) {
      const row = 0.78 + 0.22 * noise(y * 0.16, 3); // vodorovné stopy po hadru
      for (let px = 0; px < size; px += 1) {
        const k = (y * size + px) * 4 + 3;
        const mottle = 0.6 * soft(px / 9, y / 6) + 0.4 * soft(px / 21 + 11, y / 14 + 7);
        const edge = Math.min(1, Math.min(px, size - 1 - px, y, size - 1 - y) / (size * 0.14));
        let a = img.data[k] * edge * row * (1 - grain * mottle * 1.5) * (0.95 + 0.05 * r());
        if (a < 10) a = 0; // skvrna končí, nerozplývá se donekonečna
        img.data[k] = a;
      }
    }
    x.putImageData(img, 0, 0);
    return cv;
  };
  /** Krycí skvrna: uprostřed plná, k okraji měkne a drolí se do zrna (setřené místo, ne vystřižená díra). */
  const cover = (c: RGB, size: number): HTMLCanvasElement => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const x = cv.getContext('2d')!;
    const img = x.createImageData(size, size);
    const r = rnd(size * 13 + 5);
    const half = size / 2;
    for (let y = 0; y < size; y += 1) {
      for (let px = 0; px < size; px += 1) {
        const dx = (px - half) / half;
        const dy = (y - half) / half;
        // okraj se vlní (tah hadrem není kružítko)
        const a0 = Math.atan2(dy, dx);
        const edge = 0.86 + 0.08 * Math.sin(a0 * 3 + 1.3) + 0.05 * Math.sin(a0 * 7 + 0.4);
        const d = Math.hypot(dx, dy) / edge;
        let a = d < 0.55 ? 1 : d > 1 ? 0 : 1 - (d - 0.55) / 0.45;
        a = a * a * (3 - 2 * a);
        // zrno jen tam, kde skvrna slábne
        if (a < 1) a *= 1 - (1 - a) * 0.8 * r();
        const k = (y * size + px) * 4;
        img.data[k] = c[0];
        img.data[k + 1] = c[1];
        img.data[k + 2] = c[2];
        img.data[k + 3] = Math.round(a * 255);
      }
    }
    x.putImageData(img, 0, 0);
    return cv;
  };
  const readTheme = () => {
    paper = cssColor('--sc-chart');
    ink = cssColor('--sc-ink');
    muted = cssColor('--sc-muted');
    gold = cssColor('--sc-gold');
    dark = paper[0] + paper[1] + paper[2] < 380;
    sprites.clear();
    buckets.clear();
    lastKey = '';
    mist.valid = false;
  };
  readTheme();
  const themeWatch = new MutationObserver(() => {
    readTheme();
    draw();
  });
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- pero pro malíře ---------- */
  const bucket = (color: RGB, level: Level) => {
    const key = `${color[0] | 0},${color[1] | 0},${color[2] | 0}|${level}|${fadeQ}`;
    let b = buckets.get(key);
    if (!b) {
      b = { color: [color[0], color[1], color[2]], level, fade: fadeQ, data: [] };
      buckets.set(key, b);
    }
    return b.data;
  };
  const pen: Pen = {
    get dark() {
      return dark;
    },
    get ink() {
      return ink;
    },
    get muted() {
      return muted;
    },
    get gold() {
      return gold;
    },
    get paper() {
      return paper;
    },
    // tichý náčrt (ostrovy mimo filtr): všechny tahy jdou do nejslabší šedé, bez barvy
    pen: (color, level) => (quiet ? bucket(muted, level === 4 ? 4 : 3) : bucket(color, level)),
    stamp(color, x, y, w, h, alpha) {
      // tichý náčrt je bez barvy: šedý otisk, aby vybraná hodnota mezi ostatními svítila
      const c = quiet ? mix(muted, paper, 0.55) : color;
      const key = `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;
      let sprite = sprites.get(key);
      if (!sprite) {
        sprite = blob(c, 192, 0.42);
        sprites.set(key, sprite);
      }
      stamps.push({ sprite, x, y, w, h, a: (quiet ? alpha * 0.3 : alpha) * fadeQ });
    },
    wipe(color, x, y, w, h, alpha) {
      // tichý náčrt (ostrov mimo filtr): krycí skvrna by nesla barvu hodnoty (rezavý mrak dusna, indigo bouře)
      // a svítila by i přes filtr; místo ní slabý šedý otisk jako u razítka (2026-12-02, majitel)
      if (quiet) {
        pen.stamp(color, x, y, w, h, alpha);
        return;
      }
      const key = `w:${color[0] | 0},${color[1] | 0},${color[2] | 0}`;
      let sprite = sprites.get(key);
      if (!sprite) {
        sprite = cover(color, 128);
        sprites.set(key, sprite);
      }
      stamps.push({ sprite, x, y, w, h, a: alpha * fadeQ });
    },
    cone(color, x, y, angle, len, spread, alpha, glare = -1) {
      if (quiet) return;
      cones.push({ c: color, x, y, a: angle, len, spread, alpha: alpha * fadeQ, glare });
    },
    hue(value) {
      const h = value ? parsed.get(value) : null;
      return h ? (dark ? h.d : h.l) : muted;
    },
    lineOf: (hue) => (dark ? hue : mix(hue, ink, 0.22)),
    shadeOf: (hue) => (dark ? mix([2, 4, 10], hue, 0.38) : mix(hue, [27, 37, 71], 0.3)),
    washOf: (hue, strength = 0.4) => mix(paper, hue, dark ? strength * 1.15 : strength),
    keep<T>(key: string, init: () => T) {
      if (!kept.has(key)) kept.set(key, init());
      return kept.get(key) as T;
    },
    random: dice,
  };

  /* ---------- snímek ---------- */
  const fit = (f: FxFrame) => {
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
    if ((!islands.length && !flows.length) || !lenses.length) return;
    ctx.setTransform(k, 0, 0, k, -f.x * k, -f.y * k);
    for (const b of buckets.values()) b.data.length = 0;
    cones.length = 0;
    // náběh: vlna od středu obrazovky ven (pravidlo A2.9), na zastávce plavby pohledy jeden po druhém (A5)
    const since = began - sceneAt;
    const waving = !reduce && since < (stagger === 'island' ? 600 + islands.length * 420 : 1100);
    const midX = f.x + f.w / 2;
    const midY = f.y + (f.w * f.height) / f.width / 2;
    const reach = Math.hypot(f.width, f.height) / 2;
    const fadeAt = (x: number, y: number, order: number) => {
      if (!waving) return 1;
      const delay = stagger === 'island' ? order * 420 : stagger ? order * 170 : Math.min(1, Math.hypot(x - midX, y - midY) / u / reach) * 380;
      return Math.max(0, Math.min(1, (since - delay) / (stagger === 'island' ? 360 : stagger ? 260 : 300)));
    };
    const quant = (v: number) => (v >= 1 ? 1 : Math.ceil(v * 4) / 4);
    stamps.length = 0;
    const moving = began - movedAt < 150;
    const viewH = (f.w * f.height) / f.width;
    // buňka má na obrazovce aspoň 104 px (na telefonu méně, aby se sousedé nepřekrývali)
    const minPx = Math.max(58, Math.min(104, f.width * 0.16));
    const near = nearestOf(islands);
    islands.forEach((i, idx) => {
      /* v hustých shlucích se buňka zmenší, aby se mraky sousedů nesléva a nepřekrývaly jim jména
         (2026-12-16, rozbor Moře světů): nejvýš o kus víc než vzdálenost k nejbližšímu ostrovu */
      const w = Math.min(Math.max(i.r * 2.5 + 30, minPx * u), Math.max(i.r * 2.2 + 14, (near.get(i.id) ?? Infinity) * 1.02));
      if (i.x + w < f.x || i.x - w > f.x + f.w || i.y + w < f.y || i.y - w * 1.2 > f.y + viewH) return;
      const seed = seeds.get(i.id) ?? 0;
      quiet = lit ? !lit.has(i.id) : false;
      // tichý náčrt: pětina tahů a stojí; při pohybu mapy menší hustota
      const den = (quiet ? 0.2 : 1) * (moving ? 0.6 : 1) * quality;
      const cell: Cell = { i, seed, u, gu: f.du || u, mark: f.mark, w, top: i.y - i.r - 6 * u, den, time: quiet || reduce ? seed % 9 : t + (seed % 11), dt: quiet || reduce ? 0 : dt, quiet, fade: 1 };
      lenses.forEach((lens, order) => {
        const paint = painters[lens];
        if (!paint) return;
        const fade = fadeAt(i.x, i.y, stagger === 'island' ? idx : order);
        if (fade <= 0) return;
        cell.fade = fade;
        fadeQ = quant(fade);
        paint(pen, cell);
      });
    });
    quiet = false;
    if (flowPainter && lenses.includes('proudy')) {
      for (const fl of flows) {
        const [x0, y0, x1, y1] = fl.box;
        if (x1 < f.x || x0 > f.x + f.w || y1 < f.y || y0 > f.y + viewH) continue;
        const fade = fadeAt((x0 + x1) / 2, (y0 + y1) / 2, 0);
        if (fade <= 0) continue;
        fadeQ = quant(fade);
        flowPainter(pen, { flow: fl, seed: fl.seed, u, den: (moving ? 0.6 : 1) * quality, time: reduce ? fl.seed % 9 : t + (fl.seed % 11), fade });
      }
    }
    fadeQ = 1;
    // mlha: razítka (pod čárou). Kreslí se do vlastní vrstvy jen desetkrát za sekundu a do snímku se z ní jen
    // přenášejí posunutá a zvětšená podle pohledu: velké průsvitné otisky jsou to nejdražší na celém plátně
    // a mění se pomalu, kdežto čára se hýbe v každém snímku.
    const pad = MIST_PAD * dpr;
    const lw = canvas.width + 2 * pad;
    const lh = canvas.height + 2 * pad;
    const zoom = mist.u ? mist.u / u : 0;
    const slid = mist.u ? Math.max(Math.abs(mist.x - f.x), Math.abs(mist.y - f.y)) / u : Infinity;
    if (waving || !mist.valid || layer.width !== lw || layer.height !== lh || (began - mist.at > MIST_EVERY && !lenses.every((l) => STILL_MIST.has(l))) || slid > MIST_PAD * 0.75 || zoom > 1.07 || zoom < 0.93) {
      if (layer.width !== lw || layer.height !== lh) {
        layer.width = lw;
        layer.height = lh;
      }
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.clearRect(0, 0, lw, lh);
      lctx.setTransform(k, 0, 0, k, -f.x * k + pad, -f.y * k + pad);
      for (const s of stamps) {
        lctx.globalAlpha = s.a;
        lctx.drawImage(s.sprite, s.x - s.w / 2, s.y - s.h / 2, s.w, s.h);
      }
      mist = { valid: true, at: began, x: f.x, y: f.y, u };
    }
    if (stamps.length) {
      const ratio = mist.u / u;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, (mist.x - f.x) * k - pad * ratio, (mist.y - f.y) * k - pad * ratio, lw * ratio, lh * ratio);
      ctx.setTransform(k, 0, 0, k, -f.x * k, -f.y * k);
    }
    // kužely světla: hladký přechod, na noci se světlo sčítá (jako paprsek majáku)
    if (cones.length) {
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (const q of cones) {
        const cos = Math.cos(q.a);
        const sin = Math.sin(q.a);
        const g = ctx.createLinearGradient(q.x, q.y, q.x + cos * q.len, q.y + sin * q.len);
        const base = (t: number) => q.alpha * (1 - t) * (1 - t * 0.4);
        const stops = [0, 0.25, 0.5, 0.75, 1];
        if (q.glare >= 0) stops.push(Math.max(0, q.glare - 0.12), Math.min(1, q.glare), Math.min(1, q.glare + 0.12));
        stops.sort((m, n) => m - n);
        for (const st of stops) {
          const boost = q.glare >= 0 ? Math.exp(-((st - q.glare) * (st - q.glare)) / 0.006) * q.alpha * 0.9 * Math.sqrt(1 - st) : 0;
          g.addColorStop(st, rgba(q.c, Math.min(1, base(st) + boost)));
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(q.x - sin * q.spread * 0.08, q.y + cos * q.spread * 0.08);
        ctx.lineTo(q.x + cos * q.len - sin * q.spread, q.y + sin * q.len + cos * q.spread);
        ctx.lineTo(q.x + cos * q.len + sin * q.spread, q.y + sin * q.len - cos * q.spread);
        ctx.lineTo(q.x + sin * q.spread * 0.08, q.y - cos * q.spread * 0.08);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // čára: jedna cesta na barvu a sílu
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const b of buckets.values()) {
      if (!b.data.length) continue;
      const st = LEVELS[b.level];
      ctx.strokeStyle = rgba(b.color, st.alpha * b.fade);
      ctx.lineWidth = st.width * u;
      ctx.beginPath();
      const d = b.data;
      // úsečky, které na sebe navazují, se spojí do jedné lomené čáry: méně konců a spojů k vykreslení
      let ex = NaN;
      let ey = NaN;
      for (let n = 0; n < d.length; n += 4) {
        if (d[n] !== ex || d[n + 1] !== ey) ctx.moveTo(d[n], d[n + 1]);
        ex = d[n + 2];
        ey = d[n + 3];
        ctx.lineTo(ex, ey);
      }
      ctx.stroke();
    }
    // samočinné ubírání hustoty: čtenář nemá vidět trhání, raději řidší kresba
    const spent = performance.now() - began;
    if (dbg.on) dbgDraw(spent);
    cost = cost * 0.9 + spent * 0.1;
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
    // čas běží i ve snímcích, které nekreslí (strop nebo kresba při tažení mapy), ať animace při posunu nestojí
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    owed = Math.min(0.05, owed + dt);
    // strop 60 snímků za sekundu: displej 120 Hz by jinak kreslil dvakrát tolik a zahříval telefon;
    // když už mapa v tomto snímku kreslila (posun prstem), druhá kresba se vynechá
    if (nudged || now - lastDraw >= 15) {
      nudged = false;
      draw(owed);
      owed = 0;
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
    /** Co kreslit (malíři v tomto pořadí) a pro které ostrovy. */
    setScene(which: FxLens[], list: FxIsland[], opts: { flows?: FxFlow[]; stagger?: boolean | 'island' } = {}) {
      lenses = which;
      islands = list;
      flows = (opts.flows ?? []).map((fl) => {
        const xs = fl.pts.map((q) => q[0]);
        const ys = fl.pts.map((q) => q[1]);
        const pad = 24;
        return { ...fl, seed: hashId(fl.id), box: [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad] as [number, number, number, number] };
      });
      for (const i of list) if (!seeds.has(i.id)) seeds.set(i.id, hashId(i.id));
      // nová scéna (jiný pohled, jiné ostrovy nebo jiný proud) se rozběhne vlnou; pouhé obnovení dat ne
      const key = `${which.join(',')}|${list.map((i) => i.id).join(',')}|${flows.map((fl) => fl.id).join(',')}`;
      if (key !== sceneKey) {
        sceneKey = key;
        sceneAt = performance.now();
        stagger = opts.stagger === 'island' ? 'island' : opts.stagger ? 'lens' : false;
        // přepnutí mezi pohledy se staršími buckety by je hromadilo: náběh začíná s čistou tabulkou
        buckets.clear();
      }
      kept.clear();
      mist.valid = false;
      running = (list.length > 0 || flows.length > 0) && which.length > 0;
      if (running) kick();
      draw();
    },
    setLit(ids: Set<string> | null) {
      lit = ids;
      mist.valid = false;
      draw();
    },
    /** Mapa se pohnula: překreslit hned, aby kresba držela s ostrovy (smyčka by přišla až v dalším snímku). */
    moved() {
      movedAt = performance.now();
      if (running && onScreen) {
        draw(owed);
        owed = 0;
      }
    },
    /** Tažení prstem: pohled se změnil mimo React. Kreslí se jednou za snímek ve smyčce (víc událostí v jednom
        snímku = jedna kresba); bez smyčky (klidný pohyb, žádná animace) hned. */
    nudge() {
      movedAt = performance.now();
      if (!running || !onScreen) return;
      if (raf) nudged = true;
      else {
        draw(owed);
        owed = 0;
      }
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
      layer.width = 0;
      layer.height = 0;
    },
  };
}

export type Fx = ReturnType<typeof createFx>;

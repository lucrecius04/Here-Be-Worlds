/**
 * Pohledy Tajemství a Proudy v plátně.
 *
 * Tajemství (hlavní tajemství světa, A4 v docs/mapa-pohledy-a-grafika.md): kartograf sever ostrova zamazal.
 * Zrnitý tah v barvě papíru setře kus země, přes něj leží skvrna v barvě toho, kdo mezeru drží, a břeh pod ní
 * pokračuje jen tečkovaně. Znak druhu tajemství a ostrá značka držitele (pečeť, praporek) jsou ve vrchní vrstvě SVG.
 *   zamčeno tvůrci       nic se nehýbe: setřené místo je zapečetěné
 *   čeká na pokračování  tečky břehu se jedna po druhé odlepují a vítr je odnáší, pak se vrátí
 *   otevřeno výkladu     pero jiných kartografů pořád dokola obtahuje jiná pobřeží a hledá to pravé
 *
 * Proudy (téma): svazek tří až čtyř vlasových proudnic mezi ostrovy s tématem. U ostrovů se rozestupují,
 * mezi nimi sbíhají; po nich plují krátké rozjasněné čárky, které ukazují směr.
 */
import { noise, rnd, seg } from './engine';
import type { FlowPainter, Painter, Pen } from './engine';

type Pt = [number, number];

/** Body lomené čáry po stejných krocích (v jednotkách mapy) s délkou od začátku a kolmicí. */
type Track = { x: Float32Array; y: Float32Array; nx: Float32Array; ny: Float32Array; s: Float32Array; len: number };

function track(pts: Pt[], step: number): Track {
  const xs: number[] = [];
  const ys: number[] = [];
  let carry = 0;
  xs.push(pts[0][0]);
  ys.push(pts[0][1]);
  for (let k = 1; k < pts.length; k += 1) {
    const [ax, ay] = pts[k - 1];
    const [bx, by] = pts[k];
    const d = Math.hypot(bx - ax, by - ay);
    let at = step - carry;
    while (at <= d) {
      xs.push(ax + ((bx - ax) * at) / d);
      ys.push(ay + ((by - ay) * at) / d);
      at += step;
    }
    carry = d - (at - step);
  }
  const last = pts[pts.length - 1];
  xs.push(last[0]);
  ys.push(last[1]);
  const n = xs.length;
  const t: Track = { x: Float32Array.from(xs), y: Float32Array.from(ys), nx: new Float32Array(n), ny: new Float32Array(n), s: new Float32Array(n), len: 0 };
  for (let k = 0; k < n; k += 1) {
    const a = Math.max(0, k - 1);
    const b = Math.min(n - 1, k + 1);
    const tx = t.x[b] - t.x[a];
    const ty = t.y[b] - t.y[a];
    const l = Math.hypot(tx, ty) || 1;
    t.nx[k] = -ty / l;
    t.ny[k] = tx / l;
    if (k) t.s[k] = t.s[k - 1] + Math.hypot(t.x[k] - t.x[k - 1], t.y[k] - t.y[k - 1]);
  }
  t.len = t.s[n - 1];
  return t;
}

/** Vyhlazení lomené čáry (Chaikin): rohy trasy se zaoblí, konce zůstanou na místě. */
function smooth(pts: Pt[], rounds = 3): Pt[] {
  let cur = pts;
  for (let r = 0; r < rounds; r += 1) {
    if (cur.length < 3) return cur;
    const next: Pt[] = [cur[0]];
    for (let k = 0; k < cur.length - 1; k += 1) {
      const [ax, ay] = cur[k];
      const [bx, by] = cur[k + 1];
      next.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    next.push(cur[cur.length - 1]);
    cur = next;
  }
  return cur;
}

/** Tečka: úsečka nulové délky v dávce s kulatými konci. */
const dot = (b: number[], x: number, y: number, u: number) => seg(b, x, y, x + 0.01 * u, y);

/* ---------- Tajemství ---------- */

export const paintMystery: Painter = (p: Pen, c) => {
  const { i, seed, u, time, quiet } = c;
  const fog = i.fog;
  if (!fog) return;
  const hue = p.hue(fog.holder);
  const line = p.lineOf(hue);
  const { cx, cy, rx, ry, angle } = fog;
  // setřené místo: krycí tah v barvě papíru zamaže zemi i pobřeží pod závojem (velikost podle Poznatelnosti)
  p.wipe(p.paper, cx, cy, rx * 2.2, ry * 2.2, 1);
  // skvrna v barvě držitele: nejméně 34 × 26 px, aby na malém ostrově nezbyla jen čárka; záhadnější svět = sytější
  const sw = Math.max(rx * 2.9, 34 * u);
  const sh = Math.max(ry * 2.7, 26 * u);
  p.stamp(p.washOf(hue, 0.62), cx, cy, sw, sh, (p.dark ? 0.62 : 0.72) + fog.known * 0.05);
  // stopy po hadru: dlouhé mírně prohnuté tahy napříč skvrnou, rovnoběžně s břehem
  const tx = -Math.sin(angle);
  const ty = Math.cos(angle);
  const r = rnd(seed + 13);
  const rag = p.pen(line, 3);
  const strokes = quiet ? 2 : 3;
  for (let k = 0; k < strokes; k += 1) {
    const off = ((k + 0.5) / strokes - 0.5) * sh * 0.5;
    const half = sw * (0.2 + 0.08 * r());
    const ox = cx + Math.cos(angle) * off;
    const oy = cy + Math.sin(angle) * off;
    let px = 0;
    let py = 0;
    for (let s = 0; s <= 8; s += 1) {
      const f = s / 8 - 0.5;
      const bow = (1 - 4 * f * f) * 2.2 * u * (k % 2 ? 1 : -1);
      const x = ox + tx * f * 2 * half + Math.cos(angle) * bow;
      const y = oy + ty * f * 2 * half + Math.sin(angle) * bow;
      if (s) seg(rag, px, py, x, y);
      px = x;
      py = y;
    }
  }
  // nezmapovaný břeh: tečky po 3,4 px
  const shore = p.keep(`taj:${i.id}`, () => track(fog.shore, 1));
  const dots = p.pen(line, 4);
  const faint = p.pen(line, 2);
  const gap = Math.max(1.2, 3.4 * u);
  const count = Math.max(4, Math.floor(shore.len / gap));
  const at = (s: number): [number, number, number, number] => {
    const k = Math.min(shore.x.length - 1, Math.round(s));
    return [shore.x[k], shore.y[k], shore.nx[k], shore.ny[k]];
  };
  // kolmice břehu míří ven od ostrova
  const outward = (x: number, y: number, nx: number, ny: number): [number, number] => ((x - i.x) * nx + (y - i.y) * ny < 0 ? [-nx, -ny] : [nx, ny]);
  for (let k = 0; k <= count; k += 1) {
    const [x, y, nx0, ny0] = at((k / count) * shore.len);
    if (fog.holder === 'ceka-na-pokracovani' && !quiet && k % 3 === 1) {
      // tečka se odlepí, vítr ji odnese od ostrova a do strany, po chvíli se na břeh vrátí
      const life = (time * 0.22 + ((k * 37 + seed) % 100) / 100) % 1;
      if (life < 0.55) {
        const [nx, ny] = outward(x, y, nx0, ny0);
        const go = (life / 0.55) * 13 * u;
        const side = Math.sin(life * 6 + k) * 3 * u;
        const qx = x + nx * go + -ny * side;
        const qy = y + ny * go + nx * side;
        if (life < 0.3) dot(dots, qx, qy, u);
        else dot(faint, qx, qy, u);
        continue;
      }
    }
    dot(dots, x, y, u);
  }
  if (fog.holder !== 'otevreno-vykladu' || !fog.alts.length) return;
  // jiná pobřeží: slabě čárkovaná, a po nich pořád dokola jezdí hledající pero
  const alts = p.keep(`taj-alt:${i.id}`, () => [...fog.alts.map((a) => track(a, 1)), shore]);
  const dashLen = 3 * u;
  const dashGap = 2.6 * u;
  const weak = p.pen(line, 3);
  const firm = p.pen(line, 1);
  const period = 7;
  const phase = ((time + (seed % 13)) % period) / period; // 0–1 přes všechna pobřeží
  const which = Math.min(alts.length - 1, Math.floor(phase * alts.length));
  const prog = phase * alts.length - which;
  alts.forEach((a, n) => {
    if (n === alts.length - 1) return; // skutečný břeh je tečkovaný výše
    for (let s = 0; s < a.len; s += dashLen + dashGap) {
      const k0 = Math.round(s);
      const k1 = Math.min(a.x.length - 1, Math.round(s + dashLen));
      seg(n === which && s < prog * a.len ? firm : weak, a.x[k0], a.y[k0], a.x[k1], a.y[k1]);
    }
  });
  if (quiet) return;
  // hrot pera: krátký šikmý tah a tečka na místě, kde pero právě kreslí
  const a = alts[which];
  const k = Math.min(a.x.length - 1, Math.round(prog * a.len));
  const px = a.x[k];
  const py = a.y[k];
  const nib = p.pen(line, 0);
  seg(nib, px, py, px + 4.5 * u, py - 6.5 * u);
  dot(dots, px, py, u);
};

/* ---------- Proudy ---------- */

export const paintFlow: FlowPainter = (p, c) => {
  const { flow, seed, u, time, den } = c;
  const hue = p.hue('proud');
  const line = p.lineOf(hue);
  const tr = p.keep(`proud:${flow.id}`, () => track(smooth(flow.pts), 2.5));
  const n = tr.x.length;
  if (n < 3) return;
  // voda proudu: zrnitý tón po celé délce, otisky těsně za sebou, aby nevznikaly korálky
  const wash = p.washOf(hue, 0.5);
  const width = Math.max(14, 26 * u);
  for (let s = 0; s < tr.len; s += Math.max(6, width * 0.42)) {
    const k = Math.min(n - 1, Math.round((s / tr.len) * (n - 1)));
    p.stamp(wash, tr.x[k], tr.y[k], width * 1.4, width * 1.4, p.dark ? 0.3 : 0.36);
  }
  // proudnice: u ostrovů od sebe, mezi nimi u sebe; každá se trochu vlní po svém
  const strands = den < 0.6 ? 3 : 4;
  const spacing = 5 * u;
  const end = 5 * u;
  const pos = (k: number, j: number): [number, number] => {
    const f = tr.s[k] / tr.len;
    const spread = 0.7 + 0.8 * (1 - Math.sin(Math.PI * f));
    const wob = (noise(tr.s[k] / 38 + j * 3.7, seed) - 0.5) * 2.4 * u;
    const off = (j - (strands - 1) / 2) * spacing * spread + wob;
    return [tr.x[k] + tr.nx[k] * off, tr.y[k] + tr.ny[k] * off];
  };
  const hair = p.pen(line, 3);
  const inner = p.pen(line, 2);
  const lit = p.pen(line, 1);
  const head = p.pen(line, 0);
  const dash = 9 * u;
  const period = 40 * u;
  for (let j = 0; j < strands; j += 1) {
    const middle = j > 0 && j < strands - 1;
    const speed = (21 + ((seed + j * 17) % 9)) * u;
    const shift = ((seed * 7 + j * 131) % 100) / 100 * period;
    let [px, py] = pos(0, j);
    for (let k = 1; k < n; k += 1) {
      const [x, y] = pos(k, j);
      const s = tr.s[k];
      if (s > end && s < tr.len - end) {
        // rozjasněná čárka pluje po směru proudu: vpředu nejsilnější, dozadu slábne
        const ph = (((s - time * speed - shift) % period) + period) % period;
        if (ph < dash && ph > dash * 0.62) seg(head, px, py, x, y);
        else if (ph < dash) seg(lit, px, py, x, y);
        else seg(middle ? inner : hair, px, py, x, y);
      }
      px = x;
      py = y;
    }
  }
};

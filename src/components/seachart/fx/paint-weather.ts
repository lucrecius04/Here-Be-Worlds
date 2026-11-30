/**
 * Pohled Počasí (nálada světa): pět podnebí, každé má svou barvu, svou kresbu a svůj pohyb.
 * Barva nese hodnotu na první pohled (zrnitý tón kolem ostrova a čáry v téže barvě), kresba a pohyb ji potvrzují.
 *   jasno  zlatá          slunce za oblakem, které dýchá září, pruhy světla, odlesky na moři
 *   mlha   stříbřitě modrá krycí chuchvalce bez čar, které se pomalu sunou přes ostrov; ostrov jen chvílemi prosvitne
 *   bouře  indigo          převalující se mrak, nárazový déšť z různé výšky, dvojí záblesk s bleskem
 *   dusno  rezavá          nízký mrak jednou siluetou (kupy a visící vaky) a tetelení horka nad ostrovem
 *   vítr   mořská zeleň    poryvy se závitkem na konci; hlavní směr bloudí
 */
import { dash, noise, poly, rnd, seg } from './engine';
import type { Cell, Painter, Pen } from './engine';

/** Blesk: nepravidelně jednou za 4–9 s, každá bouře jinak. Dvojí záblesk (rozsvítí, na okamžik zhasne, rozsvítí a dohasíná);
 *  `cyc` číslo záblesku, aby měl celý záblesk jeden tvar. */
const flashOf = (seed: number, time: number) => {
  const period = 4 + (seed % 50) / 10;
  const t = time + (seed % 97) / 7;
  const ph = t % period;
  const cyc = Math.floor(t / period);
  const v = ph < 0.07 ? 1 : ph < 0.14 ? 0.18 : ph < 0.62 ? Math.pow(1 - (ph - 0.14) / 0.48, 1.4) : 0;
  return { v, cyc };
};

const WHITE: [number, number, number] = [255, 252, 240];

const storm = (p: Pen, c: Cell) => {
  const { i, seed, u, w, top, den, time } = c;
  const cx = i.x;
  const hue = p.hue('boure');
  const line = p.lineOf(hue);
  const shade = p.shadeOf(hue);
  const cloudY = top - 18 * u;
  const { v: flash, cyc } = c.quiet ? { v: 0, cyc: 0 } : flashOf(seed, time);
  const light = p.dark ? p.washOf(WHITE, 0.62) : p.washOf(p.gold, 0.32);
  // barva bouře jako lem kolem mraku
  p.stamp(p.washOf(hue, 0.55), cx, cloudY + 0.1 * w, w * 1.5, w * 1.05, p.dark ? 0.72 : 0.62);
  // těžká hmota oblaku: krycí chuchvalce, které se pomalu převalují; dole tmavé, nahoře světlejší kupy
  for (let k = 0; k < 6; k += 1) {
    const fx = (k / 5 - 0.5) * 0.9;
    const nx = (noise(time * 0.16 + k * 3.1, seed + k) - 0.5) * 0.14 * w;
    const ny = (noise(time * 0.12 + k * 1.7, seed + k + 20) - 0.5) * 0.08 * w;
    const big = 1 - Math.abs(fx) * 0.7;
    p.wipe(shade, cx + fx * w + nx, cloudY + 0.02 * w + ny, w * (0.42 + 0.22 * big), w * (0.3 + 0.16 * big), p.dark ? 0.62 : 0.5);
  }
  for (let k = 0; k < 4; k += 1) {
    const fx = (k / 3 - 0.5) * 0.62;
    const ny = (noise(time * 0.2 + k * 2.3, seed + k + 40) - 0.5) * 0.06 * w;
    p.stamp(p.washOf(hue, 0.75), cx + fx * w, cloudY - 0.12 * w + ny, w * 0.42, w * 0.26, p.dark ? 0.55 : 0.4);
  }
  p.stamp(shade, cx - 0.06 * w, i.y, w * 0.95, w * 0.7, p.dark ? 0.5 : 0.24);
  // záblesk rozsvítí mrak zevnitř a na okamžik i ostrov pod ním
  if (flash > 0.05) {
    p.stamp(light, cx, cloudY, w * 1.25, w * 0.85, flash * (p.dark ? 0.85 : 0.7));
    p.stamp(light, cx, i.y, w * 1.25, w * 1.05, flash * (p.dark ? 0.4 : 0.35));
  }
  // jemná horní hrana oblaku
  const sway = Math.sin(time * 0.3 + seed) * 2.5 * u;
  const x0 = cx - 0.46 * w;
  const span = 0.92 * w;
  const steps = Math.max(8, Math.round((span / u / 6) * den));
  const edge = p.pen(line, 3);
  let px = 0;
  let py = 0;
  for (let k = 0; k <= steps; k += 1) {
    const x = x0 + (span * k) / steps + sway;
    const y = cloudY - 0.2 * w - (7 * Math.abs(Math.sin(k * 0.42 + seed)) + 3.5 * noise(k * 0.4 + time * 0.2, seed + 2)) * u;
    if (k && k % 6 !== 0) seg(edge, px, py, x, y);
    px = x;
    py = y;
  }
  // déšť: krátké kapky, každá jinak rychlá a dlouhá, vypadávají z mraku v různé výšce a nárazově, ne v pevném rytmu
  const baseY = cloudY + 0.08 * w;
  const reach = i.r * 1.1 + 0.24 * w;
  const gust = 0.5 + 0.45 * noise(time * 0.22, seed + 5);
  const lean = -0.28 + 0.07 * Math.sin(time * 0.17 + seed);
  const drops = Math.round(84 * Math.min(1, den + 0.1));
  const pens = [p.pen(line, 1), p.pen(line, 2), p.pen(line, 3)];
  const travel = reach + 0.16 * w;
  for (let k = 0; k < drops; k += 1) {
    const r = rnd(seed * 31 + k * 977);
    const speed = (130 + r() * 110) * u;
    const t0 = time * speed + r() * travel;
    const lap = Math.floor(t0 / travel);
    const ph = t0 - lap * travel;
    const rr = rnd(seed * 7 + k * 131 + lap * 7919);
    rr();
    if (rr() > gust) continue;
    const dx = cx + (rr() - 0.5) * 0.92 * w;
    const dy = baseY - rr() * 0.16 * w;
    const fall = reach * (0.55 + rr() * 0.45);
    if (ph > fall) continue;
    const len = (6 + rr() * 11) * u;
    const f = ph / fall;
    const b = f < 0.14 || f > 0.8 ? pens[2] : k % 4 === 0 ? pens[0] : pens[1];
    seg(b, dx + lean * ph, dy + ph, dx + lean * (ph + len), dy + ph + len);
  }
  // blesk: zlatá lomená čára s odbočkami, záře kolem a bílé jádro; během jednoho záblesku má stejný tvar
  if (flash > 0.05) {
    const r = rnd(seed * 3 + cyc * 4099);
    const pts: number[] = [];
    let bx = cx + (r() - 0.5) * 0.36 * w;
    let by = baseY - 0.04 * w;
    pts.push(bx, by);
    const end = i.y + i.r * (0.1 + r() * 0.4);
    while (by < end) {
      bx += (r() - 0.45) * 15 * u;
      by += (8 + r() * 11) * u;
      pts.push(bx, by);
    }
    const branches: number[][] = [];
    for (let n = 2; n < pts.length - 2; n += 2) {
      if (r() > 0.36) continue;
      const side = r() < 0.5 ? -1 : 1;
      let qx = pts[n];
      let qy = pts[n + 1];
      const br = [qx, qy];
      for (let m = 0; m < 2 + Math.floor(r() * 3); m += 1) {
        qx += side * (5 + r() * 9) * u;
        qy += (5 + r() * 8) * u;
        br.push(qx, qy);
      }
      branches.push(br);
    }
    if (p.dark) for (let n = 0; n < pts.length; n += 4) p.stamp(p.gold, pts[n], pts[n + 1], 40 * u, 40 * u, flash * 0.6);
    const strong = flash > 0.5;
    const gold = p.pen(p.gold, 4);
    poly(gold, pts);
    if (strong) poly(gold, pts.map((v, n) => (n % 2 ? v : v + 0.9 * u)));
    poly(p.pen(p.dark ? WHITE : p.ink, strong ? 1 : 3), pts);
    const twig = p.pen(p.gold, strong ? 1 : 2);
    for (const br of branches) poly(twig, br);
  }
};

const fog = (p: Pen, c: Cell) => {
  const { i, seed, u, w, time, quiet } = c;
  const hue = p.hue('mlha');
  // mlha bez čar: krycí chuchvalce, které se pomalu sunou přes ostrov, přicházejí a odcházejí; ostrov pod nimi
  // jen chvílemi prosvitne. Hustota sotva znatelně dýchá.
  const tone = p.washOf(hue, p.dark ? 0.5 : 0.42);
  const bright = p.washOf(hue, p.dark ? 0.68 : 0.3);
  const put = (col: typeof tone, x: number, y: number, ww: number, hh: number, a: number) =>
    quiet ? p.stamp(col, x, y, ww, hh, a * 0.7) : p.wipe(col, x, y, ww, hh, a);
  p.stamp(tone, i.x, i.y, w * 1.45, w * 1.05, p.dark ? 0.75 : 0.85);
  const breath = 0.86 + 0.14 * noise(time * 0.11, seed + 3);
  // jádro mlhy leží na ostrově stále (aby z něj byl vidět jen tušený obrys), chuchvalce kolem se pohybují
  put(tone, i.x, i.y + i.r * 0.08, i.r * 3.9, i.r * 3.5, (p.dark ? 0.88 : 0.84) * (0.86 + 0.14 * noise(time * 0.15, seed + 9)));
  const span = Math.max(w * 0.95, i.r * 2.4) * 1.1;
  const puffs = 12;
  for (let k = 0; k < puffs; k += 1) {
    const r = rnd(seed * 17 + k * 389);
    const dir = k % 2 ? 1 : -1;
    const speed = (2.4 + r() * 3.2) * u;
    const pos = (((time * speed * dir + (k / puffs) * span + r() * 0.2 * span) % span) + span) % span;
    const env = Math.sin((pos / span) * Math.PI);
    const x = i.x - span / 2 + pos;
    const y = i.y + (r() - 0.5) * i.r * 1.6 + (noise(time * 0.07 + k, seed + k) - 0.5) * 8 * u;
    const ww = Math.max(w * 0.5, i.r * 1.3) * (0.8 + 0.5 * r());
    const hh = ww * (0.42 + 0.2 * r());
    put(tone, x, y, ww, hh, (0.5 + 0.22 * r()) * Math.pow(env, 0.6) * breath);
  }
  // světlejší cáry nahoře plují rychleji a dávají mlze pohyb
  for (let k = 0; k < 4; k += 1) {
    const r = rnd(seed * 23 + k * 211);
    const dir = k % 2 ? -1 : 1;
    const speed = (5 + r() * 4) * u;
    const pos = (((time * speed * dir + (k / 4) * span) % span) + span) % span;
    const env = Math.sin((pos / span) * Math.PI);
    const ww = Math.max(w * 0.36, i.r) * (0.8 + 0.4 * r());
    put(bright, i.x - span / 2 + pos, i.y + (r() - 0.5) * i.r * 1.4, ww, ww * 0.34, 0.32 * env * breath);
  }
};

const sun = (p: Pen, c: Cell) => {
  const { i, seed, u, w, top, den, time } = c;
  const cx = i.x;
  const hue = p.hue('jasno');
  const bright = p.pen(hue, 1);
  const soft = p.pen(hue, 2);
  // teplé světlo rozlité přes ostrov
  p.stamp(p.washOf(hue, 0.55), cx - 0.04 * w, i.y - 0.12 * w, w * 1.15, w * 0.95, p.dark ? 0.5 : 0.7);
  // slunce za okrajem oblaku vlevo nahoře: dýchá (záře a paprsky se pomalu nadouvají), občas se rozzáří;
  // paprsky se velmi pomalu otáčejí a střídavě slábnou
  const sx = cx - 0.26 * w;
  const sy = top - 0.16 * w;
  const rs = 5.5 * u;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.45 + seed);
  const flare = c.quiet ? 0 : Math.pow(Math.max(0, Math.sin(time * 0.31 + seed * 1.3)), 8);
  const halo = rs * (6.5 + 2.2 * pulse + 3 * flare);
  p.stamp(p.dark ? hue : p.washOf(hue, 0.85), sx, sy, halo, halo, (p.dark ? 0.5 : 0.36) + 0.3 * pulse + 0.2 * flare);
  p.stamp(p.dark ? hue : p.washOf(hue, 0.85), sx, sy, halo * 0.55, halo * 0.55, (p.dark ? 0.45 : 0.3) + 0.35 * pulse + 0.2 * flare);
  p.stamp(p.dark ? p.washOf(WHITE, 0.55) : hue, sx, sy, rs * 3, rs * 3, Math.min(1, (p.dark ? 0.7 : 0.45) + 0.3 * pulse));
  const turn = time * 0.05 + (seed % 10) * 0.1;
  const rays = Math.max(8, Math.round(14 * Math.min(1, den + 0.15)));
  const strong = p.pen(hue, 0);
  for (let k = 0; k < rays; k += 1) {
    const a = turn + (k / rays) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(time * 0.6 + k * 2.1 + seed);
    const inner = rs + 3 * u;
    const outer = inner + (k % 2 ? 5 : 10) * u * (0.7 + 0.25 * glow + 0.35 * pulse + 0.6 * flare);
    const b = k % 2 === 0 ? (glow > 0.35 ? (pulse > 0.7 || flare > 0.3 ? strong : bright) : soft) : pulse > 0.6 ? bright : soft;
    seg(b, sx + Math.cos(a) * inner, sy + Math.sin(a) * inner, sx + Math.cos(a) * outer, sy + Math.sin(a) * outer);
  }
  // tři přerušené pruhy světla padají od slunce přes ostrov a sílí se zářením slunce
  for (let k = 0; k < 3; k += 1) {
    const a = 0.62 + k * 0.3 + Math.sin(time * 0.12 + seed + k) * 0.05;
    const from = rs + 18 * u;
    const len = (0.32 + 0.1 * k) * w + i.r * 0.5;
    dash(pulse > 0.65 || flare > 0.3 ? bright : soft, sx + Math.cos(a) * from, sy + Math.sin(a) * from, sx + Math.cos(a) * (from + len), sy + Math.sin(a) * (from + len), [11, 6, 5, 6], time * 4 + k * 9, u);
  }
  const disc = p.pen(hue, 0);
  const arc = 14;
  for (let k = 0; k < arc; k += 1) {
    const a0 = (k / arc) * Math.PI * 2;
    const a1 = ((k + 1) / arc) * Math.PI * 2;
    seg(disc, sx + Math.cos(a0) * rs, sy + Math.sin(a0) * rs, sx + Math.cos(a1) * rs, sy + Math.sin(a1) * rs);
  }
  // dva malé oblaky plují přes slunce
  const cloud = p.pen(p.muted, 1);
  const base = p.pen(p.ink, 2);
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
      seg(cloud, px, py, x, y);
      px = x;
      py = y;
    }
    seg(base, ox - cw, oy, ox + cw, oy);
  }
  // krátké zlaté odlesky na moři pod ostrovem se rozsvěcují a hasnou
  const r = rnd(seed + 5);
  const glints = Math.round(9 * den);
  for (let k = 0; k < glints; k += 1) {
    const gx = i.x + (r() - 0.5) * w * 0.9;
    const gy = i.y + i.r * (0.75 + r() * 0.7) + 4 * u;
    const on = Math.sin(time * (0.7 + r()) + k * 1.9 + seed);
    if (on > 0.2) seg(soft, gx - (2 + on * 3) * u, gy, gx + (2 + on * 3) * u, gy);
  }
};

const sultry = (p: Pen, c: Cell) => {
  const { i, seed, u, w, top, den, time } = c;
  const cx = i.x;
  const hue = p.hue('dusno');
  const line = p.lineOf(hue);
  // rezavý opar leží na celém ostrově a sotva znatelně dýchá
  const breathe = Math.sin(time * 0.7 + seed);
  p.stamp(p.washOf(hue, 0.55), cx, i.y - 0.02 * w, w * 1.2, w * 0.95, (p.dark ? 0.6 : 0.72) + breathe * 0.06);
  // nízký těžký mrak leží hned na ostrově: jedna souvislá silueta. Nahoře nízké kupy, dole těžké vaky (mammaty),
  // které se pomalu prověšují; uvnitř krycí hmota, takže horní část ostrova pod mrakem mizí
  const lidY = top + i.r * 0.3 + breathe * 1.2 * u;
  const H = Math.max(0.26 * w, 22 * u);
  const half = 0.46 * w;
  const xL = cx - half;
  const xR = cx + half;
  const mass = p.dark ? p.washOf(hue, 0.32) : p.shadeOf(hue);
  for (let k = -1; k <= 1; k += 1) p.wipe(mass, cx + k * half * 0.58, lidY - H * 0.4, half * 1.3, H * 1.5, p.dark ? 0.82 : 0.46);
  p.stamp(p.washOf(hue, 0.7), cx, lidY - H * 0.78, half * 1.6, H * 0.8, p.dark ? 0.45 : 0.3);
  const prof = (x: number) => Math.max(0, Math.sin((Math.PI * (x - xL)) / (xR - xL)));
  const yb = (x: number) => lidY - H * (0.2 + 0.62 * prof(x));
  const pts: number[] = [];
  const cap = H * 0.12;
  // levý konec: oblouk zdola nahoru
  for (let s = 0; s <= 4; s += 1) {
    const a = Math.PI / 2 + (s / 4) * Math.PI;
    pts.push(xL + Math.cos(a) * cap, lidY - cap + Math.sin(a) * cap);
  }
  // horní obrys: řada nestejných kulatých kup (polovina elipsy), nejvyšší uprostřed
  const bumps = Math.max(5, Math.min(7, Math.round(half / (11 * u))));
  const wr = rnd(seed + 41);
  const widths = Array.from({ length: bumps }, (_, k) => {
    const edge = 1 - Math.abs((k + 0.5) / bumps - 0.5) * 2;
    return (0.55 + 0.6 * edge) * (0.8 + 0.4 * wr());
  });
  const sum = widths.reduce((a, b) => a + b, 0);
  let x0 = xL;
  for (let k = 0; k < bumps; k += 1) {
    const bw = ((xR - xL) * widths[k]) / sum;
    const mid = prof(x0 + bw / 2);
    const rise = Math.min(bw * 0.5, H * (0.14 + 0.24 * mid)) * (0.85 + 0.15 * noise(k * 1.9, seed)) * (1 + 0.04 * Math.sin(time * 0.4 + k + seed));
    for (let s = 1; s <= 10; s += 1) {
      const f = s / 10;
      const x = x0 + bw * f;
      pts.push(x, yb(x) - Math.sqrt(Math.max(0, 1 - (2 * f - 1) * (2 * f - 1))) * rise);
    }
    x0 += bw;
  }
  // pravý konec: oblouk shora dolů
  for (let s = 1; s <= 4; s += 1) {
    const a = -Math.PI / 2 + (s / 4) * Math.PI;
    pts.push(xR + Math.cos(a) * cap, lidY - cap + Math.sin(a) * cap);
  }
  // spodek: těžké vaky zprava doleva, každý se prověšuje ve svém rytmu
  const pouches = Math.max(4, Math.min(7, Math.round(half / (10 * u))));
  const pw = (xR - xL) / pouches;
  for (let k = pouches - 1; k >= 0; k -= 1) {
    const x1 = xL + (k + 1) * pw;
    const edge = 1 - Math.abs((k + 0.5) / pouches - 0.5) * 2;
    const sag = (4 + 4.5 * edge + 1.4 * Math.sin(time * 0.55 + k * 1.7 + seed)) * u;
    for (let s = 1; s <= 6; s += 1) {
      const f = s / 6;
      pts.push(x1 - pw * f, lidY + Math.sin(f * Math.PI) * sag);
    }
  }
  poly(p.pen(line, 1), pts, true);
  // tetelení horka: zvlněné svislé vlásky stoupají od ostrova k mraku a cestou slábnou
  if (c.quiet) return;
  const waves = Math.max(3, Math.round(6 * Math.min(1, den + 0.2)));
  const r = rnd(seed + 77);
  const mid = p.pen(line, 1);
  const faint = p.pen(line, 2);
  const rise = Math.max(14 * u, i.r * 0.7 + 6 * u);
  for (let k = 0; k < waves; k += 1) {
    const bx = cx + ((k + 0.5) / waves - 0.5 + (r() - 0.5) * 0.12) * w * 0.66;
    const speed = 0.14 + r() * 0.08;
    const life = (time * speed + r()) % 1;
    const len = (17 + r() * 9) * u;
    const baseY = i.y + i.r * 0.55 - life * rise;
    const b = life < 0.18 || life > 0.72 ? faint : mid;
    let px = 0;
    let py = 0;
    for (let s = 0; s <= 8; s += 1) {
      const yy = baseY - (len * s) / 8;
      const xx = bx + Math.sin(s * 1.05 - time * 2.2 + k * 2.3) * 2.3 * u;
      if (s) seg(b, px, py, xx, yy);
      px = xx;
      py = yy;
    }
  }
};

const wind = (p: Pen, c: Cell) => {
  const { i, seed, u, w, den, time } = c;
  const hue = p.hue('vitr');
  const line = p.lineOf(hue);
  p.stamp(p.washOf(hue, 0.5), i.x, i.y, w * 1.15, w * 0.9, p.dark ? 0.4 : 0.52);
  // poryvy jako na starých mapách: dlouhé plynulé tahy, které přeletí přes ostrov a na konci se stočí do závitku.
  // Hlavní směr větru bloudí (každou chvíli fouká odjinud), tahy se navíc vlní podle pole ze šumu.
  if (c.quiet) return;
  const base = noise(time * 0.045, seed) * Math.PI * 4 + seed;
  const field = (x: number, y: number) =>
    base + 0.42 * Math.sin((y - i.y) / (0.22 * w) + time * 0.3 + seed) + 0.3 * Math.cos((x - i.x) / (0.26 * w) - time * 0.25);
  const head = p.pen(line, 0);
  const body = p.pen(line, 1);
  const tail = p.pen(line, 2);
  const hair = p.pen(line, 3);
  const gusts = Math.max(3, Math.round(5 * Math.min(1, den + 0.2)));
  const step = w * 0.03;
  for (let g = 0; g < gusts; g += 1) {
    const life = 2.2 + (g % 3) * 0.5;
    const tt = time / life + g / gusts;
    const lap = Math.floor(tt);
    const ph = tt - lap;
    const r = rnd(seed * 13 + g * 101 + lap * 7907);
    r(); // první číslo z blízkých semínek je skoro stejné
    r();
    // začátek poryvu kdekoli nad ostrovem, posunutý proti větru o půl délky tahu
    const off = (r() - 0.5) * Math.max(0.8 * w, i.r * 2);
    const along = (r() - 0.5) * 0.4 * w - 0.32 * w;
    let x = i.x + Math.cos(base) * along - Math.sin(base) * off;
    let y = i.y + (Math.sin(base) * along + Math.cos(base) * off) * 0.8;
    // osa poryvu: pole ze šumu a na konci závitek
    const axis = [x, y];
    const ang: number[] = [base];
    let a = base;
    for (let n = 0; n < 20; n += 1) {
      a = field(x, y);
      x += Math.cos(a) * step;
      y += Math.sin(a) * step * 0.8;
      axis.push(x, y);
      ang.push(a);
    }
    const curl = r() < 0.7;
    if (curl) {
      const turnDir = r() < 0.5 ? -1 : 1;
      let len = step * 0.9;
      for (let n = 0; n < 11; n += 1) {
        a += turnDir * 0.64;
        len *= 0.86;
        x += Math.cos(a) * len;
        y += Math.sin(a) * len;
        axis.push(x, y);
        ang.push(a);
      }
    }
    const count = axis.length / 2;
    const win = 12;
    const at = ph * (count + win);
    const late = ph > 0.86;
    // svazek dvou tří souběžných vláken, která se vlní; jen první dojde až do závitku
    const strands = 2 + (r() < 0.5 ? 1 : 0);
    for (let sIdx = 0; sIdx < strands; sIdx += 1) {
      const side = (sIdx - (strands - 1) / 2) * 4.2 * u;
      const lag = sIdx * 2.5;
      const last = sIdx === 0 ? count - 1 : count - 1 - (curl ? 12 : 3) - sIdx * 2;
      const from = Math.max(1, Math.floor(at - lag - win + sIdx * 2));
      const to = Math.min(last, Math.floor(at - lag));
      const pt = (n: number) => {
        const nrm = ang[n] + Math.PI / 2;
        const fade = sIdx && n > count - 1 - (curl ? 12 : 0) ? 0 : 1;
        const wave = Math.sin(n * 0.8 - time * 4 + g + sIdx) * 2.4 * u;
        const d = (side + wave) * fade;
        return [axis[2 * n] + Math.cos(nrm) * d, axis[2 * n + 1] + Math.sin(nrm) * d];
      };
      for (let n = from; n <= to; n += 1) {
        const back = at - lag - n;
        const b = late || sIdx === 2 ? hair : back < 4 ? (sIdx ? body : head) : back < 8 ? (sIdx ? tail : body) : hair;
        const [ax, ay] = pt(n - 1);
        const [bx, by] = pt(n);
        seg(b, ax, ay, bx, by);
      }
    }
  }
  const body2 = tail;
  // hřebínky vln pod ostrovem, pokaždé jinam nakloněné
  const rw = rnd(seed + 3);
  for (let k = 0; k < Math.round(5 * den); k += 1) {
    const x = i.x + (rw() - 0.5) * w * 0.8;
    const y = i.y + i.r * (0.9 + rw() * 0.5) + 6 * u;
    const lean = Math.sin(time * 0.9 + k * 1.3 + seed) * 2.5 * u;
    seg(body2, x - 5 * u, y + lean, x, y - 2.5 * u);
    seg(body2, x, y - 2.5 * u, x + 5 * u, y - lean);
  }
};

const BY_CLIMATE = { jasno: sun, mlha: fog, boure: storm, dusno: sultry, vitr: wind } as const;

export const paintWeather: Painter = (p, c) => {
  if (c.i.climate) BY_CLIMATE[c.i.climate](p, c);
};

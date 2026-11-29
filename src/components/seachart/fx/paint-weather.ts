/**
 * Pohled Počasí (nálada světa): pět podnebí, každé má svou barvu, svou kresbu a svůj pohyb.
 * Barva nese hodnotu na první pohled (zrnitý tón kolem ostrova a čáry v téže barvě), kresba a pohyb ji potvrzují.
 *   jasno  zlatá          slunce za oblakem, pruhy světla, odlesky na moři
 *   mlha   stříbřitě modrá dlouhé vodorovné pásy, které se pomalu sunou proti sobě; ostrov pod závojem mizí
 *   bouře  indigo          těžký mrak, šikmý déšť, zlatý blesk
 *   dusno  rezavá          nízký mrak s těžkým břichem a tetelení horka nad ostrovem
 *   vítr   mořská zeleň    stopy větru, které se stáčejí pokaždé jinam
 */
import { dash, noise, poly, rnd, seg } from './engine';
import type { Cell, Painter, Pen } from './engine';

/** Jak moc právě svítí blesk (1 → 0): nepravidelně jednou za 4–9 s, každá bouře jinak. */
const flashOf = (seed: number, time: number) => {
  const period = 4 + (seed % 50) / 10;
  const phase = (time + (seed % 97) / 7) % period;
  return phase < 0.42 ? 1 - phase / 0.42 : 0;
};

const storm = (p: Pen, c: Cell) => {
  const { i, seed, u, w, top, den, time } = c;
  const cx = i.x;
  const hue = p.hue('boure');
  const line = p.lineOf(hue);
  const boil = Math.floor(time * 6);
  const cloudY = top - 16 * u;
  const flash = flashOf(seed, time);
  // barva bouře jako lem kolem mraku, přes ni těžká hmota oblaku a stín, který padá na ostrov
  p.stamp(p.washOf(hue, 0.5), cx, cloudY + 0.12 * w, w * 1.25, w * 0.95, p.dark ? 0.7 : 0.62);
  for (let k = 0; k < 3; k += 1) {
    const nx = (noise(time * 0.18 + k * 3.1, seed + k) - 0.5) * 0.16 * w;
    const ny = (noise(time * 0.14 + k * 1.7, seed + k + 20) - 0.5) * 0.08 * w;
    p.stamp(p.shadeOf(hue), cx + (k - 1) * 0.3 * w + nx, cloudY + ny, w * 0.86, w * 0.56, flash > 0.5 ? 0.4 : p.dark ? 0.9 : 0.72);
  }
  p.stamp(p.shadeOf(hue), cx - 0.06 * w, i.y, w * 0.95, w * 0.7, p.dark ? 0.5 : 0.24);
  // přerušená horní hrana oblaku a krátký šraf základny, ze které padá déšť
  const sway = Math.sin(time * 0.3 + seed) * 2.5 * u;
  const x0 = cx - 0.42 * w;
  const span = 0.84 * w;
  const steps = Math.max(8, Math.round((span / u / 5) * den));
  const edge = p.pen(line, 2);
  let px = 0;
  let py = 0;
  for (let k = 0; k <= steps; k += 1) {
    const x = x0 + (span * k) / steps + sway;
    const y = cloudY - 0.14 * w - (7 * Math.abs(Math.sin(k * 0.42 + seed)) + 3.5 * noise(k * 0.4, seed + 2)) * u;
    if (k && (k + boil) % 5 !== 0) seg(edge, px, py, x, y);
    px = x;
    py = y;
  }
  const baseY = cloudY + 0.1 * w;
  const rb = rnd(seed + boil);
  const hatch = p.pen(line, 2);
  for (let x = x0; x < x0 + span; x += (3 * u) / den) {
    const y = baseY + (rb() - 0.5) * 2.4 * u;
    seg(hatch, x + sway, y - 4 * u, x + sway - 2.4 * u, y + 4 * u);
  }
  // déšť: dlouhé rovné linky v pevném rytmu, přerušené do dvou tří úseků; tři sytosti
  const reach = i.r * 1.15 + 0.2 * w;
  const sets: Array<[0 | 1 | 2 | 3, number, number[], number]> = [
    [1, 9.5, [38, 8, 22, 10], 95],
    [2, 7.2, [28, 12, 34, 9], 78],
    [3, 5.6, [18, 10, 44, 14], 64],
  ];
  sets.forEach(([level, gap, pattern, speed], gi) => {
    const b = p.pen(line, level);
    let n = 0;
    for (let x = x0 + gi * 3 * u; x < x0 + span; x += (gap * u) / den, n += 1) {
      const far = 0.72 + ((n * 53 + gi * 29) % 28) / 100; // linky končí různě hluboko
      dash(b, x, baseY + 2 * u, x - reach * 0.34 * far, baseY + 2 * u + reach * far, pattern, -time * speed - ((n * 37 + gi * 13) % 71), u);
    }
  });
  // blesk: zlatá lomená čára, krátce silná, pak dozvuk tenkou linkou
  if (flash > 0 && !c.quiet) {
    const r = rnd(seed + Math.floor(time / 2));
    let bx = cx + (r() - 0.5) * 0.3 * w;
    let by = baseY;
    const b = p.pen(p.gold, flash > 0.5 ? 0 : 2);
    while (by < i.y + i.r * 0.4) {
      const nx = bx + (r() - 0.42) * 16 * u;
      const ny = by + (9 + r() * 12) * u;
      seg(b, bx, by, nx, ny);
      bx = nx;
      by = ny;
    }
  }
};

const fog = (p: Pen, c: Cell) => {
  const { i, seed, u, w, den, time } = c;
  const hue = p.hue('mlha');
  const line = p.lineOf(hue);
  // závoj: stříbřitě modrý tón vytřený přes ostrov; pásy se sunou do strany různou rychlostí, ostrov pod nimi mizí
  const veil = p.washOf(hue, p.dark ? 0.42 : 0.5);
  for (let k = 0; k < 4; k += 1) {
    const span = w * 1.1;
    const drift = (((time * (2.2 + (k % 3) * 1.0) * u * (k % 2 ? 1 : -1) + k * 0.31 * span + (seed % 13) * u) % span) + span) % span;
    const y = i.y + (k - 1.5) * i.r * 0.46 + (noise(time * 0.1 + k, seed + k) - 0.5) * 6 * u;
    p.stamp(veil, i.x - span / 2 + drift, y, w * 0.86, w * 0.4, p.dark ? 0.82 : 0.9);
  }
  // pásy mlhy: dlouhé, lehce zvlněné vodorovné tahy jako ve staré rytině. Nic nebliká: tahy jen pomalu kloužou,
  // liché doprava, sudé doleva, a každý má jednu dvě mezery, které putují s ním.
  const height = i.r * 2 + 0.2 * w;
  const rows = Math.max(4, Math.min(8, Math.round((height / u / 13) * Math.min(1, den + 0.25))));
  const stepX = 7 * u;
  for (let row = 0; row < rows; row += 1) {
    const mid = 1 - Math.abs((row + 0.5) / rows - 0.5) * 2; // 0 na kraji, 1 uprostřed
    const y0 = i.y - i.r - 0.08 * w + (height * (row + 0.5)) / rows;
    const half = w * (0.3 + 0.2 * mid) * (0.9 + 0.2 * noise(row * 1.7, seed));
    const dir = row % 2 ? 1 : -1;
    const slide = time * (3.2 + (row % 3) * 1.3) * dir * u;
    const period = (64 + ((seed + row * 23) % 40)) * u;
    const gap = (10 + (row % 3) * 4) * u;
    const strong = p.pen(line, mid > 0.45 ? 1 : 2);
    const soft = p.pen(line, 3);
    let px = 0;
    let py = 0;
    for (let x = -half, n = 0; x <= half + stepX * 0.5; x += stepX, n += 1) {
      const wx = i.x + x;
      const wy = y0 + Math.sin((x + slide * 0.6) / (17 * u) + row * 1.9 + seed) * 1.7 * u;
      if (n) {
        const along = ((((x - slide) % period) + period) % period) + (row % 2 ? 0 : period * 0.37);
        const open = along % period < gap || (row % 3 === 0 && Math.abs((along % period) - period * 0.55) < gap * 0.4);
        // konce tahu slábnou do nejjemnější čáry, takže pás nemá ostrý začátek
        const end = Math.abs(x) > half - 16 * u;
        if (!open) seg(end ? soft : strong, px, py, wx, wy);
      }
      px = wx;
      py = wy;
    }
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
    seg(k % 2 === 0 && glow > 0.35 ? bright : soft, sx + Math.cos(a) * inner, sy + Math.sin(a) * inner, sx + Math.cos(a) * outer, sy + Math.sin(a) * outer);
  }
  // tři přerušené pruhy světla padají od slunce přes ostrov
  for (let k = 0; k < 3; k += 1) {
    const a = 0.62 + k * 0.3 + Math.sin(time * 0.12 + seed + k) * 0.05;
    const from = rs + 18 * u;
    const len = (0.32 + 0.1 * k) * w + i.r * 0.5;
    dash(soft, sx + Math.cos(a) * from, sy + Math.sin(a) * from, sx + Math.cos(a) * (from + len), sy + Math.sin(a) * (from + len), [11, 6, 5, 6], time * 4 + k * 9, u);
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
  // nízký těžký mrak leží hned na ostrově: široký, plochý, s tmavým břichem
  const lidY = top + 3 * u + breathe * 1.2 * u;
  const cloudH = Math.max(0.24 * w, 20 * u);
  const half = 0.5 * w;
  for (let k = 0; k < 3; k += 1) p.stamp(p.shadeOf(hue), cx + (k - 1) * 0.3 * w, lidY - cloudH * 0.5, w * 0.8, cloudH * 1.9, p.dark ? 0.95 : 0.62);
  // břicho mraku: dvě řady těžkých vaků, které visí dolů a pomalu se prověšují (každý ve svém rytmu)
  const belly = p.pen(line, 0);
  const inner = p.pen(line, 1);
  const hair = p.pen(line, 2);
  const row = (y: number, count: number, span: number, depth: number, b: number[], shift: number) => {
    const pw = (2 * span) / count;
    for (let k = 0; k < count; k += 1) {
      const x0 = cx - span + k * pw;
      const edge = 1 - Math.abs((k + 0.5) / count - 0.5) * 2;
      const sag = depth * (0.55 + 0.6 * edge + 0.22 * Math.sin(time * 0.55 + k * 1.7 + seed + shift)) * u;
      const pts: number[] = [];
      for (let s = 0; s <= 6; s += 1) {
        const f = s / 6;
        pts.push(x0 + pw * f, y + Math.sin(f * Math.PI) * sag);
      }
      poly(b, pts);
    }
  };
  const pouches = Math.max(4, Math.min(7, Math.round(half / (10 * u))));
  row(lidY, pouches, half, 6.2, belly, 0);
  row(lidY - cloudH * 0.36, Math.max(3, pouches - 1), half * 0.86, 4.2, inner, 2.1);
  if (den > 0.5) row(lidY - cloudH * 0.68, Math.max(3, pouches - 2), half * 0.66, 3, hair, 4.3);
  // horní obrys mraku: nízká řada nestejných kup
  const bumps = Math.max(3, pouches - 2);
  const bw = (half * 1.84) / bumps;
  for (let k = 0; k < bumps; k += 1) {
    const x0 = cx - half * 0.92 + k * bw;
    const edge = 1 - Math.abs((k + 0.5) / bumps - 0.5) * 2;
    const baseY = lidY - cloudH * (0.52 + 0.3 * edge);
    const rise = (3 + 4.5 * edge + 2 * noise(k * 1.9, seed)) * u;
    const pts: number[] = [];
    for (let s = 0; s <= 6; s += 1) {
      const f = s / 6;
      pts.push(x0 + bw * f, baseY - Math.sin(f * Math.PI) * rise);
    }
    poly(inner, pts);
  }
  // tetelení horka: zvlněné svislé vlásky stoupají od ostrova k mraku a cestou slábnou
  if (c.quiet) return;
  const waves = Math.max(3, Math.round(5 * Math.min(1, den + 0.2)));
  const r = rnd(seed + 77);
  const mid = p.pen(line, 2);
  const faint = p.pen(line, 3);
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

type Trail = { x: number[]; y: number[]; life: number };

const wind = (p: Pen, c: Cell) => {
  const { i, seed, u, w, den, time, dt } = c;
  const hue = p.hue('vitr');
  const line = p.lineOf(hue);
  p.stamp(p.washOf(hue, 0.5), i.x, i.y, w * 1.15, w * 0.9, p.dark ? 0.42 : 0.55);
  // částice se stopou letí polem ze šumu, které se v čase stáčí; u každého ostrova jiný směr
  const r = p.random;
  const spawn = (): Trail => ({ x: [i.x + (r() - 0.5) * w], y: [i.y + (r() - 0.5) * w * 0.8], life: 1.6 + r() * 2.2 });
  const step = (list: Trail[], d: number) => {
    for (let k = 0; k < list.length; k += 1) {
      const t = list[k];
      const x = t.x[t.x.length - 1];
      const y = t.y[t.y.length - 1];
      const a = (noise((x - i.x) / (w * 0.42) + time * 0.12, seed) * 2 - 1) * 2.4 + (noise((y - i.y) / (w * 0.42) - time * 0.1, seed + 9) * 2 - 1) * 2.4 + (seed % 6);
      const speed = 34 * u;
      t.x.push(x + Math.cos(a) * speed * d);
      t.y.push(y + Math.sin(a) * speed * d);
      if (t.x.length > 10) {
        t.x.shift();
        t.y.shift();
      }
      t.life -= d;
      if (t.life <= 0 || Math.abs(t.x[t.x.length - 1] - i.x) > w * 0.62 || Math.abs(t.y[t.y.length - 1] - i.y) > w * 0.55) list[k] = spawn();
    }
  };
  const parts = p.keep(`vitr:${i.id}`, () => {
    const list = Array.from({ length: 22 }, spawn);
    // rozběhnout pole, aby stopy nezačínaly jako tečky
    for (let k = 0; k < 14; k += 1) step(list, 0.05);
    return list;
  });
  if (!c.quiet && dt > 0) step(parts, dt);
  const head = p.pen(line, 1);
  const body = p.pen(line, 2);
  const tail = p.pen(line, 3);
  const show = Math.max(3, Math.round(parts.length * Math.min(1, den)));
  for (let k = 0; k < show; k += 1) {
    const t = parts[k];
    for (let s = 1; s < t.x.length; s += 1) {
      const b = s > t.x.length - 4 ? head : s > t.x.length - 7 ? body : tail;
      seg(b, t.x[s - 1], t.y[s - 1], t.x[s], t.y[s]);
    }
  }
  // hřebínky vln pod ostrovem, pokaždé jinam nakloněné
  const rw = rnd(seed + 3);
  for (let k = 0; k < Math.round(5 * den); k += 1) {
    const x = i.x + (rw() - 0.5) * w * 0.8;
    const y = i.y + i.r * (0.9 + rw() * 0.5) + 6 * u;
    const lean = Math.sin(time * 0.9 + k * 1.3 + seed) * 2.5 * u;
    seg(body, x - 5 * u, y + lean, x, y - 2.5 * u);
    seg(body, x, y - 2.5 * u, x + 5 * u, y - lean);
  }
};

const BY_CLIMATE = { jasno: sun, mlha: fog, boure: storm, dusno: sultry, vitr: wind } as const;

export const paintWeather: Painter = (p, c) => {
  if (c.i.climate) BY_CLIMATE[c.i.climate](p, c);
};

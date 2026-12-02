/**
 * Pohledy Moc, Kompas a Vody v plátně. Každá hodnota má svou barvu (`LENS_HUES`), svou kresbu a svůj pohyb.
 *
 * Moc (původ moci): dominanta sama je rytý znak ve vrstvě SVG; plátno jí dává barevnou auru a život:
 *   zvonice zvoní · kolem věže mága krouží jiskry · na obelisk padá paprsek hvězdy · z komína stoupá kouř
 *   a stožár vysílá · nad hradem vlaje praporec · z kostry stoupají výtrusy.
 * Řád (struktura společnosti): rytý znak řádu ve vrstvě SVG, plátno mu dává auru a pohyb: korouhve vlají · z trosek
 *   se sype prach · nad enklávami stoupá dým ohňů · kolem poklopu obíhá uzavřený kruh · z klece šlehá světlomet
 *   · v kápi se rozsvěcují oči.
 * Kompas (Realita): růžice se střelkou; čím dál od realismu, tím širší vějíř odchylky a neklidnější střelka.
 * Vody (Morálka): tři linky kolem ostrova, pět kreseb od klidné hladiny po víry.
 */
import { WATER_RING_OFFSETS } from '../../../lib/sea-chart';
import { noise, poly, rnd, seg } from './engine';
import type { Cell, Painter, Pen } from './engine';

const TAU = Math.PI * 2;

/* ---------- Řád ---------- */

export const paintOrder: Painter = (p, c) => {
  const { i, seed, u, gu, mark, time } = c;
  if (!i.order) return;
  const hue = p.hue(i.order);
  const line = p.lineOf(hue);
  const size = Math.max(i.crestSize * 2.3, mark * gu);
  const k = size / 20;
  const [fx, fy] = i.crest;
  const gx = (x: number) => fx + x * k;
  const gy = (y: number) => fy + y * k;
  p.stamp(p.washOf(hue, 0.6), gx(0), gy(-10), size * 2.9, size * 2.5, p.dark ? 0.7 : 0.8);
  if (c.quiet) return;
  const b1 = p.pen(line, 1);
  const b2 = p.pen(line, 2);
  const b3 = p.pen(line, 3);
  switch (i.order) {
    case 'rise': {
      // z hrotů obou korouhví vlají dlouhé stuhy, každá na svou stranu a v jiném rytmu
      for (const side of [-1, 1]) {
        let px = gx(side * 10.6);
        let py = gy(-17.6);
        for (let s = 1; s <= 6; s += 1) {
          const x = gx(side * (10.6 + s * 1.6));
          const y = gy(-17.6 + Math.sin(time * 4.2 + s * 0.9 + (side > 0 ? 0 : 1.7) + seed) * 0.9 * (s / 3) + s * 0.25);
          seg(s < 3 ? b1 : s < 5 ? b2 : b3, px, py, x, y);
          px = x;
          py = y;
        }
      }
      break;
    }
    case 'trosky': {
      // z vršků zlomených sloupů se sype prach a drobné úlomky, padají a slábnou
      for (let n = 0; n < 6; n += 1) {
        const r = rnd(seed * 11 + n * 97);
        const life = 2.6 + r() * 1.6;
        const ph = ((time + r() * life) % life) / life;
        const x0 = n % 2 ? -5.2 : 3.1;
        const y0 = n % 2 ? -13.2 : -9;
        const x = gx(x0 + (r() - 0.5) * 2.6 + Math.sin(time * 0.8 + n) * 0.6);
        const y = gy(y0 + ph * (Math.abs(y0) - 1));
        const b = ph < 0.4 ? b1 : ph < 0.75 ? b2 : b3;
        seg(b, x, y, x + 0.4 * k, y + 0.9 * k);
      }
      break;
    }
    case 'enklavy': {
      // nad palisádou dva ohníčky: dým stoupá, kroutí se a vítr ho odnáší
      for (const [x0, ph0] of [
        [-6.8, 0],
        [6.8, 1.9],
      ] as const) {
        let px = gx(x0);
        let py = gy(-8.4);
        for (let s = 1; s <= 7; s += 1) {
          const x = gx(x0 + Math.sin(time * 1.4 + s * 0.8 + ph0 + seed) * 0.9 * (s / 4) + s * 0.35);
          const y = gy(-8.4 - s * 1.5);
          seg(s < 3 ? b2 : b3, px, py, x, y);
          px = x;
          py = y;
        }
        // jiskra ohně bliká u paty dýmu
        const fl = 0.6 + 0.4 * Math.sin(time * 9 + ph0 * 3);
        seg(b1, gx(x0) - 0.6 * k * fl, gy(-8.6), gx(x0) + 0.6 * k * fl, gy(-8.6));
      }
      break;
    }
    case 'mikrokosmos': {
      // kolem poklopu obíhá uzavřená dráha (čárkovaná elipsa), čárky se pomalu posouvají dokola
      const n = 18;
      for (let s = 0; s < n; s += 2) {
        const a0 = (s / n) * TAU + time * 0.35;
        const a1 = ((s + 1) / n) * TAU + time * 0.35;
        const p0 = [gx(Math.cos(a0) * 10.5), gy(-9 + Math.sin(a0) * 3.4)];
        const p1 = [gx(Math.cos(a1) * 10.5), gy(-9 + Math.sin(a1) * 3.4)];
        seg(Math.sin(a0) > 0 ? b1 : b3, p0[0], p0[1], p1[0], p1[1]);
      }
      break;
    }
    case 'klec': {
      // z kroužku nad klecí šlehá světlomet, pomalu přejíždí sem a tam (dohled)
      const a = Math.PI / 2 + Math.sin(time * 0.55 + seed) * 0.95;
      p.cone(p.dark ? hue : p.washOf(hue, 0.7), gx(0), gy(-19.3), a, size * 1.7, size * 0.45, p.dark ? 0.32 : 0.26);
      // kroužek bliká jako signální světlo
      const on = (time * 0.9 + (seed % 5) / 5) % 1 < 0.18;
      if (on) seg(b1, gx(-1.2), gy(-19.3), gx(1.2), gy(-19.3));
      break;
    }
    case 'stin': {
      // stín za postavou dýchá a v kápi se občas rozsvítí dvě oči
      const breath = 0.5 + 0.5 * Math.sin(time * 0.7 + seed);
      p.stamp(p.shadeOf(hue), gx(0), gy(-9), size * (1.6 + 0.4 * breath), size * (1.4 + 0.3 * breath), p.dark ? 0.35 : 0.2);
      const blink = (time * 0.32 + (seed % 7) / 7) % 1;
      if (blink > 0.55 && blink < 0.9 && !(blink > 0.7 && blink < 0.73)) {
        const eye = p.dark ? p.gold : hue;
        const e = p.pen(eye, 0);
        seg(e, gx(-1.25), gy(-11.9), gx(-0.55), gy(-11.9));
        seg(e, gx(0.55), gy(-11.9), gx(1.25), gy(-11.9));
      }
      break;
    }
  }
};

/* ---------- Moc ---------- */

export const paintPower: Painter = (p, c) => {
  const { i, seed, u, gu, mark, time } = c;
  if (!i.landmark) return;
  const hue = p.hue(i.landmark);
  const line = p.lineOf(hue);
  // stejná velikost jako znak ve vrstvě SVG (lenses.tsx): 20 jednotek kresby na výšku, pata v bodě `crest`
  const size = Math.max(i.crestSize * 2.3, mark * gu);
  const k = size / 20;
  const [fx, fy] = i.crest;
  const gx = (x: number) => fx + x * k;
  const gy = (y: number) => fy + y * k;
  // barva moci: zrnitá aura za dominantou (ostrov sám má barvu hodnoty z CSS)
  p.stamp(p.washOf(hue, 0.6), gx(0), gy(-10), size * 2.9, size * 2.5, p.dark ? 0.7 : 0.8);
  if (c.quiet) return;
  const b1 = p.pen(line, 1);
  const b2 = p.pen(line, 2);
  const b3 = p.pen(line, 3);
  const arc = (b: number[], cx: number, cy: number, r: number, a0: number, a1: number, n = 6) => {
    let px = cx + Math.cos(a0) * r;
    let py = cy + Math.sin(a0) * r;
    for (let s = 1; s <= n; s += 1) {
      const a = a0 + ((a1 - a0) * s) / n;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      seg(b, px, py, x, y);
      px = x;
      py = y;
    }
  };
  switch (i.landmark) {
    case 'zvonice': {
      // zvon se rozezní jednou za dvě a půl sekundy; hlas se šíří v obloucích na obě strany a slábne
      const beat = (time / 2.5 + (seed % 10) / 10) % 1;
      for (let n = 0; n < 3; n += 1) {
        const prog = beat - n * 0.14;
        if (prog < 0 || prog > 0.72) continue;
        const r = (5 + prog * 20) * k;
        const b = prog < 0.22 ? b1 : prog < 0.46 ? b2 : b3;
        arc(b, gx(0), gy(-8), r, -0.62, 0.62);
        arc(b, gx(0), gy(-8), r, Math.PI - 0.62, Math.PI + 0.62);
      }
      // zvon ve zvonici se kývá
      const swing = Math.sin(time * 5) * Math.max(0, 1 - beat * 2.2) * 1.5 * k;
      seg(b1, gx(0), gy(-9.4), gx(0) + swing, gy(-6.6));
      break;
    }
    case 'vez': {
      // tři jiskry krouží kolem špičky věže po nakloněné dráze a táhnou za sebou stopu
      for (let n = 0; n < 3; n += 1) {
        const at = (ph: number): [number, number] => {
          const a = ph * 1.5 + (n * TAU) / 3;
          const tilt = 0.42 + n * 0.35;
          const ex = Math.cos(a) * 8.5;
          const ey = Math.sin(a) * 3.2;
          return [gx(ex * Math.cos(tilt) - ey * Math.sin(tilt)), gy(-17.5 + ex * Math.sin(tilt) * 0.55 + ey * Math.cos(tilt))];
        };
        const [sx, sy] = at(time);
        let [px, py] = [sx, sy];
        for (let s = 1; s <= 5; s += 1) {
          const [x, y] = at(time - s * 0.07);
          seg(s < 3 ? b2 : b3, px, py, x, y);
          px = x;
          py = y;
        }
        const tw = (1.3 + 0.7 * Math.sin(time * 6 + n * 2)) * k;
        seg(b1, sx - tw, sy, sx + tw, sy);
        seg(b1, sx, sy - tw, sx, sy + tw);
      }
      // hvězda nad střechou jiskří
      const tw = (2.2 + 1.2 * Math.sin(time * 2.4 + seed)) * k;
      seg(b2, gx(0) - tw, gy(-23.8), gx(0) + tw, gy(-23.8));
      seg(b2, gx(0), gy(-23.8) - tw, gx(0), gy(-23.8) + tw);
      break;
    }
    case 'obelisk': {
      // hvězda nad obeliskem pulzuje a po paprsku z ní stéká světlo na hrot
      const sx = gx(5.4);
      const sy = gy(-20.9);
      const rays = 8;
      for (let n = 0; n < rays; n += 1) {
        const a = (n / rays) * TAU + time * 0.15;
        const glow = 0.5 + 0.5 * Math.sin(time * 1.6 + n * 2.4 + seed);
        const r0 = 2.6 * k;
        const r1 = r0 + (n % 2 ? 2.2 : 4.6) * k * (0.6 + 0.4 * glow);
        seg(n % 2 === 0 ? b1 : b2, sx + Math.cos(a) * r0, sy + Math.sin(a) * r0, sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
      }
      // paprsek: krátké úseky světla sjíždějí od hvězdy k hrotu a dál po obelisku do kráteru
      const path: Array<[number, number]> = [
        [sx, sy],
        [gx(0), gy(-17.6)],
        [gx(0), gy(-1.6)],
      ];
      for (let n = 0; n < 4; n += 1) {
        const f = (time * 0.42 + n / 4 + (seed % 7) / 7) % 1;
        const at = (q: number): [number, number] => {
          const cut = 0.32;
          const a = q < cut ? path[0] : path[1];
          const z = q < cut ? path[1] : path[2];
          const m = q < cut ? q / cut : (q - cut) / (1 - cut);
          return [a[0] + (z[0] - a[0]) * m, a[1] + (z[1] - a[1]) * m];
        };
        const [x0, y0] = at(f);
        const [x1, y1] = at(Math.min(1, f + 0.09));
        seg(f < 0.32 ? b1 : b2, x0, y0, x1, y1);
      }
      // dopad do kráteru: krátké kruhy
      const ring = (time * 0.42 + (seed % 7) / 7) % 0.25;
      arc(b3, gx(0), gy(-1), (3 + ring * 26) * k, Math.PI * 1.08, Math.PI * 1.92, 7);
      break;
    }
    case 'komin': {
      // kouř: nad rytým obláčkem z komína stoupá dál zvlněné vlákno, vítr ho odnáší do strany a cestou řídne
      for (let n = 0; n < 2; n += 1) {
        const pts: number[] = [];
        const steps = 14;
        for (let s = 0; s <= steps; s += 1) {
          const f = s / steps;
          const h = f * (15 - n * 4);
          const x = 3.5 + f * f * (9 + n * 4) + Math.sin(h * 0.6 - time * 1.8 + n * 2.6) * (0.3 + f * (1.8 + n * 0.8));
          pts.push(gx(x), gy(-22.9 - h));
        }
        const flow = time * 7 + n * 6;
        for (let s = 1; s <= steps; s += 1) {
          const along = (((s * 2 - flow) % 12) + 12) % 12;
          if (along < 2) continue; // mezera, která stoupá s kouřem
          seg(n ? b3 : s < 6 ? b1 : s < 11 ? b2 : b3, pts[s * 2 - 2], pts[s * 2 - 1], pts[s * 2], pts[s * 2 + 1]);
        }
      }
      const beat = (time * 0.8 + (seed % 5) / 5) % 1;
      for (let n = 0; n < 2; n += 1) {
        const prog = beat - n * 0.22;
        if (prog < 0 || prog > 0.6) continue;
        const r = (2 + prog * 9) * k;
        arc(prog < 0.3 ? b1 : b3, gx(7.1), gy(-18.4), r, -Math.PI * 0.42, Math.PI * 0.08, 5);
        arc(prog < 0.3 ? b1 : b3, gx(7.1), gy(-18.4), r, Math.PI * 0.92, Math.PI * 1.42, 5);
      }
      break;
    }
    case 'hrad': {
      // dlouhý praporec vlaje ze stožáru nad věží
      const px0 = -5.6;
      const top = -22.4;
      seg(b1, gx(px0), gy(-18.4), gx(px0), gy(top));
      const len = 12;
      const upper: number[] = [];
      const lower: number[] = [];
      const midl: number[] = [];
      for (let s = 0; s <= 10; s += 1) {
        const f = s / 10;
        const wave = Math.sin(f * 5.2 - time * 4.6 + seed) * (0.3 + f * 1.6);
        const half = 1.9 * (1 - f * 0.45);
        const x = gx(px0 + f * len);
        upper.push(x, gy(top + 0.2 + wave));
        lower.push(x, gy(top + 0.2 + half * 2 + wave * 1.1));
        midl.push(x, gy(top + 0.2 + half + wave * 1.05));
      }
      const flag = p.pen(line, 0);
      poly(flag, upper);
      poly(flag, lower);
      poly(b2, midl);
      // vlaštovčí ocas
      const e = upper.length;
      seg(flag, upper[e - 2], upper[e - 1], midl[e - 4], midl[e - 3]);
      seg(flag, lower[e - 2], lower[e - 1], midl[e - 4], midl[e - 3]);
      break;
    }
    case 'kostra': {
      // výtrusy: drobné tečky se odlepují od žeber, stoupají a rozptylují se; kolem kostry dýchá tečkovaný obrys
      const r = rnd(seed + 41);
      const dots = p.pen(line, 4);
      const count = Math.max(5, Math.round(12 * Math.min(1, c.den + 0.2)));
      for (let n = 0; n < count; n += 1) {
        const x0 = -6 + r() * 14;
        const y0 = -3 - r() * 7;
        const life = (time * (0.16 + r() * 0.12) + r()) % 1;
        const x = gx(x0 + Math.sin(life * 5 + n) * 2.2 + life * 2);
        const y = gy(y0 - life * 13);
        if (life < 0.75) seg(dots, x, y, x + 0.01 * u, y);
        else seg(b3, x, y, x, y - 1.4 * k);
      }
      const grow = 0.5 + 0.5 * Math.sin(time * 1.1 + seed);
      const rx = (12.5 + grow * 2.2) * k;
      const ry = (8.5 + grow * 1.6) * k;
      const n = 22;
      for (let s = 0; s < n; s += 1) {
        const a = Math.PI + (s / (n - 1)) * Math.PI;
        const x = gx(0) + Math.cos(a) * rx;
        const y = gy(-3) + Math.sin(a) * ry;
        if ((s + Math.floor(time * 1.5)) % 3) seg(b2, x, y, x + Math.cos(a) * 1.2 * u, y + Math.sin(a) * 1.2 * u);
      }
      break;
    }
  }
};

/* ---------- Kompas ---------- */

/** Úhel střelky ve stupních od severu: čím vyšší stupeň Reality, tím víc se střelka toulá. */
const needleAt = (level: number, dev: number, time: number, seed: number) => {
  switch (level) {
    case 0:
      return 0;
    case 1:
      return dev * (noise(time * 0.3, seed) * 2 - 1);
    case 2:
      return dev * (noise(time * 0.55, seed) * 2 - 1);
    case 3:
      // prudké výkyvy a mezi nimi krátká zaváhání
      return dev * (noise(time * 0.9, seed) * 2 - 1) + 6 * Math.sin(time * 9 + seed);
    default:
      // střelka se točí dokola, zrychluje, zpomaluje a občas se vrátí
      return (time * 120 + 95 * Math.sin(time * 0.7 + seed)) % 360;
  }
};

export const paintCompass: Painter = (p, c) => {
  const { i, seed, u, time } = c;
  const level = Math.max(0, Math.min(4, i.real));
  const hue = p.hue(`r${level}`);
  const line = p.lineOf(hue);
  // růžice roste s ostrovem a na obrazovce má poloměr aspoň 13 px; větší se odsune dál od ostrova, aby ho nezakryla
  const R = Math.max(Math.min(15, Math.max(9, i.r * 0.4)), 13 * u);
  const dx = i.compass[0] - i.x;
  const dy = i.compass[1] - i.y;
  const d = Math.hypot(dx, dy) || 1;
  // bod kompasu leží těsně za pobřežím, růžice se od něj odsune o svůj poloměr (a místo pro písmeno R)
  const push = R * 1.15;
  const cx = i.compass[0] + (dx / d) * push;
  const cy = i.compass[1] + (dy / d) * push;
  p.stamp(p.washOf(hue, 0.55), cx, cy, R * 4.2, R * 3.8, (p.dark ? 0.42 : 0.5) + level * 0.09);
  const b1 = p.pen(line, 1);
  const b2 = p.pen(line, 2);
  const b3 = p.pen(line, 3);
  const at = (deg: number, r: number): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  // kruh růžice a rysky světových stran, sever silněji
  const n = 30;
  for (let s = 0; s < n; s += 1) {
    const [x0, y0] = at((s / n) * 360, R);
    const [x1, y1] = at(((s + 1) / n) * 360, R);
    seg(b1, x0, y0, x1, y1);
  }
  for (let s = 0; s < 8; s += 1) {
    const [x0, y0] = at(s * 45, R * (s % 2 ? 0.86 : 0.76));
    const [x1, y1] = at(s * 45, R);
    seg(s === 0 ? b1 : b2, x0, y0, x1, y1);
  }
  // místo severu stojí nahoře písmeno R (realismus) ve vrchní vrstvě SVG: střelka, která drží R, ukazuje
  // na realismus, čím víc od něj bloudí, tím blíž je svět metafyzičnu (2026-12-01, majitel)
  // vějíř odchylky: kam až střelka zabloudí; šrafa mezi krajními polohami
  // odchylka má z dat náhodné znaménko (pro kresbu střelky v legendě), výseč je souměrná kolem R: bere se velikost.
  // Dřív u záporné odchylky výseč chyběla (2026-12-02, majitel si všiml, že ji mají jen některé ostrovy).
  const dev = Math.abs(i.deviation);
  // vějíř = výseč, kudy střelka bloudí; u nejvyššího stupně se točí dokola, výseč by lhala (místo ní obíhá kruh)
  if (dev > 1 && level < 4) {
    // šrafa jen tam, kde je na ni místo; u malé růžice stačí kraje vějíře a oblouk mezi nimi
    const roomy = R / u > 20;
    const stepDeg = (dev > 60 ? 12 : dev > 25 ? 8 : 6) * (roomy ? 1 : 99);
    for (let a = -dev + stepDeg; a < dev - 0.01 && roomy; a += stepDeg) {
      const [x0, y0] = at(a, R * 0.5);
      const [x1, y1] = at(a, R * 0.94);
      seg(b3, x0, y0, x1, y1);
    }
    for (const a of [-dev, dev]) {
      const [x0, y0] = at(a, R * 0.3);
      const [x1, y1] = at(a, R * 1.16);
      seg(b2, x0, y0, x1, y1);
    }
    const arcN = Math.max(3, Math.round(dev / 9));
    for (let s = 0; s < arcN; s += 1) {
      const [x0, y0] = at(-dev + (2 * dev * s) / arcN, R * 1.16);
      const [x1, y1] = at(-dev + (2 * dev * (s + 1)) / arcN, R * 1.16);
      seg(b2, x0, y0, x1, y1);
    }
  }
  // nejvyšší stupeň: kolem růžice obíhá tečkovaný kruh, sever tu neplatí
  if (level === 4 && !c.quiet) {
    const dots = p.pen(line, 4);
    const m = 14;
    for (let s = 0; s < m; s += 1) {
      const [x, y] = at((s / m) * 360 - time * 22, R * 1.62);
      if (s % 7 !== 3) seg(dots, x, y, x + 0.01 * u, y);
    }
  }
  // střelka (a u neklidných stupňů její dozvuk o okamžik dřív)
  const needle = (deg: number, strong: boolean) => {
    const [tx, ty] = at(deg, R * 0.84);
    const [sx, sy] = at(deg + 180, R * 0.6);
    const [lx, ly] = at(deg - 90, R * 0.17);
    const [rx, ry] = at(deg + 90, R * 0.17);
    if (!strong) {
      seg(b3, lx, ly, tx, ty);
      seg(b3, rx, ry, tx, ty);
      return;
    }
    const head = p.pen(line, 0);
    seg(head, lx, ly, tx, ty);
    seg(head, rx, ry, tx, ty);
    seg(head, cx, cy, tx, ty);
    const tail = p.pen(line, 2);
    seg(tail, lx, ly, sx, sy);
    seg(tail, rx, ry, sx, sy);
  };
  const tSeed = seed % 50;
  if (level >= 2 && !c.quiet) {
    needle(needleAt(level, dev, time - 0.22, tSeed), false);
    needle(needleAt(level, dev, time - 0.11, tSeed), false);
  }
  needle(needleAt(level, dev, time, tSeed), true);
};

/* ---------- Vody ---------- */

type Ring = { x: Float32Array; y: Float32Array; nx: Float32Array; ny: Float32Array; len: number };
const SAMPLES = 120;

/** Hladká uzavřená křivka body linky (Catmull–Rom) a kolmice ven od ostrova. */
function sampleRing(pts: Array<[number, number]>, cx: number, cy: number): Ring {
  const n = pts.length;
  const x = new Float32Array(SAMPLES);
  const y = new Float32Array(SAMPLES);
  const nx = new Float32Array(SAMPLES);
  const ny = new Float32Array(SAMPLES);
  for (let s = 0; s < SAMPLES; s += 1) {
    const f = (s / SAMPLES) * n;
    const k = Math.floor(f);
    const t = f - k;
    const p0 = pts[(k - 1 + n) % n];
    const p1 = pts[k % n];
    const p2 = pts[(k + 1) % n];
    const p3 = pts[(k + 2) % n];
    const cr = (a: number, b: number, c2: number, d: number) => 0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t);
    x[s] = cr(p0[0], p1[0], p2[0], p3[0]);
    y[s] = cr(p0[1], p1[1], p2[1], p3[1]);
  }
  let len = 0;
  for (let s = 0; s < SAMPLES; s += 1) {
    const a = (s - 1 + SAMPLES) % SAMPLES;
    const b = (s + 1) % SAMPLES;
    let tx = x[b] - x[a];
    let ty = y[b] - y[a];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    // kolmice míří od středu ostrova
    let ox = ty;
    let oy = -tx;
    if (ox * (x[s] - cx) + oy * (y[s] - cy) < 0) {
      ox = -ox;
      oy = -oy;
    }
    nx[s] = ox;
    ny[s] = oy;
    len += Math.hypot(x[b] - x[s], y[b] - y[s]);
  }
  return { x, y, nx, ny, len };
}

const tri = (v: number) => Math.abs(((v % 1) + 1) % 1 - 0.5) * 4 - 1;

export const paintWaters: Painter = (p: Pen, c: Cell) => {
  const { i, seed, u, time } = c;
  if (!i.rings.length) return;
  const level = Math.max(0, Math.min(4, i.moral));
  const hue = p.hue(`m${level}`);
  const line = p.lineOf(hue);
  const rings = p.keep(`vody:${i.id}`, () => i.rings.map((r) => sampleRing(r, i.x, i.y)));
  p.stamp(p.washOf(hue, 0.5), i.x, i.y, i.r * 3 + 34 * u, i.r * 2.6 + 30 * u, (p.dark ? 0.4 : 0.5) + level * 0.06);
  const moving = !c.quiet;
  rings.forEach((ring, k) => {
    // linky drží na obrazovce rozestup aspoň 3,6 px, i když je ostrov z celé mapy maličký
    const base = WATER_RING_OFFSETS[k] ?? 13.4;
    const extra = Math.max(0, (3.4 + 3.8 * k) * u - base);
    const perimPx = (ring.len + TAU * extra) / u;
    const count = Math.max(16, Math.min(SAMPLES, Math.round((perimPx / 3.6) * Math.min(1, c.den + 0.15))));
    const stepPx = perimPx / count;
    const b = p.pen(line, level >= 3 ? ([0, 1, 2] as const)[k] : ([1, 2, 3] as const)[k]);
    const dots = p.pen(line, 4);
    const dir = k % 2 ? -1 : 1;
    let px = 0;
    let py = 0;
    for (let s = 0; s <= count; s += 1) {
      const idx = Math.round(((s % count) / count) * SAMPLES) % SAMPLES;
      const arc = s * stepPx; // poloha po obvodu v pixelech
      let off = extra;
      let draw = true;
      switch (level) {
        case 0:
          // klidná hladina: čistá linka, jen se sotva znatelně nadechuje
          off += Math.sin(time * 0.5 + k * 1.3 + seed) * 0.35 * u * (moving ? 1 : 0);
          break;
        case 1:
          // zčeřená voda: jemné vlnky obíhají kolem ostrova
          off += Math.sin(arc / 5.2 - time * 1.7 * dir + k * 2) * 1.25 * u;
          break;
        case 2:
          // mělčiny: tečkované kruhy, tečky se po úsecích rozsvěcují a hasnou, jak se přes ně valí voda
          draw = false;
          break;
        case 3:
          // příboj: ostré hřebeny, které se zvedají a padají; vlna běží od vnější linky k břehu
          off += tri(arc / 7.5) * (1.5 + 1.5 * (0.5 + 0.5 * Math.sin(time * 1.6 + k * 1.25 + seed))) * u;
          off -= (0.5 + 0.5 * Math.sin(time * 1.6 + k * 1.25 + seed)) * 1.2 * u;
          break;
        default: {
          // víry: linky se rozpadají na oblouky, které obíhají proti sobě
          const along = (((arc + dir * time * 13 + k * 9) % 27) + 27) % 27;
          draw = along < 15;
          off += Math.sin(arc / 9 + time * 0.8 + k) * 0.9 * u;
        }
      }
      const x = ring.x[idx] + ring.nx[idx] * off;
      const y = ring.y[idx] + ring.ny[idx] * off;
      if (level === 2) {
        const lit = Math.sin(arc / 19 - time * 1.1 * dir + k * 1.7 + seed) > -0.35;
        if (s < count && (lit || !moving) && (k < 2 || s % 2 === 0)) seg(dots, x, y, x + 0.01 * u, y);
      } else if (s && draw) {
        seg(b, px, py, x, y);
      }
      px = x;
      py = y;
    }
  });
  // víry: malé spirály na prostřední lince, které se točí
  if (level === 4) {
    const mid = rings[1] ?? rings[0];
    const extra = Math.max(0, (3.4 + 3.8) * u - WATER_RING_OFFSETS[1]);
    const r = rnd(seed + 9);
    const spin = p.pen(line, 1);
    const whirls = c.den < 0.5 ? 2 : 3;
    for (let n = 0; n < whirls; n += 1) {
      const idx = Math.floor(((n + r() * 0.6) / whirls) * SAMPLES) % SAMPLES;
      const wx = mid.x[idx] + mid.nx[idx] * extra;
      const wy = mid.y[idx] + mid.ny[idx] * extra;
      const turn = moving ? time * (n % 2 ? -2.4 : 2.4) + n : n;
      const size = Math.max(5 * u, 4.6);
      const pts: number[] = [];
      for (let s = 0; s <= 16; s += 1) {
        const f = s / 16;
        const a = turn + f * TAU * 1.6;
        pts.push(wx + Math.cos(a) * size * f, wy + Math.sin(a) * size * f * 0.8);
      }
      poly(spin, pts);
    }
  }
};

/* ---------- Tři tváře (jen v plavbě ve scénách, 2026-12-02) ---------- */

/**
 * Typologie eseje jako soustředné prstence vody kolem ostrova: každá tvář má svou barvu a svou linku (první tvář
 * nejblíž břehu). Linka je souvislá a po ní obíhá světlejší vlna; ostrov, který nese víc tváří, má víc prstenců.
 */
export const paintFaces: Painter = (p: Pen, c: Cell) => {
  const { i, u, time, seed } = c;
  const faces = i.faces ?? [];
  if (!faces.length || !i.rings.length) return;
  const rings = p.keep(`vody:${i.id}`, () => i.rings.map((r) => sampleRing(r, i.x, i.y)));
  faces.forEach((f, n) => {
    const k = Math.min(rings.length - 1, f);
    const ring = rings[k];
    const hue = p.hue(`tvar${f}`);
    const line = p.lineOf(hue);
    if (n === 0) p.stamp(p.washOf(hue, 0.45), i.x, i.y, i.r * 3 + 34 * u, i.r * 2.6 + 30 * u, p.dark ? 0.36 : 0.44);
    const base = WATER_RING_OFFSETS[k] ?? 13.4;
    const extra = Math.max(0, (3.4 + 3.8 * k) * u - base) + 0.6 * u;
    const perimPx = (ring.len + TAU * extra) / u;
    const count = Math.max(24, Math.min(SAMPLES, Math.round(perimPx / 3)));
    const solid = p.pen(line, 1);
    const glow = p.pen(line, 0);
    // obíhající vlna: kde po prstenci běží, linka zesílí (každá tvář jiným směrem a tempem)
    const head = ((time * (0.16 + 0.05 * k) * (k % 2 ? -1 : 1) + seed * 0.13) % 1 + 1) % 1;
    let px = 0;
    let py = 0;
    for (let s = 0; s <= count; s += 1) {
      const idx = Math.round(((s % count) / count) * SAMPLES) % SAMPLES;
      const off = extra + Math.sin((s / count) * TAU * 3 + time * 0.6 + k) * 0.35 * u;
      const x = ring.x[idx] + ring.nx[idx] * off;
      const y = ring.y[idx] + ring.ny[idx] * off;
      if (s) {
        const at = s / count;
        const d = Math.min(Math.abs(at - head), 1 - Math.abs(at - head));
        seg(d < 0.09 && !c.quiet ? glow : solid, px, py, x, y);
      }
      px = x;
      py = y;
    }
  });
};

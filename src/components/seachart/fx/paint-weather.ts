/**
 * Pohled Počasí (Vyhlídka světa, od 2026-12-03; dřív nálada): pět stupňů od slunce po bouři, každý má svou barvu,
 * svou kresbu a svůj pohyb. Slunce za mraky je slunce s `overcast`; bludné větry zůstaly jen jako kresba.
 * Barva nese hodnotu na první pohled (zrnitý tón kolem ostrova a čáry v téže barvě), kresba a pohyb ji potvrzují.
 *   jasno  zlatá          slunce, které dýchá září, dva mráčky bez obrysu těsně pod ním, pruhy světla, odlesky na moři
 *   mlha   stříbřitě modrá krycí chuchvalce bez čar, které se pomalu sunou přes ostrov; ostrov jen chvílemi prosvitne
 *   bouře  indigo          převalující se mrak bez obrysu, který zahalí sever ostrova, nárazový déšť z různé výšky, dvojí záblesk
 *   dusno  rezavá          nízký hustý mrak bez obrysu s visícími vaky a tetelení horka pod ním
 *   vítr   mořská zeleň    poryvy se závitkem na konci; hlavní směr bloudí
 */
import { dash, mix, noise, poly, rnd, seg } from './engine';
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

/** Promíchané semínko ze tří čísel (blízká semínka lineárního generátoru dávala podobná čísla a z kapek byly řady). */
const mixSeed = (a: number, b: number, c: number) => {
  let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be59b, 0xc2b2ae35) ^ Math.imul(c + 0x27d4eb2f, 0x165667b1);
  x ^= x >>> 15;
  x = Math.imul(x, 0x2c1b3c6d);
  x ^= x >>> 12;
  return x >>> 0;
};

/** Jednolitý mrak bez obrysu: jedno velké krycí jádro (jeho plná část sahá až ke spodku mraku, pod ním přechází
 *  do průsvitna) a kolem něj nahoře a po stranách několik nestejných chuchvalců, které se pomalu převalují a dávají
 *  mraku oblý obrys. Žádná pravidelná síť: stejné razítko v mřížce dělalo opakovaný vzor. `alpha` řídí, nakolik
 *  pod mrakem prosvítá země. */
const cloudBody = (p: Pen, col: [number, number, number], cx: number, yTop: number, yBottom: number, half: number, alpha: number, time: number, seed: number, w: number) => {
  const h = yBottom - yTop;
  p.stamp(col, cx, yTop + h * 0.55, half * 2.6, h * 2.1, alpha * 0.7);
  p.wipe(col, cx, yTop + h * 0.58, half * 2.15, h * 2, alpha);
  const r = rnd(mixSeed(seed, 29, 7));
  // u placatého mraku nesmí být chuchvalce menší než výška mraku, jinak vyjde hladká čočka
  const bulge = Math.max(h, half * 0.42);
  for (let k = 0; k < 9; k += 1) {
    const top = k < 7;
    const a = top ? Math.PI * (1.02 + (k / 6) * 0.96) + (r() - 0.5) * 0.35 : Math.PI * (k === 7 ? 0.82 : 0.18);
    const rx = half * (0.55 + 0.3 * r());
    const ry = top ? bulge * (0.32 + 0.22 * r()) : h * 0.3;
    const nx = (noise(time * 0.12 + k * 2.3, seed + k) - 0.5) * 0.07 * w;
    const ny = (noise(time * 0.09 + k * 1.3, seed + k + 30) - 0.5) * 0.04 * w;
    const size = 0.6 + 0.6 * r();
    p.wipe(col, cx + Math.cos(a) * rx + nx, yTop + h * 0.55 + Math.sin(a) * ry + ny, half * 0.8 * size, bulge * (0.75 + 0.3 * r()) * size, alpha * 0.95);
  }
};

const storm = (p: Pen, c: Cell) => {
  const { i, seed, u, w, top, den, time } = c;
  const cx = i.x;
  const hue = p.hue('boure');
  const line = p.lineOf(hue);
  const shade = p.shadeOf(hue);
  const { v: flash, cyc } = c.quiet ? { v: 0, cyc: 0 } : flashOf(seed, time);
  const light = p.dark ? p.washOf(WHITE, 0.62) : p.washOf(p.gold, 0.32);
  // jeden souvislý mrak od oblohy až přes sever ostrova: zakryje zhruba čtvrtinu až polovinu ostrova
  // a pevnina pod ním jen lehce prosvítá
  // mrak je široký a placatý (šišatý), leží přes sever ostrova a zakryje zhruba jeho horní třetinu
  const cloudBottom = i.y - i.r * 0.35;
  const cloudTop = cloudBottom - Math.max(i.r * 0.75, w * 0.2);
  const half = Math.max(w * 0.56, i.r * 1.5);
  p.stamp(p.washOf(hue, 0.55), cx, (cloudTop + cloudBottom) / 2, half * 2.7, (cloudBottom - cloudTop) * 2.2, p.dark ? 0.7 : 0.6);
  cloudBody(p, shade, cx, cloudTop, cloudBottom, half, p.dark ? 0.88 : 0.8, time, seed, w);
  p.stamp(shade, cx - 0.06 * w, i.y, w * 0.95, w * 0.7, p.dark ? 0.5 : 0.24);
  // záblesk rozsvítí mrak zevnitř a na okamžik i ostrov pod ním
  if (flash > 0.05) {
    p.stamp(light, cx, (cloudTop + cloudBottom) / 2, half * 2.2, (cloudBottom - cloudTop) * 1.3, flash * (p.dark ? 0.85 : 0.7));
    p.stamp(light, cx, i.y, w * 1.3, w * 1.15, flash * (p.dark ? 0.75 : 0.6));
    p.stamp(light, cx, i.y + i.r * 0.2, i.r * 2.2, i.r * 1.8, flash * (p.dark ? 0.55 : 0.4));
  }
  // déšť: tenké šikmé čárky, které vypadávají ze spodku mraku (některé o kus níž, začátek slabý) a padají přes celý
  // ostrov až k jižnímu břehu; každá kapka dopadne jinde, má trochu jiný sklon, délku i rychlost a v každém
  // kole padá jinde, takže se netvoří řady ani shluky. Pod mrakem visí měkké pruhy deště (závoje).
  const h = cloudBottom - cloudTop;
  const lean = -0.22 + 0.06 * Math.sin(time * 0.17 + seed);
  const gust = 0.55 + 0.4 * noise(time * 0.22, seed + 5);
  const width = half * 1.6;
  const curtain = p.washOf(hue, p.dark ? 0.5 : 0.6);
  for (let k = 0; k < 4; k += 1) {
    const sx = cx + (k / 3 - 0.5) * width * 0.8 + (noise(time * 0.08 + k * 3, seed + 70 + k) - 0.5) * 0.14 * w;
    const len = i.y + i.r * 0.8 - cloudBottom;
    p.stamp(curtain, sx + lean * len * 0.5, cloudBottom + len * 0.5, width * 0.15, len * 1.2, (p.dark ? 0.13 : 0.1) * (0.6 + 0.4 * gust));
  }
  const drops = Math.round(150 * Math.min(1, den + 0.1));
  const pens = [p.pen(line, 1), p.pen(line, 2), p.pen(line, 3)];
  for (let k = 0; k < drops; k += 1) {
    const r = rnd(mixSeed(seed, k, 0));
    const ground = i.y + i.r * (0.15 + 0.75 * r()) - cloudBottom; // kam kapka dopadne: od středu ostrova k jihu
    const travel = ground * (1.15 + 0.4 * r());
    const speed = travel * (0.8 + r() * 0.8); // rychlost podle velikosti ostrova na mapě, ne v pixelech
    const t0 = time * speed + r() * travel;
    const lap = Math.floor(t0 / travel);
    const ph = t0 - lap * travel;
    const rr = rnd(mixSeed(seed, k, lap + 1));
    if (rr() > gust) continue;
    const start = rr() * ground * 0.3 - h * 0.12 * rr(); // některé kapky se objeví až kus pod mrakem
    if (ph < start || ph > ground) continue;
    const dx = cx + (rr() - 0.5) * width + (rr() - 0.5) * 0.06 * w;
    const tilt = lean + (rr() - 0.5) * 0.1;
    const len = Math.max(5 * c.u, ground * (0.06 + rr() * 0.12));
    const f = (ph - start) / Math.max(1e-6, ground - start);
    const b = f < 0.15 || f > 0.88 ? pens[2] : rr() < 0.2 ? pens[0] : pens[1];
    seg(b, dx + tilt * ph, cloudBottom + ph, dx + tilt * (ph + len), cloudBottom + ph + len);
  }
  // blesk: zlatá lomená čára s odbočkami, záře kolem a bílé jádro; během jednoho záblesku má stejný tvar
  if (flash > 0.05) {
    const r = rnd(seed * 3 + cyc * 4099);
    const pts: number[] = [];
    let bx = cx + (r() - 0.5) * 0.36 * w;
    let by = cloudBottom - 0.04 * w;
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
  // tón ostrova nese hodnotu (u slunce za mraky olivově šedý), slunce samo je vždy zlaté: dřív bylo u slunce za mraky
  // šedé i s paprsky a vypadalo jako přeháňka (2026-12-16, rozbor Moře světů)
  const tone = p.hue(i.overcast ? 'zatazeno' : 'jasno');
  const hue = p.hue('jasno');
  const bright = p.pen(hue, 1);
  const soft = p.pen(hue, 2);
  // slunce za mraky (Vyhlídka 2): slunce jen proráží těžký šedý mrak:
  // méně záře, paprsky jen zpod mraku, horní půlka slunce schovaná (2026-12-02, majitel)
  const gloom = i.overcast ? 1 : 0;
  // teplé světlo rozlité přes ostrov (o něco střídmější než dřív, aby jasno nepůsobilo bezstarostně)
  p.stamp(p.washOf(tone, 0.55), cx - 0.04 * w, i.y - 0.12 * w, w * 1.15, w * 0.95, (p.dark ? 0.42 : 0.6) * (1 - 0.35 * gloom));
  // slunce za okrajem oblaku vlevo nahoře: dýchá (záře a paprsky se pomalu nadouvají), občas se rozzáří;
  // paprsky se velmi pomalu otáčejí a střídavě slábnou
  const sx = cx - 0.26 * w;
  const sy = top - 0.16 * w;
  const rs = 5.5 * u;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.45 + seed);
  const flare = c.quiet ? 0 : Math.pow(Math.max(0, Math.sin(time * 0.31 + seed * 1.3)), 8);
  const halo = rs * (6.5 + 2.2 * pulse + 3 * flare);
  const dim = 1 - 0.4 * gloom;
  p.stamp(p.dark ? hue : p.washOf(hue, 0.85), sx, sy, halo, halo, ((p.dark ? 0.5 : 0.36) + 0.3 * pulse + 0.2 * flare) * dim);
  p.stamp(p.dark ? hue : p.washOf(hue, 0.85), sx, sy, halo * 0.55, halo * 0.55, ((p.dark ? 0.45 : 0.3) + 0.35 * pulse + 0.2 * flare) * dim);
  p.stamp(p.dark ? p.washOf(WHITE, 0.55) : hue, sx, sy, rs * 3, rs * 3, Math.min(1, (p.dark ? 0.7 : 0.45) + 0.3 * pulse));
  const turn = time * 0.05 + (seed % 10) * 0.1;
  const rays = Math.max(8, Math.round(14 * Math.min(1, den + 0.15)));
  const strong = p.pen(hue, 0);
  for (let k = 0; k < rays; k += 1) {
    const a = turn + (k / rays) * Math.PI * 2;
    if (gloom && Math.sin(a) < 0.25) continue; // nahoře je mrak, paprsky padají jen zpod něj
    const glow = 0.5 + 0.5 * Math.sin(time * 0.6 + k * 2.1 + seed);
    const inner = rs + 3 * u;
    const outer = inner + (k % 2 ? 5 : 10) * u * (0.7 + 0.25 * glow + 0.35 * pulse + 0.6 * flare);
    const b = k % 2 === 0 ? (glow > 0.35 ? (pulse > 0.7 || flare > 0.3 ? strong : bright) : soft) : pulse > 0.6 ? bright : soft;
    seg(b, sx + Math.cos(a) * inner, sy + Math.sin(a) * inner, sx + Math.cos(a) * outer, sy + Math.sin(a) * outer);
  }
  // tři pruhy světla padají od slunce na ostrov jako paprsky majáku: měkký zlatý kužel, který se k ostrovu
  // rozšiřuje, po něm od slunce běží jasnější vlna (oslnění) a čárky linky tečou směrem od slunce k ostrovu
  const beam = p.dark ? hue : p.washOf(hue, 0.8);
  for (let k = 0; k < 3; k += 1) {
    const a = 0.62 + k * 0.3 + Math.sin(time * 0.12 + seed + k) * 0.05;
    const from = rs + 18 * u;
    const len = (0.32 + 0.1 * k) * w + i.r * 0.5;
    const wave = (time * 0.28 + k * 0.37 + (seed % 7) * 0.1) % 1.4; // nad 1 je vlna za koncem a kužel chvíli jen svítí
    p.cone(beam, sx + Math.cos(a) * rs, sy + Math.sin(a) * rs, a, len + from, len * 0.17 + rs, ((p.dark ? 0.22 : 0.2) + 0.08 * pulse + 0.12 * flare) * (1 - 0.3 * gloom), wave <= 1 ? wave : -1);
    dash(pulse > 0.65 || flare > 0.3 ? bright : soft, sx + Math.cos(a) * from, sy + Math.sin(a) * from, sx + Math.cos(a) * (from + len), sy + Math.sin(a) * (from + len), [11, 6, 5, 6], -time * 9 + k * 9, u);
  }
  const disc = p.pen(hue, 0);
  const arc = 14;
  for (let k = 0; k < arc; k += 1) {
    const a0 = (k / arc) * Math.PI * 2;
    const a1 = ((k + 1) / arc) * Math.PI * 2;
    if (gloom && Math.sin((a0 + a1) / 2) < 0.1) continue; // horní půlku kotouče schová mrak
    seg(disc, sx + Math.cos(a0) * rs, sy + Math.sin(a0) * rs, sx + Math.cos(a1) * rs, sy + Math.sin(a1) * rs);
  }
  if (gloom) {
    // těžký šedý mrak přes horní půlku slunce; okraj se pomalu převaluje
    const grey = p.dark ? mix(p.paper, p.muted, 0.42) : mix(p.paper, p.muted, 0.38);
    const half = Math.max(rs * 6.4, w * 0.32);
    const tall = Math.max(rs * 3.8, w * 0.17);
    cloudBody(p, grey, sx + half * 0.3, sy - tall, sy + rs * 0.2, half, p.dark ? 0.92 : 0.88, time, seed, w);
  }
  // dva mráčky bez obrysu se kolébají těsně pod sluncem (slunce proráží mraky); neodplouvají
  const puff = p.dark ? p.washOf(WHITE, 0.32) : p.washOf(p.muted, 0.25);
  for (let k = 0; k < 2; k += 1) {
    const ox = sx + (k ? 2.6 : -2.2) * rs + Math.sin(time * (0.16 + k * 0.05) + seed + k * 2) * rs * 1.2;
    const oy = sy + (k ? 2.3 : 1.7) * rs + Math.sin(time * 0.11 + k + seed) * rs * 0.4;
    const cw = rs * (k ? 4.2 : 3.4);
    p.wipe(puff, ox, oy, cw, cw * 0.5, p.dark ? 0.62 : 0.7);
    p.wipe(puff, ox + cw * 0.28, oy - cw * 0.12, cw * 0.6, cw * 0.42, p.dark ? 0.5 : 0.6);
  }
  // krátké zlaté odlesky na moři pod ostrovem se rozsvěcují a hasnou
  const r = rnd(seed + 5);
  const glints = Math.round(9 * den * (1 - 0.5 * gloom));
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
  // nízký těžký mrak leží hned na ostrově, jako mlha a bouře bez obrysu: hustá rezavá hmota z chuchvalců,
  // které se pomalu převalují, a pod ní visí těžké vaky (mammaty), které se prověšují. Horní část ostrova pod ním mizí.
  const bottom = top + i.r * 0.75 + breathe * 1.2 * u;
  const H = Math.max(0.3 * w, 26 * u, i.r * 0.9);
  const half = Math.max(0.46 * w, i.r * 1.2);
  const mass = p.dark ? p.washOf(hue, 0.4) : mix(p.washOf(hue, 0.55), p.shadeOf(hue), 0.35);
  cloudBody(p, mass, cx, bottom - H, bottom, half, p.dark ? 0.88 : 0.8, time, seed, w);
  // světlejší temeno: jedno měkké razítko, ne řada kup
  p.stamp(p.dark ? p.washOf(hue, 0.6) : p.washOf(hue, 0.45), cx, bottom - H * 0.78, half * 1.5, H * 0.6, p.dark ? 0.4 : 0.3);
  // těžké vaky splývají se spodkem mraku: široké, hustě se překrývají a jen se pomalu prověšují
  const pouches = 5;
  for (let k = 0; k < pouches; k += 1) {
    const edge = 1 - Math.abs((k + 0.5) / pouches - 0.5) * 2;
    const x = cx - half * 0.8 + ((k + 0.5) / pouches) * half * 1.6;
    const sag = (2 + 3 * edge + 1.6 * Math.sin(time * 0.55 + k * 1.7 + seed)) * u;
    p.wipe(mass, x, bottom - H * 0.12 + sag, half * (0.6 + 0.15 * edge), H * 0.5, p.dark ? 0.78 : 0.68);
  }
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

// slunce za mraky = slunce, které proráží těžký šedý mrak (ostrov má `overcast`)
const BY_CLIMATE = { jasno: sun, zatazeno: sun, mlha: fog, boure: storm, dusno: sultry, vitr: wind } as const;

export const paintWeather: Painter = (p, c) => {
  if (c.i.climate) BY_CLIMATE[c.i.climate](p, c);
};

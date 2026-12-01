/**
 * Pohledy Tajemství a Proudy v plátně.
 *
 * Tajemství (hlavní tajemství světa): od 2026-11-30 černá mlhavá koule na severu ostrova (dřív setřený břeh s
 * tečkovaným obrysem, majitel ho vyměnil za záhadnější kouli). Znak druhu tajemství a značka držitele (pečeť,
 * praporek) jsou ve vrchní vrstvě SVG, barva držitele září kolem koule.
 *
 * Proudy (téma): svazek tří až čtyř vlasových proudnic mezi ostrovy s tématem. U ostrovů se rozestupují,
 * mezi nimi sbíhají; po nich plují krátké rozjasněné čárky, které ukazují směr.
 */
import { mix, noise, seg } from './engine';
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

/* ---------- Tajemství ---------- */

/**
 * Černá mlhavá koule (pohled Tajemství): poloměr podle velikosti mlhy (Poznatelnost), nejvýš 0,8 poloměru ostrova,
 * aby koule zakryla jen část ostrova, a nejméně 18 px, aby se do ní vešel znak.
 */
export const orbRadius = (rx: number, ry: number, r: number, u: number) => Math.max(18 * u, Math.min(Math.max(rx, ry) * 1.1, r * 0.8));

const VOID: [number, number, number] = [6, 8, 16];
const ABYSS: [number, number, number] = [1, 2, 6];
const PALE: [number, number, number] = [224, 229, 240];
const RIM: [number, number, number] = [244, 246, 252];

/** Oblouk kruhu jako lomená čára; `dotted` = tečky (každý druhý úsek), `dashed` = čárky (tři úseky ze čtyř). */
const arc = (b: number[], cx: number, cy: number, r: number, a0: number, a1: number, steps: number, gaps: boolean | 'dashed') => {
  const dotted = gaps === true;
  const n = Math.max(2, Math.ceil((steps * Math.abs(a1 - a0)) / (Math.PI * 2)));
  for (let k = 0; k < n; k += 1) {
    if (dotted && k % 2) continue;
    if (gaps === 'dashed' && k % 4 === 3) continue;
    const s0 = a0 + ((a1 - a0) * k) / n;
    const s1 = a0 + ((a1 - a0) * (k + (dotted ? 0.55 : 1))) / n;
    seg(b, cx + Math.cos(s0) * r, cy + Math.sin(s0) * r, cx + Math.cos(s1) * r, cy + Math.sin(s1) * r);
  }
};

/** Je úhel `a` v oblouku od severu po `sweep` (po směru hodin)? */
const arcLit = (a: number, sweep: number) => {
  const rel = (((a + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return rel <= sweep;
};
const MIST: [number, number, number] = [196, 204, 220];

/**
 * Podoba koule v tmavém motivu (2026-11-30, zkouška pro majitele): „zatmeni“ = černá koule obkreslená světlem jako
 * slunce při zatmění (výchozí), „mlha“ = bílý mrak se znakem (adresa `?koule=mlha`). Ve světlém motivu vždy černá.
 */
const DARK_ORB: 'zatmeni' | 'mlha' =
  typeof location !== 'undefined' && new URLSearchParams(location.search).get('koule') === 'mlha' ? 'mlha' : 'zatmeni';
if (typeof document !== 'undefined' && DARK_ORB === 'mlha') document.documentElement.dataset.koule = 'mlha';

/**
 * Tajemství (2026-11-30, majitel): na severní části ostrova leží černá mlhavá koule, uvnitř znak druhu tajemství
 * (ve vrchní vrstvě SVG). Kolem koule záře v barvě druhu tajemství (od 2026-11-30), okraj se pomalu převaluje.
 * Kdo mezeru drží, nese okraj koule i pohyb: zamčeno tvůrci = pevný dvojitý obrys, koule stojí, jen dýchá;
 * čeká na pokračování = plný oblouk dobíhá kolem dokola jako ručička hodin a z okraje odplouvají cáry tmy;
 * otevřeno výkladu = tři čárkované obrysy různých výkladů bloudí kolem koule, která se přelévá a mění tvar.
 */
export const paintMystery: Painter = (p: Pen, c) => {
  const { i, seed, u, time, quiet } = c;
  const fog = i.fog;
  if (!fog) return;
  // barva podle druhu tajemství, tvar okraje a pohyb podle toho, kdo mezeru drží
  const hue = p.hue(fog.kind ?? fog.holder);
  const { cx, cy } = fog;
  const R = orbRadius(fog.rx, fog.ry, i.r, u);
  const t = quiet ? 0 : time;
  const breath = 0.5 + 0.5 * Math.sin(t * 0.6 + seed);
  // otevřeno výkladu: koule se přelévá, nikdy nemá stejný tvar
  const open = fog.holder === 'otevreno-vykladu';
  const sx = open ? 1 + 0.07 * Math.sin(t * 0.7 + seed) : 1;
  const sy = open ? 1 - 0.07 * Math.sin(t * 0.7 + seed + 0.8) : 1;
  const holder = fog.holder;
  // čeká na pokračování: oblouk po obvodu dobíhá jako ručička hodin, pak začne znovu (cyklus 14 s)
  const wait = ((t / 14 + (seed % 5) / 5) % 1) * Math.PI * 2;
  const eclipse = p.dark && DARK_ORB === 'zatmeni';
  const white = p.dark && DARK_ORB === 'mlha';
  const BODY = white ? MIST : eclipse ? ABYSS : VOID;
  if (eclipse) {
    // zatmění: tma je vidět díky světlu kolem. Široká záře v barvě držitele a těsně u okraje prstenec bledého
    // světla, který pomalu pulzuje a po obvodu jím běží jasnější místo
    p.stamp(hue, cx, cy, R * 4.2, R * 4, 0.55 + 0.2 * breath);
    const corona = mix(hue, PALE, 0.88);
    const m = 28;
    const hot = t * 0.35 + seed;
    for (let k = 0; k < m; k += 1) {
      const a = (k / m) * Math.PI * 2;
      // zamčeno: souvislý klidný prstenec · čeká: svítí jen dobíhající oblouk · otevřeno: rozstřapená koróna
      let glow = 0.5 + 0.5 * Math.cos(a - hot);
      let rr = R * (0.98 + 0.04 * noise(k * 0.7 + t * 0.15, seed));
      if (holder === 'zamceno-tvurci') glow = 0.75 + 0.1 * breath;
      if (holder === 'ceka-na-pokracovani') glow = arcLit(a, wait) ? 1 : 0.12;
      if (holder === 'otevreno-vykladu') rr = R * (0.95 + 0.3 * noise(k * 1.9 + t * 0.4, seed + 11));
      p.stamp(corona, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R * 0.55, R * 0.55, 0.3 + 0.34 * glow * (0.6 + 0.4 * breath));
    }
  } else {
    // záře v barvě toho, kdo mezeru drží: vyčnívá zpod koule jako lem
    p.stamp(p.dark ? hue : p.washOf(hue, 0.9), cx, cy, R * 3.1, R * 3, (p.dark ? 0.62 : 0.55) + 0.18 * breath);
  }
  // tělo koule: krycí tma (nebo mlha) s měkkým okrajem
  if (!eclipse) p.stamp(BODY, cx, cy, R * 2.8 * sx, R * 2.7 * sy, white ? 0.5 : 0.55);
  p.wipe(BODY, cx, cy, R * (eclipse ? 2.15 : 2.3) * sx, R * (eclipse ? 2.1 : 2.2) * sy, white ? 0.88 : eclipse ? 1 : 0.95);
  // mlhavý lem: drobné chuchvalce těsně u okraje pomalu obíhají (zamčeno tvůrci skoro stojí)
  const flow = open ? 0.32 : holder === 'zamceno-tvurci' ? 0 : 0.16;
  const n = quiet ? 8 : 14;
  for (let k = 0; k < n; k += 1) {
    const a = t * flow + (k / n) * Math.PI * 2 + seed;
    const rr = R * ((eclipse ? 0.7 : 0.78) + 0.12 * noise(t * 0.25 + k * 1.3, seed + k));
    const sz = eclipse ? 0.6 : 0.85;
    p.stamp(BODY, cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * sy, R * sz, R * sz * 0.88, 0.42);
  }
  // okraj koule podle toho, kdo mezeru drží (2026-11-30, majitel: víc je odlišit)
  // okraj koule bílý (2026-11-30, majitel: kontrast proti tmě); barvu druhu nese jen znak, ostrov a záře.
  // Okraj leží na tmavém lemu koule, takže je bílá vidět v obou motivech. U bílé mlhy (?koule=mlha) tmavý.
  const edge: [number, number, number] = white ? [20, 24, 40] : RIM;
  // ve světlém motivu dostane bílý okraj tenkou tmavou podložku, aby byl vidět i tam, kde lem koule řídne do papíru
  const under = !p.dark && !white ? p.pen([22, 24, 38], 0) : null;
  const rim = p.pen(edge, holder === 'ceka-na-pokracovani' ? 3 : 2);
  const thin = p.pen(edge, 1);
  const ring = (b: number[], x: number, y: number, r: number, a0: number, a1: number, steps: number, gaps: boolean | 'dashed') => {
    if (under) arc(under, x, y, r, a0, a1, steps, gaps);
    arc(b, x, y, r, a0, a1, steps, gaps);
  };
  if (holder === 'zamceno-tvurci') {
    // zapečetěno: pevný uzavřený obrys a dvojitá linka, nic se nehýbe
    ring(rim, cx, cy, R * 0.86, 0, Math.PI * 2, 48, false);
    ring(thin, cx, cy, R * 0.97, 0, Math.PI * 2, 48, false);
  } else if (holder === 'ceka-na-pokracovani') {
    // čeká: plný oblouk od severu narůstá kolem dokola, zbytek obvodu je jen tečkovaný
    const bright = p.pen(edge, 4);
    ring(bright, cx, cy, R * 0.92, -Math.PI / 2, -Math.PI / 2 + wait, 48, false);
    ring(thin, cx, cy, R * 0.92, -Math.PI / 2 + wait, Math.PI * 1.5, 40, true);
    // hlava oblouku svítí jako jiskra
    const ha = -Math.PI / 2 + wait;
    p.stamp(edge, cx + Math.cos(ha) * R * 0.92, cy + Math.sin(ha) * R * 0.92, R * 0.45, R * 0.45, 0.75);
  } else if (holder === 'otevreno-vykladu') {
    // otevřeno: tři čárkované obrysy různých výkladů, každý jinak posunutý a jinak velký, pomalu bloudí
    for (let k = 0; k < 3; k += 1) {
      const ph = t * (0.18 + k * 0.07) + k * 2.1 + seed;
      const ox = Math.cos(ph) * R * 0.14;
      const oy = Math.sin(ph * 1.3) * R * 0.11;
      ring(thin, cx + ox, cy + oy, R * (0.86 + k * 0.08), ph * 0.5, ph * 0.5 + Math.PI * 2, 56, 'dashed');
    }
  }
  if (quiet) return;
  // uvnitř se tma převaluje: dva tlumené víry v barvě držitele krouží kolem znaku
  const deep = mix(BODY, hue, white ? 0.3 : p.dark ? 0.22 : 0.16);
  for (let k = 0; k < 2; k += 1) {
    const a = -t * (0.22 + flow) + k * Math.PI + seed;
    p.stamp(deep, cx + Math.cos(a) * R * 0.48, cy + Math.sin(a) * R * 0.42, R * 0.95, R * 0.8, 0.4);
  }
  // čeká na pokračování: cáry tmy se odpojují od okraje a odplouvají (příběh ještě není dopovězený)
  if (fog.holder === 'ceka-na-pokracovani') {
    for (let k = 0; k < 3; k += 1) {
      const life = (t * 0.12 + k / 3 + (seed % 7) / 7) % 1;
      const a = -Math.PI / 2 + (k - 1) * 0.95 + Math.sin(seed + k) * 0.3;
      const d = R * (0.95 + life * 1.5);
      p.stamp(BODY, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (0.6 - life * 0.35), R * (0.5 - life * 0.3), 0.65 * (1 - life));
    }
  }
};

/* ---------- Proudy ---------- */

export const paintFlow: FlowPainter = (p, c) => {
  const { flow, seed, u, time, den } = c;
  const hue = p.hue('proud');
  const line = p.lineOf(hue);
  // po přiblížení jemnější krok trasy, ať se proudnice nelámou do viditelných úseček
  const step = u < 0.5 ? 1 : 2.5;
  const tr = p.keep(`proud:${flow.id}:${step}`, () => track(smooth(flow.pts), step));
  const n = tr.x.length;
  if (n < 3) return;
  // voda proudu: zrnitý tón po celé délce, otisky těsně za sebou, aby nevznikaly korálky
  const wash = p.washOf(hue, 0.5);
  const width = Math.max(14, 26 * u);
  // krok podle šířky pruhu, ne pevný: po přiblížení by jinak otisky ležely daleko od sebe a okraj proudu by byl zubatý
  for (let s = 0; s < tr.len; s += width * 0.22) {
    const k = Math.min(n - 1, Math.round((s / tr.len) * (n - 1)));
    p.stamp(wash, tr.x[k], tr.y[k], width * 1.4, width * 1.4, p.dark ? 0.3 : 0.36);
  }
  // proudnice: u ostrovů od sebe, mezi nimi u sebe; každá se trochu vlní po svém
  const strands = den < 0.6 ? 3 : 4;
  // rozestup proudnic roste s pruhem vody, takže zblízka vypadá proud stejně jako z dálky, jen větší
  const spacing = width * 0.19;
  const end = 5 * u;
  const pos = (k: number, j: number): [number, number] => {
    const f = tr.s[k] / tr.len;
    const spread = 0.7 + 0.8 * (1 - Math.sin(Math.PI * f));
    const wob = (noise(tr.s[k] / 38 + j * 3.7, seed) - 0.5) * width * 0.09;
    const off = (j - (strands - 1) / 2) * spacing * spread + wob;
    return [tr.x[k] + tr.nx[k] * off, tr.y[k] + tr.ny[k] * off];
  };
  const hair = p.pen(line, 3);
  const inner = p.pen(line, 2);
  const lit = p.pen(line, 1);
  const head = p.pen(line, 0);
  const dash = 9 * u;
  const period = 40 * u;
  /* poloha na proudnici v libovolném místě trasy (mezi vzorky lineárně): čárky se kreslí přesně, ne po
     úsecích trasy; dřív po přiblížení čárka kratší než krok trasy přeskakovala po úsecích a proud blikal
     (2026-12-01, majitel) */
  const at = (sv: number, j: number): [number, number] => {
    const f = Math.min(n - 1.001, Math.max(0, sv / step));
    const k = Math.floor(f);
    const r = f - k;
    const [ax, ay] = pos(k, j);
    const [bx, by] = pos(k + 1, j);
    return [ax + (bx - ax) * r, ay + (by - ay) * r];
  };
  const piece = (b: number[], j: number, s0: number, s1: number) => {
    const parts = Math.max(1, Math.ceil((s1 - s0) / Math.max(0.4, u * 1.5)));
    let [px, py] = at(s0, j);
    for (let q = 1; q <= parts; q += 1) {
      const [x, y] = at(s0 + ((s1 - s0) * q) / parts, j);
      seg(b, px, py, x, y);
      px = x;
      py = y;
    }
  };
  for (let j = 0; j < strands; j += 1) {
    const middle = j > 0 && j < strands - 1;
    const speed = (21 + ((seed + j * 17) % 9)) * u;
    const shift = ((seed * 7 + j * 131) % 100) / 100 * period;
    // proudnice sama
    let [px, py] = pos(0, j);
    const base = middle ? inner : hair;
    for (let k = 1; k < n; k += 1) {
      const [x, y] = pos(k, j);
      const sv = tr.s[k];
      if (sv > end && sv < tr.len - end) seg(base, px, py, x, y);
      px = x;
      py = y;
    }
    // rozjasněné čárky plují po směru proudu: vpředu nejsilnější, dozadu slábnou
    const lead = (((time * speed + shift) % period) + period) % period;
    for (let s1 = lead; s1 < tr.len + dash; s1 += period) {
      const a = Math.max(end, s1 - dash);
      const z = Math.min(tr.len - end, s1);
      if (z <= a) continue;
      const mid = Math.max(a, z - dash * 0.38);
      if (mid > a) piece(lit, j, a, mid);
      piece(head, j, mid, z);
    }
  }
};

/**
 * Moře světů (náhled): tvar a velikost ostrovů, hloubky moře, mlha, přístavy a plavby.
 *
 * Každý svět je ostrov. Poloha je zmražená v `data/meta/sea-chart.json` (skript `scripts/sea-chart.ts`),
 * tvar pobřeží se generuje z id světa (šum s pevným semínkem), takže je pořád stejný a nic nekóduje.
 * Velikost ostrova nese prostorový dosah světa; svět o více rovinách je souostroví.
 * Etapa 2: linky hloubky kolem pobřeží = paměť světa (jedna linka za každý řád let), tečkovaná linka
 * = mýtický čas, mlha na severní straně = hlavní tajemství (hustota podle toho, kdo mezeru drží),
 * kotva = putování, které světem prochází, zlatá trasa = plavba po putování.
 * Soubor nesahá na data atlasu, takže ho smí načíst i prohlížeč.
 */

export const CHART_W = 1600;
export const CHART_H = 1000;

/** Poloměr ostrova (jednotky mapy) podle prostorového dosahu (`metadata.spatialScope.en`). */
const SCOPE_RADIUS: Record<string, number> = {
  Location: 13,
  City: 17,
  Region: 22,
  Continent: 28,
  World: 31,
  'Star system': 34,
  Galaxy: 38,
  'Multiverse and planes': 35,
};

/** Normalizace anglického dosahu (data mají různé zápisy). */
export function scopeKey(scopeEn: string): string {
  const s = scopeEn.toLowerCase();
  if (s.includes('multiver') || s.includes('planes')) return 'Multiverse and planes';
  if (s.includes('galax')) return 'Galaxy';
  if (s.includes('star')) return 'Star system';
  if (s.includes('contin')) return 'Continent';
  if (s.includes('region')) return 'Region';
  if (s.includes('city') || s.includes('town')) return 'City';
  if (s.includes('locat') || s.includes('site') || s.includes('local')) return 'Location';
  if (s.includes('world') || s.includes('planet')) return 'World';
  return 'Region';
}

export function islandRadius(scopeEn: string): number {
  return SCOPE_RADIUS[scopeKey(scopeEn)] ?? 22;
}

export function isArchipelago(scopeEn: string): boolean {
  return scopeKey(scopeEn) === 'Multiverse and planes';
}

/** Generátor se semínkem (stejný jako obloha v `sky.ts`). */
export function seededRandom(seedText: string) {
  let seed = 2166136261;
  for (const ch of seedText) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Harmonic = { k: number; a: number; p: number };
type Pt = [number, number];

/** Radiální profil jednoho kusu země: součet harmonických s náhodnou fází, protažení a natočení. */
function profile(seed: string, rough = 1) {
  const rand = seededRandom(seed);
  const harm: Harmonic[] = [];
  // Hrubý tvar: nesouměrný, s jedním nebo dvěma zálivy a mysy.
  for (let k = 2; k <= 5; k += 1) harm.push({ k, a: (0.24 / k ** 0.7) * (0.45 + rand() * 1.0), p: rand() * Math.PI * 2 });
  // Členitost pobřeží: menší vlny a jemná drsnost jako u ryté mapy.
  for (let k = 7; k <= 11; k += 2) harm.push({ k, a: 0.035 * rough * (0.4 + rand()), p: rand() * Math.PI * 2 });
  for (let k = 15; k <= 27; k += 4) harm.push({ k, a: 0.012 * rough * (0.5 + rand()), p: rand() * Math.PI * 2 });
  const stretch = 0.8 + rand() * 0.45;
  const turn = rand() * Math.PI;
  return { harm, stretch, turn };
}

/** Body pobřeží kolem středu (cx, cy), `grow` = odsazení do moře (water-lining). */
function ring(cx: number, cy: number, r: number, prof: ReturnType<typeof profile>, grow: number, n = 96) {
  const pts: Array<[number, number]> = [];
  const { harm, stretch, turn } = prof;
  for (let i = 0; i < n; i += 1) {
    const t = (i / n) * Math.PI * 2;
    let f = 1;
    let soft = 1;
    for (const h of harm) {
      const wave = h.a * Math.sin(h.k * t + h.p);
      f += wave;
      // čím dál od břehu, tím méně linka kopíruje drobné zálivy (jako izobáty na ryté mapě)
      soft += wave * Math.exp((-grow / r) * h.k * 0.5);
    }
    const rr = grow > 0 ? r * Math.max(0.42, soft) + grow * (0.9 + 0.1 * soft) : r * Math.max(0.42, f);
    const x = Math.cos(t) * rr * stretch;
    const y = Math.sin(t) * rr / stretch;
    pts.push([cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)]);
  }
  return pts;
}

/** Uzavřená hladká křivka (Catmull-Rom → kubické Bézierovy) přes body. */
function smoothPath(pts: Array<[number, number]>): string {
  const n = pts.length;
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

/** Kolik linek hloubky má ostrov: počet číslic paměti světa v letech (78 let = 2, 10 000 let = 5, miliarda = 10). */
export function depthLines(years: number | null | undefined): number {
  if (!years || years <= 0) return 0;
  if (years < 1) return 1;
  return Math.min(10, Math.floor(Math.log10(years)) + 1);
}

/** Odsazení k-té linky hloubky od pobřeží (jednotky mapy). */
export const depthOffset = (k: number) => 3 + 2.5 * k;
/** Jak daleko od pobřeží sahá kresba moře kolem ostrova (linky hloubky a mýtická linka). */
export const depthReach = (lines: number, myth: boolean) => (lines ? depthOffset(lines - 1) : 0) + (myth ? 4 : 0);

export type FogLevel = 'dense' | 'thinning' | 'wisps';
/** Kdo drží mezeru hlavního tajemství (id z `triad-types.json`): určuje, jak kartograf mlhu zakreslil. */
export type FogHolder = 'zamceno-tvurci' | 'ceka-na-pokracovani' | 'otevreno-vykladu';
/** Mlha: polovina úhlu zakrytého břehu (z Poznatelnosti) a kdo mezeru drží. */
export type FogSpec = { half: number; holder: FogHolder | null };

export type IslandShape = {
  /** Pobřeží (jeden nebo víc kusů země). */
  coast: string;
  /** Linky hloubky kolem pobřeží, od nejbližší po nejvzdálenější (paměť světa). */
  depths: string[];
  /** Tečkovaná linka za poslední linkou hloubky (mýtický čas), nebo null. */
  myth: string | null;
  /** Mlha (hlavní tajemství), nebo null. */
  fog: FogBank | null;
  /** Nejnižší bod ostrova pod středem (kam patří jméno). */
  foot: number;
  /** Pata dominanty (nejvyšší místo ostrova) a její velikost. */
  crest: [number, number];
  crestSize: number;
  /** Střed znaku podnebí (nad ostrovem, na opačné straně než mlha). */
  sky: [number, number];
  /** Úskalí (Morálka) kolem ostrova. */
  reefs: Array<[number, number]>;
  /** Malá růžice s bludným kompasem (Realita), jihozápadně v moři. */
  compass: [number, number];
};

type Piece = { x: number; y: number; r: number; seed: string };

/**
 * Kusy země ostrova. Souostroví (svět o více rovinách) má hlavní ostrov a kolem něj ostrůvky; počet a rozložení
 * nenesou žádný údaj, jen dávají každému souostroví jinou tvář (2026-12-03, majitel: dřív byla všechna souostroví
 * stejná, hlavní ostrov a čtyři ostrůvky do kruhu). Ze semínka id: tři až sedm ostrůvků, jeden z nich větší,
 * rozložené do kruhu, do oblouku, nebo do dvou hloučků; ostrůvky se nepřekrývají.
 */
function pieces(id: string, cx: number, cy: number, r: number, archipelago: boolean): Piece[] {
  if (!archipelago) return [{ x: cx, y: cy, r, seed: id }];
  const rand = seededRandom(`${id}:souostrovi-2`);
  const out: Piece[] = [{ x: cx, y: cy, r: r * (0.38 + rand() * 0.1), seed: `${id}:0` }];
  const count = 3 + Math.floor(rand() * 5);
  const layout = Math.floor(rand() * 3); // 0 kruh, 1 oblouk, 2 dva hloučky
  const start = rand() * Math.PI * 2;
  const span = Math.PI * (0.8 + rand() * 0.45);
  const major = Math.floor(rand() * count);
  const angleOf = (k: number) => {
    if (layout === 0) return start + (k / count) * Math.PI * 2 + (rand() - 0.5) * 0.6;
    if (layout === 1) return start + (count > 1 ? k / (count - 1) - 0.5 : 0) * span + (rand() - 0.5) * 0.25;
    return start + (k % 2 ? Math.PI : 0) + (rand() - 0.5) * 1.1;
  };
  for (let k = 0; k < count; k += 1) {
    const size = k === major ? r * (0.24 + rand() * 0.06) : r * (rand() < 0.35 ? 0.06 + rand() * 0.05 : 0.11 + rand() * 0.1);
    let placed: Piece | null = null;
    for (let tries = 0; tries < 60 && !placed; tries += 1) {
      // nejdřív místo podle rozložení, po marných pokusech kdekoli kolem hlavního ostrova
      const ang = tries < 20 ? angleOf(k) + (tries ? (rand() - 0.5) * 0.35 * tries : 0) : rand() * Math.PI * 2;
      // celé souostroví zůstane uvnitř kruhu, podle kterého se plánují rejdy a trasy (ARCH_REACH)
      const dist = Math.min(r * (0.62 + rand() * 0.6), r * 1.34 - size * 1.2);
      const cand = { x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist * 0.8, r: size, seed: `${id}:${k + 1}` };
      // tvar pobřeží se od kruhu odchyluje (natažení až o čtvrtinu a zálivy), proto rezerva
      const clear = out.every((q) => Math.hypot(q.x - cand.x, q.y - cand.y) > (q.r + cand.r) * 1.32 + r * 0.06);
      if (clear) placed = cand;
    }
    if (placed) out.push(placed);
  }
  // aspoň tři ostrůvky: kde se rozložení nevešlo, doplní se drobné kdekoli kolem
  for (let tries = 0; out.length < 4 && tries < 200; tries += 1) {
    const size = r * (0.06 + rand() * 0.06);
    const ang = rand() * Math.PI * 2;
    const dist = Math.min(r * (0.62 + rand() * 0.6), r * 1.34 - size * 1.2);
    const cand = { x: cx + Math.cos(ang) * dist, y: cy + Math.sin(ang) * dist * 0.8, r: size, seed: `${id}:${out.length}` };
    if (out.every((q) => Math.hypot(q.x - cand.x, q.y - cand.y) > (q.r + cand.r) * 1.32 + r * 0.06)) out.push(cand);
  }
  return out;
}

const rough = (p: Piece) => (p.r < 12 ? 0.6 : 1);

/** Bod u pobřeží jednoho kusu země ve směru `angle`, `grow` = jak daleko od břehu do moře. */
function shorePoint(piece: Piece, angle: number, grow = 0): [number, number] {
  const pts = ring(piece.x, piece.y, piece.r, profile(piece.seed, rough(piece)), grow, 180);
  let best = pts[0];
  let bestDiff = Infinity;
  for (const p of pts) {
    let d = Math.atan2(p[1] - piece.y, p[0] - piece.x) - angle;
    d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
    if (d < bestDiff) {
      bestDiff = d;
      best = p;
    }
  }
  return best;
}

/**
 * Bod u pobřeží ostrova ve směru `angle` (radiány, 0 = východ, kladně po směru hodin na obrazovce).
 * U souostroví se bere ostrůvek, který v tom směru leží nejdál, takže bod je vždy na vnějším břehu skupiny.
 */
export function coastPoint(id: string, cx: number, cy: number, r: number, archipelago: boolean, angle: number, grow = 0): [number, number] {
  const land = pieces(id, cx, cy, r, archipelago);
  let piece = land[0];
  if (archipelago) {
    const reach = (p: Piece) => (p.x - cx) * Math.cos(angle) + (p.y - cy) * Math.sin(angle) + p.r;
    // přístav jen na hlavním ostrově a větších ostrůvcích (na drobném by se kotvy tlačily k sobě)
    for (const p of land) if (p.r >= r * 0.16 && reach(p) > reach(piece)) piece = p;
  }
  return shorePoint(piece, angle, grow);
}

export type FogBank = {
  /** Střed a poloosy závoje (bílé místo, pod kterým pobřeží i země mizí). */
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** Nezmapovaný úsek pobřeží pod závojem (kreslí se tečkovaně, jako na starých mapách). */
  shore: string;
  /** Kde končí známý břeh (praporek zeměměřiče u tajemství, které čeká na pokračování). */
  end: [number, number];
  /** Směr mlhy od středu ostrova (radiány). */
  angle: number;
  /** Jiná pobřeží, jak je zakreslili jiní kartografové (tajemství otevřené výkladu). */
  alts: string[];
  /** Kam v mlze patří znak druhu tajemství. */
  mark: [number, number];
  markSize: number;
  /** Body nezmapovaného břehu a jiných pobřeží pro kresbu v plátně (pohled Tajemství). */
  shorePts: Array<[number, number]>;
  altPts: Array<Array<[number, number]>>;
};

/** Jak velký kus pobřeží mlha zakryje (polovina úhlu v radiánech) – starší stupnice podle toho, kdo mezeru drží. */
export const FOG_HALF: Record<FogLevel, number> = { dense: 0.95, thinning: 0.6, wisps: 0.32 };

/**
 * Mlha = nezmapované místo na severu ostrova (jméno je na jihu). Závoj v barvě papíru nechá kus země
 * zmizet a pobřeží pod ním pokračuje jen tečkovaně, jako neprozkoumaný břeh na starých mapách. `dense` zakryje skoro třetinu
 * pobřeží, `thinning` pětinu, `wisps` jen krátký úsek.
 */
function fogBank(id: string, cx: number, cy: number, r: number, archipelago: boolean, spec: FogSpec): FogBank {
  const rand = seededRandom(`${id}:mlha`);
  const main = pieces(id, cx, cy, r, archipelago)[0];
  const prof = profile(main.seed, rough(main));
  const angle = -Math.PI / 2 + (rand() - 0.5) * 1.3; // sever, nejvýš 37° do stran
  const half = spec.half;
  const offOf = (p: [number, number]) => {
    const d = Math.atan2(p[1] - main.y, p[0] - main.x) - angle;
    return Math.atan2(Math.sin(d), Math.cos(d));
  };
  const arcOf = (pr: ReturnType<typeof profile>, grow = 0) =>
    ring(main.x, main.y, main.r, pr, grow, 180)
      .filter((p) => Math.abs(offOf(p)) <= half)
      .sort((p, q) => offOf(p) - offOf(q));
  const arc = arcOf(prof);
  const [sx, sy] = shorePoint(main, angle, 0);
  // závoj musí pokrýt celý nezmapovaný úsek
  const span = Math.max(...arc.map((p) => Math.hypot(p[0] - sx, p[1] - sy)), 5);
  const rx = span * 1.22 + 2.5;
  const ry = rx * 0.78;
  const f = (v: number) => Math.round(v * 10) / 10;
  // otevřeno výkladu: dvě další pobřeží od jiných „kartografů“ (jiný tvar, stejné místo)
  const altArcs =
    spec.holder === 'otevreno-vykladu'
      ? [1, 2].map((k) => {
          const pr = profile(`${main.seed}:vyklad${k}`, rough(main) * 1.4);
          return arcOf(pr, k === 1 ? 2.2 : -1.6).filter((_, j) => j % 2 === 0);
        })
      : [];
  const alts = altArcs.map((a) => openPath(a));
  // znak druhu tajemství: v mlze kus nad nezmapovaným břehem
  const markSize = Math.max(5, Math.min(9, rx * 0.36, main.r * 0.42));
  // na zahalené zemi kousek pod nezmapovaným břehem (jako by v mlze něco prosvítalo)
  const inward = Math.min(main.r * 0.42, ry * 0.42);
  const mark: [number, number] = [f(sx - Math.cos(angle) * inward), f(sy - Math.sin(angle) * inward)];
  const end = arc[0] ?? [sx, sy];
  return {
    cx: f(sx),
    cy: f(sy),
    rx: f(rx),
    ry: f(ry),
    shore: openPath(arc.filter((_, k) => k % 2 === 0)),
    end: [f(end[0]), f(end[1])],
    angle,
    alts,
    mark,
    markSize: f(markSize),
    shorePts: arc.filter((_, k) => k % 3 === 0).map(([x, y]) => [f(x), f(y)] as [number, number]),
    altPts: altArcs.map((a) => a.filter((_, k) => k % 2 === 0).map(([x, y]) => [f(x), f(y)] as [number, number])),
  };
}


/**
 * Body tří linek vody kolem ostrova pro kresbu v plátně (pohled Vody). U souostroví jedna obálka kolem celé skupiny,
 * aby se linky ostrůvků nekřížily.
 */
export function waterRings(id: string, cx: number, cy: number, r: number, archipelago: boolean, n = 48): Array<Array<[number, number]>> {
  if (archipelago) {
    const rand = seededRandom(`${id}:obal`);
    const prof = { harm: [{ k: 2, a: 0.06, p: rand() * TAU }, { k: 3, a: 0.04, p: rand() * TAU }], stretch: 1.06, turn: rand() * Math.PI };
    return WATER_RING_OFFSETS.map((off) => ring(cx, cy, r * 1.44, prof, off, n));
  }
  const [main] = pieces(id, cx, cy, r, false);
  const prof = profile(main.seed, rough(main));
  return WATER_RING_OFFSETS.map((off) => ring(main.x, main.y, main.r, prof, off, n));
}
/** Odstup linek vody od břehu v jednotkách mapy; dál od břehu než linky hloubky, aby zvlněná linka nelezla na pevninu. */
export const WATER_RING_OFFSETS = [5.8, 9.6, 13.4];

export type IslandOptions = {
  depth?: number;
  myth?: boolean;
  fog?: FogSpec | FogLevel | null;
  /** Kolik úskalí leží kolem ostrova (Morálka). */
  reefs?: number;
  /** Úhly přístavů (úskalí se jim vyhnou). */
  harbours?: number[];
};

/** Úskalí kolem ostrova: ve dvou až třech shlucích, mimo jižní výseč se jménem, mimo přístavy a mlhu. */
function reefPoints(id: string, land: Piece[], cx: number, cy: number, r: number, archipelago: boolean, count: number, avoid: number[]): Array<[number, number]> {
  if (count <= 0) return [];
  const rand = seededRandom(`${id}:uskali`);
  const clusters = count <= 2 ? 1 : count <= 6 ? 2 : 3;
  const free = (a: number) =>
    Math.abs(norm(a - Math.PI / 2)) > 0.75 && avoid.every((b) => Math.abs(norm(a - b)) > 0.42);
  const centres: number[] = [];
  for (let tries = 0; centres.length < clusters && tries < 80; tries += 1) {
    const a = norm(rand() * TAU);
    if (free(a) && centres.every((c) => Math.abs(norm(a - c)) > 0.9)) centres.push(a);
  }
  const out: Array<[number, number]> = [];
  const f = (v: number) => Math.round(v * 10) / 10;
  for (let k = 0; k < count && centres.length; k += 1) {
    const c = centres[k % centres.length];
    const a = c + (rand() - 0.5) * 0.55;
    if (!free(a)) continue;
    const [x, y] = archipelago
      ? [cx + Math.cos(a) * (r * 1.28 + 3 + rand() * 5), cy + Math.sin(a) * (r * 1.28 + 3 + rand() * 5)]
      : shorePoint(land[0], a, 3.2 + rand() * 6);
    if (out.some((p) => Math.hypot(p[0] - x, p[1] - y) < 2.6)) continue;
    out.push([f(x), f(y)]);
  }
  return out;
}

export function islandShape(id: string, cx: number, cy: number, r: number, archipelago: boolean, opts: IslandOptions = {}): IslandShape {
  const land = pieces(id, cx, cy, r, archipelago);
  const profs = land.map((p) => profile(p.seed, rough(p)));
  const scale = (p: Piece) => (p.r < 12 ? 0.75 : 1);
  const line = (grow: number, n = 64) => land.map((p, i) => smoothPath(ring(p.x, p.y, p.r, profs[i], grow * scale(p), n))).join('');
  const coast = land.map((p, i) => smoothPath(ring(p.x, p.y, p.r, profs[i], 0, p.r < 12 ? 56 : 84))).join('');
  const lines = opts.depth ?? 0;
  // vzdálenější linky jsou hladší, stačí jim méně bodů (menší stránka)
  const depths = Array.from({ length: lines }, (_, k) => line(depthOffset(k), k < 2 ? 52 : k < 5 ? 40 : 30));
  const myth = opts.myth ? line((lines ? depthOffset(lines - 1) : 0) + 4, 44) : null;
  let foot = cy;
  land.forEach((p, i) => {
    for (const [x, y] of ring(p.x, p.y, p.r, profs[i], 0, 36)) if (Math.abs(x - cx) < r * 0.8 && y > foot) foot = y;
  });
  const spec: FogSpec | null =
    typeof opts.fog === 'string' ? { half: FOG_HALF[opts.fog], holder: null } : (opts.fog ?? null);
  const fog = spec ? fogBank(id, cx, cy, r, archipelago, spec) : null;
  const f = (v: number) => Math.round(v * 10) / 10;
  // dominanta: na nejvyšším místě hlavního ostrova, kousek pod středem (mlha je na severu, jméno pod ostrovem)
  const main = land[0];
  const crestSize = f(Math.max(6.5, Math.min(12.5, main.r * 0.4)));
  const crest: [number, number] = [f(main.x), f(main.y + main.r * 0.18)];
  // podnebí: nad ostrovem na straně, kde není mlha
  const fogAngle = fog ? fog.angle : -Math.PI / 2;
  const skyAngle = fogAngle < -Math.PI / 2 ? -0.62 : -Math.PI + 0.62;
  const reach = depthReach(lines, Boolean(opts.myth));
  const edge = archipelago ? r * 1.3 : r * 1.02;
  const sky: [number, number] = [f(cx + Math.cos(skyAngle) * (edge + reach * 0.5 + 9)), f(cy + Math.sin(skyAngle) * (edge + reach * 0.5 + 9))];
  // kompas západně, mimo jméno pod ostrovem; bod leží těsně za pobřežím (ne až za linkami hloubky, které v pohledu
  // Kompas ustoupí), růžici od něj odsune malíř podle její velikosti (2026-12-01, majitel: kompasy byly daleko)
  // bod hledá skutečný okraj pobřeží v pásu široko jako růžice (souostroví a výběžky pobřeží sahají dál než
  // poloměr), aby růžice do ostrova nezasahovala (2026-12-01, majitel)
  const compassAngle = 2.95;
  const dirX = Math.cos(compassAngle);
  const dirY = Math.sin(compassAngle);
  let support = edge;
  let found = false;
  land.forEach((p, i) => {
    for (const [x, y] of ring(p.x, p.y, p.r, profs[i], 0, 96)) {
      const rx = x - cx;
      const ry = y - cy;
      const along = rx * dirX + ry * dirY;
      if (Math.abs(rx * dirY - ry * dirX) < 24 && (!found || along > support)) {
        support = along;
        found = true;
      }
    }
  });
  const compass: [number, number] = [f(cx + dirX * (support + 6)), f(cy + dirY * (support + 6))];
  const avoid = [...(opts.harbours ?? []), ...(fog ? [fog.angle, fog.angle - spec!.half, fog.angle + spec!.half] : [])];
  const reefs = reefPoints(id, land, cx, cy, r, archipelago, opts.reefs ?? 0, avoid);
  return { coast, depths, myth, fog, foot, crest, crestSize, sky, reefs, compass };
}

/** Obal ostrova pro výpočet rozmístění: poloměr i s linkami vody a jménem pod ostrovem. */
export function footprint(r: number, archipelago: boolean): number {
  return (archipelago ? r * 1.35 : r * 1.12) + 12;
}

/**
 * Název kraje na mapě (krátký název archetypu), u dlouhých na dva řádky. Velikost písmen zůstává: písmo krajů
 * (Cinzel Decorative) kreslí velké písmeno jako ozdobnou iniciálu a malá jako kapitálky.
 */
export function regionLines(name: string): string[] {
  const up = name;
  if (up.length <= 13 || !up.includes(' ')) return [up];
  const mid = up.length / 2;
  let cut = -1;
  for (let i = 0; i < up.length; i += 1) if (up[i] === ' ' && (cut < 0 || Math.abs(i - mid) < Math.abs(cut - mid))) cut = i;
  return [up.slice(0, cut), up.slice(cut + 1)];
}

/** Písmo názvu kraje (jednotky mapy) a odhad rozměrů štítku pro rozmístění. */
export const REGION_FONT = 25;
export const REGION_TRACK = 0.2;
export function regionBox(lines: string[]): { w: number; h: number } {
  const longest = Math.max(...lines.map((l) => l.length));
  return { w: longest * REGION_FONT * (0.72 + REGION_TRACK), h: lines.length * REGION_FONT * 1.25 };
}

/* ---------- přístavy a plavby ---------- */

export type ChartIsland = { id: string; x: number; y: number; r: number; arch: boolean };
/** Putování na mapě: `stops` jsou světy v pořadí plavby. */
export type ChartTrail = { id: string; stops: string[] };
/** Přístav: kotva u břehu (`x`, `y`) a rejda o kus dál v moři (`ox`, `oy`), kudy vede trasa plavby. */
export type Harbour = { trail: string; angle: number; x: number; y: number; ox: number; oy: number };

const TAU = Math.PI * 2;
const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Jižní výseč je vyhrazená jménu ostrova, přístavy se jí vyhnou. */
const SOUTH = Math.PI / 2;
const SOUTH_HALF = 0.92;
const HARBOUR_GROW = 6.5;
const ROAD_GROW = 14;
/** Souostroví jako překážka plavby: kruh kolem celé skupiny (násobek poloměru). */
const ARCH_REACH = 1.36;
/** Odstup trasy od pobřeží cizích ostrovů (jednotky mapy). */
const SEA_ROOM = 7;

function outOfSouth(angle: number): number {
  const d = norm(angle - SOUTH);
  if (Math.abs(d) >= SOUTH_HALF) return norm(angle);
  return norm(SOUTH + (d >= 0 ? SOUTH_HALF : -SOUTH_HALF));
}

/**
 * Přístavy všech ostrovů: jeden za každé putování, které světem prochází. Přístav leží na té straně
 * ostrova, odkud plavba připlouvá a kam odplouvá; přístavy téhož ostrova si drží odstup.
 */
export function harbourPlan(islands: ChartIsland[], trails: ChartTrail[]): Record<string, Harbour[]> {
  const byId = new Map(islands.map((i) => [i.id, i]));
  const wanted = new Map<string, Array<{ trail: string; angle: number }>>();
  for (const trail of trails) {
    const stops = trail.stops.map((id) => byId.get(id)).filter((i): i is ChartIsland => Boolean(i));
    stops.forEach((isl, k) => {
      let vx = 0;
      let vy = 0;
      for (const other of [stops[k - 1], stops[k + 1]]) {
        if (!other) continue;
        const d = Math.hypot(other.x - isl.x, other.y - isl.y) || 1;
        vx += (other.x - isl.x) / d;
        vy += (other.y - isl.y) / d;
      }
      let angle: number;
      if (Math.hypot(vx, vy) < 0.3) {
        // připlouvá a odplouvá opačnými směry: přístav stranou, na severnější z obou boků
        const a = stops[k - 1] ?? isl;
        const b = stops[k + 1] ?? isl;
        const side = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
        angle = Math.sin(side) <= 0 ? side : side + Math.PI;
      } else angle = Math.atan2(vy, vx);
      if (!wanted.has(isl.id)) wanted.set(isl.id, []);
      wanted.get(isl.id)!.push({ trail: trail.id, angle: outOfSouth(angle) });
    });
  }
  const plan: Record<string, Harbour[]> = {};
  for (const [id, list] of wanted) {
    const isl = byId.get(id)!;
    const mainR = isl.arch ? isl.r * 0.43 : isl.r;
    const sep = Math.min(1.15, Math.max(0.42, 12 / mainR));
    // Přístavy se rozmístí po dovoleném oblouku (celý obvod bez jižní výseče) s odstupem `sep`.
    const span = TAU - 2 * SOUTH_HALF;
    const toArc = (angle: number) => {
      const d = norm(angle - SOUTH);
      return d >= 0 ? d - SOUTH_HALF : d + TAU - SOUTH_HALF;
    };
    const fromArc = (u: number) => norm(SOUTH + u + SOUTH_HALF);
    const items = list
      .map((h) => ({ trail: h.trail, u: Math.min(span, Math.max(0, toArc(h.angle))) }))
      .sort((p, q) => p.u - q.u || p.trail.localeCompare(q.trail));
    const gap = items.length > 1 ? Math.min(sep, span / (items.length - 1)) : sep;
    for (let k = 1; k < items.length; k += 1) items[k].u = Math.max(items[k].u, items[k - 1].u + gap);
    if (items.length && items[items.length - 1].u > span) {
      items[items.length - 1].u = span;
      for (let k = items.length - 2; k >= 0; k -= 1) items[k].u = Math.min(items[k].u, items[k + 1].u - gap);
    }
    plan[id] = items.map((item) => {
      const h = { trail: item.trail, angle: fromArc(item.u) };
      const [x, y] = coastPoint(id, isl.x, isl.y, isl.r, isl.arch, h.angle, HARBOUR_GROW);
      // rejda: kus od břehu; u souostroví vně celé skupiny, aby trasa nevedla mezi ostrůvky
      const [ox, oy] = isl.arch
        ? [isl.x + Math.cos(h.angle) * (isl.r * ARCH_REACH + SEA_ROOM + 4), isl.y + Math.sin(h.angle) * (isl.r * ARCH_REACH + SEA_ROOM + 4)]
        : coastPoint(id, isl.x, isl.y, isl.r, false, h.angle, ROAD_GROW);
      return { trail: h.trail, angle: h.angle, x, y, ox, oy };
    });
  }
  return plan;
}

/** Obrys ostrova pro plánování trasy: poloměr pobřeží po směrech (souostroví jako kruh kolem celé skupiny). */
type Outline = { at: (angle: number) => number; max: number };
const outlines = new Map<string, Outline>();

function outline(isl: ChartIsland): Outline {
  const key = `${isl.id}:${isl.x}:${isl.y}:${isl.r}:${isl.arch}`;
  let cached = outlines.get(key);
  if (!cached) {
    cached = traceOutline(isl);
    outlines.set(key, cached);
  }
  return cached;
}

function traceOutline(isl: ChartIsland): Outline {
  if (isl.arch) {
    const R = isl.r * ARCH_REACH;
    return { at: () => R, max: R };
  }
  const bins = 90;
  const table = new Array<number>(bins).fill(0);
  const main = pieces(isl.id, isl.x, isl.y, isl.r, false)[0];
  for (const [x, y] of ring(main.x, main.y, main.r, profile(main.seed, rough(main)), 0, 360)) {
    const a = Math.atan2(y - isl.y, x - isl.x);
    const k = Math.floor((((a + TAU) % TAU) / TAU) * bins) % bins;
    table[k] = Math.max(table[k], Math.hypot(x - isl.x, y - isl.y));
  }
  for (let k = 0; k < bins; k += 1) if (!table[k]) table[k] = Math.max(table[(k + 1) % bins], table[(k + bins - 1) % bins]);
  return { at: (angle) => table[Math.floor((((angle + TAU) % TAU) / TAU) * bins) % bins], max: Math.max(...table) };
}

/** Kubické úseky hladké křivky přes body (Catmull-Rom); `from` a `to` vymezí část. */
function splineSegments(pts: Pt[], from = 0, to = pts.length - 1): string {
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = '';
  for (let i = from; i < to; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** Otevřená hladká křivka přes body. */
function openPath(pts: Pt[], from = 0, to = pts.length - 1): string {
  if (pts.length < 2 || to <= from) return '';
  const f = (v: number) => Math.round(v * 10) / 10;
  return `M${f(pts[from][0])} ${f(pts[from][1])}${splineSegments(pts, from, to)}`;
}

export type VoyageLeg = { from: string; to: string; d: string; pts: Pt[] };

/**
 * Trasa plavby po putování: úseky mezi rejdami po sobě jdoucích světů. Úsek jde rovně, a kde by vedl
 * přes ostrov, obepluje ho.
 */
export function voyageLegs(trail: ChartTrail, islands: ChartIsland[], plan: Record<string, Harbour[]>): VoyageLeg[] {
  const byId = new Map(islands.map((i) => [i.id, i]));
  const shapes = new Map(islands.map((i) => [i.id, outline(i)]));
  const blocked = (p: Pt, room = SEA_ROOM): ChartIsland | null => {
    for (const isl of islands) {
      const dx = p[0] - isl.x;
      const dy = p[1] - isl.y;
      const d = Math.hypot(dx, dy);
      const sh = shapes.get(isl.id)!;
      if (d > sh.max + room) continue;
      if (d < sh.at(Math.atan2(dy, dx)) + room) return isl;
    }
    return null;
  };
  const plot = (a: Pt, b: Pt, depth: number): Pt[] => {
    if (depth > 5) return [];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(2, Math.ceil(len / 4));
    for (let s = 1; s < steps; s += 1) {
      const p: Pt = [a[0] + ((b[0] - a[0]) * s) / steps, a[1] + ((b[1] - a[1]) * s) / steps];
      const isl = blocked(p);
      if (!isl) continue;
      // obeplout: bod stranou od středu ostrova, na té straně, kudy přímka ostrov míjí
      const nx = -(b[1] - a[1]) / len;
      const ny = (b[0] - a[0]) / len;
      const side = (isl.x - a[0]) * nx + (isl.y - a[1]) * ny > 0 ? -1 : 1;
      const reach = shapes.get(isl.id)!.max + SEA_ROOM + 5;
      let w: Pt = [isl.x + nx * side * reach, isl.y + ny * side * reach];
      for (let k = 0; k < 4; k += 1) {
        const other = blocked(w, SEA_ROOM + 2);
        if (!other) break;
        const d = Math.hypot(w[0] - other.x, w[1] - other.y) || 1;
        const out = shapes.get(other.id)!.max + SEA_ROOM + 6;
        w = [other.x + ((w[0] - other.x) / d) * out, other.y + ((w[1] - other.y) / d) * out];
      }
      return [...plot(a, w, depth + 1), w, ...plot(w, b, depth + 1)];
    }
    return [];
  };
  // celá trasa jako jedna hladká křivka (v přístavech se neláme), úseky jsou její části
  const stops = trail.stops.filter((id) => byId.has(id) && plan[id]?.some((h) => h.trail === trail.id));
  const harbour = (id: string) => plan[id]!.find((item) => item.trail === trail.id)!;
  const road = (id: string): Pt => {
    const h = harbour(id);
    return [h.ox, h.oy];
  };
  /*
   * Přistání: loď k rejdě připluje podél břehu a stejně podél břehu odpluje, rejdou projede rovně
   * (tečna rovnoběžná s pobřežím). Dřív trasa mířila za přístav a vracela se ostrou kličkou a úsek končil
   * kus za rejdou, takže loď couvala a do kotviště skočila.
   */
  const DOCK = 16;
  const DOCK_OUT = 5;
  const dock = (k: number): { at: Pt; inP: Pt | null; outP: Pt | null } => {
    const h = harbour(stops[k]);
    const at: Pt = [h.ox, h.oy];
    const nx = Math.cos(h.angle);
    const ny = Math.sin(h.angle);
    const tx = -ny;
    const ty = nx;
    const prev = k > 0 ? road(stops[k - 1]) : null;
    const next = k < stops.length - 1 ? road(stops[k + 1]) : null;
    const along = (p: Pt) => ((p[0] - at[0]) * tx + (p[1] - at[1]) * ty) / (Math.hypot(p[0] - at[0], p[1] - at[1]) || 1);
    // bod kolem rejdy: `a` podél břehu (+ ve směru t), `o` od břehu; na pevnině zkusí bližší
    const point = (a: number, o: number): Pt => {
      for (const scale of [1, 0.6]) {
        const p: Pt = [at[0] + (tx * a + nx * o) * DOCK * scale, at[1] + (ty * a + ny * o) * DOCK * scale];
        if (!blocked(p, SEA_ROOM - 2)) return p;
      }
      return [at[0] + nx * DOCK_OUT * 2, at[1] + ny * DOCK_OUT * 2];
    };
    const o = DOCK_OUT / DOCK;
    const sp = prev ? Math.sign(along(prev) || 1) : 0;
    const sn = next ? Math.sign(along(next) || 1) : 0;
    if (prev && next && sp === sn) {
      // předchozí i další ostrov leží na stejné straně: připluje podél břehu, u rejdy se stočí od břehu
      // a obloukem se vrátí (bez kličky za přístav)
      return { at, inP: point(sp, o), outP: point(sp * 0.55, 1) };
    }
    return { at, inP: prev ? point(sp, o) : null, outP: next ? point(sn, o) : null };
  };
  const docks = stops.map((_, k) => dock(k));
  const all: Pt[] = [];
  const marks: number[] = [];
  docks.forEach((d, k) => {
    if (k > 0) {
      const from = docks[k - 1].outP!;
      all.push(...plot(from, d.inP!, 0), d.inP!);
    }
    all.push(d.at);
    marks.push(all.length - 1);
    if (d.outP) all.push(d.outP);
  });
  const legs: VoyageLeg[] = [];
  for (let k = 0; k < stops.length - 1; k += 1)
    legs.push({ from: stops[k], to: stops[k + 1], d: routePath(all, marks[k], marks[k + 1]), pts: all.slice(marks[k], marks[k + 1] + 1) });
  return legs;
}

/**
 * Hladká křivka bez smyček: směr v každém bodě jako u Catmull-Rom, ale délka řídicích ramen podle délky
 * úseku (u krátkých úseků vedle dlouhých by se křivka jinak zauzlila).
 */
function routePath(pts: Pt[], from = 0, to = pts.length - 1): string {
  if (pts.length < 2 || to <= from) return '';
  const f = (v: number) => Math.round(v * 10) / 10;
  const dir = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  let d = `M${f(pts[from][0])} ${f(pts[from][1])}`;
  for (let i = from; i < to; i += 1) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3;
    const d1 = dir(p0, p2);
    const d2 = dir(p1, p3);
    d += `C${f(p1[0] + d1[0] * len)} ${f(p1[1] + d1[1] * len)} ${f(p2[0] - d2[0] * len)} ${f(p2[1] - d2[1] * len)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** Leží bod na pevnině některého ostrova? (kontrola tras v testu) */
export function onLand(p: Pt, islands: ChartIsland[], room = 0): string | null {
  for (const isl of islands) {
    const sh = outline(isl);
    const d = Math.hypot(p[0] - isl.x, p[1] - isl.y);
    if (d < sh.at(Math.atan2(p[1] - isl.y, p[0] - isl.x)) + room) return isl.id;
  }
  return null;
}

/** Maják Světa dne: skalka kousek od břehu na straně s nejvolnějším mořem. */
export type Beacon = { id: string; x: number; y: number; angle: number };

/**
 * Kam postavit maják u ostrova: zkusí 24 směrů, vynechá jižní výseč (jméno ostrova), severní (mlha a podnebí
 * v pohledech) a směry přístavů; vybere ten, kde je k cizím ostrovům nejdál. Maják stojí na skalce za pobřežím.
 */
export function beaconSpot(isl: ChartIsland, all: ChartIsland[], harbours: Harbour[] = []): Beacon {
  const shore = outline(isl);
  let best = { score: -Infinity, angle: 0, x: isl.x + isl.r + 10, y: isl.y };
  for (let k = 0; k < 24; k += 1) {
    const angle = norm((k / 24) * TAU);
    if (Math.abs(norm(angle - SOUTH)) < SOUTH_HALF) continue;
    if (Math.abs(norm(angle + Math.PI / 2)) < 0.62) continue;
    // skalka kousek za skutečným pobřežím v tom směru
    const reach = shore.at(angle) + 8;
    const x = isl.x + Math.cos(angle) * reach;
    const y = isl.y + Math.sin(angle) * reach;
    let clear = 240;
    for (const o of all) {
      if (o.id === isl.id) continue;
      clear = Math.min(clear, Math.hypot(o.x - x, o.y - y) - (o.arch ? o.r * ARCH_REACH : o.r));
    }
    // okraj mapy je taky břeh
    clear = Math.min(clear, x - 50, CHART_W - 50 - x, y - 50, CHART_H - 50 - y);
    let score = clear;
    for (const h of harbours) if (Math.abs(norm(h.angle - angle)) < 0.55) score -= 60;
    // mírně dává přednost západu a východu (maják svítí na volné moře, ne do kraje nad ostrovem)
    score += Math.abs(Math.cos(angle)) * 6;
    if (score > best.score) best = { score, angle, x, y };
  }
  return { id: isl.id, x: best.x, y: best.y, angle: best.angle };
}

/**
 * Bóje „Nově zmapováno“ (postupné odkrývání): plave kousek před pobřežím na straně s nejvolnějším mořem,
 * mimo jih (jméno), přístavy a směr `avoid` (maják, když stojí u stejného ostrova).
 */
export function buoySpot(isl: ChartIsland, all: ChartIsland[], harbours: Harbour[] = [], avoid: number | null = null): { x: number; y: number; angle: number } {
  const shore = outline(isl);
  let best = { score: -Infinity, angle: 0, x: isl.x + isl.r + 20, y: isl.y };
  for (let k = 0; k < 24; k += 1) {
    const angle = norm((k / 24) * TAU);
    if (Math.abs(norm(angle - SOUTH)) < SOUTH_HALF) continue;
    const reach = shore.at(angle) + 22;
    const x = isl.x + Math.cos(angle) * reach;
    const y = isl.y + Math.sin(angle) * reach;
    let clear = 200;
    for (const o of all) {
      if (o.id === isl.id) continue;
      clear = Math.min(clear, Math.hypot(o.x - x, o.y - y) - (o.arch ? o.r * ARCH_REACH : o.r));
    }
    clear = Math.min(clear, x - 50, CHART_W - 50 - x, y - 50, CHART_H - 50 - y);
    let score = clear;
    for (const h of harbours) if (Math.abs(norm(h.angle - angle)) < 0.55) score -= 60;
    if (avoid !== null && Math.abs(norm(avoid - angle)) < 1) score -= 120;
    // bóje ráda na severovýchodě (čte se jako první, po směru čtení od jména)
    score += Math.cos(angle + Math.PI / 4) * 8;
    if (score > best.score) best = { score, angle, x, y };
  }
  return { x: best.x, y: best.y, angle: best.angle };
}

/** Vrak u ostrova (pohled Vraky): bod na lince hloubky a směr od středu ostrova. */
export type WreckSpot = { x: number; y: number; angle: number };

/**
 * Kam položit vraky ostrova. `rings` = linka hloubky každého vraku (0 = nejblíž břehu, -1 = tečkovaná linka
 * mýtického času), v pořadí kroniky od nejstaršího. Vraky leží v oblouku od západu přes sever k východu
 * (jižní výseč patří jménu ostrova), nejstarší na západě; když by vrak padl na cizí pevninu, posune se.
 */
export function wreckSpots(isl: ChartIsland, rings: number[], lines: number, myth: boolean, all: ChartIsland[]): WreckSpot[] {
  const n = rings.length;
  if (!n) return [];
  const half = Math.PI - SOUTH_HALF - 0.12;
  // rozestup podle obvodu: na malém ostrově víc úhlu, aby se značky nepřekrývaly
  const around = (isl.arch ? isl.r * ARCH_REACH : isl.r) + depthReach(lines, myth) * 0.6 + 4;
  const step = Math.min(Math.max(0.62, 24 / around), (2 * half) / Math.max(1, n - 1 || 1), 1.25);
  const rand = seededRandom(`${isl.id}:vraky`);
  const center = -Math.PI / 2 + (rand() - 0.5) * Math.max(0, 2 * half - step * (n - 1)) * 0.6;
  const others = all.filter((o) => o.id !== isl.id);
  return rings.map((ring, k) => {
    const grow = ring < 0 ? depthReach(lines, myth) : depthOffset(Math.min(ring, Math.max(0, lines - 1)));
    let angle = center + (k - (n - 1) / 2) * step;
    for (let tries = 0; tries < 8; tries += 1) {
      const [x, y] = coastPoint(isl.id, isl.x, isl.y, isl.r, isl.arch, angle, grow);
      if (!onLand([x, y], others, 6)) return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, angle };
      angle += (tries % 2 ? -1 : 1) * 0.22 * (tries + 1);
    }
    const [x, y] = coastPoint(isl.id, isl.x, isl.y, isl.r, isl.arch, angle, grow);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, angle };
  });
}

/* ---------- názvy krajů po oblouku (2026-12-03, majitel) ---------- */

/** Písmo názvu kraje po oblouku (jednotky mapy): menší než dřívější dvouřádkový štítek. */
export const REGION_ARC_FONT = 22;

/** Překážka pro jména krajů: kruh (ostrov s hloubkou, jméno ostrova, růžice, kartuše…). */
export type ArcObstacle = { x: number; y: number; r: number };

export type RegionArc = {
  /** Cesta pro `<textPath>` (zleva doprava, text na ní stojí). */
  d: string;
  /** Malé obdélníky kolem písmen (aby se jim vyhnula jména ostrovů) a obrys celého jména. */
  boxes: Array<[number, number, number, number]>;
  bbox: [number, number, number, number];
  /** Středy písmen (pro další jména krajů jako překážka). */
  glyphs: Array<[number, number]>;
};

/**
 * Jméno kraje jako na starých mapách: jeden řádek po mírném oblouku ve volné vodě u jeho ostrovů, místo
 * dvouřádkového štítku přes ostrovy. Zkouší oblouky kolem `prefer` (dřívější poloha štítku), nakloněné nejvýš
 * o 30° a prohnuté nahoru i dolů; vítězí ten s největší vůlí k ostrovům, jejich jménům a výzdobě mapy,
 * blíž k `prefer` a méně nakloněný.
 */
export function regionArc(text: string, prefer: [number, number], obstacles: ArcObstacle[], font = REGION_ARC_FONT): RegionArc {
  const L = text.length * font * 0.86;
  const glyphR = font * 0.42;
  const margin = 46;
  let best: { score: number; p0: [number, number]; c: [number, number]; p2: [number, number]; q: Array<[number, number]> } | null = null;
  for (let dy = -200; dy <= 200; dy += 14) {
    for (let dx = -240; dx <= 240; dx += 14) {
      const cx = prefer[0] + dx;
      const cy = prefer[1] + dy;
      for (let deg = -30; deg <= 30; deg += 6) {
        const a = (deg * Math.PI) / 180;
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        // „nahoru“ vůči textu (písmena stojí na cestě)
        const upx = uy;
        const upy = -ux;
        for (const bend of [-0.1, -0.05, 0, 0.05, 0.1]) {
          const p0: [number, number] = [cx - (ux * L) / 2, cy - (uy * L) / 2];
          const p2: [number, number] = [cx + (ux * L) / 2, cy + (uy * L) / 2];
          // kontrolní bod kvadratické křivky: prohnutí `bend` (podíl délky) směrem nahoru (záporné = dolů)
          const c: [number, number] = [cx + upx * bend * L * 2, cy + upy * bend * L * 2];
          const q: Array<[number, number]> = [];
          let out = false;
          for (let k = 0; k <= 16; k += 1) {
            const t = k / 16;
            const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0];
            const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1];
            const gx = x + upx * font * 0.34;
            const gy = y + upy * font * 0.34;
            if (gx < margin || gx > CHART_W - margin || gy < margin + font * 0.5 || gy > CHART_H - margin) out = true;
            q.push([gx, gy]);
          }
          if (out) continue;
          let clear = Infinity;
          for (const [gx, gy] of q) {
            for (const o of obstacles) {
              const d = Math.hypot(gx - o.x, gy - o.y) - o.r - glyphR;
              if (d < clear) clear = d;
            }
          }
          const score = Math.min(clear, 26) * 2 - Math.hypot(dx, dy) * 0.11 - Math.abs(deg) * 0.35 + (bend ? 2 : 0) - (clear < 0 ? 400 : 0);
          if (!best || score > best.score) best = { score, p0, c, p2, q };
        }
      }
    }
  }
  const b = best!;
  const f = (v: number) => Math.round(v * 10) / 10;
  const boxes = b.q.map(([x, y]) => [x - font * 0.5, y - font * 0.55, x + font * 0.5, y + font * 0.55] as [number, number, number, number]);
  const bbox: [number, number, number, number] = [
    Math.min(...boxes.map((x) => x[0])),
    Math.min(...boxes.map((x) => x[1])),
    Math.max(...boxes.map((x) => x[2])),
    Math.max(...boxes.map((x) => x[3])),
  ];
  return {
    d: `M${f(b.p0[0])} ${f(b.p0[1])}Q${f(b.c[0])} ${f(b.c[1])} ${f(b.p2[0])} ${f(b.p2[1])}`,
    boxes: boxes.map((x) => x.map(f) as [number, number, number, number]),
    bbox: bbox.map(f) as [number, number, number, number],
    glyphs: b.q.map(([x, y]) => [f(x), f(y)] as [number, number]),
  };
}

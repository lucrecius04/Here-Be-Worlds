/**
 * Hlavní výzva titulní strany jako výřez plavby (2026-12-15 večer, majitel: deska s nápisem byla pořád generická,
 * řetěz ostrovů nechat). Ostrovy dnešního putování jsou skutečné ostrovy z Moře světů (pobřeží ze semínka světa,
 * velikost podle dosahu, linky hloubky podle paměti, souostroví), v pořadí putování zleva doprava; mezi nimi
 * kličkuje zlatá čárkovaná trasa plavby a vpravo za posledním ostrovem kotví loď ze znaku. Po najetí (i z klávesnice)
 * loď propluje trasu doleva, do minulosti, a za sebou nechá plnou zlatou brázdu; po odjetí se vrátí.
 */
import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { BOAT_TRANSFORM, FEATHER, HULL, WAVE, WAVE_TRANSFORM } from '../../lib/brand-mark';
import { depthReach, islandShape, seededRandom } from '../../lib/sea-chart';

export type VoyageIsland = {
  id: string;
  name: string;
  hue?: string;
  r: number;
  arch: boolean;
  depth: number;
  myth: boolean;
};

type Props = {
  href: string;
  islands: VoyageIsland[];
  go: string;
  today: string;
  name: string;
};

/** Nejvýš tolik linek hloubky, aby se výřez nezahltil (na Moři jich bývá až deset). */
const MAX_DEPTH = 3;
const GAP = 12;
const PAD = 10;
const SHIP = 30;

const f = (v: number) => Math.round(v * 10) / 10;

/** Hladká křivka bodem po bodu (Catmull-Rom převedený na kubické Bézierovy oblouky). */
function smooth(pts: Array<[number, number]>): string {
  if (pts.length < 2) return '';
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

function layout(islands: VoyageIsland[]) {
  const reachOf = (i: VoyageIsland) => depthReach(Math.min(i.depth, MAX_DEPTH), i.myth);
  const sizeOf = (i: VoyageIsland) => (i.arch ? i.r * 1.32 : i.r * 1.02) + reachOf(i);
  const maxR = Math.max(...islands.map(sizeOf));
  const mid = maxR + 16;
  let x = PAD;
  const placed = islands.map((isl, k) => {
    const R = sizeOf(isl);
    const cx = x + R;
    const cy = mid + (k % 2 ? 6 : -6);
    x += 2 * R + GAP;
    const shape = islandShape(isl.id, cx, cy, isl.r, isl.arch, { depth: Math.min(isl.depth, MAX_DEPTH), myth: isl.myth });
    return { ...isl, cx, cy, R, shape };
  });
  const shipX = x + SHIP * 0.55;
  const width = shipX + SHIP * 0.7;
  const height = mid * 2 + 4;
  // trasa kličkuje: kolem prvního ostrova spodem, kolem dalšího horem…, mezi ostrovy prochází úžinou;
  // odstup od břehu a místa obratů se mírně liší (semínko z ostrovů, takže stejné putování má stejnou trasu),
  // aby vlnka nebyla pravidelná jako sinusovka (2026-12-15 večer, majitel: jen malinko)
  const rand = seededRandom(islands.map((i) => i.id).join('|'));
  const jitter = (amp: number) => (rand() - 0.5) * 2 * amp;
  const pts: Array<[number, number]> = [[2, mid + 8 + jitter(6)]];
  placed.forEach((p, k) => {
    const side = k % 2 ? -1 : 1;
    pts.push([p.cx + jitter(p.R * 0.5), p.cy + side * (p.R + 2 + rand() * 11)]);
    const next = placed[k + 1];
    if (next) pts.push([(p.cx + p.R + next.cx - next.R) / 2 + jitter(5), mid + side * -2 + jitter(10)]);
  });
  pts.push([shipX - 4, mid + 6]);
  return { placed, width, height, route: smooth(pts), ship: [shipX, mid + 6] as [number, number] };
}

export default function VoyageCta({ href, islands, go, today, name }: Props) {
  const geo = useMemo(() => layout(islands), [islands]);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const wakeRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    const route = routeRef.current;
    const wake = wakeRef.current;
    const ship = shipRef.current;
    if (!link || !route || !wake || !ship) return;
    const len = route.getTotalLength();
    wake.style.strokeDasharray = `${len} ${len}`;
    let pos = 1; // 1 = loď kotví vpravo za posledním ostrovem, 0 = doplula na začátek trasy
    let target = 1;
    let raf = 0;
    let last = 0;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const place = (dir: number) => {
      const p = route.getPointAtLength(pos * len);
      // loď ze znaku pluje doleva; na cestě zpátky doprava se otočí
      ship.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})${dir > 0 ? ' scale(-1 1)' : ''}`);
      wake.style.strokeDashoffset = `${-pos * len}`;
    };
    const step = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const dir = Math.sign(target - pos);
      const speed = dir < 0 ? 0.075 : 0.3; // tam pomalu (asi 13 s), zpátky rychleji (2026-12-15 večer, majitel: hodně zpomalit)
      pos = dir < 0 ? Math.max(target, pos - speed * dt) : Math.min(target, pos + speed * dt);
      place(dir);
      if (pos !== target) raf = requestAnimationFrame(step);
      else {
        raf = 0;
        last = 0;
        place(-1);
      }
    };
    const sail = (to: number) => {
      target = to;
      if (still) {
        pos = to;
        place(-1);
        return;
      }
      if (!raf) raf = requestAnimationFrame(step);
    };
    place(-1);
    // na dotyku najetí není: loď trasu jednou propluje sama, až se výřez ukáže (a zůstane na začátku trasy)
    let io: IntersectionObserver | null = null;
    if (window.matchMedia('(hover: none)').matches && !still) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io?.disconnect();
          window.setTimeout(() => sail(0), 700);
        }
      }, { threshold: 0.6 });
      io.observe(link);
    }
    const out = () => sail(1);
    const inn = () => sail(0);
    const touch = window.matchMedia('(hover: none)').matches;
    if (!touch) {
      link.addEventListener('pointerenter', inn);
      link.addEventListener('pointerleave', out);
    }
    link.addEventListener('focus', inn);
    link.addEventListener('blur', out);
    return () => {
      io?.disconnect();
      cancelAnimationFrame(raf);
      link.removeEventListener('pointerenter', inn);
      link.removeEventListener('pointerleave', out);
      link.removeEventListener('focus', inn);
      link.removeEventListener('blur', out);
    };
  }, [geo]);

  const s = SHIP / 18.6;
  return (
    <a ref={linkRef} className="hp-voyage" href={href}>
      <svg
        className="hp-voyage__chart"
        viewBox={`0 0 ${f(geo.width)} ${f(geo.height)}`}
        style={{ aspectRatio: `${f(geo.width)} / ${f(geo.height)}` } as CSSProperties}
        aria-hidden="true"
        focusable="false"
      >
        {geo.placed.map((p) => (
          <g key={p.id} className="hp-voyage__isle" style={p.hue ? ({ '--hue': p.hue } as CSSProperties) : undefined}>
            <title>{p.name}</title>
            {p.shape.myth ? <path d={p.shape.myth} className="hp-voyage__myth" /> : null}
            {p.shape.depths.map((d, k) => (
              <path key={k} d={d} className="hp-voyage__depth" style={{ opacity: 0.55 - k * 0.14 }} />
            ))}
            <path d={p.shape.coast} className="hp-voyage__land" />
          </g>
        ))}
        <path ref={routeRef} d={geo.route} className="hp-voyage__route" />
        <path ref={wakeRef} d={geo.route} className="hp-voyage__wake" />
        <g ref={shipRef} className="hp-voyage__ship" transform={`translate(${f(geo.ship[0])} ${f(geo.ship[1])})`}>
          <g transform={`scale(${f(s * 100) / 100}) translate(-9.3 -15.4)`}>
            <g transform={BOAT_TRANSFORM}>
              <path d={FEATHER} className="hp-voyage__boat" fillRule="evenodd" />
              <path d={HULL} className="hp-voyage__boat" fillRule="evenodd" />
              <g transform={WAVE_TRANSFORM}>
                <path d={WAVE} className="hp-voyage__wave" fillRule="evenodd" />
              </g>
            </g>
          </g>
        </g>
      </svg>
      <span className="hp-voyage__go">{go}</span>
      <span className="hp-voyage__name">
        <span className="hp-voyage__today">{today}</span> {name}
      </span>
    </a>
  );
}

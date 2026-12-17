import type { ReactNode } from 'react';
import { DILEMMA_TYPES, type TriadPart } from '../../lib/triad-types';

/* dilemata jsou dvojice vedle sebe: kreslí se na širší výřez, ať nejsou drobnější než ostatní znaky */
const WIDE = new Set(DILEMMA_TYPES.map((x) => x.id));

/**
 * Znaky Galerie triád (2026-12-10, rozbor „Galerie triád — rozbor a návrhy“, dávka 2): tuší kreslené značky
 * pro šest prvotních hříchů, devět ústředních dilemat (Cena poznání od 2026-12-17) a čtyři druhy tajemství, a znak tří vrcholů pro celou triádu.
 * Nesou tvar, ne barvu (barvy patří archetypům). Dilemata jsou vždy dvojice protilehlých tvarů oddělená
 * šikmou čárkou: „A, nebo B“. Plátno 32 × 32, tah currentColor.
 */

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const HAIR = { ...S, strokeWidth: 1 } as const;
const DASH = { ...S, strokeDasharray: '2.2 2.2' } as const;
const INK = { fill: 'currentColor', stroke: 'none' } as const;

/** dělítko dvojice u dilemat */
const Slash = () => <path d="M17.4 6.5 14.6 25.5" {...HAIR} opacity={0.55} />;

const star = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')}Z`;
};

/** Archimédova spirála od středu ven */
function spiral(cx: number, cy: number, r: number, turns: number) {
  const steps = Math.round(turns * 28);
  const pts: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    const rr = 1.6 + (r - 1.6) * t;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')}`;
}

const ART: Record<string, ReactNode> = {
  /* ---------- prvotní hříchy ---------- */
  // slunce, které nesmí zapadnout: nad obzorem ho drží podpěry
  'zadrzeny-konec': (
    <>
      <path d="M3.5 23.5h25" {...S} />
      <circle cx="16" cy="13.5" r="5.2" {...S} />
      <path d="M12.4 23.5v-6.3M19.6 23.5v-6.3" {...S} strokeWidth={2.2} />
      <path d="M4 27.5h4M10.5 27.5h4M17.5 27.5h4M24 27.5h4" {...HAIR} opacity={0.6} />
    </>
  ),
  // loutka na nitích
  'tvor-jako-nastroj': (
    <>
      <path d="M8 5h16" {...S} />
      <path d="M11 5v12M21 5v12M16 5v5.5" {...HAIR} />
      <circle cx="16" cy="12.6" r="2.3" {...S} />
      <path d="M16 15v7M11 17h10M16 22l-3.6 5M16 22l3.6 5" {...S} />
    </>
  ),
  // stavba a pod základem kapka
  'krev-v-zakladech': (
    <>
      <path d="M8 6h16M10.5 6v7M16 6v7M21.5 6v7M5 13h22" {...S} />
      <path d="M16 17.2c-2.6 3.6-3.6 5.6-3.6 7a3.6 3.6 0 0 0 7.2 0c0-1.4-1-3.4-3.6-7Z" {...INK} />
    </>
  ),
  // začerněný řádek listiny
  'zatajena-pravda': (
    <>
      <path d="M6 8.5h20M6 24h13" {...S} />
      <rect x="6" y="13.2" width="20" height="5.6" {...INK} />
    </>
  ),
  // baňka s prasklinou
  'lek-horsi-nez-nemoc': (
    <>
      <path d="M11.5 4.5h9M13 4.5v7L6.5 26h19L19 11.5v-7" {...S} />
      <path d="M11 17.5l3.6 2.6-2 3 3.4 2.9" {...HAIR} />
    </>
  ),
  // vychýlené váhy
  'moc-a-zisk': (
    <>
      <path d="M16 6v20M11 26h10M5.5 9.5 26.5 13.5" {...S} />
      <path d="M5.5 9.5 3.2 15.5M5.5 9.5l2.3 6M26.5 13.5l-2.3 6M26.5 13.5l2.3 6" {...HAIR} />
      <path d="M2.8 15.5a2.7 1.9 0 0 0 5.4 0ZM23.8 19.5a2.7 1.9 0 0 0 5.4 0Z" {...S} />
    </>
  ),

  /* ---------- ústřední dilemata: dvojice tvarů ---------- */
  // otevřený rám, nebo zavřený
  'svoboda-nebo-spravce': (
    <>
      <path d="M3.5 13V10.5h4M13.5 19v2.5h-4" {...S} />
      <circle cx="8.5" cy="16" r="1.9" {...INK} />
      <Slash />
      <rect x="19" y="11" width="9.5" height="10" {...S} />
      <circle cx="23.75" cy="16" r="1.9" {...INK} />
    </>
  ),
  // srdce, nebo přístřeší
  'lidskost-nebo-preziti': (
    <>
      <path d="M8.3 22.2C1.6 18 1.8 10.6 5.4 10.6c1.6 0 2.6 1.3 2.9 2.6.3-1.3 1.3-2.6 2.9-2.6 3.6 0 3.8 7.4-2.9 11.6Z" {...S} />
      <Slash />
      <path d="M17.2 22.4 23.8 10 30.4 22.4ZM23.8 22.4v-5.6M15.8 22.4h16" {...S} />
    </>
  ),
  // oko, nebo hvězda pověsti
  'pravda-nebo-mytus': (
    <>
      <path d="M2.8 16Q8.5 10 14.2 16 8.5 22 2.8 16Z" {...S} />
      <circle cx="8.5" cy="16" r="1.7" {...INK} />
      <Slash />
      <path d={star(23.6, 16.4, 5.6)} {...S} />
    </>
  ),
  // celý kruh, nebo rozpadlý
  'udrzet-nebo-skoncit': (
    <>
      <circle cx="8.5" cy="16" r="4.6" {...S} />
      <Slash />
      <circle cx="23.6" cy="16" r="4.6" {...DASH} />
    </>
  ),
  // smyčka, nebo rovná cesta
  'zopakuje-se-to': (
    <>
      <path d="M12.6 13.2A4.7 4.7 0 1 0 13 17.5" {...S} />
      <path d="M13.4 9.6l-.6 3.8-3.6-1.2" {...S} />
      <Slash />
      <path d="M18.5 16h10M25.6 12.8 28.8 16l-3.2 3.2" {...S} />
    </>
  ),
  // postava, nebo její kopie
  'co-je-clovek': (
    <>
      <circle cx="8.5" cy="11.6" r="2.5" {...S} />
      <path d="M3.8 22.5Q8.5 14.6 13.2 22.5" {...S} />
      <Slash />
      <circle cx="23.6" cy="11.6" r="2.5" {...DASH} />
      <path d="M18.9 22.5Q23.6 14.6 28.3 22.5" {...DASH} />
    </>
  ),
  // koruna, nebo dlaň, která drží
  'moc-a-laskavost': (
    <>
      <path d="M3.6 20.5v-8.2L6 16.2l2.5-5 2.5 5 2.4-3.9v8.2Z" {...S} />
      <Slash />
      <path d="M18.4 15.2Q23.6 24 28.8 15.2" {...S} />
      <circle cx="23.6" cy="15.4" r="1.7" {...INK} />
    </>
  ),
  // břemeno, nebo výhonek
  'vina-a-zmena': (
    <>
      <rect x="4.6" y="13.4" width="7.8" height="7.8" {...INK} />
      <path d="M4 23.5h9.2" {...HAIR} />
      <Slash />
      <path d="M20.5 23.5c0-6 1.8-9.2 7.2-11" {...S} />
      <path d="M24.4 11.3l3.3 1.2-1.4 3.2" {...S} />
    </>
  ),
  // oko, nebo drápy (2026-12-17, dávka 4 od Gemini)
  'cena-poznani': (
    <>
      <path d="M3.4 16Q8.5 10 13.6 16Q8.5 22 3.4 16Z" {...S} />
      <circle cx="8.5" cy="16" r="1.7" {...INK} />
      <Slash />
      <path d="M19.4 21.8Q20.8 15.6 24.2 10.4M23 22.6Q24.2 16.6 27.4 11.6M26.4 23.2Q27.2 18.4 29.2 14.6" {...S} />
    </>
  ),

  /* ---------- druhy tajemství ---------- */
  // postava, jejíž tvář je jen obrys
  'postava-bez-tvare': (
    <>
      <circle cx="16" cy="11.4" r="5" {...DASH} />
      <path d="M6.8 27.5Q16 15.6 25.2 27.5" {...S} />
    </>
  ),
  // vír: síla, kterou nikdo nepojmenoval, jen ji vidí táhnout
  'sila-bez-jmena': (
    <>
      <path d={spiral(16, 16, 11.5, 2.6)} {...S} />
      <circle cx="16" cy="16" r="1.4" {...INK} />
    </>
  ),
  // časová osa s vypadlou událostí
  'ztracena-udalost': (
    <>
      <path d="M3.5 16h7.5M21 16h7.5M6.5 13v6M25.5 13v6" {...S} />
      <path d="M16 12.2 19.8 16 16 19.8 12.2 16Z" {...DASH} />
    </>
  ),
  // konec, a cesta za ním
  'za-koncem': (
    <>
      <path d="M3.5 16H16" {...S} />
      <path d="M16 7v18" {...S} strokeWidth={2.6} />
      <path d="M18.5 16h10" {...DASH} />
      <path d="M25.8 12.8 29 16l-3.2 3.2" {...DASH} />
    </>
  ),
};

/** samotná kresba bez <svg> (pro vložení do jiné kresby, plátno 32 × 32) */
export const TypeArt = ({ id }: { id: string }) => <>{ART[id] ?? null}</>;

export function TypeGlyph({ id, className = 'tg-glyph' }: { id: string; className?: string }) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg
      className={WIDE.has(id) ? `${className} is-wide` : className}
      viewBox={WIDE.has(id) ? '0 7 32 18' : '0 0 32 32'}
      aria-hidden="true"
      focusable="false"
    >
      {art}
    </svg>
  );
}

/* ---------- znaky tří částí triády (vrcholy v hlavičce) ----------
   Záměrně jiné než znaky typů: zlom (prvotní hřích), rozcestí (ústřední dilema), klíčová dírka (hlavní tajemství). */
const PART_ART: Record<TriadPart, ReactNode> = {
  sin: (
    <>
      <circle cx="16" cy="16" r="10.5" {...S} />
      <path d="M14.6 5.6 17.6 11.4 13.4 15.6 18.4 20.2 15.8 26.4" {...S} />
    </>
  ),
  dilemma: (
    <>
      <path d="M16 27.5V17.5M16 17.5 8 6M16 17.5 24 6" {...S} />
      <path d="M5.6 8.6 8 6l.9 3.4M26.4 8.6 24 6l-.9 3.4" {...S} />
    </>
  ),
  mystery: (
    <>
      <circle cx="16" cy="11.6" r="5" {...S} />
      <path d="M13.4 15.9 11.6 26.5h8.8L18.6 15.9" {...S} />
    </>
  ),
};
export const PartArt = ({ part }: { part: TriadPart }) => <>{PART_ART[part]}</>;

/* ---------- znak tří vrcholů ----------
   hřích vlevo dole, dilema vpravo dole, tajemství nahoře: vina vede k otázce, otázka k mezeře */
const V = { sin: [6, 26], dilemma: [26, 26], mystery: [16, 6.5] } as const;

export function TriadGlyph({ part, className = 'tg-triad' }: { part?: TriadPart | null; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d={`M${V.sin.join(' ')}L${V.dilemma.join(' ')}L${V.mystery.join(' ')}Z`} {...HAIR} />
      {(Object.keys(V) as TriadPart[]).map((key) => (
        <circle
          key={key}
          cx={V[key][0]}
          cy={V[key][1]}
          r={part === key ? 4.6 : 2.3}
          {...(part === key
            ? { fill: 'var(--tg-vertex, currentColor)', stroke: 'var(--tg-glyph-bg, var(--color-paper))', strokeWidth: 1.2 }
            : { ...S, strokeWidth: 1.3, fill: 'var(--tg-glyph-bg, var(--color-paper))' })}
        />
      ))}
    </svg>
  );
}

/* ---------- znak oddílu galerie (2026-12-10, majitel): tři vrcholy jako obraz triády v hlavičce,
   část, o které oddíl je, větší, barevná a se znakem části ---------- */
const SV = { sin: [17, 52], dilemma: [67, 52], mystery: [42, 17] } as const;
export function SectionMark({ part, className = 'tg-secmark' }: { part: TriadPart; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 84 70" aria-hidden="true" focusable="false">
      <path className="tg-secmark__edge" d={`M${SV.sin.join(' ')}L${SV.dilemma.join(' ')}L${SV.mystery.join(' ')}Z`} />
      {(Object.keys(SV) as TriadPart[])
        .filter((k) => k !== part)
        .map((k) => (
          <circle key={k} className="tg-secmark__dot" cx={SV[k][0]} cy={SV[k][1]} r="4.6" />
        ))}
      <g transform={`translate(${SV[part][0]} ${SV[part][1]})`}>
        <circle className="tg-secmark__on" r="16" />
        <g transform="translate(-12.8 -12.8) scale(0.8)" className="tg-secmark__art">
          <PartArt part={part} />
        </g>
      </g>
    </svg>
  );
}

/**
 * Ryté značky Mapy známých světů (2026-11-28): dominanty ostrovů (původ moci), podnebí (nálada),
 * znaky v mlze (druh hlavního tajemství), pečeť a praporek (kdo mezeru drží), úskalí (Morálka)
 * a bludný kompas (Realita). Všechno je kreslené kolem počátku ve vlastních jednotkách a zvětšuje
 * se přes `transform`, takže stejnou značku používá mapa, pohled z paluby v deníku i legenda.
 */
import type { ReactElement } from 'react';
import type { Climate, Landmark } from '../../lib/sea-signs';

/* ---------- dominanta: pata na (0, 0), výška kolem 20 jednotek ---------- */

/** Pahorek pod dominantou se šrafami jako na starých mapách. */
function Mound() {
  return (
    <>
      <path className="sg-fill" d="M-10 0C-6.5-3.6 6.5-3.6 10 0Z" />
      <path className="sg-line" d="M-10 0C-6.5-3.6 6.5-3.6 10 0" />
      <path className="sg-hair" d="M3.2-2.2v2M5.4-1.7v1.6M7.4-1v.9M-7.6-1v.9" />
    </>
  );
}

const LANDMARK_ART: Record<Landmark, ReactElement> = {
  /* víra, mysl, duše: zvonice s křížkem */
  zvonice: (
    <>
      <path className="sg-fill sg-line" d="M-2.8-2.2V-12.4H2.8V-2.2Z" />
      <path className="sg-fill sg-line" d="M-3.9-12.2L0-18.6L3.9-12.2Z" />
      <path className="sg-line" d="M0-18.6v-3.2M-1.3-20.6h2.6" />
      <path className="sg-ink" d="M-1-6.2v-2.4a1 1 0 0 1 2 0v2.4Z" />
      <path className="sg-hair" d="M1.4-3.2V-11.6M2.1-3.2V-11.6" />
    </>
  ),
  /* magie a alchymie: štíhlá věž s kuželovou střechou a hvězdou */
  vez: (
    <>
      <path className="sg-fill sg-line" d="M-2.9-2.2L-2.2-13.2H2.2L2.9-2.2Z" />
      <path className="sg-fill sg-line" d="M-3.6-13L0-21.4L3.6-13Z" />
      <path className="sg-line" d="M-2.6-13.2H2.6" />
      <path className="sg-ink" d="M0-25.6l.55 1.25 1.25.55-1.25.55L0-22l-.55-1.25-1.25-.55 1.25-.55Z" />
      <circle className="sg-ink" cx={0} cy={-9.6} r={0.7} />
      <circle className="sg-ink" cx={-0.8} cy={-5.6} r={0.55} />
      <path className="sg-hair" d="M1.3-3.2L1.7-12.4M2-3.2L2.3-11" />
    </>
  ),
  /* božská a kosmická esence: obelisk u kráteru, nad ním padající hvězda */
  obelisk: (
    <>
      <path className="sg-line" d="M-9.6-.3Q-6.6-3.4-3.6-1M3.6-1Q6.6-3.4 9.6-.3" />
      <path className="sg-hair" d="M-7.4-1.4l.5 1M-5.6-1.8l.4 1M5.6-1.8l-.4 1M7.4-1.4l-.5 1" />
      <path className="sg-fill sg-line" d="M-1.9-1.6L-1.3-15.4L0-17.6L1.3-15.4L1.9-1.6Z" />
      <path className="sg-hair" d="M.6-2.4L.9-14.8" />
      <path className="sg-ink" d="M5.4-22.4l.7 1.5 1.5.7-1.5.7-.7 1.5-.7-1.5-1.5-.7 1.5-.7Z" />
      <path className="sg-hair" d="M4.2-19.6L1.6-16.8M4.9-18.8L2.9-16.4" />
    </>
  ),
  /* technologie a kybernetika: dílna s pilovou střechou, komín s kouřem a příhradový stožár */
  komin: (
    <>
      <path className="sg-fill sg-line" d="M-8.4-1.6V-6.6L-6-8.8V-6.6L-3.6-8.8V-6.6L-1.2-8.8V-1.6Z" />
      <path className="sg-fill sg-line" d="M.4-1.6V-15.2H2.8V-1.6Z" />
      <path className="sg-line" d="M1.6-16.6c-1.7-1.5 1.5-2.5 0-4.1c-.9-.9.5-1.9 1.9-2.1" />
      <path className="sg-line" d="M5.4-1.6L7.1-17.4L8.8-1.6M5.9-5.6L8.3-9.8M8.3-5.6L5.9-9.8M6.4-11.6L7.8-14.6M7.8-11.6L6.4-14.6" />
      <circle className="sg-fill sg-line" cx={7.1} cy={-18.4} r={1} />
      <path className="sg-hair" d="M-6.4-2.4V-5.8M-4-2.4V-5.8M2-2.6V-14.4" />
    </>
  ),
  /* čistě lidské prostředky: hrad se dvěma věžemi a praporcem */
  hrad: (
    <>
      <path className="sg-fill sg-line" d="M-3.2-1.6V-9.2H-2.3V-10.4H-1.1V-9.2H.1V-10.4H1.3V-9.2H2.2V-10.4H3.2V-1.6Z" />
      <path className="sg-fill sg-line" d="M-7.4-1.6V-13H-6.6V-14.2H-5.6V-13H-4.8V-14.2H-3.8V-13H-3.2V-1.6Z" />
      <path className="sg-fill sg-line" d="M3.2-1.6V-12.2H3.9V-13.4H4.9V-12.2H5.6V-13.4H6.6V-12.2H7.2V-1.6Z" />
      <path className="sg-ink" d="M-1.2-1.6v-2.8a1.2 1.2 0 0 1 2.4 0v2.8Z" />
      <path className="sg-line" d="M-5.6-14.2v-4.2" />
      <path className="sg-hue" d="M-5.6-18.4l3.6 1.1-3.6 1.1Z" />
      <path className="sg-hair" d="M-4.2-2.6V-12.2M6.2-2.6V-11.4M2.4-2.6V-8.4" />
    </>
  ),
  /* biologie, geny a mutace: obří kostra (páteř s žebry a lebka) */
  kostra: (
    <>
      <path className="sg-line" d="M-7.6-3.2C-4.4-12 4.4-12.6 9.4-1.6" />
      <path className="sg-line" d="M-4.8-7.4C-6-4.6-5.6-2.4-4.4-1.2M-1.8-9.6C-3.2-6-2.8-2.8-1.6-1.2M1.4-10C.4-6.2.8-3 1.8-1.2M4.4-8.8C3.8-5.6 4.2-3 5.2-1.4" />
      <path className="sg-fill sg-line" d="M-11.2-1.4C-12.2-3.6-11-6.4-8.6-6.2C-6.6-6-6.2-3.6-7.2-2.2L-7.4-1.2Z" />
      <circle className="sg-ink" cx={-9.3} cy={-4} r={0.75} />
    </>
  ),
};

export function LandmarkGlyph({ kind, x, y, size }: { kind: Landmark; x: number; y: number; size: number }) {
  const k = size / 20;
  return (
    <g className="sg sg-landmark" transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <Mound />
      {LANDMARK_ART[kind]}
    </g>
  );
}

/* ---------- podnebí: střed na (0, 0), šířka kolem 24 jednotek ---------- */

const CLOUD = 'M-9 3C-11.4 3-11.4-1.4-8.2-1.2C-8.4-5.4-3-6.4-1-3.2C.2-6.6 6.4-6.6 6.4-2.2C9.4-2.4 9.8 3 7 3Z';

const CLIMATE_ART: Record<Climate, ReactElement> = {
  jasno: (
    <>
      <path className="sg-line" d="M4-11.4V-14.2M9.2-9.2l2-2M11.4-4h2.8M-1.2-9.2l-2-2" />
      <circle className="sg-fill sg-line" cx={4} cy={-4} r={4.6} />
      <path className="sg-fill sg-line" d={CLOUD} />
      <path className="sg-hair sg-dash" d="M-5 4.2L-8.4 12.4M-.4 4.2V13M4.2 4.2L7.6 12.4" />
    </>
  ),
  mlha: (
    <>
      <path className="sg-line sg-dash" d="M-11-4q2.75-1.8 5.5 0t5.5 0t5.5 0t5.5 0" />
      <path className="sg-line" d="M-8.5.4q2.75-1.8 5.5 0t5.5 0t5.5 0" />
      <path className="sg-line sg-dash" d="M-11 4.8q2.75-1.8 5.5 0t5.5 0t5.5 0t5.5 0" />
    </>
  ),
  boure: (
    <>
      <path className="sg-fill sg-line" d={CLOUD} />
      <path className="sg-hair" d="M-6.4 4.4l-1.8 5M-3 4.4l-1.8 5M4.6 4.4l-1.8 5M8 4.4l-1.8 5" />
      <path className="sg-ink" d="M1.2 3.6L-1.4 8.4H1L-.8 13.2L4 6.8H1.6L3.4 3.6Z" />
    </>
  ),
  dusno: (
    <>
      <path className="sg-fill sg-line" d="M-12 2.6C-13.6 2.6-13.4-.8-11-.8C-10.8-3.6-6.6-4.2-5-2.2C-3.6-4.6 2-4.8 3.2-2C5.4-4 10.4-3 10.4-.2C12.6-.2 13 2.6 11 2.6Z" />
      <path className="sg-hair" d="M-10.6.6H9.6M-8.6-1.2H6.4M-11 2H10.6" />
      <path className="sg-line" d="M-12 5.6H12M-9 8.2H9" />
    </>
  ),
  vitr: (
    <>
      <path className="sg-line" d="M-11-2.4H3.2a3.2 3.2 0 1 0-3.2-3.2" />
      <path className="sg-line" d="M-8.8 2.4H7.4a2.7 2.7 0 1 1-2.7 2.7" />
      <path className="sg-line" d="M-12 6.6H-4.4" />
      <path className="sg-hair" d="M-6.8-6.4H-1.6" />
    </>
  ),
};

export function ClimateGlyph({ kind, x, y, size }: { kind: Climate; x: number; y: number; size: number }) {
  const k = size / 24;
  return (
    <g className={`sg sg-climate sg-climate--${kind}`} transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      {CLIMATE_ART[kind]}
    </g>
  );
}

/* ---------- znaky v mlze: střed na (0, 0), pole kolem 12 jednotek ---------- */

export type MysteryKind = 'postava-bez-tvare' | 'sila-bez-jmena' | 'ztracena-udalost' | 'za-koncem';

const MYSTERY_ART: Record<MysteryKind, ReactElement> = {
  /* postava bez tváře: kápě s prázdnou tmou místo obličeje */
  'postava-bez-tvare': (
    <>
      <path className="sg-fill sg-line" d="M0-5.6C-2.8-5.6-3.4-2.6-3.4-.2L-4.8 5.4H4.8L3.4-.2C3.4-2.6 2.8-5.6 0-5.6Z" />
      <ellipse className="sg-ink" cx={0} cy={-1.8} rx={1.5} ry={2} />
      <path className="sg-hair" d="M1.6 1.4L2.6 5M-1.6 1.4L-2.6 5" />
    </>
  ),
  /* síla bez jména: vír */
  'sila-bez-jmena': (
    <path className="sg-line" d="M0 0m.9 0a.9.9 0 1 1-1.8 0a2 2 0 1 1 4 0a3.3 3.3 0 1 1-6.6 0a4.8 4.8 0 1 1 9.6 0" />
  ),
  /* ztracená událost: trosky sloupů */
  'ztracena-udalost': (
    <>
      <path className="sg-line" d="M-5.8 4.6H5.8" />
      <path className="sg-fill sg-line" d="M-4.2 4.6V-3.4L-3.4-4.6L-2.8-3.2L-2-5V4.6Z" />
      <path className="sg-fill sg-line" d="M1 4.6V.2L1.8 1L3.2-.6V4.6Z" />
      <path className="sg-fill sg-line" d="M3.4 4.6a1.2 1.2 0 0 1 0-2.4H6a1.2 1.2 0 0 1 0 2.4Z" />
    </>
  ),
  /* za koncem: okraj světa, přes který padá moře */
  'za-koncem': (
    <>
      <path className="sg-line" d="M-6-1.4H1.6Q3 -1.4 3.2 0" />
      <path className="sg-hair sg-dash" d="M2.2.4V5.6M3.6.4V4.6M5 .4V6" />
      <path className="sg-hair" d="M-5.6-3.6q1.2-.9 2.4 0t2.4 0" />
    </>
  ),
};

export function MysteryGlyph({ kind, x, y, size }: { kind: MysteryKind; x: number; y: number; size: number }) {
  const k = size / 12;
  return (
    <g className="sg sg-mystery" transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      {MYSTERY_ART[kind]}
    </g>
  );
}

/** Pečeť (zamčeno tvůrci): vosk v barvě archetypu se stuhami. */
export function Seal({ x, y, size }: { x: number; y: number; size: number }) {
  const k = size / 8;
  return (
    <g className="sg sg-seal" transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <path className="sg-hue" d="M-1.9 1.6L-2.3 6.4L-1 5.5L0 6.6L1 5.5L2.3 6.4L1.9 1.6Z" />
      <circle className="sg-hue sg-seal__wax" r={3.4} />
      <circle className="sg-seal__ring" r={2.1} />
      <path className="sg-seal__ring" d="M-1 0h2M0-1v2" />
    </g>
  );
}

/** Praporek zeměměřiče (čeká na pokračování): tady zatím mapování skončilo. */
export function SurveyFlag({ x, y, size }: { x: number; y: number; size: number }) {
  const k = size / 10;
  return (
    <g className="sg sg-flag" transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <path className="sg-line" d="M0 0V-10" />
      <path className="sg-hue" d="M0-10L5-8.4L0-6.8Z" />
      <path className="sg-hair" d="M-1.4 0H1.4" />
    </g>
  );
}

/** Úskalí: hvězdička jako „skála pod hladinou“ na námořních mapách. */
export function Reef({ x, y }: { x: number; y: number }) {
  return <path className="sg-reef" d={`M${x - 1.5} ${y}h3M${x} ${y - 1.5}v3M${x - 1.05} ${y - 1.05}l2.1 2.1M${x - 1.05} ${y + 1.05}l2.1-2.1`} />;
}

/** Malá růžice s bludnou střelkou: N je skutečný sever, střelka se odchyluje o `deviation` stupňů. */
export function Compass({ x, y, size, deviation, level }: { x: number; y: number; size: number; deviation: number; level: number }) {
  const k = size / 12;
  return (
    <g className={`sg sg-compass sg-compass--${level}`} transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <circle className="sg-fill sg-line" r={6} />
      <circle className="sg-hair" r={4.6} />
      <path className="sg-hair" d="M0-6v1.6M0 6v-1.6M-6 0h1.6M6 0h-1.6" />
      <text className="sg-compass__n" y={-7.6} textAnchor="middle">
        N
      </text>
      <g style={{ transform: `rotate(${deviation}deg)` }}>
        <g className="sg-compass__needle">
          <path className="sg-ink" d="M0-4.6L1.1 0H-1.1Z" />
          <path className="sg-fill sg-line" d="M0 4.6L1.1 0H-1.1Z" />
        </g>
      </g>
      <circle className="sg-ink" r={0.6} />
    </g>
  );
}

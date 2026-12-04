/**
 * Ryté značky Mapy známých světů (2026-11-28): dominanty ostrovů (původ moci), počasí (Vyhlídka),
 * znaky v mlze (druh hlavního tajemství), pečeť a praporek (kdo mezeru drží), úskalí (Morálka)
 * a bludný kompas (Realita). Všechno je kreslené kolem počátku ve vlastních jednotkách a zvětšuje
 * se přes `transform`, takže stejnou značku používá mapa, pohled z paluby v deníku i legenda.
 */
import type { ReactElement } from 'react';
import type { Climate, Landmark, Order } from '../../lib/sea-signs';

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

/* ---------- řád společnosti (pohled Řád): pata na (0, 0), výška kolem 20 jednotek, stejně jako dominanta ---------- */

const ORDER_ART: Record<Order, ReactElement> = {
  /* zápasící říše a národy: dvě zkřížené korouhve, každá vlaje na svou stranu */
  rise: (
    <>
      <path className="sg-line" d="M-6.4-1.6L4.8-19.4M6.4-1.6L-4.8-19.4" />
      <path className="sg-fill sg-line" d="M4.8-19.4L10.6-17.6L4.8-15.6Z" />
      <path className="sg-fill sg-line" d="M-4.8-19.4L-10.6-17.6L-4.8-15.6Z" />
      <circle className="sg-ink" cx={0} cy={-10.5} r={0.8} />
    </>
  ),
  /* umírající svět v troskách: dva zlomené sloupy a povalený buben */
  trosky: (
    <>
      <path className="sg-fill sg-line" d="M-6.8-1.6V-12.6L-5.6-14.2L-4.6-12.4L-3.6-13.6V-1.6Z" />
      <path className="sg-fill sg-line" d="M1.6-1.6V-8.4L2.8-9.8L3.6-8.2L4.6-9V-1.6Z" />
      <path className="sg-fill sg-line" d="M5.6-1.6V-4.2H9.8V-1.6Z" />
      <path className="sg-hair" d="M-5.2-2.6V-11.6M3.1-2.6V-7.6M-4.2-8L-6-6.6" />
    </>
  ),
  /* roztříštěné enklávy po kolapsu: palisáda z kůlů a strážní věžička */
  enklavy: (
    <>
      <path className="sg-fill sg-line" d="M-9-1.6V-6.6L-8.1-7.8L-7.2-6.6V-1.6ZM-6.4-1.6V-7.2L-5.5-8.4L-4.6-7.2V-1.6ZM4.6-1.6V-7.2L5.5-8.4L6.4-7.2V-1.6ZM7.2-1.6V-6.6L8.1-7.8L9-6.6V-1.6Z" />
      <path className="sg-fill sg-line" d="M-1.8-1.6V-12.2H1.8V-1.6Z" />
      <path className="sg-fill sg-line" d="M-2.8-12L0-15.4L2.8-12Z" />
      <path className="sg-line" d="M-9.4-4.4H-1.8M1.8-4.4H9.4" />
      <path className="sg-ink" d="M-.7-8.6h1.4v1.6h-1.4Z" />
    </>
  ),
  /* uzavřený mikrokosmos: skleněný poklop nad domkem */
  mikrokosmos: (
    <>
      <path className="sg-line" d="M-6.8-1.6V-10.4A6.8 6.8 0 0 1 6.8-10.4V-1.6" />
      <circle className="sg-fill sg-line" cx={0} cy={-18.2} r={1.1} />
      <path className="sg-fill sg-line" d="M-2.4-1.6V-5.8L0-8L2.4-5.8V-1.6Z" />
      <path className="sg-hair" d="M-4.8-11.2Q-4.2-14.4-1.6-15.6M-5.2-4V-9" />
      <path className="sg-line" d="M-8.4-1.6H8.4" />
    </>
  ),
  /* totalitní a korporátní klec: ptačí klec s kopulí, kruhem nahoře a mřížemi */
  klec: (
    <>
      <path className="sg-fill sg-line" d="M-5.6-1.6V-11.4Q-5.6-16.6 0-16.6Q5.6-16.6 5.6-11.4V-1.6Z" />
      <path className="sg-line" d="M-2.8-1.6V-15.8M0-1.6V-16.6M2.8-1.6V-15.8M-5.6-6.4H5.6M-5.6-11.4H5.6" />
      <path className="sg-line" d="M0-16.6V-18.2" />
      <circle className="sg-line" cx={0} cy={-19.3} r={1.1} fill="none" />
      <path className="sg-line" d="M-7-1.6H7" />
    </>
  ),
  /* svět ve stínu utajené moci: postava v kápi, tvář ve tmě */
  stin: (
    <>
      <path className="sg-fill sg-line" d="M-5-1.6Q-5.8-9.4-3.4-13.6Q0-18 3.4-13.6Q5.8-9.4 5-1.6Z" />
      <path className="sg-void" d="M0-14.6C-2.2-14.6-2.6-11.4-2-9.6Q0-8.6 2-9.6C2.6-11.4 2.2-14.6 0-14.6Z" />
      <path className="sg-hair" d="M-1.6-2.6Q-2.2-6.4-1.2-8.4M1.6-2.6Q2.2-6.4 1.2-8.4" />
    </>
  ),
};

export function OrderGlyph({ kind, x, y, size }: { kind: Order; x: number; y: number; size: number }) {
  const k = size / 20;
  return (
    <g className={`sg sg-order sg-order--${kind}`} transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <Mound />
      {ORDER_ART[kind]}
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
  /* slunce za mraky: menší slunce schované za těžkým mrakem, bez paprsků dolů */
  zatazeno: (
    <>
      <path className="sg-line" d="M6.4-12.6V-14.6M11-9.6l1.6-1.6" />
      <circle className="sg-fill sg-line" cx={6} cy={-6} r={4.2} />
      <path className="sg-fill sg-line" d={CLOUD} />
      <path className="sg-hair" d="M-8 6.4H8M-5 9.4H5" />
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
      <path
        className="sg-fill sg-line"
        d="M-11 1.4C-13.2 1.4-13.2-2.2-10.6-2.2C-10.4-5.2-6.2-5.8-4.8-3.6C-3.4-6.8 2.2-6.8 3.4-3.8C5.4-5.6 10-4.8 10.4-2C12.8-2 13 1.4 11 1.4Q9.6 4.4 8.2 1.4Q6.8 4.4 5.4 1.4Q4 4.4 2.6 1.4Q1.2 4.4-.2 1.4Q-1.6 4.4-3 1.4Q-4.4 4.4-5.8 1.4Q-7.2 4.4-8.6 1.4Q-9.8 4-11 1.4Z"
      />
      <path className="sg-line" d="M-6.2 6.4q1.2 1.3 0 2.6t0 2.6M0 6.2q1.2 1.3 0 2.6t0 2.6M6.2 6.4q1.2 1.3 0 2.6t0 2.6" />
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

/** Malá růžice s bludnou střelkou: nahoře R (realismus), střelka se od něj odchyluje o `deviation` stupňů. */
export function Compass({ x, y, size, deviation, level }: { x: number; y: number; size: number; deviation: number; level: number }) {
  const k = size / 12;
  return (
    <g className={`sg sg-compass sg-compass--${level}`} transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <circle className="sg-fill sg-line" r={6} />
      <circle className="sg-hair" r={4.6} />
      <path className="sg-hair" d="M0-6v1.6M0 6v-1.6M-6 0h1.6M6 0h-1.6" />
      {/* nahoře R jako realismus místo severu (2026-12-01, majitel) */}
      <text className="sg-compass__n" y={-7.2} textAnchor="middle">
        R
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

/* ---------- vraky (pohled Vraky): střed na hladině (0, 0), šířka kolem 24 jednotek ---------- */

/** Hladina: dvě rytecké vlnky přes kresbu (to, co je pod nimi, je pod vodou). */
function Surface({ w = 12 }: { w?: number }) {
  const n = Math.round(w / 2);
  const wave = (y: number, half: number) => {
    let d = `M${-half} ${y}`;
    for (let k = 0; k < half; k += 1) d += 'q1-0.9 2 0';
    return d;
  };
  return (
    <>
      <path className="sg-line sg-surface" d={wave(1.4, n * 2)} />
      <path className="sg-hair sg-surface" d={wave(4.2, n * 2 - 4)} />
    </>
  );
}

/** Vrak lodi: z vody trčí jen nakloněná příď a zlomený stěžeň, zbytek trupu je pod hladinou. */
export function WreckGlyph({ x, y, size }: { x: number; y: number; size: number }) {
  const k = size / 24;
  return (
    <g className="sg sg-wreck" transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      {/* potápějící se loď (2026-11-30, majitel: dřívější kresba nebyla poznat): záď už pod hladinou, příď
          trčí z vody, nakloněný stěžeň s roztrhanou plachtou a praporkem; pod hladinou tečkovaně zbytek trupu */}
      <path className="sg-hair sg-dash sg-under" d="M-9.6 1.8L-13 4.4M-1.6 1.8Q-6 5.2-12.2 5" />
      <path className="sg-fill sg-line" d="M-9.6 1.3L-2.2-2.6Q3.2-5.6 9-10.2Q9.8-6.4 7.4-3.6Q3.8 0.2-1.6 1.3Z" />
      <path className="sg-line" d="M-8.4 0.6L-2-2.8Q3-5.6 8.4-9.6" />
      <path className="sg-hair" d="M-5.6 0.8L1.2-2.2Q4.6-3.8 7.6-6.4M-2.4 1.1L2.6-0.9Q5.4-2.4 7.2-4.4" />
      <circle className="sg-hair" cx={3.4} cy={-3.2} r={0.7} />
      <circle className="sg-hair" cx={5.8} cy={-5} r={0.6} />
      <path className="sg-line" d="M0.6-4.4L-4.6-12.8" />
      <path className="sg-line" d="M-2.6-9.4L2.2-11.4" />
      <path className="sg-fill sg-line" d="M-3.4-10.8L1.4-12.6L2-10.6L0.8-9.8L1.8-8.4L-0.4-7.6L-1-8.8Z" />
      <path className="sg-ink sg-hue" d="M-4.6-12.8l-2.6-0.6 1.6 1.6Z" />
      <Surface />
    </g>
  );
}

/** Zatopená svatyně (mýtický čas): kámen s vytesanou spirálou nad hladinou, zbytek pod ní tečkovaně. */
export function ShrineGlyph({ x, y, size }: { x: number; y: number; size: number }) {
  const k = size / 24;
  return (
    <g className="sg sg-shrine" transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <path className="sg-hair sg-dash sg-under" d="M-3.6 1.8V7.4H3.6V1.8M-9 1.6L-9.6 5.4M-6 1.8L-5.6 5" />
      <path className="sg-fill sg-line" d="M-3.6 1.2V-7.2Q0-11 3.6-7.2V1.2" />
      <path className="sg-hair" d="M0.1-4.9a1.3 1.3 0 1 0-1.3-1.3a2.3 2.3 0 0 0 2.3 2.3a3.1 3.1 0 0 0 3-3.1" />
      <path className="sg-ink sg-hue" d="M-1.6-8.4h3.2l-1.6-1.6Z" />
      <path className="sg-fill sg-line" d="M-9.4 1.2L-8.6-3.6L-6.1-3.1L-6.4 1.3" />
      <path className="sg-hair" d="M-8.2-1.6l1.6 0.3" />
      <Surface />
    </g>
  );
}

/* ---------- příšery (pohled Příšery): střed na hladině (0, 0), šířka kolem 34 jednotek ---------- */

export type Creature = 'had' | 'kraken' | 'leviatan' | 'meduza' | 'ryba' | 'oko' | 'uroboros' | 'sepie' | 'zelva' | 'hydra' | 'sirena' | 'hipokampus' | 'drak' | 'lastura' | 'mnich' | 'rejnok' | 'velryba' | 'hvezdice';

/** Jména tvorů pro legendu a hledání (2026-12-04, majitel: řádky legendy podle tvora, motiv drobně pod ním). */
export const CREATURE_NAMES: Record<Creature, { cs: string; en: string }> = {
  had: { cs: 'Mořský had', en: 'Sea serpent' },
  kraken: { cs: 'Kraken', en: 'Kraken' },
  leviatan: { cs: 'Leviatan', en: 'Leviathan' },
  meduza: { cs: 'Medúza', en: 'Jellyfish' },
  ryba: { cs: 'Ďas', en: 'Anglerfish' },
  oko: { cs: 'Oko', en: 'The Eye' },
  uroboros: { cs: 'Uroboros', en: 'Ouroboros' },
  sepie: { cs: 'Sépie', en: 'Cuttlefish' },
  zelva: { cs: 'Želva', en: 'Turtle' },
  hydra: { cs: 'Hydra', en: 'Hydra' },
  sirena: { cs: 'Siréna', en: 'Siren' },
  hipokampus: { cs: 'Hipokampus', en: 'Hippocampus' },
  drak: { cs: 'Drak', en: 'Dragon' },
  lastura: { cs: 'Lastura', en: 'Conch' },
  mnich: { cs: 'Mořský mnich', en: 'Sea monk' },
  rejnok: { cs: 'Rejnok', en: 'Ray' },
  velryba: { cs: 'Velryba', en: 'Whale' },
  hvezdice: { cs: 'Hvězdice', en: 'Starfish' },
};

const CREATURE_ART: Record<Creature, ReactElement> = {
  /* mořský had: tři smyčky nad vodou, hlava s hřebenem a vousy, ocas s ploutví */
  had: (
    <>
      <path className="sg-fill sg-line" d="M-15.6 2c1.4-6.6 5.6-7.6 7.4-0.6M-6.6 2c1.6-8.4 6.8-9.2 8.4-0.4" />
      <path className="sg-fill sg-line" d="M4.2 2c0.6-5.8 2.6-9.6 5.6-11.2 1.8-1 4-0.6 5.2 0.8l1.9 2.3-2.9 0.6c-1.1 0.2-2 1-2.4 2.1L9.6 2" />
      <path className="sg-line" d="M8.6-7.6l-2-3.6M10.6-9.4l-0.6-3.8M12.6-10l0.8-3.2" />
      <path className="sg-hair" d="M16.6-6.9q1.6 1.6 0.9 3.6M15.9-6.4q0.6 2.2-0.8 3.4" />
      <circle className="sg-ink sg-hue" cx={13.4} cy={-7.6} r={0.95} />
      <path className="sg-hair" d="M-13.2-1.9l1.4 0.4M-11.6-3.6l1.4 0.6M-4.4-3l1.5 0.4M-2.6-5.2l1.4 0.6" />
      <path className="sg-fill sg-line" d="M-17.4 2l-3.2-4.4 1 4.4" />
    </>
  ),
  /* kraken: chapadla s přísavkami se vinou z vody, mezi nimi temeno hlavy */
  kraken: (
    <>
      <path className="sg-fill sg-line" d="M-5.2 2c-0.4-5.2 2.2-8.6 5.4-8.6s5.8 3.4 5.4 8.6" />
      <path className="sg-ink sg-hue" d="M-2.4-2.6a1.1 1.1 0 1 0 0.1 0Z" />
      <path className="sg-line" d="M-7.4 2c-3-1-5.4-4.4-4.6-7.8 0.6-2.6 3.4-3 4.2-1" />
      <path className="sg-line" d="M-9.6 2c-4.2 0-8-3-7.4-6.2" />
      <path className="sg-line" d="M7.6 2c2.6-1.6 3.6-6.4 1.8-9.2-1.2-1.8-3.4-1.2-3.2 0.6" />
      <path className="sg-line" d="M10.4 2c3.8-0.6 6.8-4 6-7.8-0.4-2-2.6-2.4-3.2-0.6" />
      <path className="sg-hair" d="M-10.8-3.4l1-0.4M-11.6-1.6l1.1 0M10.6-4.2l-1-0.6M11 -1.8l-1.1-0.2M14.8-3.6l-1-0.4M15.4-1.2l-1.1-0.1" />
    </>
  ),
  /* leviatan: dlouhý hřbet, oko, ploutev a vodotrysk, ocasní ploutev nad vodou */
  leviatan: (
    <>
      <path className="sg-fill sg-line" d="M-16 2c1.8-5.6 8.4-8.4 15.6-8.2 6.4 0.2 10.8 3.4 12.6 8.2" />
      <path className="sg-hair" d="M-12.4-1.2q8-4.6 20.4-1.6M-9.6 0.6q6.6-3 15.6-1" />
      <path className="sg-fill sg-line" d="M-1.6-6.1l2.4-3.2 1.4 3.2" />
      <circle className="sg-ink sg-hue" cx={-11.2} cy={-1.4} r={0.8} />
      <path className="sg-line" d="M-7.8-6.2c-0.6-2.4-2.4-3.6-3.6-3.6M-7.8-6.2c0.4-2.6 1.8-4 3.4-4.2M-7.8-6.2v-3.8" />
      <path className="sg-fill sg-line" d="M15.2 2c0.8-2.4 1.6-3.8 2.6-4.6-1.6-0.8-2.8-2.4-3-4.2 1.8 0.6 3.4 1.6 4.2 3 0.6-1.6 1.8-2.8 3.4-3.4-0.2 2-1.4 3.6-3.2 4.6 0.2 1.6-0.4 3.2-1.4 4.6" />
    </>
  ),
  /* medúza: zvon nad hladinou, pod ní dlouhá tečkovaná vlákna */
  meduza: (
    <>
      <path className="sg-hair sg-dash sg-under" d="M-6 2.4q-1.6 3 0 6t0 6M-2.2 2.4q1.6 3.2 0 6.6t0 6.4M2 2.4q-1.6 3 0 6.4t0 6M5.8 2.4q1.6 3 0 6t0 5.4" />
      <path className="sg-fill sg-line" d="M-8.6 2c0-6.2 3.8-10.4 8.6-10.4s8.6 4.2 8.6 10.4q-2.1-1.6-4.3 0t-4.3 0-4.3 0-4.3 0Z" />
      <path className="sg-hair" d="M-5.6-0.6q0-4.6 3-6.6M-1.6-1q0-4.8 1.6-6.4M2.6-1q0.4-4.4-1-6.4M5.8-0.8q0.6-3.6-2-6" />
      <path className="sg-ink sg-hue" d="M-1.2-4.2a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0Z" />
    </>
  ),
  /* ďas: kulaté tělo nad hladinou, tlama se zuby, světélko na stonku (falešné světlo) */
  ryba: (
    <>
      <path className="sg-fill sg-line" d="M-9.8 2c-1.6-5 1.6-9.8 7.6-10.4 4.6-0.4 8.4 1.8 10 5.4L3.4-1.4l5.4 1.6c-0.8 1.2-1.6 1.8-2.4 1.8" />
      <path className="sg-line" d="M3.4-1.4l1-1.2 0.6 1.4 0.9-1.1 0.6 1.6 0.9-1" />
      <circle className="sg-ink" cx={1} cy={-4.6} r={0.9} />
      <path className="sg-line" d="M-1.2-8.2c1.8-4 5.8-5.6 9.6-4.2" />
      <path className="sg-ink sg-hue sg-lure" d="M8.4-12.4a1.6 1.6 0 1 0 0.1 0Z" />
      <path className="sg-hair sg-lure" d="M8.5-15.2v-1.2M11.1-14.1l0.9-0.8M11.4-11.4h1.2M5.9-14.1l-0.9-0.8" />
      <path className="sg-fill sg-line" d="M-9.8 2l-4.6-4.6 0.4 5.2" />
      <path className="sg-hair" d="M-6.8-1.6q1.2-3.4 4.4-4.6M-4.4 0.4q1-2.8 3.6-3.8" />
    </>
  ),
  /* uroboros: had stočený do kruhu, který se vynořuje z vody a kouše se do ocasu (2026-11-30) */
  uroboros: (
    <>
      <path className="sg-fill sg-line" fillRule="evenodd" d="M-9.6-6.4a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0-19.2 0ZM-6.8-6.4a6.8 6.8 0 1 1 13.6 0a6.8 6.8 0 1 1-13.6 0Z" />
      <path className="sg-hair" d="M-8.9-2.4l2.5-0.9M-9.4-6.4h2.6M-8.8-10.4l2.4 1M-6.2-13.6l1.6 2M-2-15.6l0.4 2.6M2.4-15.5l-0.5 2.5" />
      <path className="sg-fill sg-line" d="M5.2-12.4c1.6-2.6 5.4-3.2 7.4-1.2 1 1 0.8 2.4-0.2 3l-2.6 0.6 2.2 1.2c-0.8 1.6-3.6 2.2-5.6 0.8" />
      <circle className="sg-ink sg-hue" cx={9.4} cy={-12.2} r={0.85} />
      <path className="sg-line" d="M9.2-9.4l2.6 1.8-2.2 0.2" />
    </>
  ),
  /* sépie: plášť s vlnitým lemem ploutve, pruhy, které mění vzor, velké oko s vlnitou zornicí, krátká ramena (2026-11-30) */
  sepie: (
    <>
      <path className="sg-fill sg-line" d="M-12.4 2c0.4-5 5.2-8.8 11.4-8.8 5 0 8.6 2.4 10.6 6.2L9.4 2" />
      <path className="sg-hair sg-dash" d="M-13.8 1.6Q-14.2-0.8-12.8-2.8Q-11.8-5-9.8-6.4Q-7.8-8-5.4-8.8Q-3-9.8-0.6-9.8Q2-9.8 4.4-8.8Q6.8-8 8.6-6Q10.2-4.4 11-2.2" />
      <path className="sg-hair" d="M-8.6-0.6q1.2-2.6 3-3.8M-5.2-0.4q1-2.8 2.8-4.4M-1.8-0.8q0.8-2.6 2.6-4.2" />
      <path className="sg-fill sg-line" d="M3.4-2.8a2.4 1.9 0 1 0 4.8 0a2.4 1.9 0 1 0-4.8 0Z" />
      <path className="sg-ink sg-hue" d="M4.2-2.9q0.6-0.8 1.2 0t1.2 0 1 0q-0.5 1-1.6 0.9t-1.8-0.9Z" />
      <path className="sg-line" d="M10.2-0.8c2.4-1 4.6-0.6 6.4 0.8M10.6 0.6c2.6-0.2 4.6 0.4 6 1.4M9.8-2c1.8-2 4.2-2.6 6.4-2" />
    </>
  ),
  /* želva: prastará želva s klenutým krunýřem porostlým lasturami, vynořuje se z hlubiny (2026-11-30) */
  zelva: (
    <>
      <path className="sg-fill sg-line" d="M-11.4 2c0-6.4 5-10.2 11-10.2s11 3.8 11 10.2" />
      <path className="sg-hair" d="M-6.4 2l1.4-4.6 5-1.6 5 1.6 1.4 4.6M-5-2.6l-4-1.8M5-2.6l4.2-1.8M0-4.2v-3.8M-4.6-7.2l1.6 2.4M4.6-7.2l-1.6 2.4" />
      <path className="sg-fill sg-line" d="M10.4 0.6c0.8-2.8 3-4.6 5.8-4.4 1.8 0.2 2.8 1.6 2.2 3-0.6 1.4-2.8 1.8-4.8 1.6" />
      <circle className="sg-ink sg-hue" cx={15.8} cy={-2.2} r={0.8} />
      <path className="sg-line" d="M15.6 0.2l1.8 0.4" />
      <path className="sg-fill sg-line" d="M-11 2l-3.4 2.4 4.6-0.6" />
      <path className="sg-hair" d="M-3.2-8.8a0.8 0.8 0 1 0 0.1 0M2.6-8.4a0.6 0.6 0 1 0 0.1 0M-8.4-4.4a0.6 0.6 0 1 0 0.1 0" />
    </>
  ),
  /* hydra: tři krky s hlavami nad hřbetem, za každou useknutou dorostou dvě (druhá vlna, 2026-12-04) */
  hydra: (
    <>
      <path className="sg-fill sg-line" d="M-8.4 2c0.8-3.8 3.8-5.8 8.4-5.8s7.6 2 8.4 5.8" />
      <path className="sg-fill sg-line" d="M-6.2-2.8C-9.4-4.8-11.8-8-12-11.4L-9.8-11.8C-9.6-8.8-7.4-6.4-4-4.4Z" />
      <path className="sg-fill sg-line" d="M-10.2-11.2c-0.4-1.6-1.8-2.6-3.6-2.4l-2.6 1.2 2.4 0.6-2.2 1 2.8 0.4c1.4 0.2 2.8-0.2 3.2-0.8Z" />
      <circle className="sg-ink sg-hue" cx={-12.6} cy={-12.6} r={0.7} />
      <path className="sg-fill sg-line" d="M-1.2-5.6C-1.8-9.2-1.4-12.6 0-15.4L2.2-15C1-12.4 0.8-9.2 1.2-5.6Z" />
      <path className="sg-fill sg-line" d="M0.4-14.6c0.6-1.8 2.4-2.6 4-2.2l2.4 1.2-2.4 0.6 2 1-2.6 0.4c-1.4 0.2-2.8-0.2-3.4-1Z" />
      <circle className="sg-ink sg-hue" cx={2.8} cy={-15.6} r={0.7} />
      <path className="sg-fill sg-line" d="M6.2-2.8C9.4-4.8 11.8-8 12-11.4L9.8-11.8C9.6-8.8 7.4-6.4 4-4.4Z" />
      <path className="sg-fill sg-line" d="M10.2-11.2c0.4-1.6 1.8-2.6 3.6-2.4l2.6 1.2-2.4 0.6 2.2 1-2.8 0.4c-1.4 0.2-2.8-0.2-3.2-0.8Z" />
      <circle className="sg-ink sg-hue" cx={12.6} cy={-12.6} r={0.7} />
      <path className="sg-hair" d="M-5-0.6q2-2.6 5-2.8M-1.6 1q1.8-2 4.6-2M-14.6-17l1.2 1.4M-15.6-15.2l1.4 0.4M14.6-17l-1.2 1.4M15.6-15.2l-1.4 0.4" />
    </>
  ),
  /* siréna: dlouhé vlasy splývají do vody, za ní ocasní ploutev, z úst se šíří píseň (druhá vlna, 2026-12-04) */
  sirena: (
    <>
      <path className="sg-fill sg-line" d="M-9.4 2C-10.8 0.4-11.2-1.6-10.6-3.2L-9-2.6C-9.4-1.2-9 0.4-8 1.8Z" />
      <path className="sg-fill sg-line" d="M-10.4-3.2l-3.4-1.8 2.6-0.4 0.2-2.6 1.8 2.2 2.4-1.2-1 2.6Z" />
      <path className="sg-fill sg-line" d="M-0.4-14.4C-3.8-14.6-5.6-12-5.4-9-5.2-6-6.4-3-8.6-0.6L-6 0.6C-4.6-1.4-3.6-3.8-3.2-6.4Z" />
      <path className="sg-fill sg-line" d="M-3.4-6.4C-3-8.2-1.6-9.2 0.4-9.2S3.8-8.2 4.2-6.4L3.4 2H-2.8Z" />
      <circle className="sg-fill sg-line" cx={0.6} cy={-11.8} r={2.5} />
      <path className="sg-fill sg-line" d="M-1.8-11.2C-2.4-13.4-1.2-14.8 0.8-14.6 2.2-14.5 3-13.8 3.2-13" />
      <circle className="sg-ink sg-hue" cx={1.8} cy={-12} r={0.45} />
      <path className="sg-line" d="M3.6-6.8C5.2-7.2 5.8-8.6 5-10.2" />
      <path className="sg-hair" d="M5.4-13.2q1.2 1.2 0 2.6M7-14.4q2.4 2.6 0 5.2M8.6-15.6q3.6 3.8 0 7.6M-1.4-4.6q1.4-1 3-0.8M-1.6-1.4q1.6-0.8 3.2-0.6" />
    </>
  ),
  /* hipokampus: koňská hlava s hřívou a udidlem, volné otěže, za ní rybí ocas (druhá vlna, 2026-12-04) */
  hipokampus: (
    <>
      <path className="sg-fill sg-line" d="M-6.4 2C-8.8-0.2-10-2.8-9.6-5.4L-7.8-5C-8.2-2.8-7.2-0.6-4.8 1.6Z" />
      <path className="sg-fill sg-line" d="M-8.8-5.2l-3.8-2.2 2.8-0.4-0.6-3 2.8 2.4 1.6-2.6 0.2 3.2Z" />
      <path className="sg-fill sg-line" d="M-4 2C-4.6-4-3.6-9.6 1-13.2L2.6-15.6 3.4-13C6-12 8.8-10.2 10.4-8.4C11.2-7.6 10.8-6.6 9.8-6.6L7-6.8C5.6-6.9 4.6-7.4 3.8-8.2C2.4-5.4 2.4-1.6 3.6 2" />
      <circle className="sg-ink sg-hue" cx={4.8} cy={-11} r={0.7} />
      <path className="sg-hair" d="M-8.8-2.6l1.4-0.4M-8-0.8l1.4-0.6M0.6-12.4q-2.6 0.4-3.6 2.6M-0.8-10.6q-2.6 0.8-3.2 3M-2-8.2q-2.4 1.2-2.6 3.6M-2.8-5.4q-2.2 1.2-2.2 3.4M9.6-7.8l0.5 0.3" />
      <path className="sg-hair" d="M3.4-12.8L5.6-8.4 8.2-7.2M5.6-8.4Q7.8-9.4 9.4-9.2" />
      <path className="sg-hair sg-dash" d="M8.4-7.1C5-3.2-3-4.2-8.4-1.4" />
      <circle className="sg-ink sg-hue" cx={8.4} cy={-7.1} r={0.8} />
      <path className="sg-fill sg-line" d="M3.4-0.4c1.6-1.4 3.8-1.6 5.4-0.6l-0.6 1.6-2.2-0.4" />
    </>
  ),
  /* drak: rohatá hlava na dlouhém krku, v tlamě dohasíná plamínek, za ním hřbet s ostny (třetí vlna, 2026-12-04) */
  drak: (
    <>
      <path className="sg-fill sg-line" d="M-12 2c0.6-3 2.8-4.6 5.2-4.6s4.4 1.6 4.8 4.6" />
      <path className="sg-line" d="M-14.4 2c-1.2-1.4-1.4-3.2-0.6-4.6" />
      <path className="sg-hair" d="M-10-1.4l-0.6-1.6M-7.6-2.4l-0.2-1.8M-5-2.2l0.4-1.6" />
      <path className="sg-fill sg-line" d="M-3.6 2C-4.4-3.6-2.4-8.2 2.4-10.8L3.6-8.8C0-6.8-1.4-3-0.8 2Z" />
      <path className="sg-fill sg-line" d="M3.4-12.2l-1.4-3 2.6 1.8M5.4-12.8l0.2-3 1.4 2.6" />
      <path className="sg-fill sg-line" d="M2-11.2c1.6-1.6 4-2 6-1.2l3.4 1.6-3 0.8 2.6 1.2-3.4 0.4c-1.6 0.2-3.2-0.2-4.2-1.2Z" />
      <circle className="sg-ink" cx={5.6} cy={-11.4} r={0.6} />
      <path className="sg-ink sg-hue" d="M12.2-9.6c1-0.8 1.2-2 0.6-3.2 1.6 0.6 2.4 2.4 1.6 3.8-0.6 0.8-1.6 0.6-2.2-0.6Z" />
      <path className="sg-hair" d="M15.2-12.6l0.6-0.8M16-10.4l1 0M-1.6-4.6l1.6-0.6M-1.4-1.6l1.6-0.4" />
    </>
  ),
  /* lastura: velká ulita do půli ve vodě, ze spirály šumí ozvěna (třetí vlna, 2026-12-04) */
  lastura: (
    <>
      <path className="sg-fill sg-line" d="M-8.6 2A8.8 8.8 0 1 1 8.6 2Z" />
      <path className="sg-hair" d="M-0.6-4.6a0.9 0.9 0 1 1 1.8 0a2.4 2.4 0 1 1-4.6 0a4.2 4.2 0 1 1 8.2 0a6 6 0 1 1-11.8 0" />
      <path className="sg-hair" d="M0-8.2v2M5.2-6.2l-1.4 1.4M-5.2-6.2l1.4 1.4M7.6-1.4l-2 0.2M-7.6-1.4l2 0.2" />
      <circle className="sg-ink sg-hue" cx={0.2} cy={-4.6} r={0.8} />
      <path className="sg-hair" d="M10.8-8.4q1.6 2 0 4M12.8-10q2.8 3.6 0 7.2M14.8-11.6q4 5.2 0 10.4" />
    </>
  ),
  /* mořský mnich: postava v kápi vynořená z vody, místo tváře tma, ploutve místo rukou (třetí vlna, 2026-12-04) */
  mnich: (
    <>
      <path className="sg-fill sg-line" d="M-7.6 2C-7-4-5-7.6-2.6-9.6L0-13.8l2.6 4.2C5-7.6 7-4 7.6 2Z" />
      <path className="sg-ink" d="M-2.4-8.6c0.2-2 1-3.2 2.4-3.2s2.2 1.2 2.4 3.2c-0.6 1.4-1.4 2-2.4 2s-1.8-0.6-2.4-2Z" />
      <path className="sg-hair" d="M-4.4-6.4q-1.2 3.6-1.4 8M4.4-6.4q1.2 3.6 1.4 8M-1.8-5.6q-0.4 3.6 0 7.4M1.8-5.6q0.4 3.6 0 7.4" />
      <path className="sg-fill sg-line" d="M-6.2-2.6l-4.2-1.4 1.8 3.2M6.2-2.6l4.2-1.4-1.8 3.2" />
      <circle className="sg-ink sg-hue" cx={0} cy={-3.4} r={0.7} />
    </>
  ),
  /* rejnok: pod pískem jen obrys, dvě oči a ocas s trnem (třetí vlna, 2026-12-04) */
  rejnok: (
    <>
      <path className="sg-fill sg-line" d="M-13 2c3-3.2 8-4.8 13-4.8S10-1.2 13 2" />
      <path className="sg-hair sg-dash" d="M-9 1.2C-6-1.6-2.8-2.4 0-2.4S6-1.6 9 1.2" />
      <circle className="sg-ink sg-hue" cx={-1.8} cy={-1.2} r={0.75} />
      <circle className="sg-ink sg-hue" cx={1.8} cy={-1.2} r={0.75} />
      <path className="sg-line" d="M8.4 0.6C11-2.4 14-3.6 17.4-3.4" />
      <path className="sg-hair" d="M14.4-3.4l1-1.6M16-3.6l1.2-1.4M-11-0.6l0.4 0.2M-7.4-1.8l0.4 0.2M-4.2-0.4l0.4 0.1M4.4-0.6l0.4 0.1M6.8-1.4l0.4 0.1" />
    </>
  ),
  /* velryba-ostrov (Jasconius): plavci na jejím hřbetě přistáli, roste na ní strom a hoří oheň (třetí vlna, 2026-12-04) */
  velryba: (
    <>
      <path className="sg-fill sg-line" d="M-15 2c2-4 7-6.4 14-6.4 6 0 10.6 2.4 13 6.4" />
      <path className="sg-fill sg-line" d="M-15 2l-3.4-3.6 3.8 1.4" />
      <circle className="sg-ink" cx={9.4} cy={-1.4} r={0.6} />
      <path className="sg-line" d="M-3-6.2v-4.4" />
      <path className="sg-hair" d="M-3-10.6c-2-1-3.6-0.6-4.6 0.6M-3-10.6c2-1.2 3.8-0.8 4.8 0.4M-3-10.6c-0.6-1.6-0.2-3 1-3.8M-3-10.6c-1.6-0.4-2.6-1.6-2.8-3" />
      <path className="sg-ink sg-hue" d="M3.6-5.2c0.8-0.6 1-1.6 0.6-2.6 1.2 0.6 1.8 1.8 1.2 2.8-0.4 0.6-1.2 0.6-1.8-0.2Z" />
      <path className="sg-hair" d="M4.6-8.6q-1-1.6 0.2-3t0-3M-10.4-0.6q4-2.4 9-2.6M2.6-1.6q3.4-0.6 6 0.6" />
    </>
  ),
  /* hvězdice: pět ramen nad hladinou, uprostřed svítí cizí nebe (třetí vlna, 2026-12-04) */
  hvezdice: (
    <>
      <path className="sg-fill sg-line" d="M0.0 -14.6 2.1 -8.3 8.7 -8.2 3.4 -4.3 5.4 2.0 0.0 -1.8 -5.4 2.0 -3.4 -4.3 -8.7 -8.2 -2.1 -8.3Z" />
      <circle className="sg-ink sg-hue" cx={0} cy={-5.4} r={1.5} />
      <path className="sg-hair" d="M0-11.2v2.8M5.4-7.2l-2.4 0.8M-5.4-7.2l2.4 0.8M3.4-0.6l-1.6-2.2M-3.4-0.6l1.6-2.2" />
      <path className="sg-hair" d="M-1.6-8.4l0.3 0M1.5-8.6l0.3 0M2.6-3.4l0.3 0M-2.8-3.6l0.3 0" />
    </>
  ),
  /* oko: obří oko vynořené z vody, kolem rozbíhavé kruhy na hladině */
  oko: (
    <>
      <path className="sg-hair" d="M-15.6 2.2q15.6-6.4 31.2 0M-12.6 4.6q12.6-4.2 25.2 0" />
      <path className="sg-fill sg-line" d="M-11 0.8Q0-11.2 11 0.8Q0 4.4-11 0.8Z" />
      <circle className="sg-ink sg-hue" cx={0} cy={-2.4} r={3.4} />
      <circle className="sg-fill" cx={0} cy={-2.4} r={1.3} />
      <path className="sg-hair" d="M-9.4-3.4l-1.8-2.6M-6-6.4l-1.2-3M-1.8-7.8l-0.4-3.2M2.4-7.8l0.6-3.2M6.4-6.2l1.4-2.8M9.4-3.2l2-2.4" />
    </>
  ),
};

export function CreatureGlyph({ kind, x, y, size }: { kind: Creature; x: number; y: number; size: number }) {
  const k = size / 34;
  return (
    <g className={`sg sg-creature sg-creature--${kind}`} transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      {CREATURE_ART[kind]}
      <Surface w={18} />
    </g>
  );
}

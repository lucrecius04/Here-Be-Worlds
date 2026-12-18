import { CrackV, PartV } from './marks';
import { uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';

/**
 * Klíč ke grafu jako anatomie sloupce (2026-12-10, rozbor „Hlubina času — rozbor a návrhy“, dávka B):
 * jeden vymyšlený sloupec ze skutečných značek grafu a ke každé části vodítko se dvěma až čtyřmi slovy.
 * Na počítači popisky po obou stranách sloupce, na telefonu všechny vpravo pod sebou.
 * Barva sloupce je neutrální tuš (žádný archetyp), aby klíč nevypadal jako další svět.
 */

type Part = 'later' | 'now' | 'played' | 'part' | 'crack' | 'layers' | 'seam' | 'unsure' | 'myth' | 'cycle';

type Shape = {
  /** svislé polohy částí sloupce */
  ring: number;
  surface: number;
  playedEnd: number;
  part: number;
  crack: number;
  seam: number;
  layersEnd: number;
  fadeEnd: number;
  myth: number;
  cycle: number;
  /** popisky: [část, strana, výška popisku, výška místa na sloupci] */
  labels: Array<[Part, 'l' | 'r', number, number]>;
  width: number;
  height: number;
  cx: number;
};

const WIDE: Shape = {
  ring: 12,
  surface: 34,
  playedEnd: 86,
  part: 62,
  crack: 108,
  seam: 132,
  layersEnd: 152,
  fadeEnd: 178,
  myth: 200,
  cycle: 224,
  labels: [
    ['later', 'l', 12, 12],
    ['played', 'l', 52, 52],
    ['layers', 'l', 100, 100],
    ['unsure', 'l', 164, 164],
    ['myth', 'l', 200, 200],
    ['now', 'r', 34, 34],
    ['part', 'r', 62, 62],
    ['crack', 'r', 108, 108],
    ['seam', 'r', 132, 132],
    ['cycle', 'r', 224, 224],
  ],
  width: 560,
  height: 236,
  cx: 272,
};

const NARROW: Shape = {
  ring: 12,
  surface: 36,
  playedEnd: 92,
  part: 76,
  crack: 112,
  seam: 160,
  layersEnd: 170,
  fadeEnd: 198,
  myth: 222,
  cycle: 248,
  labels: [
    ['later', 'r', 12, 12],
    ['now', 'r', 36, 36],
    ['played', 'r', 54, 54],
    ['part', 'r', 76, 76],
    ['crack', 'r', 112, 112],
    ['layers', 'r', 136, 136],
    ['seam', 'r', 160, 160],
    ['unsure', 'r', 180, 180],
    ['myth', 'r', 222, 222],
    ['cycle', 'r', 248, 248],
  ],
  width: 300,
  height: 260,
  cx: 26,
};

const KEY: Record<Part, string> = {
  later: 'deepTime.keyLater',
  now: 'deepTime.keyNow',
  played: 'deepTime.keyPlayed',
  part: 'deepTime.keyPart',
  crack: 'deepTime.keyCrack',
  layers: 'deepTime.keyLayers',
  seam: 'deepTime.keySeam',
  unsure: 'deepTime.keyUnsure',
  myth: 'deepTime.keyMyth',
  cycle: 'deepTime.keyCycle',
};

function Column({ s, locale }: { s: Shape; locale: Locale }) {
  const col = 14;
  const x = s.cx - col / 2;
  const fs = s === WIDE ? 12.5 : 13;
  return (
    <svg className="dt-key__svg" viewBox={`0 0 ${s.width} ${s.height}`} role="img" aria-label={uiT('deepTime.howTo', locale)}>
      <defs>
        <linearGradient id={`dt-key-fade-${s.width}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="dt-fade-0" />
          <stop offset="1" className="dt-fade-1" />
        </linearGradient>
        <pattern id={`dt-key-unsure-${s.width}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <line x1="0" y1="0" x2="0" y2="4" className="dt-unsure-line" />
        </pattern>
      </defs>
      {/* pozdější díl nad hladinou */}
      <line className="dt-later" x1={s.cx} x2={s.cx} y1={s.surface - 1} y2={s.ring + 3.2} />
      <circle className="dt-later-end is-game" cx={s.cx} cy={s.ring} r={3.2} />
      {/* dějiny před hrou, událost, fundamentální událost */}
      <rect className="dt-layer" x={x} y={s.playedEnd} width={col} height={s.layersEnd - s.playedEnd} />
      <CrackV x={x} col={col} y={s.crack} />
      {/* odhad: šrafování a nejhlubší do ztracena */}
      <rect className="dt-layer" x={x} y={s.layersEnd} width={col} height={12} />
      <rect x={x} y={s.layersEnd} width={col} height={12} fill={`url(#dt-key-unsure-${s.width})`} />
      <rect x={x} y={s.layersEnd + 12} width={col} height={s.fadeEnd - s.layersEnd - 12} fill={`url(#dt-key-fade-${s.width})`} />
      {/* období her s ryskou dílu */}
      <rect className="dt-played" x={x} y={s.surface} width={col} height={s.playedEnd - s.surface} />
      <PartV x={x} col={col} y={s.part} ear={3} />
      <rect className="dt-seam" x={x - 2} y={s.seam - 1.25} width={col + 4} height={2.5} />
      {/* hladina a přítomnost */}
      <line className="dt-surface" x1={x - 12} x2={x + col + 12} y1={s.surface} y2={s.surface} />
      <rect className="dt-key__now" x={s.cx - 4} y={s.surface - 4} width={8} height={8} transform={`rotate(45 ${s.cx} ${s.surface})`} />
      {/* mýtický čas a cyklus */}
      <line className="dt-thread" x1={s.cx} x2={s.cx} y1={s.fadeEnd + 3} y2={s.myth - 6} />
      <circle className="dt-myth" cx={s.cx} cy={s.myth} r={3.6} />
      <path className="dt-cycle" transform={`translate(${s.cx}, ${s.cycle})`} d="M-4 0a4 4 0 1 0 4-4m0 0l-1.8-1.6M0-4l-1.8 1.6" />
      {/* vodítka a popisky */}
      {s.labels.map(([part, side, ly, y]) => {
        const thin = part === 'myth' || part === 'later' || part === 'cycle' || part === 'now';
        const edge = side === 'l' ? (thin ? s.cx - 8 : x - 5) : thin ? s.cx + 9 : x + col + 5;
        const tx = side === 'l' ? s.cx - 34 : s.cx + 34;
        return (
          <g key={part} className="dt-key__label">
            <line x1={edge} x2={side === 'l' ? tx + 5 : tx - 5} y1={y} y2={ly} />
            <text x={tx} y={ly + fs * 0.34} textAnchor={side === 'l' ? 'end' : 'start'} fontSize={fs}>
              {uiT(KEY[part], locale)}
              {part === 'later' ? <tspan className="dt-key__note">{` · ${uiT('deepTime.keyLaterNote', locale)}`}</tspan> : null}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Malé pravítko: tři stejně vysoké řády. */
function Ruler() {
  const marks = ['1', '10', '100', '1 000'];
  return (
    <svg className="dt-key__ruler" viewBox="0 0 56 96" aria-hidden="true">
      <line x1="8" x2="8" y1="6" y2="90" />
      {marks.map((m, i) => (
        <g key={m}>
          <line x1="4" x2="14" y1={6 + i * 28} y2={6 + i * 28} />
          <text x="20" y={9.5 + i * 28}>
            {m}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function AnatomyKey({ locale, base, compact, touch, list = false }: { locale: Locale; base: string; compact: boolean; touch: boolean; list?: boolean }) {
  return (
    <section className="dt-key" aria-label={uiT('deepTime.howTo', locale)}>
      <Column s={compact ? NARROW : WIDE} locale={locale} />
      <div className="dt-key__side">
        <div className="dt-key__scale">
          <Ruler />
          <p>{uiT('deepTime.keyRuler', locale)}</p>
        </div>
        {/* v Rejstříku hlubin graf se stupnicí není, nápověda k řezu by mátla (dávka 1 Gemini) */}
        {list ? null : <p className="dt-key__slice">{uiT(touch ? 'deepTime.keySliceTouch' : 'deepTime.keySlice', locale)}</p>}
        <p className="dt-key__more">
          <a href={withBase(base, '/vysvetlivky/#hlubina')}>{uiT('deepTime.keyMore', locale)}</a>
        </p>
      </div>
    </section>
  );
}

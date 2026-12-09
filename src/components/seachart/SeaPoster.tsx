/**
 * Moře světů jako plakát (2026-12-04, majitel): celá mapa v jednom SVG s okrajem, nadpisem a legendou,
 * k tisku (uložit jako PDF) a ke stažení obrázku. Kreslí se při sestavení bez skriptu Reactu; ostrovy,
 * rám, loxodromy a růžici sdílí s mapou (`SeaChart.tsx`), aby plakát vypadal přesně jako mapa.
 * Stránka `src/pages/more-svetu/plakat.astro`, export obrázku `src/lib/poster-export.ts`.
 */
import type { CSSProperties } from 'react';
import { Islands, Neatline, Rhumbs, Rose, hueStyle } from './SeaChart';
import { CHART_H, CHART_W, REGION_FONT, REGION_TRACK, islandShape } from '../../lib/sea-chart';
import type { IslandShape } from '../../lib/sea-chart';
import '../../styles/sea-chart.css';

export type PosterIsland = {
  id: string;
  title: string;
  chapterId: string;
  x: number;
  y: number;
  r: number;
  arch: boolean;
  depth: number;
  myth: boolean;
  harbours: number[];
};

export type PosterRegion = {
  id: string;
  title: string;
  lines: string[];
  x: number;
  y: number;
  light: string;
  dark: string;
  count: number;
};

type Props = {
  islands: PosterIsland[];
  regions: PosterRegion[];
  rose: [number, number];
  empty: [number, number];
  stamp: string;
  url: string;
};

/** Plakát: mapa 1600 × 1000 a kolem ní okraj s nadpisem nahoře a legendou dole (poměr stran A-formátu). */
export const POSTER_BOX = { x: -60, y: -150, w: 1720, h: 1216 };
const NAME = 15;
const noop = () => {};

export default function SeaPoster({ islands, regions, rose, empty, stamp, url }: Props) {
  const shapes = new Map<string, IslandShape>(
    islands.map((i) => [i.id, islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: i.harbours })]),
  );
  const regionById = new Map(regions.map((r) => [r.id, r]));
  const styles = new Map<string, CSSProperties>(
    islands.map((i) => {
      const r = regionById.get(i.chapterId);
      return [i.id, r ? hueStyle(r.light, r.dark) : {}];
    }),
  );

  /* jména pod ostrovem; když by se překryla s jiným jménem nebo krajem, sjede o kousek níž */
  const boxes: Array<[number, number, number, number]> = regions.map((r) => {
    const w = Math.max(...r.lines.map((l) => l.length)) * REGION_FONT * (0.72 + REGION_TRACK);
    const h = r.lines.length * REGION_FONT * 1.25;
    return [r.x - w / 2, r.y - h / 2, r.x + w / 2, r.y + h / 2];
  });
  const hit = (b: [number, number, number, number]) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  /* jméno pod ostrovem; když by se překrylo s jiným jménem, krajem nebo ostrovem, zkusí se o kousek níž,
     nad ostrovem a vedle něj */
  const lands = islands.map((i) => [i.x, i.y, i.r * (i.arch ? 1.35 : 1.05)] as const);
  const onLand = (b: [number, number, number, number], self: string) =>
    islands.some((o, k) => o.id !== self && lands[k][0] > b[0] - lands[k][2] && lands[k][0] < b[2] + lands[k][2] && lands[k][1] > b[1] - lands[k][2] && lands[k][1] < b[3] + lands[k][2]);
  const names = [...islands]
    .sort((a, b) => b.r - a.r)
    .map((i) => {
      const w = i.title.length * NAME * 0.5;
      const foot = shapes.get(i.id)!.foot;
      const top = i.y - i.r * (i.arch ? 1.35 : 1.05);
      const at = (x: number, y: number): [number, number, number, number] => [x - w / 2, y - NAME, x + w / 2, y + NAME * 0.3];
      const tries: Array<[number, number]> = [
        [i.x, foot + NAME * 1.25],
        [i.x, foot + NAME * 2.1],
        [i.x, top - NAME * 0.45],
        [i.x + i.r + w / 2 + 6, i.y + NAME * 0.35],
        [i.x - i.r - w / 2 - 6, i.y + NAME * 0.35],
      ];
      const pick = tries.find(([x, y]) => !hit(at(x, y)) && !onLand(at(x, y), i.id)) ?? tries.find(([x, y]) => !hit(at(x, y))) ?? tries[0];
      boxes.push(at(pick[0], pick[1]));
      return { id: i.id, title: i.title, x: pick[0], y: pick[1] };
    });

  const legendY = CHART_H + 50;

  return (
    <svg
      className="sc-poster__svg"
      viewBox={`${POSTER_BOX.x} ${POSTER_BOX.y} ${POSTER_BOX.w} ${POSTER_BOX.h}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Moře světů: ${islands.length} herních světů jako ostrovy na jedné mapě`}
    >
      <defs>
        <clipPath id="sc-sea">
          <rect x={38} y={38} width={CHART_W - 76} height={CHART_H - 76} />
        </clipPath>
      </defs>
      <rect className="sc-poster__paper" x={POSTER_BOX.x} y={POSTER_BOX.y} width={POSTER_BOX.w} height={POSTER_BOX.h} />

      {/* nadpis nad mapou */}
      <text className="sc-poster__title" x={22} y={-62}>
        Moře světů
      </text>
      <text className="sc-poster__lead" x={24} y={-26}>
        Herní světy jako ostrovy: blízcí příbuzní leží u sebe, kraje jsou archetypy, hloubka moře je paměť světa.
      </text>
      <text className="sc-poster__kicker" x={CHART_W - 22} y={-62}>
        Here Be Worlds · Atlas herních vesmírů
      </text>
      <text className="sc-poster__kicker sc-poster__kicker--soft" x={CHART_W - 22} y={-26}>
        {url}
      </text>

      {/* mapa */}
      <rect className="sc-chart" x={0} y={0} width={CHART_W} height={CHART_H} />
      <Rhumbs rose={rose} />
      <Neatline />
      <g className="sc-regions" aria-hidden="true">
        {regions.map((r) => (
          <text
            key={r.id}
            className="sc-region"
            style={{ ...hueStyle(r.light, r.dark), fontSize: REGION_FONT, letterSpacing: `${REGION_TRACK}em` }}
            x={r.x}
            y={r.y - ((r.lines.length - 1) * REGION_FONT * 1.25) / 2 + REGION_FONT * 0.36}
          >
            {r.lines.map((l, k) => (
              <tspan key={k} x={r.x} dy={k === 0 ? 0 : REGION_FONT * 1.25}>
                {l}
              </tspan>
            ))}
          </text>
        ))}
      </g>
      <Rose at={rose} />
      <text className="sc-empty" x={empty[0]} y={empty[1]}>
        zde budou světy
      </text>
      <Islands
        islands={islands as never}
        shapes={shapes}
        styles={styles}
        focusIds={null}
        selected={null}
        hovered={null}
        labels={Object.fromEntries(islands.map((i) => [i.id, i.title]))}
        onPick={noop}
        onHover={noop}
      />
      <g className="sc-names" style={{ fontSize: NAME }}>
        {names.map((n) => (
          <text key={n.id} className="sc-name" x={n.x} y={n.y} style={{ strokeWidth: 3.6 }}>
            {n.title}
          </text>
        ))}
      </g>
      <g className="sc-cartouche">
        <rect x={64} y={812} width={360} height={130} className="sc-cartouche__box" />
        <rect x={70} y={818} width={348} height={118} className="sc-cartouche__box sc-cartouche__box--in" />
        <text x={244} y={862} className="sc-cartouche__title">
          Here{' '}
          <tspan fontStyle="italic" fontWeight="500">
            Be
          </tspan>{' '}
          Worlds
        </text>
        <text x={244} y={890} className="sc-cartouche__sub">
          Mapa známých světů
        </text>
        <text x={244} y={917} className="sc-cartouche__meta">
          {`${islands.length} světů · stav k ${stamp}`}
        </text>
      </g>
      <g className="sc-scale">
        {[0, 1, 2, 3, 4].map((k) => (
          <rect key={k} x={1290 + k * 44} y={904} width={44} height={6} className={k % 2 ? 'sc-scale__light' : 'sc-scale__dark'} />
        ))}
        <text x={1290} y={928} className="sc-scale__lab">
          blízko
        </text>
        <text x={1290 + 4 * 44} y={928} className="sc-scale__lab">
          daleko
        </text>
        <text x={1290} y={892} className="sc-scale__note">
          Poloha je přibližná.
        </text>
      </g>

      {/* legenda pod mapou: značky základní mapy */}
      <g className="sc-poster__legend" transform={`translate(24 ${legendY})`}>
        <g>
          <circle cx={8} cy={-6} r={5} className="sc-poster__sign" />
          <circle cx={28} cy={-6} r={10} className="sc-poster__sign" />
          <text x={48} y={0} className="sc-poster__key">
            Velikost ostrova: prostorový dosah · souostroví: svět o více rovinách
          </text>
        </g>
        <g transform="translate(640 0)">
          <circle cx={12} cy={-6} r={5} className="sc-poster__sign" />
          <circle cx={12} cy={-6} r={8.5} className="sc-poster__ring" />
          <circle cx={12} cy={-6} r={12} className="sc-poster__ring" />
          <text x={34} y={0} className="sc-poster__key">
            Linky hloubky: paměť světa, jedna linka na řád let
          </text>
        </g>
        <g transform="translate(1160 0)">
          <circle cx={12} cy={-6} r={12} className="sc-poster__ring sc-poster__ring--myth" />
          <text x={34} y={0} className="sc-poster__key">
            Tečkovaná linka: mýtický čas
          </text>
        </g>
      </g>
    </svg>
  );
}

/**
 * Plátno pohledu mezi základní a vrchní vrstvou mapy. Stroj drží `engine.ts`, kresbu malíři
 * (`paint-weather.ts`, `paint-lenses.ts`); tady se jen předává, co kreslit, pro které ostrovy,
 * filtr z legendy a zpráva, že se mapa pohnula.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { LENS_HUES } from '../../../lib/sea-signs';
import { createFx } from './engine';
import type { Fx, FxFlow, FxFrame, FxIsland, FxLens } from './engine';
import { paintCompass, paintFaces, paintOrder, paintPower, paintWaters } from './paint-lenses';
import { paintFlow, paintMystery } from './paint-sea';
import { paintWeather } from './paint-weather';
import { paintMonsters, paintWrecks } from './paint-depths';

const PAINTERS = { pocasi: paintWeather, moc: paintPower, rad: paintOrder, kompas: paintCompass, vody: paintWaters, tajemstvi: paintMystery, vraky: paintWrecks, prisery: paintMonsters, tvare: paintFaces };

type Props = {
  /** Které pohledy se kreslí (při zastávce plavby víc najednou) a pro které ostrovy. */
  lenses: FxLens[];
  islands: FxIsland[];
  /** Úseky mořského proudu (pohled Proudy). */
  flows?: FxFlow[];
  /** Zastávka plavby: pohledy naskočí jeden po druhém (vody, dominanta, počasí, kompas); `island` = ostrovy po řadě. */
  stagger?: boolean | 'island';
  /** Ostrovy, které pracují naplno (filtr nebo najetí v legendě); null = všechny. */
  lit: Set<string> | null;
  /** Aktuální pohled a velikost rámu; čte se při každém snímku. */
  frame: MutableRefObject<FxFrame>;
  /** Mění se s každým pohybem mapy. */
  moved: unknown;
  /** Sem se vloží funkce „mapa se pohnula“ pro tažení mimo React (posun prstem jde přímo do DOM). */
  movedRef?: MutableRefObject<(() => void) | null>;
};

const NO_FLOWS: FxFlow[] = [];

export function FxLayer({ lenses, islands, flows = NO_FLOWS, stagger = false, lit, frame, moved, movedRef }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fx = useRef<Fx | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    fx.current = createFx(canvas, (canvas.closest('.sc-page') as HTMLElement) ?? document.body, () => frame.current, LENS_HUES, PAINTERS, paintFlow);
    if (movedRef) movedRef.current = () => fx.current?.nudge();
    return () => {
      if (movedRef) movedRef.current = null;
      fx.current?.dispose();
      fx.current = null;
    };
  }, [frame, movedRef]);
  useEffect(() => {
    fx.current?.setScene(lenses, islands, { flows, stagger });
  }, [lenses, islands, flows, stagger]);
  useEffect(() => {
    fx.current?.setLit(lit);
  }, [lit]);
  // hned po vykreslení Reactu, ve stejném snímku jako posun vrstev mapy: kresba drží s ostrovy
  useLayoutEffect(() => {
    fx.current?.moved();
  }, [moved]);
  return <canvas ref={ref} className="sc-fx" aria-hidden="true" />;
}

export type { FxFlow, FxFrame, FxIsland, FxLens };

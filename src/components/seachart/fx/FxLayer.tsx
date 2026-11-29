/**
 * Plátno pohledu mezi základní a vrchní vrstvou mapy. Stroj drží `engine.ts`, kresbu malíři
 * (`paint-weather.ts`, `paint-lenses.ts`); tady se jen předává, co kreslit, pro které ostrovy,
 * filtr z legendy a zpráva, že se mapa pohnula.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { LENS_HUES } from '../../../lib/sea-signs';
import { createFx } from './engine';
import type { Fx, FxFrame, FxIsland, FxLens } from './engine';
import { paintCompass, paintPower, paintWaters } from './paint-lenses';
import { paintWeather } from './paint-weather';

const PAINTERS = { pocasi: paintWeather, moc: paintPower, kompas: paintCompass, vody: paintWaters };

type Props = {
  /** Které pohledy se kreslí (při zastávce plavby víc najednou) a pro které ostrovy. */
  lenses: FxLens[];
  islands: FxIsland[];
  /** Ostrovy, které pracují naplno (filtr nebo najetí v legendě); null = všechny. */
  lit: Set<string> | null;
  /** Aktuální pohled a velikost rámu; čte se při každém snímku. */
  frame: MutableRefObject<FxFrame>;
  /** Mění se s každým pohybem mapy. */
  moved: unknown;
};

export function FxLayer({ lenses, islands, lit, frame, moved }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fx = useRef<Fx | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    fx.current = createFx(canvas, (canvas.closest('.sc-page') as HTMLElement) ?? document.body, () => frame.current, LENS_HUES, PAINTERS);
    return () => {
      fx.current?.dispose();
      fx.current = null;
    };
  }, [frame]);
  useEffect(() => {
    fx.current?.setScene(lenses, islands);
  }, [lenses, islands]);
  useEffect(() => {
    fx.current?.setLit(lit);
  }, [lit]);
  // hned po vykreslení Reactu, ve stejném snímku jako posun vrstev mapy: kresba drží s ostrovy
  useLayoutEffect(() => {
    fx.current?.moved();
  }, [moved]);
  return <canvas ref={ref} className="sc-fx" aria-hidden="true" />;
}

export type { FxFrame, FxIsland, FxLens };

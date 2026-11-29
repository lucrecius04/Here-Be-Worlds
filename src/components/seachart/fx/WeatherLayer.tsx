/**
 * Plátno pohledu Počasí mezi základní a vrchní vrstvou mapy. Kresbu a smyčku drží `weather.ts`;
 * tady se jen předávají ostrovy, filtr z legendy a zpráva, že se mapa pohnula.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { createWeather } from './weather';
import type { Weather, WxFrame, WxIsland } from './weather';

type Props = {
  islands: WxIsland[];
  /** Ostrovy, které pracují naplno (filtr nebo najetí v legendě); null = všechny. */
  lit: Set<string> | null;
  /** Aktuální pohled a velikost rámu; čte se při každém snímku. */
  frame: MutableRefObject<WxFrame>;
  /** Mění se s každým pohybem mapy. */
  moved: unknown;
};

export function WeatherLayer({ islands, lit, frame, moved }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fx = useRef<Weather | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    fx.current = createWeather(canvas, (canvas.closest('.sc-page') as HTMLElement) ?? document.body, () => frame.current);
    return () => {
      fx.current?.dispose();
      fx.current = null;
    };
  }, [frame]);
  useEffect(() => {
    fx.current?.setIslands(islands);
  }, [islands]);
  useEffect(() => {
    fx.current?.setLit(lit);
  }, [lit]);
  // hned po vykreslení Reactu, ve stejném snímku jako posun vrstev mapy: kresba drží s ostrovy
  useLayoutEffect(() => {
    fx.current?.moved();
  }, [moved]);
  return <canvas ref={ref} className="sc-fx" aria-hidden="true" />;
}

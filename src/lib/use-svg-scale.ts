import { useEffect, useRef, useState } from 'react';

/**
 * Kolik obrazových bodů na obrazovce připadá na jednu jednotku kresby SVG (dávka 9, 2026-12-18).
 * Kresby s viewBoxem zmenšují písmo spolu s mapou; komponenty, které jména rozmisťují samy,
 * podle tohoto čísla zvětší písmo tak, aby na obrazovce mělo aspoň stanovenou velikost.
 * Dokud prohlížeč nezměří, vrací null.
 */
export function useSvgScale<T extends SVGSVGElement>(viewWidth: number) {
  const ref = useRef<T>(null);
  const [k, setK] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !viewWidth) return;
    // skutečné měřítko i s preserveAspectRatio (kresba omezená výškou je menší, než by řekla šířka)
    const measure = () => {
      const m = el.getScreenCTM();
      const w = el.getBoundingClientRect().width;
      const next = m && m.a > 0 ? m.a : w > 0 ? w / viewWidth : 0;
      if (next > 0) setK((old) => (old !== null && Math.abs(old - next) < 0.002 ? old : next));
    };
    measure();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewWidth]);
  return [ref, k] as const;
}

/** Velikost písma v jednotkách kresby: návrhová, ale na obrazovce aspoň `minPx`. */
export function fitFont(design: number, k: number | null, minPx: number) {
  return k ? Math.max(design, minPx / k) : design;
}

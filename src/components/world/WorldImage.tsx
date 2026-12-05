import { useEffect, useState, type CSSProperties } from 'react';
import type { TrailImage } from '../../lib/trail-images';

/**
 * Obrázek světa (world-images.ts): světlý motiv kresba přes pás nebo papír (multiply s tónovou křivkou),
 * tmavý motiv negativ přes noc (screen). Sdílí ho hlavička a karta světa podle zvoleného uspořádání.
 */
export default function WorldImage({ image, className }: { image: TrailImage; className: string }) {
  return (
    <div className={className} aria-hidden="true">
      <img
        src={image.src}
        alt=""
        decoding="async"
        width={800}
        height={800}
        className={`wp-head__light${image.ink ? ' has-ink' : ''}${image.dark ? ' has-dark' : ''}`}
        style={
          {
            '--pv-mask': `url("${image.mask}")`,
            ...(image.ink
              ? { '--pv-mask-ink': `url("${image.ink}")`, '--pv-mask-ink-light': `url("${image.inkLight ?? image.ink}")` }
              : {}),
          } as CSSProperties
        }
      />
      {/* tmavý motiv: negativ (papír černý, tahy světlé) přes noc v režimu screen, bez masky */}
      {image.dark ? <img className="wp-head__dark" src={image.dark} alt="" decoding="async" width={800} height={800} /> : null}
      {/* tónová křivka jako u Putování dne: krémový papír do bílé, aby po multiply splynul s podkladem */}
      <svg className="wp-head__tone" focusable="false">
        <filter id="wp-image-tone" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
            <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
            <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
          </feComponentTransfer>
        </filter>
      </svg>
    </div>
  );
}

/**
 * Kde stojí obrázek světa (zkouška 2026-12-05, ?obraz=):
 * jadro = v kartě mezi jádrem a profilem světa (hlavička zůstane jako u světů bez obrázku) ·
 * vlevo = v kartě před jádrem · pas, frontispis, medailon, vineta = varianty v hlavičce.
 */
export const IMAGE_LAYOUTS = ['jadro', 'vlevo', 'pas', 'frontispis', 'medailon', 'vineta'] as const;
export type ImageLayout = (typeof IMAGE_LAYOUTS)[number];
export const CARD_LAYOUTS: readonly ImageLayout[] = ['jadro', 'vlevo'];
const DEFAULT_LAYOUT: ImageLayout = 'jadro';

/** Vybraný obrázek (?obrazek=2) a uspořádání (?obraz=, staré ?hlavicka=); čte se jen v prohlížeči. */
export function useWorldImage(images: TrailImage[]): { image: TrailImage | null; layout: ImageLayout } {
  const [pick, setPick] = useState(0);
  const [layout, setLayout] = useState<ImageLayout>(DEFAULT_LAYOUT);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const n = Number(q.get('obrazek'));
    if (n >= 1 && n <= images.length) setPick(n - 1);
    const v = q.get('obraz') ?? q.get('hlavicka');
    if (v && (IMAGE_LAYOUTS as readonly string[]).includes(v)) setLayout(v as ImageLayout);
  }, [images.length]);
  return { image: images[pick] ?? null, layout };
}

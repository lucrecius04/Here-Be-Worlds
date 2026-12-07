import { useEffect, useState, type CSSProperties } from 'react';
import type { TrailImage } from '../../lib/trail-images';

/**
 * Obrázek světa (world-images.ts): světlý motiv kresba přes pás nebo papír (multiply s tónovou křivkou),
 * tmavý motiv stejná kresba s maskou podle tuše (dřív negativ přes noc, viz DARK_NEGATIVE). Stojí v kartě světa.
 */
/**
 * Negativ v tmavém motivu (2026-12-05) majitel 2026-12-07 vrátil na běžnou kresbu jako u putování
 * (maska podle tuše, lehce ztlumená). Soubory `-dark.jpg` zůstávají; návrat = přepnout na true.
 */
const DARK_NEGATIVE = false;

export default function WorldImage({ image, className }: { image: TrailImage; className: string }) {
  const dark = DARK_NEGATIVE ? image.dark : undefined;
  return (
    <div className={className} aria-hidden="true">
      <img
        src={image.src}
        alt=""
        decoding="async"
        width={800}
        height={800}
        className={`world-image__light${image.ink ? ' has-ink' : ''}${dark ? ' has-dark' : ''}`}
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
      {dark ? <img className="world-image__dark" src={dark} alt="" decoding="async" width={800} height={800} /> : null}
      {/* tónová křivka jako u Putování dne: krémový papír do bílé, aby po multiply splynul s podkladem */}
      <svg className="world-image__tone" focusable="false">
        <filter id="world-image-tone" colorInterpolationFilters="sRGB">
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

/** Vybraný obrázek (?obrazek=2 ukáže zkušební variantu); čte se jen v prohlížeči. */
export function useWorldImage(images: TrailImage[]): TrailImage | null {
  const [pick, setPick] = useState(0);
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get('obrazek'));
    if (n >= 1 && n <= images.length) setPick(n - 1);
  }, [images.length]);
  return images[pick] ?? null;
}

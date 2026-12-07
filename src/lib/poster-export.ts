/**
 * Stažení plakátu Moře světů jako obrázku PNG (2026-12-04). Plakát je SVG stylované přes CSS proměnné a
 * písma z Google Fonts; obrázek z SVG ale cizí styly ani písma nevidí. Proto: zkopírovat SVG, každému prvku
 * vepsat jeho spočítaný styl (ve zvoleném motivu), vložit písma jako data URL a vykreslit na plátno.
 * Tahy s `vector-effect: non-scaling-stroke` mají tloušťku v pixelech obrazovky: převedou se na jednotky
 * plakátu tak, aby obrázek vypadal jako mapa na počítači (asi 1,3 jednotky mapy na pixel).
 */

const PROPS = [
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-dasharray',
  'stroke-linecap',
  'stroke-linejoin',
  'opacity',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'letter-spacing',
  'text-anchor',
  'dominant-baseline',
  'paint-order',
  'display',
  'visibility',
];

/** Kolik jednotek plakátu odpovídá jednomu pixelu tahu „non-scaling“ (mapa na počítači při celém pohledu). */
const UNITS_PER_PX = 1.3;

const FONT_CSS =
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;1,8..60,400&family=Public+Sans:wght@400;500&family=IBM+Plex+Mono:wght@400;500&family=Cinzel+Decorative&display=swap';

let fontCache: Promise<string> | null = null;

/** @font-face písem plakátu s daty přímo v textu (jen latinka a rozšířená latinka kvůli češtině). */
export function embeddedFonts(): Promise<string> {
  fontCache ??= (async () => {
    try {
      const css = await (await fetch(FONT_CSS)).text();
      const blocks = css.split(/(?=\/\*\s*[\w-]+\s*\*\/)/).filter((b) => /\/\*\s*(latin|latin-ext)\s*\*\//.test(b));
      const out = await Promise.all(
        blocks.map(async (b) => {
          const url = b.match(/url\(([^)]+)\)/)?.[1];
          if (!url) return '';
          const buf = await (await fetch(url)).arrayBuffer();
          let bin = '';
          const bytes = new Uint8Array(buf);
          for (let k = 0; k < bytes.length; k += 0x8000) bin += String.fromCharCode(...bytes.subarray(k, k + 0x8000));
          return b.replace(/\/\*[^*]*\*\//, '').replace(url, `data:font/woff2;base64,${btoa(bin)}`);
        }),
      );
      return out.join('\n');
    } catch {
      return ''; // bez písem z internetu: obrázek dostane náhradní písma prohlížeče
    }
  })();
  return fontCache;
}

export function inlineStyles(src: SVGSVGElement, theme: 'light' | 'dark'): SVGSVGElement {
  const root = document.documentElement;
  const saved = root.getAttribute('data-theme');
  // bez přechodů: jinak by spočítaný styl po přepnutí motivu vrátil ještě barvu starého motivu (sc-land má transition)
  const still = document.createElement('style');
  still.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
  document.head.appendChild(still);
  root.setAttribute('data-theme', theme);
  void root.offsetHeight;
  const clone = src.cloneNode(true) as SVGSVGElement;
  const from = [src, ...Array.from(src.querySelectorAll('*'))];
  const to = [clone, ...Array.from(clone.querySelectorAll('*'))];
  from.forEach((el, k) => {
    const cs = getComputedStyle(el);
    const target = to[k] as SVGElement;
    const fixed = cs.getPropertyValue('vector-effect') === 'non-scaling-stroke';
    let style = '';
    for (const p of PROPS) {
      let v = cs.getPropertyValue(p);
      if (!v) continue;
      // tah „non-scaling“ má tloušťku v pixelech obrazovky; v kopii (bez třídy, tedy bez vector-effect) se
      // měří v jednotkách plakátu a zvětší se s obrázkem, ostatní míry už v jednotkách plakátu jsou
      if (fixed && (p === 'stroke-width' || p === 'stroke-dasharray') && v !== 'none') {
        v = v.replace(/[\d.]+(px)?/g, (n) => `${(parseFloat(n) * UNITS_PER_PX).toFixed(3)}`);
      }
      style += `${p}:${v};`;
    }
    target.removeAttribute('class');
    target.setAttribute('style', style);
  });
  if (saved) root.setAttribute('data-theme', saved);
  else root.removeAttribute('data-theme');
  void root.offsetHeight;
  still.remove();
  return clone;
}

/** Vykreslí plakát do PNG a stáhne ho. `width` = šířka obrázku v pixelech. */
export async function downloadPoster(svg: SVGSVGElement, theme: 'light' | 'dark', width = 5160): Promise<void> {
  const vb = svg.viewBox.baseVal;
  const pxPerUnit = width / vb.width;
  const height = Math.round(vb.height * pxPerUnit);
  const clone = inlineStyles(svg, theme);
  // obrázek kreslí SVG v pixelech: viewBox nechat, rozměr dát přesně
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  const fonts = await embeddedFonts();
  if (fonts) {
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = fonts;
    clone.insertBefore(style, clone.firstChild);
  }
  const xml = new XMLSerializer().serializeToString(clone);
  await downloadSvgAsPng(xml, width, height, theme === 'dark' ? 'more-svetu-noc.png' : 'more-svetu.png');
}

/** Vykreslí hotový text SVG (s písmy uvnitř) na plátno a stáhne ho jako PNG; sdílí plakát i obrázek srovnání. */
export async function downloadSvgAsPng(xml: string, width: number, height: number, filename: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // písma v obrázku SVG se načítají asynchronně i z data URL
    await new Promise((r) => setTimeout(r, 300));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (!blob) throw new Error('PNG se nepodařilo vytvořit');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

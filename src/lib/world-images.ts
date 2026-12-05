/**
 * Obrázky světů (zkouška od 2026-12-05, docs/obrazky-putovani.md → Obrázky světů): alegorie jádra
 * nebo prvotního hříchu ve stylu kreseb k putováním, v hlavičce stránky světa vpravo od názvu.
 * Soubory public/svety-obrazky/<id>-<n>.jpg (čtverec 800 px, z originálu scripts/lighten-world-image.py), masky podle tuše v maska/ (scripts/ink-masks.py --tight).
 * První obrázek se ukazuje, další jsou zkušební varianty (?obrazek=2 v adrese stránky světa).
 * Jen při sestavení (čte soubory).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { withBase } from './base-url';
import type { TrailImage } from './trail-images';

const DIR = 'svety-obrazky';

/** Světy, které obrázek mají: počet variant (první je vybraný). */
export const WORLD_IMAGES: Record<string, number> = {
  'dark-souls': 2,
  'mass-effect': 2,
  'planescape-torment': 2,
  'elder-scrolls': 2,
};

function versioned(base: string, path: string): string {
  const v = createHash('md5').update(readFileSync(`public/${path}`)).digest('hex').slice(0, 8);
  return `${withBase(base, `/${path}`)}?v=${v}`;
}

function image(base: string, file: string): TrailImage {
  const ink = `${DIR}/maska/${file.replace(/\.jpg$/, '.png')}`;
  const inkLight = ink.replace(/\.png$/, '-light.png');
  return {
    src: versioned(base, `${DIR}/${file}`),
    ink: existsSync(`public/${ink}`) ? versioned(base, ink) : undefined,
    inkLight: existsSync(`public/${inkLight}`) ? versioned(base, inkLight) : undefined,
    mask: withBase(base, '/putovani-obrazky/maska/freska.png'),
  };
}

export function worldImages(base: string, id: string): TrailImage[] {
  const n = WORLD_IMAGES[id] ?? 0;
  return Array.from({ length: n }, (_, i) => image(base, `${id}-${i + 1}.jpg`));
}

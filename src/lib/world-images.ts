/**
 * Obrázky světů (zkouška od 2026-12-05, docs/obrazky-putovani.md → Obrázky světů): alegorie jádra
 * nebo prvotního hříchu ve stylu kreseb k putováním, v kartě světa vedle jádra a profilu.
 * Soubory public/svety-obrazky/<id>-<n>.jpg a <id>-<n>-dark.jpg (negativ pro tmavý motiv, scripts/dark-world-image.py) (z originálu scripts/lighten-world-image.py, oříznuté na kresbu scripts/trim-world-image.py), masky podle tuše v maska/ (scripts/ink-masks.py --tight).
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
  'pillars-of-eternity': 2,
  fallout: 2,
  bloodborne: 2,
  'outer-wilds': 2,
  'elden-ring': 2,
  hades: 2,
  'silent-hill': 2,
  'disco-elysium': 2,
  'the-witcher': 2,
  'death-stranding': 2,
  'nier-automata': 2,
  bioshock: 2,
  'cyberpunk-2077': 2,
  control: 2,
  undertale: 2,
  warcraft: 2,
  'baldurs-gate': 2,
  dishonored: 2,
  'half-life': 2,
  'deus-ex': 2,
  diablo: 2,
  'assassins-creed': 2,
  pentiment: 2,
  soma: 2,
  metro: 2,
  horizon: 2,
  pathologic: 2,
  inscryption: 2,
  xenoblade: 2,
  'resident-evil': 2,
  'tides-of-numenera': 2,
  'dragon-age': 2,
  'path-of-exile': 2,
  pathfinder: 2,
  halo: 2,
  doom: 2,
  starcraft: 2,
  'warhammer-40k': 2,
  xcom: 2,
};

function versioned(base: string, path: string): string {
  const v = createHash('md5').update(readFileSync(`public/${path}`)).digest('hex').slice(0, 8);
  return `${withBase(base, `/${path}`)}?v=${v}`;
}

function image(base: string, file: string): TrailImage {
  const ink = `${DIR}/maska/${file.replace(/\.jpg$/, '.png')}`;
  const inkLight = ink.replace(/\.png$/, '-light.png');
  const dark = `${DIR}/${file.replace(/\.jpg$/, '-dark.jpg')}`;
  return {
    src: versioned(base, `${DIR}/${file}`),
    dark: existsSync(`public/${dark}`) ? versioned(base, dark) : undefined,
    ink: existsSync(`public/${ink}`) ? versioned(base, ink) : undefined,
    inkLight: existsSync(`public/${inkLight}`) ? versioned(base, inkLight) : undefined,
    mask: withBase(base, '/putovani-obrazky/maska/freska.png'),
  };
}

export function worldImages(base: string, id: string): TrailImage[] {
  const n = WORLD_IMAGES[id] ?? 0;
  return Array.from({ length: n }, (_, i) => image(base, `${id}-${i + 1}.jpg`));
}

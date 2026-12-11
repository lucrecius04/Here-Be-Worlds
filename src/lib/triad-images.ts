/**
 * Ilustrace typů triády (zkouška od 2026-12-10, návrh v Claude Docs „Galerie triád — ilustrace typů (návrh)“):
 * viněta ve stylu kreseb k putováním, jeden obecný předmět na typ. Soubory public/triady-obrazky/<id typu>.jpg
 * (z originálu scripts/lighten-world-image.py, oříznuté scripts/trim-world-image.py), masky podle tuše v maska/
 * (scripts/ink-masks.py --tight). Typ bez souboru zůstává jen se znakem tuší. `<id>-2.jpg` = záložní varianta,
 * na webu se neukazuje. Jen při sestavení (čte soubory).
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { withBase } from './base-url';
import type { TrailImage } from './trail-images';

const DIR = 'triady-obrazky';

function versioned(base: string, path: string): string {
  const v = createHash('md5').update(readFileSync(`public/${path}`)).digest('hex').slice(0, 8);
  return `${withBase(base, `/${path}`)}?v=${v}`;
}

/** Rozměry JPEG z hlavičky (značka SOF), aby obrázek držel místo, než se líně načte. */
export function jpegSize(file: string): { width: number; height: number } | undefined {
  const b = readFileSync(file);
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return undefined;
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return undefined;
}

/** Id typu → obrázek, jen typy, které soubor mají. */
export function triadImages(base: string): Record<string, TrailImage> {
  return folderImages(base, DIR);
}

/**
 * Viněty ze složky public/<dir>/: `<id>.jpg` a masky podle tuše v maska/. Sdílí Galerie triád a kruhy
 * Poetiky světů (public/kruhy-obrazky/, 2026-12-11). Soubory s číslem na konci (`<id>-2.jpg`) jsou záložní.
 */
export function folderImages(base: string, DIR: string): Record<string, TrailImage> {
  if (!existsSync(`public/${DIR}`)) return {};
  const out: Record<string, TrailImage> = {};
  for (const file of readdirSync(`public/${DIR}`)) {
    if (!/^[a-z-]+\.jpg$/.test(file) || /-\d\.jpg$/.test(file)) continue;
    const id = file.replace(/\.jpg$/, '');
    const ink = `${DIR}/maska/${id}.png`;
    const inkLight = `${DIR}/maska/${id}-light.png`;
    out[id] = {
      src: versioned(base, `${DIR}/${file}`),
      ink: existsSync(`public/${ink}`) ? versioned(base, ink) : undefined,
      inkLight: existsSync(`public/${inkLight}`) ? versioned(base, inkLight) : undefined,
      mask: withBase(base, '/putovani-obrazky/maska/freska.png'),
      ...jpegSize(`public/${DIR}/${file}`),
    };
  }
  return out;
}

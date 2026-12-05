/**
 * Obrysy ostrovů z Moře světů jako předloha pro kreslené znaky světů (2026-12-05).
 * `npx tsx scripts/island-outlines.ts dark-souls mass-effect …` (bez id = všechny zveřejněné světy)
 * Výstup `bundles/ostrovy/obrys-<id>.png` (1024 × 1024, černý ostrov na bílé, pohled kolmo shora), necommituje se.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { islandRadius, islandShape, isArchipelago } from '../src/lib/sea-chart';
import { worlds } from '../src/lib/worlds';

const ids = process.argv.slice(2);
const list = worlds.filter((w) => !w.draft && (!ids.length || ids.includes(w.id)));
mkdirSync('bundles/ostrovy', { recursive: true });
for (const w of list) {
  const scope = w.metadata.spatialScope.en;
  const r = islandRadius(scope);
  const arch = isArchipelago(scope);
  const sh = islandShape(w.id, 0, 0, r, arch);
  const R = r * 1.6 + 4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-R} ${-R} ${2 * R} ${2 * R}" width="1024" height="1024"><rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="#fff"/><path d="${sh.coast}" fill="#111"/></svg>`;
  const file = `bundles/ostrovy/obrys-${w.id}.png`;
  writeFileSync(file, await sharp(Buffer.from(svg)).png().toBuffer());
  console.log(file);
}

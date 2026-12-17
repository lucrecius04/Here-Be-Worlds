// Písma webu ze souborů v balíčcích @fontsource (audit Fable X-8, 2026-12-17: dřív Google Fonts,
// každá návštěva posílala adresu čtenáře třetí straně). Skript složí src/styles/fonts.css:
// jen podmnožiny latin a latin-ext (čeština), jména rodin stejná jako dřív v tokens.css,
// soubory bere Vite přímo z node_modules a vydá je s webem. Spouští se ručně po změně písem:
//   node scripts/fonts-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCES = [
  ['@fontsource-variable/brygada-1918', ['wght.css', 'wght-italic.css'], 'Brygada 1918'],
  ['@fontsource-variable/source-serif-4', ['opsz.css', 'opsz-italic.css'], 'Source Serif 4'],
  ['@fontsource-variable/public-sans', ['wght.css'], 'Public Sans'],
  ['@fontsource/ibm-plex-mono', ['400.css', '500.css', '600.css'], 'IBM Plex Mono'],
  ['@fontsource/cinzel-decorative', ['400.css'], 'Cinzel Decorative'],
];
const KEEP = /-(latin|latin-ext)-/;

let out = `/* Vygenerováno skriptem scripts/fonts-css.mjs, ručně neupravovat. Písma z balíčků @fontsource,
   jen latinka a rozšířená latinka; rodiny se jmenují stejně jako v tokens.css. */\n`;
for (const [pkg, files, family] of SOURCES) {
  for (const file of files) {
    const css = readFileSync(new URL(`../node_modules/${pkg}/${file}`, import.meta.url), 'utf8');
    for (const block of css.split(/(?=\/\* )/)) {
      const name = block.match(/^\/\* (\S+) \*\//)?.[1];
      if (!name || !KEEP.test(name)) continue;
      out +=
        '\n' +
        block
          .trim()
          .replace(/font-family: '[^']+'/, `font-family: '${family}'`)
          // jen woff2 (umí ho každý dnešní prohlížeč), cesta pro Vite do node_modules
          .replace(/src: (.+);/, (_, src) => {
            const first = src.split(/,\s*url/)[0];
            return `src: ${first.replace(/url\(\.\/files\//, `url(../../node_modules/${pkg}/files/`)};`;
          }) +
        '\n';
    }
  }
}
writeFileSync(new URL('../src/styles/fonts.css', import.meta.url), out);
console.log('src/styles/fonts.css:', (out.match(/@font-face/g) ?? []).length, 'řezů');

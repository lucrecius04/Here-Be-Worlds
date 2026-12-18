// Texty v Markdownu se čtou vždy s konci řádků LF (audit Astra K-1, 2026-12-18). Na Windows je Git
// může převést na CRLF a regulární výrazy v knihovnách atlasu by pak tiše vynechaly část obsahu
// (poznámky esejí, hádanky, časové osy). Plugin načte každý import `*.md?raw` sám a \r\n převede na \n.
import { readFileSync } from 'node:fs';

export function lfRaw() {
  return {
    name: 'hbw-lf-raw',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?');
      if (!file.endsWith('.md') || !query || !query.split('&').includes('raw')) return null;
      const text = readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
      return `export default ${JSON.stringify(text)};`;
    },
  };
}

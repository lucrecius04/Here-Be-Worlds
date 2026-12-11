/**
 * Poetika světa jako obrázek (druhé kolo rozboru Poetiky, C5, 2026-12-11): karta 1200 × 630 (stažená ve dvojnásobném
 * rozlišení) na noci. Vlevo archetyp, jméno světa a velký podpis (šest půlkruhů od slova k hráči, tloušťka podle počtu
 * nástrojů), vpravo nástroje světa po kruzích, dole adresa listu poetiky. Skládá se jen z dat, jako karta srovnání.
 */
import { markSvg, SAIL_VIEWBOX } from './brand-mark';
import { downloadSvgAsPng, embeddedFonts } from './poster-export';

export type PoeticsCardData = {
  kicker: string;
  world: string;
  archetype: string;
  hue: string;
  counts: number[];
  own: number;
  groups: { ring: string; tools: { title: string; tech: string }[] }[];
  url: string;
};

const W = 1200;
const H = 630;
const NIGHT = '#0D1324';
const INK = '#ECE8E0';
const MUTED = '#8E97AD';
const GOLD = '#E5BE7E';
const DISPLAY = "'Brygada 1918', Georgia, serif";
const TEXT = "'Source Serif 4', Georgia, serif";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).replace(/[\s,;:–-]+$/, '')}…` : s);

export function poeticsCardSvg(data: PoeticsCardData): string {
  const parts: string[] = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${NIGHT}"/>`);
  parts.push(`<rect width="${W * 0.5}" height="${H}" fill="url(#side)"/>`);
  for (const [x, y, r] of [
    [548, 58, 1], [1118, 44, 1.2], [92, 560, 1], [1160, 300, 1], [870, 604, 1.1], [380, 120, 0.8], [520, 330, 0.9],
  ] as const)
    parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" fill-opacity="0.7"/>`);

  parts.push(`<svg x="56" y="40" width="44" height="44" viewBox="${SAIL_VIEWBOX}">${markSvg({ light: '#F4F1EA', glow: GOLD, shade: '#AEB3BE', gap: NIGHT })}</svg>`);
  parts.push(`<text x="110" y="70" font-family="${DISPLAY}" font-size="23" font-weight="700" fill="${INK}">Here <tspan font-style="italic" font-weight="500">Be</tspan> Worlds</text>`);
  parts.push(`<text x="${W - 56}" y="68" text-anchor="end" font-family="${TEXT}" font-style="italic" font-size="20" fill="${GOLD}">${esc(data.kicker)}</text>`);

  /* vlevo: archetyp, jméno a podpis */
  const left = 60;
  parts.push(`<text x="${left}" y="150" font-family="${TEXT}" font-style="italic" font-size="21" fill="${data.hue}">${esc(data.archetype)}</text>`);
  const size = data.world.length > 18 ? 50 : 62;
  parts.push(`<text x="${left}" y="${150 + size + 8}" font-family="${DISPLAY}" font-size="${size}" font-weight="600" fill="${INK}">${esc(cut(data.world, 26))}</text>`);
  const cx = 290;
  const cy = 520;
  data.counts.forEach((n, k) => {
    const r = 26 + k * 34;
    const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
    parts.push(
      n > 0
        ? `<path d="${d}" fill="none" stroke="${data.hue}" stroke-width="${Math.min(3 + n * 5, 17)}"/>`
        : `<path d="${d}" fill="none" stroke="${k >= data.own ? GOLD : MUTED}" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="2 5"/>`,
    );
  });
  parts.push(`<line x1="${cx - 220}" y1="${cy}" x2="${cx + 220}" y2="${cy}" stroke="${GOLD}" stroke-width="1.6"/>`);

  /* vpravo: nástroje po kruzích */
  const rx = 610;
  let y = 150;
  // když je kruhů a nástrojů hodně, řádky se přiblíží, aby se vše vešlo nad adresu
  const nTools = data.groups.reduce((n, g) => n + g.tools.length, 0);
  const need = data.groups.length * 40 + nTools * 58;
  const k = Math.min(1, 410 / Math.max(need, 1));
  for (const g of data.groups) {
    parts.push(`<text x="${rx}" y="${y}" font-family="${TEXT}" font-style="italic" font-size="18" fill="${GOLD}">${esc(g.ring)}</text>`);
    y += 34 * k;
    for (const tool of g.tools) {
      parts.push(`<text x="${rx}" y="${y.toFixed(1)}" font-family="${DISPLAY}" font-size="21" font-weight="600" fill="${INK}">${esc(cut(tool.title, 48))}</text>`);
      y += 23 * k;
      parts.push(`<text x="${rx}" y="${y.toFixed(1)}" font-family="${TEXT}" font-style="italic" font-size="16" fill="${MUTED}">${esc(tool.tech)}</text>`);
      y += 35 * k;
    }
    y += 6 * k;
  }

  parts.push(`<text x="${left}" y="${H - 34}" font-family="${MONO}" font-size="12" letter-spacing="0.6" fill="${MUTED}">${esc(cut(data.url, 90))}</text>`);
  const defs = `<radialGradient id="side" cx="0" cy="0.8" r="0.9"><stop offset="0" stop-color="${data.hue}" stop-opacity="0.26"/><stop offset="1" stop-color="${data.hue}" stop-opacity="0"/></radialGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${parts.join('')}</svg>`;
}

/** Stáhne kartu poetiky světa jako PNG (2× rozlišení). */
export async function downloadPoeticsCard(data: PoeticsCardData, filename: string): Promise<void> {
  let xml = poeticsCardSvg(data);
  const fonts = await embeddedFonts();
  if (fonts) xml = xml.replace('<defs>', `<defs><style>${fonts}</style>`);
  xml = xml.replace(`width="${W}" height="${H}"`, `width="${W * 2}" height="${H * 2}"`);
  await downloadSvgAsPng(xml, W * 2, H * 2, filename);
}

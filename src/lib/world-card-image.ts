/**
 * Karta světa jako obrázek (dávka F, bod 24, 2026-12-07): 1200 × 630, stažená ve dvojnásobném rozlišení.
 * Papír jako stránka světa: záložka archetypu s linkou v jeho barvě, vlevo název, kronika, jádro a pět
 * souřadnic (pruh se zvýrazněným dílkem jako na kartě), vpravo obrázek světa přes masku podle tuše a pod ním
 * příšera z Moře světů. Dole noční pruh se znakem, nápisem a adresou stránky. Na rozdíl od karty pro sdílení (jen název a archetyp) nese obsah.
 * Kresbu skládá z dat; obrázek a masku vkládá jako data URL (obrázek SVG cizí soubory nenačte).
 */
import { markSvg, SAIL_VIEWBOX } from './brand-mark';
import { downloadSvgAsPng, embeddedFonts } from './poster-export';

export type CardAxis = { left: string; right: string; value: number };
export type CardMonsterLine = { kicker: string; name: string; motif: string; glyph?: string };

export type WorldCardData = {
  tab: string;
  hue: string;
  title: string;
  chronicle: string;
  core: string;
  axesLabel: string;
  axes: CardAxis[];
  image?: { src: string; mask?: string; w: number; h: number };
  monster?: CardMonsterLine;
  url: string;
};

const W = 1200;
const H = 630;
const PAPER = '#F4F2EE';
const INK = '#17161A';
const MUTED = '#57534D';
const LINE = '#D6D1C8';
const BAR = '#DEDAD2';
const NIGHT = '#0D1324';
const GOLD = '#E5BE7E';
const NIGHT_INK = '#ECE8E0';
const NIGHT_MUTED = '#8E97AD';
const DISPLAY = "'Brygada 1918', Georgia, serif";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";
const SANS = "'Public Sans', system-ui, sans-serif";

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Zalomí text na řádky do `max` znaků (odhad šířky písma), nejvýš `lines` řádků, poslední případně se „…“. */
export function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let row = '';
  const words = text.split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i += 1) {
    const next = row ? `${row} ${words[i]}` : words[i];
    if (next.length <= max) {
      row = next;
      continue;
    }
    if (row) out.push(row);
    row = words[i];
    if (out.length === lines) break;
  }
  if (out.length < lines && row) out.push(row);
  const used = out.join(' ').split(/\s+/).length;
  if (used < words.length && out.length) {
    const last = out[out.length - 1];
    out[out.length - 1] = `${last.length > max - 1 ? last.slice(0, max - 2).trimEnd() : last}…`;
  }
  return out.slice(0, lines);
}

export function worldCardSvg(data: WorldCardData): string {
  const defs: string[] = [];
  const parts: string[] = [];
  parts.push(`<rect width="${W}" height="${H}" fill="${PAPER}"/>`);

  /* záložka archetypu a linka v jeho barvě přes celou šířku, jako hlavička stránky světa */
  const left = 64;
  const tabText = esc(data.tab.toUpperCase());
  const tabW = Math.min(560, 26 + data.tab.length * 8.3);
  parts.push(`<rect x="${left}" y="44" width="${tabW}" height="28" fill="${data.hue}"/>`);
  parts.push(
    `<text x="${left + 13}" y="63" font-family="${MONO}" font-size="12" font-weight="500" letter-spacing="1.2" fill="${PAPER}">${tabText}</text>`,
  );
  parts.push(`<rect x="${left}" y="72" width="${W - 2 * left}" height="3" fill="${data.hue}"/>`);

  /* vlevo: název, kronika, jádro */
  const titleSize = data.title.length > 22 ? 44 : data.title.length > 14 ? 54 : 64;
  let y = 108 + titleSize;
  parts.push(
    `<text x="${left}" y="${y}" font-family="${DISPLAY}" font-size="${titleSize}" font-weight="700" letter-spacing="-0.5" fill="${INK}">${esc(data.title)}</text>`,
  );
  y += 38;
  parts.push(`<text x="${left}" y="${y}" font-family="${DISPLAY}" font-size="23" font-style="italic" fill="${MUTED}">${esc(data.chronicle)}</text>`);
  y += 54;
  const coreLines = wrap(data.core, 40, 4);
  coreLines.forEach((line, i) => {
    parts.push(
      `<text x="${left}" y="${y + i * 33}" font-family="${DISPLAY}" font-size="25" font-style="italic" fill="${INK}">${esc(line)}</text>`,
    );
  });
  y += coreLines.length * 33 + 22;

  /* pět souřadnic: pól, ke kterému se svět kloní, tučně; zvýrazněný dílek v barvě archetypu */
  parts.push(
    `<text x="${left}" y="${y}" font-family="${MONO}" font-size="11.5" letter-spacing="2" fill="${MUTED}">${esc(data.axesLabel.toUpperCase())}</text>`,
  );
  y += 24;
  const cellX = left + 168;
  const cellW = 40;
  const gap = 5;
  for (const ax of data.axes) {
    const lean = ax.value < 3 ? 'left' : ax.value > 3 ? 'right' : null;
    parts.push(
      `<text x="${left}" y="${y + 4}" font-family="${SANS}" font-size="14" ${lean === 'left' ? `font-weight="600" fill="${INK}"` : `fill="${MUTED}"`}>${esc(ax.left)}</text>`,
    );
    for (let k = 1; k <= 5; k += 1) {
      parts.push(
        `<rect x="${cellX + (k - 1) * (cellW + gap)}" y="${y - 5}" width="${cellW}" height="9" fill="${k === ax.value ? data.hue : BAR}"/>`,
      );
    }
    parts.push(
      `<text x="${cellX + 5 * (cellW + gap) + 10}" y="${y + 4}" font-family="${SANS}" font-size="14" ${lean === 'right' ? `font-weight="600" fill="${INK}"` : `fill="${MUTED}"`}>${esc(ax.right)}</text>`,
    );
    y += 27;
  }

  /* vpravo: obrázek světa přes masku podle tuše, krémový papír kresby do bílé a přes papír (multiply) */
  const boxX = 676;
  const boxW = W - left - boxX;
  const boxY = 96;
  const boxH = data.monster ? 340 : 446;
  if (data.image) {
    const scale = Math.min(boxW / data.image.w, boxH / data.image.h);
    const iw = data.image.w * scale;
    const ih = data.image.h * scale;
    const ix = boxX + (boxW - iw) / 2;
    const iy = boxY + (boxH - ih) / 2;
    defs.push(
      `<filter id="tone" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0"/><feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0"/><feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0"/></feComponentTransfer><feColorMatrix type="saturate" values="0.85"/></filter>`,
    );
    if (data.image.mask) {
      defs.push(
        `<mask id="ink" maskUnits="userSpaceOnUse" x="${ix}" y="${iy}" width="${iw}" height="${ih}" style="mask-type:alpha"><image href="${data.image.mask}" x="${ix}" y="${iy}" width="${iw}" height="${ih}" preserveAspectRatio="none"/></mask>`,
      );
    }
    parts.push(
      `<image href="${data.image.src}" x="${ix}" y="${iy}" width="${iw}" height="${ih}" preserveAspectRatio="none" filter="url(#tone)"${data.image.mask ? ' mask="url(#ink)"' : ''} style="mix-blend-mode:multiply"/>`,
    );
  }

  /* pod obrázkem příšera z Moře světů */
  if (data.monster) {
    const my = boxY + boxH + 30;
    parts.push(`<line x1="${boxX}" y1="${my - 14}" x2="${W - left}" y2="${my - 14}" stroke="${LINE}" stroke-width="1"/>`);
    let tx = boxX;
    if (data.monster.glyph) {
      parts.push(`<svg x="${boxX}" y="${my}" width="54" height="54" viewBox="-22 -22 44 44">${data.monster.glyph}</svg>`);
      tx = boxX + 70;
    }
    parts.push(
      `<text x="${tx}" y="${my + 12}" font-family="${MONO}" font-size="11" letter-spacing="1.8" fill="${MUTED}">${esc(data.monster.kicker.toUpperCase())}</text>`,
    );
    parts.push(
      `<text x="${tx}" y="${my + 36}" font-family="${DISPLAY}" font-size="20" font-weight="600" fill="${INK}">${esc(data.monster.name)}</text>`,
    );
    wrap(data.monster.motif, 46, 2).forEach((line, i) => {
      parts.push(`<text x="${tx}" y="${my + 58 + i * 18}" font-family="${SANS}" font-size="13.5" fill="${MUTED}">${esc(line)}</text>`);
    });
  }

  /* dole noční pruh jako patička webu: znak a nápis vlevo, adresa stránky vpravo */
  const footH = 58;
  parts.push(`<rect x="0" y="${H - footH}" width="${W}" height="${footH}" fill="${NIGHT}"/>`);
  parts.push(
    `<svg x="${left - 4}" y="${H - footH + 11}" width="36" height="36" viewBox="${SAIL_VIEWBOX}">${markSvg({ light: '#F4F1EA', glow: GOLD, shade: '#AEB3BE', gap: NIGHT })}</svg>`,
  );
  parts.push(
    `<text x="${left + 42}" y="${H - footH / 2 + 7}" font-family="${DISPLAY}" font-size="20" font-weight="700" fill="${NIGHT_INK}">Here <tspan font-style="italic" font-weight="500">Be</tspan> Worlds</text>`,
  );
  parts.push(
    `<text x="${W - left}" y="${H - footH / 2 + 4}" text-anchor="end" font-family="${MONO}" font-size="12" letter-spacing="0.6" fill="${NIGHT_MUTED}">${esc(data.url)}</text>`,
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs.join('')}</defs>${parts.join('')}</svg>`;
}

/** Soubor jako data URL (obrázek SVG cizí soubory nenačte). */
async function dataUrl(src: string): Promise<string> {
  const blob = await (await fetch(src)).blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

/** Rozměry obrázku v pixelech. */
async function sizeOf(src: string): Promise<{ w: number; h: number }> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return { w: img.naturalWidth, h: img.naturalHeight };
}

/** Stáhne kartu světa jako PNG (2× rozlišení); obrázek a masku si sama načte. */
export async function downloadWorldCard(
  data: Omit<WorldCardData, 'image'> & { image?: { src: string; mask?: string } },
  filename: string,
): Promise<void> {
  let image: WorldCardData['image'];
  if (data.image) {
    try {
      const [src, mask] = await Promise.all([dataUrl(data.image.src), data.image.mask ? dataUrl(data.image.mask) : undefined]);
      image = { src, mask, ...(await sizeOf(src)) };
    } catch {
      image = undefined; // bez obrázku je karta pořád celá
    }
  }
  let xml = worldCardSvg({ ...data, image });
  const fonts = await embeddedFonts();
  if (fonts) xml = xml.replace('<defs>', `<defs><style>${fonts}</style>`);
  xml = xml.replace(`width="${W}" height="${H}"`, `width="${W * 2}" height="${H * 2}"`);
  await downloadSvgAsPng(xml, W * 2, H * 2, filename);
}

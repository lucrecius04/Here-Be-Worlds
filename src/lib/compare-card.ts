/**
 * Srovnání jako obrázek (2026-12-04, dávka C): karta 1200 × 630 (stažená ve dvojnásobném rozlišení) na noci
 * jako pás verdiktu. Vlevo jména, znak příbuznosti, stupeň a věta „Podobou …, povahou …“, vpravo u dvou světů
 * šest vláken po trojicích Podoba a Povaha, u tří světů tři dvojice se znakem a stupněm. Dole adresa srovnání.
 * Kresbu skládá čistě z dat (žádné kopírování stránky), barvy jsou barvy noci z tokens.css a barvy srovnání.
 */
import { markSvg, SAIL_VIEWBOX } from './brand-mark';
import { downloadSvgAsPng, embeddedFonts } from './poster-export';

export type CardStrength = 'Strong' | 'Marked' | 'Partial' | 'Faint' | 'None';
export type CardWorld = { name: string; hue: string };
export type CardPillar = { label: string; strength: CardStrength; strengthWord: string; evidence: string; muted?: boolean };
export type CardHalf = { label: string; level: number; levelWord: string; pillars: CardPillar[] };
export type CardPair = { a: CardWorld; b: CardWorld; level: number; levelWord: string; gap: number; active?: boolean };

export type CompareCardData = {
  kicker: string;
  worlds: CardWorld[];
  /** dvojice, ke které patří velký verdikt vlevo (u tří světů vybraná dvojice) */
  pair: CardPair;
  reading: string;
  halves?: CardHalf[];
  pairs?: CardPair[];
  pairsTitle?: string;
  /** u tří světů štítek nad jmény vybrané dvojice */
  pairLabel?: string;
  url: string;
};

const W = 1200;
const H = 630;
const NIGHT = '#0D1324';
const INK = '#ECE8E0';
const MUTED = '#8E97AD';
const SOFT = '#C9CEDA';
const LINE = '#2A3452';
const GOLD = '#E5BE7E';
const DISPLAY = "'Brygada 1918', Georgia, serif";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";
const SANS = "'Public Sans', system-ui, sans-serif";

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Pětidílný pruh stupně jako na webu. */
function ticks(x: number, y: number, level: number, w = 22, gap = 5, h = 4): string {
  let out = '';
  for (let i = 0; i < 5; i += 1) {
    out += `<rect x="${x + i * (w + gap)}" y="${y}" width="${w}" height="${h}" fill="${i < level ? INK : LINE}"/>`;
  }
  return out;
}

/** Dva kruhy v barvách světů, překryv podle stupně (vzdálenost středů v poloměrech). */
function emblem(cx: number, cy: number, r: number, pair: CardPair): string {
  const d = (pair.gap * r) / 2;
  const circle = (x: number, hue: string) =>
    `<circle cx="${x}" cy="${cy}" r="${r}" fill="${hue}" fill-opacity="0.32" stroke="${hue}" stroke-width="${Math.max(1.5, r / 22)}"/>`;
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="url(#glow)"/>` + circle(cx - d, pair.a.hue) + circle(cx + d, pair.b.hue)
  );
}

/** Vlákno pilíře: tvar podle síly, barva z jednoho světa do druhého. */
function thread(x1: number, x2: number, y: number, s: CardStrength, id: string): string {
  const dot = (x: number, hue: string) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${hue}"/>`;
  let line = '';
  const stroke = `stroke="url(#${id})"`;
  if (s === 'None') {
    line = `<line x1="${x1}" y1="${y}" x2="${x1 + 26}" y2="${y}" ${stroke} stroke-width="2"/><line x1="${x2 - 26}" y1="${y}" x2="${x2}" y2="${y}" ${stroke} stroke-width="2"/>`;
  } else {
    const style =
      s === 'Strong'
        ? 'stroke-width="4.5"'
        : s === 'Marked'
          ? 'stroke-width="2.2"'
          : s === 'Partial'
            ? 'stroke-width="2.2" stroke-dasharray="9 7"'
            : 'stroke-width="2.6" stroke-dasharray="0.1 7" stroke-linecap="round"';
    line = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" ${stroke} ${style}/>`;
  }
  return line + dot(x1, 'var(--a)') + dot(x2, 'var(--b)');
}

export function compareCardSvg(data: CompareCardData): string {
  const { pair } = data;
  const defs: string[] = [
    `<radialGradient id="glow"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.10"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="sideA" cx="0" cy="0.5" r="0.9"><stop offset="0" stop-color="${pair.a.hue}" stop-opacity="0.30"/><stop offset="1" stop-color="${pair.a.hue}" stop-opacity="0"/></radialGradient>`,
    `<radialGradient id="sideB" cx="1" cy="0.5" r="0.9"><stop offset="0" stop-color="${pair.b.hue}" stop-opacity="0.26"/><stop offset="1" stop-color="${pair.b.hue}" stop-opacity="0"/></radialGradient>`,
  ];
  const parts: string[] = [];

  /* podklad: noc, z boků barvy obou světů, pár hvězd */
  parts.push(`<rect width="${W}" height="${H}" fill="${NIGHT}"/>`);
  parts.push(`<rect width="${W * 0.55}" height="${H}" fill="url(#sideA)"/>`);
  parts.push(`<rect x="${W * 0.45}" width="${W * 0.55}" height="${H}" fill="url(#sideB)"/>`);
  const stars: Array<[number, number, number]> = [
    [312, 92, 1.3], [548, 58, 1], [604, 214, 1.2], [92, 560, 1], [1118, 44, 1.2],
    [1160, 300, 1], [870, 604, 1.1], [1010, 92, 0.9], [380, 270, 0.8], [56, 300, 1],
  ];
  for (const [x, y, r] of stars) parts.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" fill-opacity="0.75"/>`);

  /* hlavička: znak, nápis, štítek */
  parts.push(
    `<svg x="56" y="40" width="44" height="44" viewBox="${SAIL_VIEWBOX}">${markSvg({ light: '#F4F1EA', glow: GOLD, shade: '#AEB3BE', gap: NIGHT })}</svg>`,
  );
  parts.push(
    `<text x="110" y="70" font-family="${DISPLAY}" font-size="23" font-weight="700" fill="${INK}">Here <tspan font-weight="400">Be</tspan> Worlds</text>`,
  );
  parts.push(
    `<text x="${W - 56}" y="68" text-anchor="end" font-family="${MONO}" font-size="13" letter-spacing="2.4" fill="${GOLD}">${esc(data.kicker.toUpperCase())}</text>`,
  );

  /* vlevo: jména dvojice, ke které patří verdikt pod nimi. U tří světů jen vybraná dvojice, všechny tři
     světy nesou dvojice vpravo (audit Astra C-101: velké „Sourozenci“ pod jmény všech tří vypadalo jako
     verdikt pro celou trojici). */
  const left = 60;
  const three = data.worlds.length > 2;
  let y = 150;
  if (three) {
    parts.push(
      `<text x="${left}" y="${y - 30}" font-family="${MONO}" font-size="12.5" font-weight="500" letter-spacing="2.4" fill="${GOLD}">${esc((data.pairLabel ?? '').toUpperCase())}</text>`,
    );
    y += 8;
  }
  for (const w of three ? [pair.a, pair.b] : data.worlds) {
    parts.push(`<rect x="${left}" y="${y - 15}" width="14" height="14" fill="${w.hue}"/>`);
    parts.push(
      `<text x="${left + 26}" y="${y}" font-family="${DISPLAY}" font-size="32" font-weight="600" fill="${INK}">${esc(cut(w.name, 26))}</text>`,
    );
    y += 46;
  }

  /* znak příbuznosti, stupeň, pruh a věta */
  const emY = 330;
  const emR = 58;
  parts.push(emblem(left + 80, emY, emR, pair));
  const gy = emY + 128;
  parts.push(
    `<text x="${left}" y="${gy}" font-family="${DISPLAY}" font-size="${pair.levelWord.length > 14 ? 50 : 60}" font-weight="700" fill="${INK}">${esc(pair.levelWord)}</text>`,
  );
  parts.push(ticks(left, gy + 20, pair.level, 30, 7, 5));
  parts.push(
    `<text x="${left}" y="${gy + 66}" font-family="${DISPLAY}" font-size="21" font-style="italic" fill="${SOFT}">${esc(cut(data.reading, 48))}</text>`,
  );

  /* vpravo: dělicí linka */
  const rx = 650;
  parts.push(`<line x1="${rx - 34}" y1="118" x2="${rx - 34}" y2="${H - 70}" stroke="${LINE}" stroke-width="1"/>`);

  if (data.halves) {
    /* dva světy: šest vláken po trojicích */
    let ty = 132;
    data.halves.forEach((half) => {
      parts.push(`<line x1="${rx}" y1="${ty - 18}" x2="${W - 56}" y2="${ty - 18}" stroke="${INK}" stroke-opacity="0.7" stroke-width="1.5"/>`);
      parts.push(
        `<text x="${rx}" y="${ty + 4}" font-family="${MONO}" font-size="12.5" font-weight="500" letter-spacing="2.4" fill="${GOLD}">${esc(half.label.toUpperCase())}</text>`,
      );
      parts.push(ticks(rx + 118, ty - 4, half.level, 16, 4, 3.5));
      parts.push(`<text x="${rx + 228}" y="${ty + 4}" font-family="${SANS}" font-size="14" fill="${SOFT}">${esc(half.levelWord)}</text>`);
      ty += 40;
      half.pillars.forEach((p, k) => {
        const id = `t${ty}${k}`;
        defs.push(
          `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${rx + 190}" y1="0" x2="${W - 60}" y2="0"><stop offset="0" stop-color="${pair.a.hue}"/><stop offset="1" stop-color="${pair.b.hue}"/></linearGradient>`,
        );
        parts.push(
          `<text x="${rx}" y="${ty}" font-family="${MONO}" font-size="11" letter-spacing="1.4" fill="${MUTED}">${esc(cut(p.label.toUpperCase(), 22))}</text>`,
        );
        parts.push(`<text x="${rx}" y="${ty + 19}" font-family="${SANS}" font-size="14" fill="${INK}">${esc(p.strengthWord)}</text>`);
        parts.push(
          thread(rx + 190, W - 60, ty + 2, p.strength, id)
            .replace(/var\(--a\)/g, pair.a.hue)
            .replace(/var\(--b\)/g, pair.b.hue),
        );
        if (p.evidence) {
          parts.push(
            `<text x="${(rx + 190 + W - 60) / 2}" y="${ty + 26}" text-anchor="middle" font-family="${DISPLAY}" font-size="15" ${p.muted ? `font-style="italic" fill="${MUTED}"` : `fill="${SOFT}"`}>${esc(cut(p.evidence, 40))}</text>`,
          );
        }
        ty += 54;
      });
      ty += 26;
    });
  } else if (data.pairs) {
    /* tři světy: tři dvojice */
    let ty = 132;
    if (data.pairsTitle) {
      parts.push(
        `<text x="${rx}" y="${ty}" font-family="${MONO}" font-size="12.5" font-weight="500" letter-spacing="2.4" fill="${GOLD}">${esc(data.pairsTitle.toUpperCase())}</text>`,
      );
      ty += 40;
    }
    data.pairs.forEach((p) => {
      parts.push(`<line x1="${rx}" y1="${ty - 8}" x2="${W - 56}" y2="${ty - 8}" stroke="${LINE}" stroke-width="1"/>`);
      /* dvojice, jejíž verdikt stojí vlevo: zlatá ryska jako vybraná volba na stránce */
      if (p.active) parts.push(`<rect x="${rx - 14}" y="${ty + 14}" width="3" height="72" fill="${GOLD}"/>`);
      parts.push(emblem(rx + 40, ty + 50, 24, p));
      parts.push(`<rect x="${rx + 100}" y="${ty + 22}" width="10" height="10" fill="${p.a.hue}"/>`);
      parts.push(
        `<text x="${rx + 118}" y="${ty + 32}" font-family="${SANS}" font-size="16" fill="${INK}">${esc(cut(p.a.name, 20))}</text>`,
      );
      parts.push(`<rect x="${rx + 100}" y="${ty + 46}" width="10" height="10" fill="${p.b.hue}"/>`);
      parts.push(
        `<text x="${rx + 118}" y="${ty + 56}" font-family="${SANS}" font-size="16" fill="${INK}">${esc(cut(p.b.name, 20))}</text>`,
      );
      parts.push(
        `<text x="${W - 60}" y="${ty + 46}" text-anchor="end" font-family="${DISPLAY}" font-size="26" font-weight="700" fill="${INK}">${esc(p.levelWord)}</text>`,
      );
      parts.push(ticks(W - 60 - 5 * 18 + 4, ty + 60, p.level, 14, 4, 3));
      ty += 112;
    });
  }

  /* dole adresa srovnání */
  parts.push(`<text x="${left}" y="${H - 34}" font-family="${MONO}" font-size="12" letter-spacing="0.6" fill="${MUTED}">${esc(cut(data.url, 90))}</text>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${defs.join('')}</defs>${parts.join('')}</svg>`;
}

/** Stáhne kartu srovnání jako PNG (2× rozlišení). */
export async function downloadCompareCard(data: CompareCardData, filename: string): Promise<void> {
  let xml = compareCardSvg(data);
  const fonts = await embeddedFonts();
  if (fonts) xml = xml.replace('<defs>', `<defs><style>${fonts}</style>`);
  xml = xml.replace(`width="${W}" height="${H}"`, `width="${W * 2}" height="${H * 2}"`);
  await downloadSvgAsPng(xml, W * 2, H * 2, filename);
}

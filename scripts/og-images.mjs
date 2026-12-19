#!/usr/bin/env node
/**
 * Karty pro sdílení (Open Graph, 1200 × 630):
 *   public/og/site.jpg            obecná karta webu (noční modř, obloha, znak)
 *   public/og/worlds/<id>.jpg     karta každého publikovaného světa (papír, barva archetypu)
 *   public/og/compare.jpg         karta stránky Srovnání (noční, stupnice s kosočtverci v barvách srovnání)
 *   public/og/more-svetu.jpg      karta Moře světů (noční, výřez skutečné mapy ostrovů se zlatou plavbou)
 *   public/og/ostrovy/<id>.jpg    karta ostrova každého světa (noční, výřez Moře kolem ostrova, nejbližší příbuzní)
 *   public/og/archetypy/<id>.jpg  karta archetypu (noční, název a teze, kraj na Moři světů)
 *   public/og/poetika.jpg         karta Poetiky světů (noční, půlkruh šesti kruhů s nástroji v barvách archetypů)
 *   public/og/putovani.jpg        karta rejstříku putování (papír, čtyři kresby jako tabule atlasu)
 *   public/og/temata.jpg          rejstřík témat (papír, trojúhelník, kde se témata potkávají)
 *   public/og/temata/<slug>.jpg   karta každého tématu (noc, ostrovy světů s tématem a zlatý proud)
 *   public/og/hlubina-casu.jpg, galerie-triad.jpg, mapa-souradnic.jpg, vysvetlivky.jpg,
 *   anatomie-herniho-lore.jpg, kontakt.jpg   karty pohledů a stránek (2026-12-19, `npm run og -- <jméno>`)
 *   public/og/putovani/<slug>.jpg karta každého putování: kresba (když je v READY), název, otázka eseje
 *                                 a trasa světů jako na titulní straně; bez kresby čistě typografická
 *
 * Spuštění: `npm run og` (po přidání nebo úpravě světa). Jen vybrané karty:
 * `npm run og -- o-atlasu` (stránka O atlasu, public/og/o-atlasu.jpg), `npm run og -- teoreticke-zazemi` (public/og/teoreticke-zazemi.jpg), `npm run og -- archetypy-index` (rozcestník Archetypy světů, public/og/archetypy.jpg), `npm run og -- compare`, `npm run og -- more`, `npm run og -- ostrovy` (karty všech ostrovů), `npm run og -- archetypy`, `npm run og -- site`, `npm run og -- <id světa>`,
 * `npm run og -- poetika`, `npm run og -- putovani` (rejstřík a všechna putování) nebo `npm run og -- <slug putování>`.
 * Po přidání obrázku k putování spusť `npm run og -- <slug putování> putovani`.
 * Potřebuje Playwright s Chromiem: `npx playwright install chromium` (jednou).
 * Písma bere z Google Fonts; bez sítě lze podstrčit vlastní CSS přes HBW_OG_FONT_CSS
 * (soubor s @font-face, url() jako cesty k souborům na disku). Vlastní Chromium: HBW_OG_CHROMIUM=<cesta>.
 * Běží přes tsx (`npm run og`), protože čte putování z src/lib/trails.ts a src/lib/trail-images.ts.
 */
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Chybí Playwright. Nainstaluj: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const { TRAILS, TRAIL_SLUGS } = await import('../src/lib/trails.ts');
const { READY } = await import('../src/lib/trail-images.ts');
const { markSvg, SAIL_VIEWBOX } = await import('../src/lib/brand-mark.ts');
const seaLib = await import('../src/lib/sea-chart.ts');
const { windingPath } = await import('../src/lib/sky.ts');
const { kinWorlds, kinCharted } = await import('../src/lib/kin-worlds.ts');
const { kinshipRanking } = await import('../src/lib/compare.ts');
const worlds = JSON.parse(readFileSync(join(root, 'data/worlds.json'), 'utf8')).worlds.filter((w) => !w.draft);
const chapters = JSON.parse(readFileSync(join(root, 'data/meta/chapters.json'), 'utf8')).chapters;
const cs = (v) => (v ? v.cs || v.en || '' : '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fontHead() {
  const custom = process.env.HBW_OG_FONT_CSS;
  if (custom && existsSync(custom)) {
    const css = readFileSync(custom, 'utf8').replace(/url\(([^)]+)\)/g, (_, p) => {
      const file = p.replace(/['"]/g, '');
      return `url(data:font/woff2;base64,${readFileSync(file).toString('base64')})`;
    });
    return `<style>${css}</style>`;
  }
  return '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Brygada+1918:ital,wght@0,400..700;1,400..700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;1,8..60,400&family=IBM+Plex+Mono:wght@400;500;600&display=block">';
}

/** Znak (podoba O2, src/lib/brand-mark.ts): loď s brkem v kruhu otevřeném dole, mezery v barvě noci. */
const mark = (light, glow, shade, size) => {
  const side = Math.round(size * 1.45);
  return `<svg width="${side}" height="${side}" viewBox="${SAIL_VIEWBOX}">${markSvg({ light, glow, shade, gap: '#0D1324' })}</svg>`;
};

/** Znak v nočním čtverci (jako ikona webu); na papírové kartě nese vlna barvu archetypu. */
const badge = (glow, size) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0D1324"/><g transform="translate(8.5 11) scale(2.92)">${markSvg({ light: '#F4F1EA', glow, shade: '#AEB3BE', gap: '#0D1324', ring: 1 })}</g></svg>`;

const BASE_CSS = `
*{box-sizing:border-box}body{margin:0;font-variation-settings:'SOFT' 0,'WONK' 0}
.card{position:relative;width:1200px;height:630px;overflow:hidden}
.word{font-family:'Brygada 1918',Georgia,serif;font-weight:700;letter-spacing:-0.015em}
.word em{font-style:normal;font-weight:400}
/* Vlastní hlas (2026-12-08): popisky kurzívou textového písma jako na webu, ne mono verzálky */
.mono{font-family:'Source Serif 4',Georgia,serif;font-style:italic;font-weight:400;letter-spacing:0}
`;

function siteHtml() {
  // od 2026-12-09 Moře světů místo oblohy (jeden jazyk webu: svět je ostrov), celé moře vpravo
  const sky = seaBackdrop({ fit: 'all', names: false, box: { x: 630, y: 26, w: 560, h: 480 } });
  const count = worlds.length;
  const word = count === 1 ? 'svět' : count >= 2 && count <= 4 ? 'světy' : 'světů';
  return `<div class="card" style="background:#0D1324;color:#ECE8E0">${sky}
<div style="position:absolute;left:80px;top:84px;width:640px">
<div style="display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 56)}<span class="word" style="font-size:44px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<h1 style="margin:50px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:72px;line-height:.98;letter-spacing:-.025em;color:#F4F1EA">Tajemství světů, které nikdy neexistovaly</h1>
<p style="margin:26px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:24px;line-height:1.45;color:#C9CEDA;max-width:520px">Průvodce herním lore od temné fantasy přes vesmírné opery po rozpadlé dystopie.</p>
</div>
<div style="position:absolute;left:80px;right:80px;bottom:44px">
<div style="height:9px;border-right:1px solid #3A4562;background-image:linear-gradient(to right,#3A4562 1px,transparent 1px),linear-gradient(to right,#26304A 1px,transparent 1px);background-size:10% 9px,2% 4px;background-position:0 100%,0 100%;background-repeat:repeat-x"></div>
<p class="mono" style="margin:0;padding-top:12px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>${count} ${word}</span><span>Kroniky, faktografie a anatomie vyprávění</span></p>
</div></div>`;
}

/** O atlasu (2026-12-14): noc, vlevo nadpis a otázka stránky, vpravo velký znak lodi, která pluje do minulosti. */
function aboutHtml() {
  const count = worlds.length;
  const word = count === 1 ? 'svět' : count >= 2 && count <= 4 ? 'světy' : 'světů';
  return `<div class="card" style="background:#0D1324;color:#ECE8E0">
<div style="position:absolute;right:96px;top:92px;opacity:.96">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 270)}</div>
<div style="position:absolute;left:80px;top:84px;width:640px">
<div style="display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 40)}<span class="word" style="font-size:32px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<h1 style="margin:56px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:96px;line-height:.95;letter-spacing:-.025em;color:#F4F1EA">O atlasu</h1>
<p style="margin:24px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:32px;line-height:1.3;color:#C9CEDA;max-width:560px">Proč mapujeme místa, která neexistují</p>
<p class="mono" style="margin:28px 0 0;font-size:24px;line-height:1.4;color:#E5BE7E;max-width:560px">Kde staré mapy psaly zde jsou draci, píšeme zde jsou světy.</p>
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>${count} ${word}, kroniky a putování</span><span>Atlas herních světů</span></p>
</div>`;
}

/** Teoretické zázemí (2026-12-14): papír, vlevo nadpis a otázka stránky, vpravo tabule devíti oblastí. */
function theoryHtml() {
  const src = JSON.parse(readFileSync(join(root, 'data/meta/sources.json'), 'utf8'));
  const areas = Object.keys(src.areas);
  const n = Object.keys(src.entries).length;
  const cells = areas
    .map((a) => `<div style="padding:14px 16px 16px;background:#F4F2EE;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:23px;line-height:1.15;color:#17161A">${esc(a)}</div>`)
    .join('');
  return `<div class="card" style="background:#F4F2EE;color:#17161A;padding:56px 80px 48px;display:flex;flex-direction:column">
<div style="display:flex;align-items:center;gap:14px">${badge('#E5BE7E', 46)}<span class="word" style="font-size:26px">Here <em>Be</em> Worlds</span></div>
<div style="display:flex;gap:56px;margin-top:56px;align-items:flex-start">
<div style="flex:1">
<p style="margin:0;font-family:'Source Serif 4',Georgia,serif;font-style:italic;font-size:24px;color:#57534D">Prameny atlasu</p>
<h1 style="margin:10px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.02em">Teoretické zázemí</h1>
<p style="margin:22px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:28px;line-height:1.35;color:#3C3A36">Na jakých knihách a myšlenkách stojí metoda atlasu.</p>
</div>
<div style="width:470px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:#D6D1C8;border-top:4px solid #17161A">${cells}</div>
</div>
<p class="mono" style="margin:auto 0 0;padding-top:14px;border-top:1px solid #D6D1C8;display:flex;justify-content:space-between;font-size:19px;color:#57534D"><span>${n} hesel v devíti oblastech</span><span>Atlas herních světů</span></p>
</div>`;
}

function worldHtml(w) {
  const ci = chapters.findIndex((c) => c.id === w.chapterId);
  const ch = chapters[ci];
  const hue = ch?.accent?.light ?? '#2B44C9';
  const genre = cs(w.metadata.genreProfile);
  const sub = cs(w.metadata.genreProfile.sub);
  return `<div class="card" style="background:#F4F2EE;color:#17161A;padding:56px 80px 48px;display:flex;flex-direction:column">
<div style="display:flex;justify-content:space-between;align-items:center">
<span style="display:flex;align-items:center;gap:14px">${badge(ch?.accent?.dark ?? '#E5BE7E', 46)}<span class="word" style="font-size:26px">Here <em>Be</em> Worlds</span></span>
<span class="mono" style="font-size:20px;color:#57534D">${esc(cs(ch?.title))}</span>
</div>
<div style="margin-top:58px">
<span class="mono" style="display:inline-block;max-width:100%;padding:7px 14px 6px;border-radius:3px 3px 0 0;background:${hue};color:#F4F2EE;font-size:20px;font-weight:400">${esc(genre)}${sub ? ` · ${esc(sub)}` : ''}</span>
<div style="border-top:5px solid ${hue};padding-top:24px">
<h1 id="t" style="margin:0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:104px;line-height:.95;letter-spacing:-.025em;white-space:nowrap">${esc(cs(w.gameTitle))}</h1>
<p id="c" style="margin:22px 0 0;max-width:960px;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:30px;line-height:1.3">${esc(cs(w.core))}</p>
</div></div>
<p class="mono" style="margin:auto 0 0;padding-top:14px;border-top:1px solid #D6D1C8;display:flex;justify-content:space-between;font-size:19px;color:#57534D"><span>Kronika, Faktografie a Anatomie vyprávění</span><span>Atlas herních světů</span></p>
</div>`;
}

/** Barvy srovnání (stejné jako SLOT_COLORS v src/lib/compare.ts). */
const SLOT = ['#1A9389', '#B74A9D', '#5F9205'];

function compareHtml() {
  // pět stupnic jako na stránce srovnání: tři světy, mezi krajními pás rozpětí
  const rows = [
    [4, 4, 5],
    [5, 5, 4],
    [4, 5, 4],
    [2, 4, 5],
    [5, 4, 3],
  ];
  const W = 420;
  const x = (v) => 14 + ((v - 1) / 4) * (W - 40);
  const tracks = rows
    .map((vals, r) => {
      const y = 40 + r * 64;
      const ticks = [1, 2, 3, 4, 5].map((t) => `<line x1="${x(t)}" y1="${y - 6}" x2="${x(t)}" y2="${y + 6}" stroke="#3A4562" stroke-width="1.5"/>`).join('');
      const lo = Math.min(...vals);
      const hi = Math.max(...vals);
      const span = hi > lo ? `<line x1="${x(lo)}" y1="${y}" x2="${x(hi)}" y2="${y}" stroke="#ECE8E0" stroke-opacity=".28" stroke-width="5"/>` : '';
      const marks = vals
        .map((v, i) => {
          const same = vals.filter((o) => o === v).length;
          const order = vals.slice(0, i).filter((o) => o === v).length;
          const cx = x(v) + (order - (same - 1) / 2) * 15;
          return `<rect x="${cx - 8}" y="${y - 8}" width="16" height="16" fill="${SLOT[i]}" stroke="#0D1324" stroke-width="3" transform="rotate(45 ${cx} ${y})"/>`;
        })
        .join('');
      return `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#26304A" stroke-width="1.5"/>${ticks}${span}${marks}`;
    })
    .join('');
  const columns = SLOT.map(
    (c, i) =>
      `<div style="flex:1;height:118px;padding:20px 16px 0;border-top:5px solid ${c};background:color-mix(in srgb, ${c} 24%, #0D1324)${i ? ';border-left:1px solid #1C2540' : ''}"><div style="width:${[72, 58, 66][i]}%;height:12px;background:#ECE8E0;opacity:.85"></div><div style="width:88%;height:5px;margin-top:16px;background:#ECE8E0;opacity:.28"></div><div style="width:${[64, 76, 52][i]}%;height:5px;margin-top:8px;background:#ECE8E0;opacity:.28"></div></div>`,
  ).join('');
  return `<div class="card" style="background:#0D1324;color:#ECE8E0">
<div style="position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 46)}<span class="word" style="font-size:34px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<div style="position:absolute;left:80px;top:170px;width:560px">
<h1 style="margin:0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:92px;line-height:.95;letter-spacing:-.025em;color:#F4F1EA">Srovnání světů</h1>
<p style="margin:26px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:27px;line-height:1.4;color:#C9CEDA">Jak blízko mají k sobě světy, které o sobě nikdy neslyšely.</p>
</div>
<div style="position:absolute;right:80px;top:64px;width:${W}px">
<div style="display:flex">${columns}</div>
<svg width="${W}" height="330" viewBox="0 0 ${W} 330" style="display:block;margin-top:14px">${tracks}</svg>
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>Příbuznost, pět souřadnic, témata a charakter</span><span>Atlas herních světů</span></p>
</div>`;
}

/* --- Moře světů ------------------------------------------------------------ */

/**
 * Výřez skutečné mapy ostrovů (stejné polohy, tvary a linky hloubky jako na /more-svetu/) s plavbou po putování
 * Na mrtvole boha, ve vlastním nočním podání: země tónovaná barvou archetypu, linky hloubky, zlatá tečkovaná trasa.
 */
/**
 * Výřez Moře světů jako pozadí noční karty (Moře světů, titulní karta webu): ostrovy s linkami hloubky, zlatá plavba
 * po putování Na mrtvole boha a loxodromy z růžice; vlevo se ztrácí do noci, aby se vešel text.
 * `fit: 'route'` vepíše trasu plavby, `fit: 'all'` celé moře; `names` popíše ostrovy na trase.
 */
function seaBackdrop({ fit = 'route', names: showNames = true, box = { x: 610, y: 36, w: 560, h: 472 } } = {}) {
  const chart = JSON.parse(readFileSync(join(root, 'data/meta/sea-chart.json'), 'utf8'));
  const pos = chart.worlds;
  const kin = new Map(kinWorlds.map((w) => [w.id, w]));
  const isl = worlds
    .filter((w) => pos[w.id])
    .map((w) => {
      const [x, y] = pos[w.id];
      const scope = w.metadata.spatialScope.en;
      return { id: w.id, x, y, r: seaLib.islandRadius(scope), arch: seaLib.isArchipelago(scope), chapterId: w.chapterId, title: cs(w.gameTitle), depth: seaLib.depthLines(kin.get(w.id)?.kin?.memory ?? null), myth: Boolean(kin.get(w.id)?.kin?.myth) };
    });
  const trail = TRAILS.find((t) => t.id === 'god-corpse') ?? TRAILS[0];
  const members = trail.members.filter((id) => pos[id]);
  const stops = windingPath(members.map((id) => pos[id])).map((k) => members[k]);
  const voyage = { id: trail.id, stops };
  const plan = seaLib.harbourPlan(isl, [voyage]);
  const legs = seaLib.voyageLegs(voyage, isl, plan);
  const shapes = new Map(isl.map((i) => [i.id, seaLib.islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth, harbours: (plan[i.id] ?? []).map((h) => h.angle) })]));
  // výřez: trasa plavby s okrajem, vepsaná do pravé části karty
  const pts = fit === 'all' ? isl.map((i) => [i.x, i.y]) : stops.map((id) => pos[id]);
  const pad = fit === 'all' ? 60 : 46;
  const x0 = Math.min(...pts.map((p) => p[0])) - pad;
  const x1 = Math.max(...pts.map((p) => p[0])) + pad;
  const y0 = Math.min(...pts.map((p) => p[1])) - pad;
  const y1 = Math.max(...pts.map((p) => p[1])) + pad;
  // trasa se vepíše do obdélníku vpravo nad patkou karty (od x 610 do 1170, od y 36 do 508); mapa jde přes celou kartu
  const BOX = box;
  const PW = 1200;
  const PH = 630;
  const k = Math.min(BOX.w / (x1 - x0), BOX.h / (y1 - y0));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const left = cx - (BOX.x + BOX.w / 2) / k;
  const top = cy - (BOX.y + BOX.h / 2) / k;
  const vb = `${left.toFixed(1)} ${top.toFixed(1)} ${(PW / k).toFixed(1)} ${(PH / k).toFixed(1)}`;
  const u = 1 / k; // jednotek mapy na pixel karty
  const NIGHT = '#0D1324';
  const hue = (id) => chapters.find((c) => c.id === id)?.accent?.dark ?? '#9DB0FF';
  const onRoute = new Set(stops);
  const seas = [...isl]
    .sort((a, b) => b.depth - a.depth)
    .map((i) => {
      const sh = shapes.get(i.id);
      const lines = sh.depths
        .map((d, n) => `<path d="${d}" fill="${NIGHT}" stroke="${hue(i.chapterId)}" stroke-opacity="${Math.max(0.1, 0.42 - 0.04 * n).toFixed(2)}" stroke-width="${(1.1 * u).toFixed(2)}"/>`)
        .reverse()
        .join('');
      const myth = sh.myth ? `<path d="${sh.myth}" fill="none" stroke="${hue(i.chapterId)}" stroke-opacity=".35" stroke-width="${(1.4 * u).toFixed(2)}" stroke-dasharray="${(0.01 * u).toFixed(3)} ${(3.4 * u).toFixed(2)}" stroke-linecap="round"/>` : '';
      return myth + lines;
    })
    .join('');
  const land = isl
    .map((i) => {
      const h = hue(i.chapterId);
      const strong = onRoute.has(i.id);
      return `<path d="${shapes.get(i.id).coast}" fill="color-mix(in srgb, ${h} ${strong ? 30 : 16}%, ${NIGHT})" stroke="${h}" stroke-opacity="${strong ? 1 : 0.6}" stroke-width="${((strong ? 1.8 : 1.2) * u).toFixed(2)}" stroke-linejoin="round"/>`;
    })
    .join('');
  const names = isl
    .filter((i) => showNames && onRoute.has(i.id))
    .map((i) => `<text x="${i.x}" y="${(shapes.get(i.id).foot + 17 * u).toFixed(1)}" text-anchor="middle" font-family="'Brygada 1918', Georgia, serif" font-style="italic" font-size="${(17 * u).toFixed(1)}" fill="#ECE8E0" stroke="${NIGHT}" stroke-width="${(5 * u).toFixed(1)}" paint-order="stroke">${esc(i.title)}</text>`)
    .join('');
  const route = legs
    .map((leg) => `<path d="${leg.d}" fill="none" stroke="#E5BE7E" stroke-width="${(3.4 * u).toFixed(2)}" stroke-linecap="round" stroke-dasharray="${(0.01 * u).toFixed(3)} ${(7.5 * u).toFixed(2)}"/>`)
    .join('');
  // loxodromy z mimo výřez, jako paprsky růžice na staré mapě
  const [rx, ry] = chart.rose ?? [1480, 160];
  const rays = Array.from({ length: 16 }, (_, n) => {
    const a = (n / 16) * Math.PI * 2;
    return `<line x1="${rx}" y1="${ry}" x2="${rx + Math.cos(a) * 3000}" y2="${ry + Math.sin(a) * 3000}" stroke="#26304A" stroke-width="${(1 * u).toFixed(2)}"/>`;
  }).join('');
  const map = `<svg width="${PW}" height="${PH}" viewBox="${vb}" style="position:absolute;right:0;top:0">${rays}${seas}${land}${route}${names}</svg>`;
  const fade = `<div style="position:absolute;inset:0;background:linear-gradient(to right, ${NIGHT} 0, ${NIGHT} 42%, rgba(13,19,36,.8) 48%, rgba(13,19,36,0) 58%),linear-gradient(to top, ${NIGHT} 0, ${NIGHT} 12%, rgba(13,19,36,0) 24%)"></div>`;
  return `${map}${fade}`;
}

function seaHtml() {
  const NIGHT = '#0D1324';
  return `<div class="card" style="background:${NIGHT};color:#ECE8E0">${seaBackdrop()}
<div style="position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 46)}<span class="word" style="font-size:34px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<div style="position:absolute;left:80px;top:182px;width:520px">
<h1 style="margin:0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:96px;line-height:.95;letter-spacing:-.025em;color:#F4F1EA">Moře světů</h1>
<p style="margin:26px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:27px;line-height:1.4;color:#C9CEDA">Každý svět je ostrov. Blízcí příbuzní leží u sebe a po putováních se mezi nimi dá plout.</p>
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>Ostrovy, plavby, počasí, moc a tajemství</span><span>Atlas herních světů</span></p>
</div>`;
}

/**
 * Karta ostrova (sdílení odkazu /more-svetu/ostrov/<id>/): výřez Moře se středem na ostrově, ostrov v barvě
 * svého kraje s linkami hloubky, čárkované linky k nejbližším příbuzným (jako karta ostrova na mapě),
 * ostatní ostrovy tlumeně. Vlevo jméno světa, kraj a nejbližší příbuzní.
 */
function islandHtml(w) {
  const chart = JSON.parse(readFileSync(join(root, 'data/meta/sea-chart.json'), 'utf8'));
  const pos = chart.worlds;
  const kin = new Map(kinWorlds.map((k) => [k.id, k]));
  // postupné odkrývání: karta ukazuje Moře v den, kdy se ostrov vynoří (jen světy zveřejněné do toho dne)
  const day = w.publishAt ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague' }).format(new Date());
  const shownThen = new Set(worlds.filter((x) => !x.publishAt || x.publishAt <= day).map((x) => x.id));
  const isl = worlds
    .filter((x) => pos[x.id] && shownThen.has(x.id))
    .map((x) => {
      const [px, py] = pos[x.id];
      const scope = x.metadata.spatialScope.en;
      return { id: x.id, x: px, y: py, r: seaLib.islandRadius(scope), arch: seaLib.isArchipelago(scope), chapterId: x.chapterId, title: cs(x.gameTitle), depth: seaLib.depthLines(kin.get(x.id)?.kin?.memory ?? null), myth: Boolean(kin.get(x.id)?.kin?.myth) };
    });
  const me = isl.find((i) => i.id === w.id);
  const shapes = new Map(isl.map((i) => [i.id, seaLib.islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth })]));
  const self = kin.get(w.id);
  const near = kinshipRanking(self, kinCharted.filter((k) => shownThen.has(k.id)), 3).map((r) => r.world.id);
  const nearSet = new Set(near);
  // ostrov a jeho nejbližší příbuzní se vepíšou do obdélníku vpravo nad patkou (jako plavba na kartě Moře);
  // měřítko má strop, aby osamělý ostrov nebyl přes celou kartu
  const PW = 1200;
  const PH = 630;
  const group = [me, ...near.map((id) => isl.find((i) => i.id === id)).filter(Boolean)];
  const reach = (i) => i.r * 1.7 + 24;
  const gx0 = Math.min(...group.map((i) => i.x - reach(i)));
  const gx1 = Math.max(...group.map((i) => i.x + reach(i)));
  const gy0 = Math.min(...group.map((i) => i.y - reach(i)));
  const gy1 = Math.max(...group.map((i) => i.y + reach(i) + 14));
  const BOX = { x: 640, y: 40, w: 520, h: 470 };
  const k = Math.max(1.2, Math.min(2.4, BOX.w / (gx1 - gx0), BOX.h / (gy1 - gy0)));
  // když se příbuzní nevejdou (měřítko narazí na spodní mez), patří doprostřed obdélníku sám ostrov
  const fits = k > 1.2;
  const cx = fits ? (gx0 + gx1) / 2 : me.x;
  const cy = fits ? (gy0 + gy1) / 2 : me.y;
  const left = cx - (BOX.x + BOX.w / 2) / k;
  const top = cy - (BOX.y + BOX.h / 2) / k;
  const vb = `${left.toFixed(1)} ${top.toFixed(1)} ${(PW / k).toFixed(1)} ${(PH / k).toFixed(1)}`;
  const u = 1 / k;
  const NIGHT = '#0D1324';
  const hue = (id) => chapters.find((c) => c.id === id)?.accent?.dark ?? '#9DB0FF';
  const strength = (i) => (i.id === w.id ? 2 : nearSet.has(i.id) ? 1 : 0);
  const seas = [...isl]
    .sort((a, b) => b.depth - a.depth)
    .map((i) => {
      const sh = shapes.get(i.id);
      const st = strength(i);
      const base = st === 2 ? 0.62 : st === 1 ? 0.36 : 0.22;
      const lines = sh.depths
        .map((d, n) => `<path d="${d}" fill="${NIGHT}" stroke="${hue(i.chapterId)}" stroke-opacity="${Math.max(0.08, base - (st === 2 ? 0.05 : 0.025) * n).toFixed(2)}" stroke-width="${((st === 2 ? 1.4 : 1.1) * u).toFixed(2)}"/>`)
        .reverse()
        .join('');
      const myth = sh.myth ? `<path d="${sh.myth}" fill="none" stroke="${hue(i.chapterId)}" stroke-opacity="${st === 2 ? 0.6 : 0.3}" stroke-width="${(1.5 * u).toFixed(2)}" stroke-dasharray="${(0.01 * u).toFixed(3)} ${(3.6 * u).toFixed(2)}" stroke-linecap="round"/>` : '';
      return myth + lines;
    })
    .join('');
  const ties = near
    .map((id) => isl.find((i) => i.id === id))
    .filter(Boolean)
    .map((o) => `<line x1="${me.x}" y1="${me.y}" x2="${o.x}" y2="${o.y}" stroke="#ECE8E0" stroke-opacity=".55" stroke-width="${(1.3 * u).toFixed(2)}" stroke-dasharray="${(6 * u).toFixed(2)} ${(6 * u).toFixed(2)}"/>`)
    .join('');
  const land = isl
    .map((i) => {
      const h = hue(i.chapterId);
      const st = strength(i);
      const fill = st === 2 ? 36 : st === 1 ? 20 : 11;
      return `<path d="${shapes.get(i.id).coast}" fill="color-mix(in srgb, ${h} ${fill}%, ${NIGHT})" stroke="${h}" stroke-opacity="${st === 2 ? 1 : st === 1 ? 0.75 : 0.42}" stroke-width="${((st === 2 ? 2.2 : 1.2) * u).toFixed(2)}" stroke-linejoin="round"/>`;
    })
    .join('');
  const label = (i, size, fill, weight) =>
    `<text x="${i.x}" y="${(shapes.get(i.id).foot + size * u).toFixed(1)}" text-anchor="middle" font-family="'Brygada 1918', Georgia, serif" font-style="italic" font-weight="${weight}" font-size="${(size * u).toFixed(1)}" fill="${fill}" stroke="${NIGHT}" stroke-width="${(5 * u).toFixed(1)}" paint-order="stroke">${esc(i.title)}</text>`;
  const names = isl.filter((i) => nearSet.has(i.id)).map((i) => label(i, 16, '#C9CEDA', 400)).join('') + label(me, 20, '#F4F1EA', 600);
  const [rx, ry] = chart.rose ?? [1480, 160];
  const rays = Array.from({ length: 16 }, (_, n) => {
    const a = (n / 16) * Math.PI * 2;
    return `<line x1="${rx}" y1="${ry}" x2="${rx + Math.cos(a) * 3000}" y2="${ry + Math.sin(a) * 3000}" stroke="#1F2943" stroke-width="${(1 * u).toFixed(2)}"/>`;
  }).join('');
  const map = `<svg width="${PW}" height="${PH}" viewBox="${vb}" style="position:absolute;right:0;top:0">${rays}${seas}${ties}${land}${names}</svg>`;
  const fade = `<div style="position:absolute;inset:0;background:linear-gradient(to right, ${NIGHT} 0, ${NIGHT} 44%, rgba(13,19,36,.82) 50%, rgba(13,19,36,0) 62%),linear-gradient(to top, ${NIGHT} 0, ${NIGHT} 11%, rgba(13,19,36,0) 22%)"></div>`;
  const ch = chapters.find((c) => c.id === w.chapterId);
  const h = hue(w.chapterId);
  const nearNames = near.map((id) => cs(worlds.find((x) => x.id === id)?.gameTitle)).filter(Boolean);
  const list = nearNames.length > 1 ? `${nearNames.slice(0, -1).join(', ')} a\u00a0${nearNames.at(-1)}` : nearNames[0] ?? '';
  return `<div class="card" style="background:${NIGHT};color:#ECE8E0">${map}${fade}
<div style="position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 46)}<span class="word" style="font-size:34px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<div style="position:absolute;left:80px;top:178px;width:540px">
<p class="mono" style="margin:0;font-size:20px;color:${h}">Ostrov · kraj ${esc(cs(ch?.title))}</p>
<h1 id="it" style="margin:16px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.025em;color:#F4F1EA">${esc(cs(w.gameTitle))}</h1>
${list ? `<p id="in" style="margin:26px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:25px;line-height:1.4;color:#C9CEDA">Nejbližší příbuzní: ${esc(list)}.</p>` : ''}
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>Moře světů, ostrovy a plavby</span><span>Atlas herních světů</span></p>
</div>`;
}

/**
 * Karta archetypu (stránka /chapters/<id>/, 2026-12-12): noc, vlevo „Archetyp“, název a teze, vpravo kraj na Moři
 * světů: ostrovy archetypu v jeho barvě s linkami hloubky a jmény, jméno kraje písmem Cinzel Decorative,
 * ostatní ostrovy tlumeně.
 */
function archetypeHtml(ch) {
  const chart = JSON.parse(readFileSync(join(root, 'data/meta/sea-chart.json'), 'utf8'));
  const pos = chart.worlds;
  const kin = new Map(kinWorlds.map((k) => [k.id, k]));
  const isl = worlds
    .filter((x) => pos[x.id])
    .map((x) => {
      const [px, py] = pos[x.id];
      const scope = x.metadata.spatialScope.en;
      return { id: x.id, x: px, y: py, r: seaLib.islandRadius(scope), arch: seaLib.isArchipelago(scope), chapterId: x.chapterId, title: cs(x.gameTitle), depth: seaLib.depthLines(kin.get(x.id)?.kin?.memory ?? null), myth: Boolean(kin.get(x.id)?.kin?.myth) };
    });
  const own = isl.filter((i) => i.chapterId === ch.id);
  const shapes = new Map(isl.map((i) => [i.id, seaLib.islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth })]));
  const PW = 1200;
  const PH = 630;
  const [rgx, rgy] = chart.regions[ch.id] ?? [own[0].x, own[0].y];
  const reach = (i) => i.r * 1.7 + 26;
  const gx0 = Math.min(rgx - 130, ...own.map((i) => i.x - reach(i)));
  const gx1 = Math.max(rgx + 130, ...own.map((i) => i.x + reach(i)));
  const gy0 = Math.min(rgy - 40, ...own.map((i) => i.y - reach(i)));
  const gy1 = Math.max(rgy + 40, ...own.map((i) => i.y + reach(i) + 16));
  const BOX = { x: 670, y: 40, w: 490, h: 470 };
  const k = Math.max(0.4, Math.min(2.2, BOX.w / (gx1 - gx0), BOX.h / (gy1 - gy0)));
  const cx = (gx0 + gx1) / 2;
  const cy = (gy0 + gy1) / 2;
  const left = cx - (BOX.x + BOX.w / 2) / k;
  const top = cy - (BOX.y + BOX.h / 2) / k;
  const vb = `${left.toFixed(1)} ${top.toFixed(1)} ${(PW / k).toFixed(1)} ${(PH / k).toFixed(1)}`;
  const u = 1 / k;
  const NIGHT = '#0D1324';
  const hue = (id) => chapters.find((c) => c.id === id)?.accent?.dark ?? '#9DB0FF';
  const h = hue(ch.id);
  const seas = [...isl]
    .sort((a, b) => b.depth - a.depth)
    .map((i) => {
      const sh = shapes.get(i.id);
      const mine = i.chapterId === ch.id;
      const base = mine ? 0.58 : 0.18;
      const lines = sh.depths
        .map((d, n) => `<path d="${d}" fill="${NIGHT}" stroke="${hue(i.chapterId)}" stroke-opacity="${Math.max(0.07, base - (mine ? 0.045 : 0.02) * n).toFixed(2)}" stroke-width="${((mine ? 1.3 : 1) * u).toFixed(2)}"/>`)
        .reverse()
        .join('');
      const myth = sh.myth ? `<path d="${sh.myth}" fill="none" stroke="${hue(i.chapterId)}" stroke-opacity="${mine ? 0.6 : 0.25}" stroke-width="${(1.5 * u).toFixed(2)}" stroke-dasharray="${(0.01 * u).toFixed(3)} ${(3.6 * u).toFixed(2)}" stroke-linecap="round"/>` : '';
      return myth + lines;
    })
    .join('');
  const land = isl
    .map((i) => {
      const hh = hue(i.chapterId);
      const mine = i.chapterId === ch.id;
      return `<path d="${shapes.get(i.id).coast}" fill="color-mix(in srgb, ${hh} ${mine ? 32 : 10}%, ${NIGHT})" stroke="${hh}" stroke-opacity="${mine ? 1 : 0.38}" stroke-width="${((mine ? 1.9 : 1.1) * u).toFixed(2)}" stroke-linejoin="round"/>`;
    })
    .join('');
  const nameSize = 14;
  const names = own
    .map((i) => `<text x="${i.x}" y="${(shapes.get(i.id).foot + nameSize * u).toFixed(1)}" text-anchor="middle" font-family="'Brygada 1918', Georgia, serif" font-style="italic" font-size="${(nameSize * u).toFixed(1)}" fill="#DDE1EA" stroke="${NIGHT}" stroke-width="${(4.5 * u).toFixed(1)}" paint-order="stroke">${esc(i.title)}</text>`)
    .join('');
  const lines = seaLib.regionLines(cs(ch.short ?? ch.title));
  const rs = 26 * u;
  const region = `<text text-anchor="middle" font-family="'Cinzel Decorative', 'Brygada 1918', serif" font-size="${rs.toFixed(1)}" letter-spacing="${(rs * 0.2).toFixed(1)}" fill="${h}" fill-opacity=".7" stroke="${NIGHT}" stroke-width="${(5 * u).toFixed(1)}" paint-order="stroke">${lines
    .map((l, n) => `<tspan x="${rgx}" y="${(rgy - ((lines.length - 1) * rs * 1.25) / 2 + rs * 0.36 + n * rs * 1.25).toFixed(1)}">${esc(l)}</tspan>`)
    .join('')}</text>`;
  const [rx, ry] = chart.rose ?? [1480, 160];
  const rays = Array.from({ length: 16 }, (_, n) => {
    const a = (n / 16) * Math.PI * 2;
    return `<line x1="${rx}" y1="${ry}" x2="${rx + Math.cos(a) * 3000}" y2="${ry + Math.sin(a) * 3000}" stroke="#1F2943" stroke-width="${(1 * u).toFixed(2)}"/>`;
  }).join('');
  const map = `<svg width="${PW}" height="${PH}" viewBox="${vb}" style="position:absolute;right:0;top:0">${rays}${seas}${region}${land}${names}</svg>`;
  const fade = `<div style="position:absolute;inset:0;background:linear-gradient(to right, ${NIGHT} 0, ${NIGHT} 44%, rgba(13,19,36,.82) 50%, rgba(13,19,36,0) 62%),linear-gradient(to top, ${NIGHT} 0, ${NIGHT} 11%, rgba(13,19,36,0) 22%)"></div>`;
  const n = own.length;
  const count = `${n} ${n === 1 ? 'svět' : n <= 4 ? 'světy' : 'světů'}`;
  return `<div class="card" style="background:${NIGHT};color:#ECE8E0">${map}${fade}
<div style="position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 46)}<span class="word" style="font-size:34px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<div style="position:absolute;left:80px;top:178px;width:540px">
<p class="mono" style="margin:0;font-size:22px;color:${h}">Archetyp</p>
<h1 id="it" style="margin:14px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.025em;color:#F4F1EA">${esc(cs(ch.title))}</h1>
<p id="in" style="margin:24px 0 0;font-family:'Source Serif 4',Georgia,serif;font-style:italic;font-size:25px;line-height:1.4;color:#C9CEDA">${esc(cs(ch.thesis))}</p>
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>Kraj na Moři světů, ${count}</span><span>Atlas herních světů</span></p>
</div>`;
}

/** Rozcestník Archetypy světů (/archetypy/, 2026-12-13): celé Moře světů, ostrovy v barvách archetypů a sedm krajů. */
function archetypesIndexHtml() {
  const chart = JSON.parse(readFileSync(join(root, 'data/meta/sea-chart.json'), 'utf8'));
  const pos = chart.worlds;
  const kin = new Map(kinWorlds.map((k) => [k.id, k]));
  const isl = worlds
    .filter((x) => pos[x.id])
    .map((x) => {
      const [px, py] = pos[x.id];
      const scope = x.metadata.spatialScope.en;
      return { id: x.id, x: px, y: py, r: seaLib.islandRadius(scope), arch: seaLib.isArchipelago(scope), chapterId: x.chapterId, depth: seaLib.depthLines(kin.get(x.id)?.kin?.memory ?? null), myth: Boolean(kin.get(x.id)?.kin?.myth) };
    });
  const shapes = new Map(isl.map((i) => [i.id, seaLib.islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth })]));
  const PW = 1200;
  const PH = 630;
  const xs = isl.map((i) => i.x);
  const ys = isl.map((i) => i.y);
  const gx0 = Math.min(...xs) - 70;
  const gx1 = Math.max(...xs) + 70;
  const gy0 = Math.min(...ys) - 60;
  const gy1 = Math.max(...ys) + 60;
  const BOX = { x: 600, y: 30, w: 580, h: 500 };
  const k = Math.min(BOX.w / (gx1 - gx0), BOX.h / (gy1 - gy0));
  const cx = (gx0 + gx1) / 2;
  const cy = (gy0 + gy1) / 2;
  const left = cx - (BOX.x + BOX.w / 2) / k;
  const top = cy - (BOX.y + BOX.h / 2) / k;
  const vb = `${left.toFixed(1)} ${top.toFixed(1)} ${(PW / k).toFixed(1)} ${(PH / k).toFixed(1)}`;
  const u = 1 / k;
  const NIGHT = '#0D1324';
  const hue = (id) => chapters.find((c) => c.id === id)?.accent?.dark ?? '#9DB0FF';
  const seas = [...isl]
    .sort((a, b) => b.depth - a.depth)
    .map((i) => {
      const sh = shapes.get(i.id);
      const lines = sh.depths
        .map((d, n) => `<path d="${d}" fill="${NIGHT}" stroke="${hue(i.chapterId)}" stroke-opacity="${Math.max(0.08, 0.4 - 0.04 * n).toFixed(2)}" stroke-width="${(1 * u).toFixed(2)}"/>`)
        .reverse()
        .join('');
      return lines;
    })
    .join('');
  const land = isl
    .map((i) => `<path d="${shapes.get(i.id).coast}" fill="color-mix(in srgb, ${hue(i.chapterId)} 28%, ${NIGHT})" stroke="${hue(i.chapterId)}" stroke-width="${(1.6 * u).toFixed(2)}" stroke-linejoin="round"/>`)
    .join('');
  const rs = 17 * u;
  const regions = chapters
    .filter((c) => chart.regions[c.id])
    .map((c) => {
      const [rx, ry] = chart.regions[c.id];
      const lines = seaLib.regionLines(cs(c.short ?? c.title));
      return `<text text-anchor="middle" font-family="'Cinzel Decorative', 'Brygada 1918', serif" font-size="${rs.toFixed(1)}" letter-spacing="${(rs * 0.16).toFixed(1)}" fill="${hue(c.id)}" stroke="${NIGHT}" stroke-width="${(5 * u).toFixed(1)}" paint-order="stroke">${lines
        .map((l, n) => `<tspan x="${rx}" y="${(ry - ((lines.length - 1) * rs * 1.25) / 2 + rs * 0.36 + n * rs * 1.25).toFixed(1)}">${esc(l)}</tspan>`)
        .join('')}</text>`;
    })
    .join('');
  const [rx, ry] = chart.rose ?? [1480, 160];
  const rays = Array.from({ length: 16 }, (_, n) => {
    const a = (n / 16) * Math.PI * 2;
    return `<line x1="${rx}" y1="${ry}" x2="${rx + Math.cos(a) * 3000}" y2="${ry + Math.sin(a) * 3000}" stroke="#1F2943" stroke-width="${(1 * u).toFixed(2)}"/>`;
  }).join('');
  const map = `<svg width="${PW}" height="${PH}" viewBox="${vb}" style="position:absolute;right:0;top:0">${rays}${seas}${land}${regions}</svg>`;
  const fade = `<div style="position:absolute;inset:0;background:linear-gradient(to right, ${NIGHT} 0, ${NIGHT} 40%, rgba(13,19,36,.82) 46%, rgba(13,19,36,0) 56%),linear-gradient(to top, ${NIGHT} 0, ${NIGHT} 11%, rgba(13,19,36,0) 22%)"></div>`;
  const n = worlds.length;
  return `<div class="card" style="background:${NIGHT};color:#ECE8E0">${map}${fade}
<div style="position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 46)}<span class="word" style="font-size:34px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<div style="position:absolute;left:80px;top:196px;width:520px">
<h1 style="margin:0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.025em;color:#F4F1EA">Archetypy světů</h1>
<p style="margin:26px 0 0;font-family:'Source Serif 4',Georgia,serif;font-style:italic;font-size:26px;line-height:1.4;color:#C9CEDA">Sedm archetypů vedle sebe: kam se který kloní, jak hluboko sahá jeho paměť a jak blízko má k ostatním.</p>
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>${chapters.length} archetypů a ${n} světů</span><span>Atlas herních světů</span></p>
</div>`;
}

/* --- putování ------------------------------------------------------------- */

const IMG_DIR = join(root, 'public/putovani-obrazky');
const dataUrl = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;

/** Esej putování: název, otázka a doba čtení (200 slov za minutu jako v trail-pages.ts). */
function trailEssay(slug) {
  const raw = readFileSync(join(root, 'content/trails', `${slug}.md`), 'utf8');
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*/);
  const meta = (key) => (fm ? new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm').exec(fm[1])?.[1]?.trim() : undefined);
  const body = fm ? raw.slice(fm[0].length) : raw;
  const words = body.replace(/[#>*_`|[\]()-]+/g, ' ').split(/\s+/).filter(Boolean).length;
  return { title: meta('title') ?? slug, tagline: meta('tagline') ?? '', minutes: Math.max(1, Math.round(words / 200)) };
}

const hueOf = (worldId) => {
  const w = worlds.find((x) => x.id === worldId);
  return chapters.find((c) => c.id === w?.chapterId)?.accent?.light ?? '#57534D';
};

/** Trasa světů jako Putování dne na titulní straně: tečky v barvě archetypu, linka s přechodem barev, jména pod tečkami. */
function route(members, { width = 1040 } = {}) {
  const list = members.filter((id) => worlds.some((w) => w.id === id));
  const slot = width / list.length;
  const xs = list.map((_, i) => slot * i + slot / 2);
  const segs = list
    .slice(1)
    .map((id, i) => `<div style="position:absolute;top:9px;left:${xs[i]}px;width:${xs[i + 1] - xs[i]}px;height:3px;background:linear-gradient(to right,${hueOf(list[i])},${hueOf(id)})"></div>`)
    .join('');
  const stops = list
    .map((id, i) => {
      const w = worlds.find((x) => x.id === id);
      return `<div style="position:absolute;top:0;left:${xs[i] - slot / 2}px;width:${slot}px;text-align:center">
<span style="display:inline-block;width:21px;height:21px;border-radius:50%;background:${hueOf(id)};box-shadow:0 0 0 4px #F4F2EE"></span>
<span class="rn" style="display:block;margin:12px auto 0;max-width:${slot - 14}px;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:19px;line-height:1.15;color:#17161A">${esc(cs(w.gameTitle))}</span></div>`;
    })
    .join('');
  return `<div style="position:relative;height:84px;width:${width}px">${segs}${stops}</div>`;
}

const brand = () =>
  `<span style="display:flex;align-items:center;gap:14px">${badge('#E5BE7E', 46)}<span class="word" style="font-size:26px">Here <em>Be</em> Worlds</span></span>`;

function trailHtml(trail) {
  const slug = TRAIL_SLUGS[trail.id];
  const essay = trailEssay(slug);
  const img = join(IMG_DIR, `${slug}-1.jpg`);
  const mask = join(IMG_DIR, 'maska', `${slug}-1-light.png`);
  const kicker = `Putování atlasem · esej ${essay.minutes} min`;
  if ((READY[trail.id] ?? 0) > 0 && existsSync(img)) {
    const m = existsSync(mask) ? `-webkit-mask-image:url(${dataUrl(mask, 'image/png')});-webkit-mask-size:100% 100%;` : '';
    return `<div class="card" style="background:#F4F2EE;color:#17161A">
<img src="${dataUrl(img, 'image/jpeg')}" style="position:absolute;right:-6px;top:26px;width:790px;height:441px;object-fit:cover;mix-blend-mode:multiply;filter:brightness(1.06) saturate(.8);${m}">
<div style="position:absolute;left:80px;top:56px">${brand()}</div>
<div style="position:absolute;left:80px;top:150px;width:400px">
<p class="mono" style="margin:0;font-size:19px;color:#57534D">${esc(kicker)}</p>
<h1 id="tt" style="margin:18px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:56px;line-height:1;letter-spacing:-.025em">${esc(essay.title)}</h1>
<p id="tq" style="margin:20px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:24px;line-height:1.3;color:#2B2A2E">${esc(essay.tagline)}</p>
</div>
<div style="position:absolute;left:80px;bottom:30px;padding-top:24px;border-top:1px solid #D6D1C8">${route(trail.members)}</div>
</div>`;
  }
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<div style="position:absolute;left:80px;right:80px;top:56px;display:flex;justify-content:space-between;align-items:center">${brand()}<span class="mono" style="font-size:20px;color:#57534D">${esc(kicker)}</span></div>
<div style="position:absolute;left:80px;top:184px;width:1040px">
<h1 id="t" style="margin:0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:96px;line-height:.98;letter-spacing:-.025em;white-space:nowrap">${esc(essay.title)}</h1>
<p id="c" style="margin:24px 0 0;max-width:960px;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:30px;line-height:1.3">${esc(essay.tagline)}</p>
</div>
<div style="position:absolute;left:80px;bottom:30px;padding-top:24px;border-top:1px solid #D6D1C8">${route(trail.members)}</div>
</div>`;
}

/** Rejstřík putování: čtyři kresby jako tabule atlasu. */
function trailsIndexHtml() {
  const withImg = TRAILS.filter((t) => (READY[t.id] ?? 0) > 0 && existsSync(join(IMG_DIR, `${TRAIL_SLUGS[t.id]}-1.jpg`)));
  const pick = ['god-corpse', 'knows-you-play', 'dead-speak', 'house'].map((id) => withImg.find((t) => t.id === id)).filter(Boolean);
  for (const t of withImg) if (pick.length < 4 && !pick.includes(t)) pick.push(t);
  const cells = pick
    .map((t, i) => {
      const slug = TRAIL_SLUGS[t.id];
      const mask = join(IMG_DIR, 'maska', `${slug}-1-light.png`);
      const m = existsSync(mask) ? `-webkit-mask-image:url(${dataUrl(mask, 'image/png')});-webkit-mask-size:100% 100%;` : '';
      const x = (i % 2) * 316;
      const y = Math.floor(i / 2) * 236;
      return `<img src="${dataUrl(join(IMG_DIR, `${slug}-1.jpg`), 'image/jpeg')}" style="position:absolute;left:${x}px;top:${y}px;width:380px;height:212px;object-fit:cover;mix-blend-mode:multiply;filter:brightness(1.06) saturate(.8);${m}">`;
    })
    .join('');
  const n = TRAILS.length;
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<div style="position:absolute;right:24px;top:52px;width:696px;height:460px">${cells}</div>
<div style="position:absolute;left:80px;top:56px">${brand()}</div>
<div style="position:absolute;left:80px;top:168px;width:390px">
<p class="mono" style="margin:0;font-size:19px;color:#57534D">${n} esejí · ${worlds.length} světů</p>
<h1 style="margin:18px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:76px;line-height:.96;letter-spacing:-.025em">Putování světy</h1>
<p style="margin:22px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:26px;line-height:1.3">Otázky, které si herní světy kladou – a cesty, kterými na ně odpovídají.</p>
</div>
<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #D6D1C8;display:flex;justify-content:space-between;font-size:19px;color:#57534D"><span>Eseje, světy na cestě a prameny</span><span>Atlas herních světů</span></p>
</div>`;
}

/** Název na jeden řádek (zmenšit do 64 px), jádro nanejvýš na tři řádky. */
function fitText() {
  const t = document.getElementById('t');
  if (t) {
    let size = 104;
    while (t.scrollWidth > 1040 && size > 64) t.style.fontSize = `${(size -= 2)}px`;
    if (t.scrollWidth > 1040) t.style.whiteSpace = 'normal';
  }
  // putování s kresbou: název nanejvýš na tři řádky, otázka tak, aby se vešla nad trasu
  const tt = document.getElementById('tt');
  const tq = document.getElementById('tq');
  if (tt) {
    let size = 56;
    while (tt.scrollHeight > 3 * size + 4 && size > 40) tt.style.fontSize = `${(size -= 2)}px`;
  }
  if (tt && tq) {
    let size = 24;
    while (tq.getBoundingClientRect().bottom > 458 && size > 17) tq.style.fontSize = `${(size -= 1)}px`;
  }
  // jména světů na trase nanejvýš na dva řádky
  for (const rn of document.querySelectorAll('.rn')) {
    let size = 19;
    while (rn.scrollHeight > 2 * 1.15 * size + 2 && size > 14) rn.style.fontSize = `${(size -= 1)}px`;
  }
  // karta ostrova: jméno nanejvýš na dva řádky, věta o příbuzných nad patkou
  const it = document.getElementById('it');
  if (it) {
    let size = 84;
    while ((it.scrollHeight > 2 * 0.98 * size + 6 || it.scrollWidth > 540) && size > 50) it.style.fontSize = `${(size -= 2)}px`;
    const inn = document.getElementById('in');
    let s2 = 25;
    while (inn && inn.getBoundingClientRect().bottom > 540 && s2 > 18) inn.style.fontSize = `${(s2 -= 1)}px`;
  }
  const c = document.getElementById('c');
  if (c) {
    let size = 30;
    while (c.scrollHeight > 3 * 1.3 * size + 2 && size > 22) c.style.fontSize = `${(size -= 1)}px`;
  }
}

/**
 * Karta Poetiky světů (druhé kolo rozboru, C5, 2026-12-11): půlkruh šesti kruhů jako mapa na stránce, tři vnitřní
 * kruhy papírem, tři z hraní nocí se zlatým okrajem; čtverečky nástrojů v barvě archetypu světa.
 */
function poetikaHtml() {
  const nt = JSON.parse(readFileSync(join(root, 'data/meta/narrative-tools.json'), 'utf8'));
  const rings = nt.families.filter((f) => !f.outside);
  const own = rings.findIndex((f) => f.id === 'cin');
  const order = new Map(chapters.map((c, i) => [c.id, i]));
  const byId = new Map(worlds.map((w) => [w.id, w]));
  const tools = Object.entries(nt.assignments).flatMap(([world, list]) => (byId.has(world) ? list.map((a) => ({ world, t: a.t })) : []));
  const CX = 500, CY = 508, R0 = 92, BAND = 68;
  const rIn = (k) => R0 + k * BAND;
  const rOut = (k) => rIn(k) + BAND;
  const pt = (r, a) => [CX + r * Math.cos(a), CY - r * Math.sin(a)];
  const arc = (r) => `M ${CX - r} ${CY} A ${r} ${r} 0 0 1 ${CX + r} ${CY}`;
  const band = (k) => `M ${CX - rOut(k)} ${CY} A ${rOut(k)} ${rOut(k)} 0 0 1 ${CX + rOut(k)} ${CY} L ${CX + rIn(k)} ${CY} A ${rIn(k)} ${rIn(k)} 0 0 0 ${CX - rIn(k)} ${CY} Z`;
  const fills = ['#F4F2EE', '#EAE6DE', '#E1DCD2', '#1E2848', '#18213D', '#121A33'];
  let total = 0;
  const parts = rings.map((ring, k) => {
    const techs = nt.techniques.filter((x) => x.family === ring.id).map((x) => x.id);
    const list = techs.flatMap((tid) =>
      tools
        .filter((x) => x.t === tid)
        .sort((a, b) => {
          const wa = byId.get(a.world), wb = byId.get(b.world);
          return (order.get(wa.chapterId) ?? 0) - (order.get(wb.chapterId) ?? 0) || cs(wa.gameTitle).localeCompare(cs(wb.gameTitle), 'cs');
        }),
    );
    total += list.length;
    const r = rOut(k) - 15;
    const groups = list.reduce((n, x, i) => n + (i > 0 && x.t !== list[i - 1].t ? 1 : 0), 0);
    let step = 11.5;
    const gap = 11;
    const need = (st) => list.length * st + groups * gap;
    const room = Math.PI * r * 0.94;
    if (need(step) > room) step = (room - groups * gap) / list.length;
    let a = Math.PI / 2 + need(step) / 2 / r - step / 2 / r;
    const squares = list.map((x, i) => {
      if (i > 0) a -= (step + (x.t !== list[i - 1].t ? gap : 0)) / r;
      const [px, py] = pt(r, a);
      const accent = chapters.find((c) => c.id === byId.get(x.world).chapterId)?.accent;
      const fill = k >= own ? accent?.dark ?? '#9DB0FF' : accent?.light ?? '#57534D';
      return `<rect x="-4.5" y="-4.5" width="9" height="9" fill="${fill}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(90 - (a * 180) / Math.PI).toFixed(1)})"/>`;
    });
    const ink = k >= own ? '#ECE8E0' : '#17161A';
    const label = `<text font-family="'Brygada 1918',Georgia,serif" font-size="19" font-weight="600" fill="${ink}"><textPath href="#og-arc-${k}" startOffset="50%" text-anchor="middle">${esc(cs(ring.label))}<tspan dx="7" font-family="'IBM Plex Mono',monospace" font-size="13" font-weight="400" fill="${k >= own ? '#E5BE7E' : '#57534D'}">${list.length}</tspan></textPath></text>`;
    return { k, squares: squares.join(''), label };
  });
  const svg = `<svg width="640" height="346" viewBox="0 0 1000 540" xmlns="http://www.w3.org/2000/svg">
<defs>${rings.map((_, k) => `<path id="og-arc-${k}" d="${arc(rIn(k) + 23)}"/>`).join('')}</defs>
${[...parts].reverse().map((p) => `<path d="${band(p.k)}" fill="${fills[p.k]}" stroke="${p.k >= own ? '#2A3556' : '#CFC9BD'}" stroke-width="1"/>`).join('')}
<path d="${arc(rOut(rings.length - 1))}" fill="none" stroke="#E5BE7E" stroke-width="2.5"/>
<path d="${arc(rOut(own - 1))}" fill="none" stroke="#E5BE7E" stroke-width="2"/>
${parts.map((p) => p.squares + p.label).join('')}
<path d="M ${CX - R0} ${CY} A ${R0} ${R0} 0 0 1 ${CX + R0} ${CY} Z" fill="#F4F2EE"/>
<text x="${CX}" y="${CY - 26}" text-anchor="middle" font-family="'Source Serif 4',Georgia,serif" font-style="italic" font-size="22" fill="#57534D">příběh</text>
<line x1="${CX - rOut(rings.length - 1)}" y1="${CY}" x2="${CX + rOut(rings.length - 1)}" y2="${CY}" stroke="#E5BE7E" stroke-width="2"/>
</svg>`;
  const nWorlds = new Set(tools.map((x) => x.world)).size;
  return `<div class="card" style="background:#0D1324;color:#ECE8E0">
<div style="position:absolute;left:80px;top:72px;width:470px">
<div style="display:flex;align-items:center;gap:14px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 44)}<span class="word" style="font-size:34px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>
<h1 style="margin:58px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:80px;line-height:.96;letter-spacing:-.025em;color:#F4F1EA">Poetika světů</h1>
<p style="margin:24px 0 0;font-family:'Source Serif 4',Georgia,serif;font-size:26px;line-height:1.42;color:#C9CEDA">Čím herní světy vyprávějí: slovem, obrazem, prostorem i pravidly, až po chvíli, kdy se hra obrátí přímo k tobě.</p>
</div>
<div style="position:absolute;right:36px;top:150px">${svg}</div>
<div style="position:absolute;left:80px;right:80px;bottom:44px">
<p class="mono" style="margin:0;padding-top:12px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>${total} nástrojů a ${nWorlds} světů v šesti kruzích</span><span>Od slova k hráči</span></p>
</div></div>`;
}

/* --- stránky bez vlastní karty (dávka A po auditech, 2026-12-19; Fable X-10) ---------------------- */

const plural = (n, one, few, many) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;
const nightBrand = (size = 34) =>
  `<div style="display:flex;align-items:center;gap:16px">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', Math.round(size * 1.35))}<span class="word" style="font-size:${size}px;color:#F4F1EA">Here <em>Be</em> Worlds</span></div>`;
const paperFoot = (left, right = 'Atlas herních světů') =>
  `<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #D6D1C8;display:flex;justify-content:space-between;font-size:19px;color:#57534D"><span>${esc(left)}</span><span>${esc(right)}</span></p>`;
const nightFoot = (left, right = 'Atlas herních světů') =>
  `<p class="mono" style="position:absolute;left:80px;right:80px;bottom:44px;margin:0;padding-top:14px;border-top:1px solid #1C2540;display:flex;justify-content:space-between;font-size:19px;color:#8E97AD"><span>${esc(left)}</span><span>${esc(right)}</span></p>`;
/** Levý sloupec papírové karty: popisek, nadpis a věta. */
const paperHead = (kicker, title, line, { top = 168, width = 440, size = 80 } = {}) =>
  `<div style="position:absolute;left:80px;top:56px">${brand()}</div>
<div style="position:absolute;left:80px;top:${top}px;width:${width}px">
${kicker ? `<p class="mono" style="margin:0;font-size:22px;color:#57534D">${esc(kicker)}</p>` : ''}
<h1 style="margin:${kicker ? 14 : 0}px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:${size}px;line-height:.96;letter-spacing:-.025em">${esc(title)}</h1>
<p style="margin:24px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:27px;line-height:1.3;color:#2B2A2E">${esc(line)}</p>
</div>`;
const lightHue = (chapterId) => chapters.find((c) => c.id === chapterId)?.accent?.light ?? '#57534D';
const darkHue = (chapterId) => chapters.find((c) => c.id === chapterId)?.accent?.dark ?? '#9DB0FF';
const chapterOrder = new Map(chapters.map((c, i) => [c.id, i]));
const byChapter = (a, b) => (chapterOrder.get(a.chapterId) ?? 0) - (chapterOrder.get(b.chapterId) ?? 0) || cs(a.gameTitle).localeCompare(cs(b.gameTitle), 'cs');
const THEMES_TAX = JSON.parse(readFileSync(join(root, 'data/meta/theme-taxonomy.json'), 'utf8')).themes;
const themedWorlds = (slug) => worlds.filter((w) => (w.themes ?? []).includes(slug));

/** Rejstřík témat: papír, vpravo trojúhelník, kde se témata potkávají (tón = podíl sdílených světů). */
function themesIndexHtml() {
  const list = THEMES_TAX.filter((t) => themedWorlds(t.slug).length > 0);
  const sets = list.map((t) => new Set(themedWorlds(t.slug).map((w) => w.id)));
  const n = list.length;
  const share = (i, j) => {
    let c = 0;
    for (const id of sets[i]) if (sets[j].has(id)) c++;
    const u = sets[i].size + sets[j].size - c;
    return u ? c / u : 0;
  };
  let max = 0;
  for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) max = Math.max(max, share(i, j));
  const cell = 21;
  const step = 23;
  let cells = '';
  for (let i = 1; i < n; i++)
    for (let j = 0; j < i; j++) {
      const v = share(i, j);
      const x = j * step;
      const y = (i - 1) * step;
      cells += v
        ? `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="color-mix(in srgb, #2B44C9 ${Math.round(10 + (60 * v) / max)}%, #F4F2EE)"/>`
        : `<rect x="${x + 0.5}" y="${y + 0.5}" width="${cell - 1}" height="${cell - 1}" fill="none" stroke="#D6D1C8"/>`;
    }
  const side = (n - 1) * step;
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<svg width="${side}" height="${side}" viewBox="0 0 ${side} ${side}" style="position:absolute;right:86px;top:62px">${cells}</svg>
${paperHead(plural(n, 'téma', 'témata', 'témat'), 'Témata', 'Otázky, ke kterým se herní světy vracejí, a místa, kde se potkávají.', { top: 176, width: 470, size: 92 })}
${paperFoot(`${plural(worlds.length, 'svět', 'světy', 'světů')} a ${plural(n, 'téma', 'témata', 'témat')}`)}
</div>`;
}

/** Ostrovy na nočním moři: vybrané světy v barvě archetypu, mezi nimi zlatý proud, ostatní tlumeně. */
function seaFocus(ids, { box = { x: 650, y: 40, w: 500, h: 460 }, names = true } = {}) {
  const chart = JSON.parse(readFileSync(join(root, 'data/meta/sea-chart.json'), 'utf8'));
  const pos = chart.worlds;
  const kin = new Map(kinWorlds.map((w) => [w.id, w]));
  const isl = worlds
    .filter((w) => pos[w.id])
    .map((w) => {
      const [x, y] = pos[w.id];
      const scope = w.metadata.spatialScope.en;
      return { id: w.id, x, y, r: seaLib.islandRadius(scope), arch: seaLib.isArchipelago(scope), chapterId: w.chapterId, title: cs(w.gameTitle), depth: seaLib.depthLines(kin.get(w.id)?.kin?.memory ?? null), myth: Boolean(kin.get(w.id)?.kin?.myth) };
    });
  const members = ids.filter((id) => pos[id]);
  const stops = members.length > 1 ? windingPath(members.map((id) => pos[id])).map((k) => members[k]) : members;
  const voyage = { id: 'proud', stops };
  const plan = stops.length > 1 ? seaLib.harbourPlan(isl, [voyage]) : {};
  const legs = stops.length > 1 ? seaLib.voyageLegs(voyage, isl, plan) : [];
  const shapes = new Map(isl.map((i) => [i.id, seaLib.islandShape(i.id, i.x, i.y, i.r, i.arch, { depth: i.depth, myth: i.myth })]));
  const pts = members.map((id) => pos[id]);
  const pad = 80;
  const x0 = Math.min(...pts.map((p) => p[0])) - pad;
  const x1 = Math.max(...pts.map((p) => p[0])) + pad;
  const y0 = Math.min(...pts.map((p) => p[1])) - pad;
  const y1 = Math.max(...pts.map((p) => p[1])) + pad;
  const PW = 1200;
  const PH = 630;
  const k = Math.min(1.7, box.w / (x1 - x0), box.h / (y1 - y0));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const left = cx - (box.x + box.w / 2) / k;
  const top = cy - (box.y + box.h / 2) / k;
  const vb = `${left.toFixed(1)} ${top.toFixed(1)} ${(PW / k).toFixed(1)} ${(PH / k).toFixed(1)}`;
  const u = 1 / k;
  const NIGHT = '#0D1324';
  const own = new Set(members);
  const seas = [...isl]
    .sort((a, b) => b.depth - a.depth)
    .map((i) => {
      const sh = shapes.get(i.id);
      const mine = own.has(i.id);
      const base = mine ? 0.5 : 0.16;
      const lines = sh.depths
        .map((d, n) => `<path d="${d}" fill="${NIGHT}" stroke="${darkHue(i.chapterId)}" stroke-opacity="${Math.max(0.06, base - (mine ? 0.04 : 0.02) * n).toFixed(2)}" stroke-width="${(1.1 * u).toFixed(2)}"/>`)
        .reverse()
        .join('');
      return lines;
    })
    .join('');
  const land = isl
    .map((i) => {
      const h = darkHue(i.chapterId);
      const mine = own.has(i.id);
      return `<path d="${shapes.get(i.id).coast}" fill="color-mix(in srgb, ${h} ${mine ? 32 : 9}%, ${NIGHT})" stroke="${h}" stroke-opacity="${mine ? 1 : 0.34}" stroke-width="${((mine ? 1.9 : 1.1) * u).toFixed(2)}" stroke-linejoin="round"/>`;
    })
    .join('');
  const label = names && members.length <= 8;
  const nameTags = isl
    .filter((i) => label && own.has(i.id))
    .map((i) => `<text x="${i.x}" y="${(shapes.get(i.id).foot + 17 * u).toFixed(1)}" text-anchor="middle" font-family="'Brygada 1918', Georgia, serif" font-style="italic" font-size="${(17 * u).toFixed(1)}" fill="#ECE8E0" stroke="${NIGHT}" stroke-width="${(5 * u).toFixed(1)}" paint-order="stroke">${esc(i.title)}</text>`)
    .join('');
  const current = legs
    .map((leg) => `<path d="${leg.d}" fill="none" stroke="#E5BE7E" stroke-width="${(3 * u).toFixed(2)}" stroke-linecap="round" stroke-dasharray="${(0.01 * u).toFixed(3)} ${(7 * u).toFixed(2)}"/>`)
    .join('');
  const [rx, ry] = chart.rose ?? [1480, 160];
  const rays = Array.from({ length: 16 }, (_, n) => {
    const a = (n / 16) * Math.PI * 2;
    return `<line x1="${rx}" y1="${ry}" x2="${rx + Math.cos(a) * 3000}" y2="${ry + Math.sin(a) * 3000}" stroke="#1F2943" stroke-width="${u.toFixed(2)}"/>`;
  }).join('');
  const map = `<svg width="${PW}" height="${PH}" viewBox="${vb}" style="position:absolute;right:0;top:0">${rays}${seas}${land}${current}${nameTags}</svg>`;
  const fade = `<div style="position:absolute;inset:0;background:linear-gradient(to right, ${NIGHT} 0, ${NIGHT} 44%, rgba(13,19,36,.82) 50%, rgba(13,19,36,0) 62%),linear-gradient(to top, ${NIGHT} 0, ${NIGHT} 11%, rgba(13,19,36,0) 22%)"></div>`;
  return map + fade;
}

/** Stránka tématu: noc, vlevo téma a jeho otázka, vpravo ostrovy světů s tématem a zlatý proud mezi nimi. */
function themeHtml(theme) {
  const list = themedWorlds(theme.slug);
  return `<div class="card" style="background:#0D1324;color:#ECE8E0">${seaFocus(list.map((w) => w.id))}
<div style="position:absolute;left:80px;top:64px">${nightBrand()}</div>
<div style="position:absolute;left:80px;top:178px;width:540px">
<p class="mono" style="margin:0;font-size:22px;color:#E5BE7E">Téma</p>
<h1 id="it" style="margin:14px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.025em;color:#F4F1EA">${esc(cs(theme.label))}</h1>
<p id="in" style="margin:24px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:27px;line-height:1.32;color:#C9CEDA">${esc(cs(theme.question))}</p>
</div>
${nightFoot(`Proud na Moři světů, ${plural(list.length, 'svět', 'světy', 'světů')}`)}
</div>`;
}

/** Hlubina času: noc, vpravo sloupce všech světů od hladiny do hloubky paměti (logaritmicky), plná část = období her. */
function deepHtml(deep) {
  const rows = worlds
    .map((w) => ({ w, d: deep.DEEP_TIME[w.id] }))
    .filter((r) => r.d)
    .map((r) => ({ ...r, s: deep.summarize(r.d) }))
    .sort((a, b) => b.s.deepestMid - a.s.deepestMid);
  const X0 = 690;
  const X1 = 1150;
  const TOP = 92;
  const H = 400;
  const step = (X1 - X0) / rows.length;
  const bw = Math.max(4, step - 3.2);
  const y = (years) => TOP + (H * Math.min(9.3, Math.log10(1 + Math.max(0, years)))) / 9.3;
  const NIGHT = '#0D1324';
  const ticks = [
    [1000, 'tisíc let'],
    [1e6, 'milion let'],
    [1e9, 'miliarda let'],
  ]
    .map(([v, t]) => `<line x1="${X0 - 6}" x2="${X1}" y1="${y(v)}" y2="${y(v)}" stroke="#1F2943" stroke-width="1"/><text x="${X0 - 14}" y="${y(v) + 5}" text-anchor="end" font-family="'Source Serif 4',Georgia,serif" font-style="italic" font-size="16" fill="#8E97AD">${t}</text>`)
    .join('');
  const cols = rows
    .map((r, i) => {
      const x = X0 + i * step + (step - bw) / 2;
      const h = darkHue(r.w.chapterId);
      const deepY = y(r.s.deepest);
      const playY = y(r.s.played);
      const myth = r.s.hasMyth
        ? `<line x1="${x + bw / 2}" x2="${x + bw / 2}" y1="${deepY + 3}" y2="${TOP + H + 22}" stroke="${h}" stroke-width="1.4" stroke-dasharray="0.1 5" stroke-linecap="round" opacity=".8"/><circle cx="${x + bw / 2}" cy="${TOP + H + 28}" r="3.6" fill="none" stroke="${h}" stroke-width="1.4"/>`
        : '';
      return `${myth}<rect x="${x.toFixed(1)}" y="${TOP}" width="${bw.toFixed(1)}" height="${Math.max(2, deepY - TOP).toFixed(1)}" fill="color-mix(in srgb, ${h} 36%, ${NIGHT})"/><rect x="${x.toFixed(1)}" y="${TOP}" width="${bw.toFixed(1)}" height="${Math.max(2, playY - TOP).toFixed(1)}" fill="${h}"/>`;
    })
    .join('');
  const svg = `<svg width="1200" height="630" style="position:absolute;left:0;top:0">${ticks}<line x1="${X0 - 6}" x2="${X1}" y1="${TOP}" y2="${TOP}" stroke="#ECE8E0" stroke-opacity=".7" stroke-width="1.5"/><text x="${X0 - 14}" y="${TOP + 5}" text-anchor="end" font-family="'Source Serif 4',Georgia,serif" font-style="italic" font-size="16" fill="#C9CEDA">teď</text>${cols}</svg>`;
  const deepest = rows[0];
  const shallow = rows.filter((r) => r.s.deepest > 0).at(-1);
  return `<div class="card" style="background:${NIGHT};color:#ECE8E0">${svg}
<div style="position:absolute;left:80px;top:64px">${nightBrand()}</div>
<div style="position:absolute;left:80px;top:182px;width:450px">
<h1 style="margin:0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:84px;line-height:.98;letter-spacing:-.025em;color:#F4F1EA">Hlubina času</h1>
<p style="margin:24px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:27px;line-height:1.32;color:#C9CEDA">Jak hluboko do minulosti sahá paměť každého světa.</p>
</div>
${nightFoot(`Od ${deep.formatDuration(shallow.s.deepest, 'cs')} po ${deep.formatDuration(deepest.s.deepest, 'cs')}`)}
</div>`;
}

/** Galerie triád: papír, vpravo tři viněty (prvotní hřích, ústřední dilema, hlavní tajemství). */
function triadsHtml(jpegSize) {
  const tt = JSON.parse(readFileSync(join(root, 'data/meta/triad-types.json'), 'utf8'));
  const DIR = join(root, 'public/triady-obrazky');
  const name = (list, id) => cs((Array.isArray(list) ? list : Object.values(list)).find((x) => x.id === id)?.label ?? (Array.isArray(list) ? undefined : list[id]?.label));
  const picks = [
    ['Prvotní hřích', 'krev-v-zakladech', name(tt.sinTypes, 'krev-v-zakladech')],
    ['Ústřední dilema', 'udrzet-nebo-skoncit', name(tt.dilemmaTypes, 'udrzet-nebo-skoncit')],
    ['Hlavní tajemství', 'postava-bez-tvare', name(tt.mysteryKinds, 'postava-bez-tvare')],
  ];
  const BOX = 186;
  const cells = picks
    .map(([part, id, label]) => {
      const img = join(DIR, `${id}.jpg`);
      const mask = join(DIR, 'maska', `${id}-light.png`);
      const s = jpegSize(img) ?? { width: 1, height: 1 };
      const f = Math.min(BOX / s.width, 230 / s.height);
      const w = Math.round(s.width * f);
      const h = Math.round(s.height * f);
      const m = existsSync(mask) ? `-webkit-mask-image:url(${dataUrl(mask, 'image/png')});-webkit-mask-size:100% 100%;` : '';
      return `<div style="width:${BOX}px;display:flex;flex-direction:column;align-items:center">
<div style="height:236px;display:flex;align-items:flex-end;justify-content:center"><img src="${dataUrl(img, 'image/jpeg')}" style="width:${w}px;height:${h}px;mix-blend-mode:multiply;filter:brightness(1.06) saturate(.8);${m}"></div>
<p class="mono" style="margin:18px 0 0;padding-top:10px;border-top:3px solid #17161A;width:100%;text-align:center;font-size:18px;color:#57534D">${esc(part)}</p>
<p style="margin:6px 0 0;text-align:center;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:21px;line-height:1.15">${esc(label ?? '')}</p>
</div>`;
    })
    .join('');
  const kinds = (x) => (Array.isArray(x) ? x.length : Object.keys(x).length);
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<div style="position:absolute;right:64px;top:70px;display:flex;gap:22px">${cells}</div>
${paperHead('', 'Galerie triád', 'Co se stalo na počátku, jakou otázku svět klade a co zůstane nevysvětleno.', { top: 176, width: 410, size: 80 })}
${paperFoot(`${kinds(tt.sinTypes)} prvotních hříchů, ${kinds(tt.dilemmaTypes)} dilemat a ${kinds(tt.mysteryKinds)} druhy tajemství`)}
</div>`;
}

/** Mapa souřadnic: papír, vpravo pět stupnic, v přihrádkách 1–5 světy jako čtverečky v barvě archetypu. */
function coordsHtml() {
  const axes = JSON.parse(readFileSync(join(root, 'data/meta/axes.json'), 'utf8')).axes;
  const NAMES = { hopeDespair: 'Vyhlídka', knownUnknown: 'Poznatelnost', intimateEpic: 'Měřítko', moralClarityAmbiguity: 'Morálka', realismMetaphysical: 'Realita' };
  const sorted = [...worlds].sort(byChapter);
  const BIN = 98;
  const GAP = 4;
  const SQ = 9;
  const PER = 9;
  const rows = axes
    .map((ax) => {
      const bins = [1, 2, 3, 4, 5]
        .map((v) => {
          const inBin = sorted.filter((w) => w.axes?.[ax.id]?.value === v);
          const sq = inBin
            .map((w, i) => `<span style="position:absolute;left:${(i % PER) * (SQ + 2)}px;top:${Math.floor(i / PER) * (SQ + 2)}px;width:${SQ}px;height:${SQ}px;background:${lightHue(w.chapterId)}"></span>`)
            .join('');
          return `<div style="position:relative;width:${BIN}px;height:34px;border-bottom:1px solid #B9B3A8">${sq}</div>`;
        })
        .join('');
      return `<div style="margin-bottom:9px">
<p style="margin:0 0 5px;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:20px;line-height:1.15">${esc(NAMES[ax.id] ?? ax.id)}</p>
<div style="display:flex;gap:${GAP}px">${bins}</div>
<p class="mono" style="margin:3px 0 0;display:flex;justify-content:space-between;font-size:14px;line-height:1.2;color:#57534D"><span>${esc(cs(ax.left))}</span><span>${esc(cs(ax.right))}</span></p>
</div>`;
    })
    .join('');
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<div style="position:absolute;right:76px;top:46px;width:${5 * BIN + 4 * GAP}px">${rows}</div>
${paperHead('', 'Mapa souřadnic', 'Kde leží všechny světy atlasu na pěti souřadnicích, od naděje po zoufalství.', { top: 176, width: 430, size: 80 })}
${paperFoot(`${plural(worlds.length, 'svět', 'světy', 'světů')} na pěti souřadnicích`)}
</div>`;
}

/** Vysvětlivky: papír, vpravo obsah legendy atlasu po oddílech. */
function notesHtml(sections, terms) {
  const items = sections
    .map((s, i) => `<div style="display:flex;align-items:baseline;gap:18px;padding:9px 0 10px;border-top:1px solid #D6D1C8"><span style="width:22px;font-family:'IBM Plex Mono',monospace;font-size:16px;color:#57534D">${i + 1}</span><span style="font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:23px;line-height:1.1">${esc(cs(s.short ?? s.title))}</span></div>`)
    .join('');
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<div style="position:absolute;right:86px;top:64px;width:440px;border-bottom:1px solid #D6D1C8;border-top:3px solid #17161A">${items}</div>
${paperHead('Metoda atlasu', 'Vysvětlivky', 'Co znamenají pojmy, značky a stupnice, které v atlasu potkáš.', { top: 168, width: 470, size: 84 })}
${paperFoot(`${plural(terms, 'heslo', 'hesla', 'hesel')} od A do Z`)}
</div>`;
}

/** Anatomie herního lore: papír, kresba kalamáře přes masku, název a otázka eseje. */
function anatomyHtml() {
  const raw = readFileSync(join(root, 'content/essays/anatomie-herniho-lore.md'), 'utf8');
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*/);
  const meta = (key) => (fm ? new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm').exec(fm[1])?.[1]?.trim() : undefined);
  const body = fm ? raw.slice(fm[0].length) : raw;
  const minutes = Math.max(1, Math.round(body.replace(/[#>*_`|[\]()-]+/g, ' ').split(/\s+/).filter(Boolean).length / 200));
  const img = join(IMG_DIR, 'anatomie-herniho-lore-1.jpg');
  const mask = join(IMG_DIR, 'maska', 'anatomie-herniho-lore-1-light.png');
  const m = existsSync(mask) ? `-webkit-mask-image:url(${dataUrl(mask, 'image/png')});-webkit-mask-size:100% 100%;` : '';
  return `<div class="card" style="background:#F4F2EE;color:#17161A">
<img src="${dataUrl(img, 'image/jpeg')}" style="position:absolute;right:-6px;top:26px;width:760px;height:470px;object-fit:cover;mix-blend-mode:multiply;filter:brightness(1.06) saturate(.8);${m}">
<div style="position:absolute;left:80px;top:56px">${brand()}</div>
<div style="position:absolute;left:80px;top:160px;width:430px">
<p class="mono" style="margin:0;font-size:20px;color:#57534D">${esc(`${meta('kicker') ?? 'Esej'} · ${minutes} min čtení`)}</p>
<h1 style="margin:18px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:72px;line-height:.98;letter-spacing:-.025em">${esc(meta('title') ?? 'Anatomie herního lore')}</h1>
<p style="margin:22px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:26px;line-height:1.3;color:#2B2A2E">${esc(meta('tagline') ?? '')}</p>
</div>
${paperFoot(`Rozbor ${plural(worlds.length, 'herního světa', 'herních světů', 'herních světů')} a teorie, na které atlas stojí`)}
</div>`;
}

/** Kontakt: noc, vlevo výzva, vpravo velký znak lodi. */
function contactHtml() {
  return `<div class="card" style="background:#0D1324;color:#ECE8E0">
<div style="position:absolute;right:96px;top:92px;opacity:.96">${mark('#F4F1EA', '#E5BE7E', '#AEB3BE', 270)}</div>
<div style="position:absolute;left:80px;top:84px;width:640px">
${nightBrand(32)}
<p class="mono" style="margin:56px 0 0;font-size:22px;color:#E5BE7E">Kontakt</p>
<h1 style="margin:12px 0 0;font-family:'Brygada 1918',Georgia,serif;font-weight:600;font-size:96px;line-height:.95;letter-spacing:-.025em;color:#F4F1EA">Napiš mi</h1>
<p style="margin:24px 0 0;font-family:'Brygada 1918',Georgia,serif;font-style:italic;font-size:30px;line-height:1.32;color:#C9CEDA;max-width:560px">Našel jsi chybu, chybí ti v atlasu svět, nebo máš nápad?</p>
</div>
${nightFoot('Oprava faktu, návrh světa, spolupráce')}
</div>`;
}

async function main() {
  const outDir = join(root, 'public/og');
  mkdirSync(join(outDir, 'worlds'), { recursive: true });
  const browser = await chromium.launch(process.env.HBW_OG_CHROMIUM ? { executablePath: process.env.HBW_OG_CHROMIUM } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><html lang="cs"><head><meta charset="utf-8">${fontHead()}<style>${BASE_CSS}</style></head><body><div id="root"></div></body></html>`, { waitUntil: 'networkidle' });

  const render = async (html, file) => {
    await page.evaluate((h) => {
      document.getElementById('root').innerHTML = h;
    }, html);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(fitText);
    await page.screenshot({ path: file, type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  };

  const only = process.argv.slice(2);
  const want = (name) => only.length === 0 || only.includes(name);
  let done = 0;
  if (want('site')) {
    await render(siteHtml(), join(outDir, 'site.jpg'));
    done++;
  }
  if (want('o-atlasu')) {
    await render(aboutHtml(), join(outDir, 'o-atlasu.jpg'));
    done++;
  }
  if (want('teoreticke-zazemi')) {
    await render(theoryHtml(), join(outDir, 'teoreticke-zazemi.jpg'));
    done++;
  }
  if (want('compare')) {
    await render(compareHtml(), join(outDir, 'compare.jpg'));
    done++;
  }
  if (want('more')) {
    await render(seaHtml(), join(outDir, 'more-svetu.jpg'));
    done++;
  }
  mkdirSync(join(outDir, 'ostrovy'), { recursive: true });
  const charted = JSON.parse(readFileSync(join(root, 'data/meta/sea-chart.json'), 'utf8')).worlds;
  for (const w of worlds) {
    if (!charted[w.id] || (!want('ostrovy') && !want(w.id))) continue;
    await render(islandHtml(w), join(outDir, 'ostrovy', `${w.id}.jpg`));
    done++;
  }
  if (want('archetypy-index')) {
    await render(archetypesIndexHtml(), join(outDir, 'archetypy.jpg'));
    done++;
  }
  mkdirSync(join(outDir, 'archetypy'), { recursive: true });
  for (const ch of chapters) {
    if (!want('archetypy') && !want(ch.id)) continue;
    await render(archetypeHtml(ch), join(outDir, 'archetypy', `${ch.id}.jpg`));
    done++;
  }
  for (const w of worlds) {
    if (!want(w.id)) continue;
    await render(worldHtml(w), join(outDir, 'worlds', `${w.id}.jpg`));
    done++;
  }
  // stránky bez vlastní karty (dávka A po auditech, 2026-12-19)
  if (want('temata')) {
    await render(themesIndexHtml(), join(outDir, 'temata.jpg'));
    done++;
  }
  mkdirSync(join(outDir, 'temata'), { recursive: true });
  const { themePageSlug } = await import('../src/lib/themes.ts');
  for (const theme of THEMES_TAX) {
    const pageSlug = themePageSlug(theme.slug);
    if ((!want('temata') && !want(pageSlug)) || themedWorlds(theme.slug).length === 0) continue;
    await render(themeHtml(theme), join(outDir, 'temata', `${pageSlug}.jpg`));
    done++;
  }
  if (want('hlubina-casu')) {
    await render(deepHtml(await import('../src/lib/deep-time.ts')), join(outDir, 'hlubina-casu.jpg'));
    done++;
  }
  if (want('galerie-triad')) {
    const { jpegSize } = await import('../src/lib/triad-images.ts');
    await render(triadsHtml(jpegSize), join(outDir, 'galerie-triad.jpg'));
    done++;
  }
  if (want('mapa-souradnic')) {
    await render(coordsHtml(), join(outDir, 'mapa-souradnic.jpg'));
    done++;
  }
  if (want('vysvetlivky')) {
    const { NOTE_SECTIONS } = await import('../data/meta/notes.ts');
    const { noteIndex } = await import('../src/lib/notes-index.ts');
    await render(notesHtml(NOTE_SECTIONS, noteIndex().length), join(outDir, 'vysvetlivky.jpg'));
    done++;
  }
  if (want('anatomie-herniho-lore')) {
    await render(anatomyHtml(), join(outDir, 'anatomie-herniho-lore.jpg'));
    done++;
  }
  if (want('kontakt')) {
    await render(contactHtml(), join(outDir, 'kontakt.jpg'));
    done++;
  }
  if (want('poetika')) {
    await render(poetikaHtml(), join(outDir, 'poetika.jpg'));
    done++;
  }
  if (want('putovani')) {
    await render(trailsIndexHtml(), join(outDir, 'putovani.jpg'));
    done++;
  }
  mkdirSync(join(outDir, 'putovani'), { recursive: true });
  for (const t of TRAILS) {
    const slug = TRAIL_SLUGS[t.id];
    if (!want(slug) && !want('putovani')) continue;
    if (!existsSync(join(root, 'content/trails', `${slug}.md`))) continue;
    await render(trailHtml(t), join(outDir, 'putovani', `${slug}.jpg`));
    done++;
  }
  await browser.close();
  console.log(`Hotovo: ${done} karet v public/og/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

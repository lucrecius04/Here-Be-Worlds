/**
 * Kontrola skládaných vrstev Moře světů (B29 v docs/mapa-pohledy-a-grafika.md).
 *
 * Mapa smí mít v prohlížeči jen tyto skládané vrstvy: základ a vrch (`.sc-layer`), tři sady vlnek
 * (`.sc-waves__set`) a plátna. Jakmile se uvnitř SVG mapy začne něco skládat zvlášť (animace `transform`
 * nebo `opacity` na prvku SVG, průhledná skupina s průhlednými dětmi, text ve zvětšené skupině), rozpadne se
 * kresba na desítky obřích vrstev a mapa při přibližování na počítači problikává. Skript projde stavy mapy
 * v celé obrazovce, vypíše vrstvy a skončí chybou, když najde vrstvu navíc.
 *
 * Použití: nejdřív `npm run build && npm run preview` (nebo `npm run dev`), pak
 *   npm run sea-layers                    … výchozí adresa http://localhost:4321/Here-Be-Worlds/more-svetu/
 *   npm run sea-layers -- http://localhost:4330/Here-Be-Worlds/more-svetu/
 * Potřebuje Playwright s Chromiem (jako `npm run og`); vlastní Chromium: HBW_OG_CHROMIUM=<cesta>.
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Chybí Playwright. Nainstaluj: npm i -D playwright && npx playwright install chromium');
  process.exit(1);
}

const BASE = process.argv[2] || 'http://localhost:4321/Here-Be-Worlds/more-svetu/';
/** stav = jméno | parametry adresy | kolik zářezů kolečka přiblížit | kde stojí kurzor (výchozí 1190, 450) */
const CASES = [
  ['přehled', '', 0],
  ['přiblíženo', '', 6],
  ['hodně přiblíženo', '', 11],
  ['ostrov vybraný', '?ostrov=mass-effect', 3],
  ['kraj', '?kraj=sci-fi', 2],
  ['plavba ve scénách', '?plavba=prace-ktera-nikdy-nekonci', 0],
  ['plavba ve scénách zblízka', '?plavba=prace-ktera-nikdy-nekonci', 7],
  ['plavba s deníkem', '?plavba=na-mrtvole-boha', 5],
  ['Počasí', '?pohled=pocasi', 6],
  ['Moc', '?pohled=moc', 6],
  ['Řád', '?pohled=rad', 6],
  ['Vody', '?pohled=vody', 6],
  ['Kompas', '?pohled=kompas', 6],
  ['Proudy', '?pohled=proudy', 6],
  ['Vraky', '?pohled=vraky', 8],
  ['Tajemství', '?pohled=tajemstvi', 8],
  ['Příšery', '?pohled=prisery', 3],
  ['Počasí s filtrem', '?pohled=pocasi&jen=mlha', 4],
  ['mapujeme a nově zmapováno', '?navrh', 9],
  ['u kartuše', '', 5, [560, 760]],
  ['u kartuše zblízka', '', 8, [560, 760]],
  ['u měřítka', '', 6, [1500, 800]],
  ['u růžice', '', 6, [1500, 260]],
  ['Tajemství u měřítka', '?pohled=tajemstvi', 7, [1500, 800]],
];
/** vrstvy, které k mapě patří (jméno prvku a třída) */
const ALLOWED = /^(DIV\.sc-layer|svg\.sc-waves__set|CANVAS\.)/;

const browser = await chromium.launch(process.env.HBW_OG_CHROMIUM ? { executablePath: process.env.HBW_OG_CHROMIUM } : {});
let bad = 0;
for (const [name, query, notches, at] of CASES) {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    sessionStorage.setItem('hbw_sea_intro', '1');
    localStorage.setItem('hbw_theme', 'dark');
  });
  await page.goto(BASE + query);
  await page.waitForTimeout(3000);
  await page.locator('.sc-full-ctl').first().click().catch(() => {});
  await page.waitForTimeout(1200);
  const cdp = await ctx.newCDPSession(page);
  const [cx, cy] = at || [1190, 450];
  await page.mouse.move(cx, cy);
  for (let i = 0; i < notches; i++) {
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: cx, y: cy, deltaX: 0, deltaY: -100 });
    await page.waitForTimeout(350);
  }
  await page.waitForTimeout(1500);
  await cdp.send('DOM.enable');
  let layers = [];
  cdp.on('LayerTree.layerTreeDidChange', (e) => {
    if (e.layers) layers = e.layers;
  });
  await cdp.send('LayerTree.enable');
  await page.waitForTimeout(700);
  const mine = [];
  for (const l of layers) {
    if (!l.backendNodeId || !l.drawsContent) continue;
    let who = '';
    let inMap = false;
    try {
      const d = await cdp.send('DOM.describeNode', { backendNodeId: l.backendNodeId });
      const a = d.node.attributes || [];
      const ci = a.indexOf('class');
      who = d.node.nodeName + (ci >= 0 ? '.' + a[ci + 1].split(' ')[0] : '.');
      // jen vrstvy uvnitř mapy (ne značky v legendě, kartě nebo deníku)
      const { object } = await cdp.send('DOM.resolveNode', { backendNodeId: l.backendNodeId });
      const r = await cdp.send('Runtime.callFunctionOn', {
        objectId: object.objectId,
        functionDeclaration: 'function () { const e = this.nodeType === 1 ? this : this.parentElement; return !!(e && e.closest(".sc-layer, .sc-fx")); }',
        returnByValue: true,
      });
      inMap = r.result.value === true;
    } catch {
      /* uzel mezitím zmizel */
    }
    if (!who || !inMap) continue;
    mine.push({ who, w: l.width, h: l.height });
  }
  const extra = mine.filter((l) => !ALLOWED.test(l.who));
  const mpx = mine.reduce((s, l) => s + l.w * l.h, 0) / 1e6;
  console.log(`${extra.length ? '✗' : '✓'} ${name.padEnd(28)} vrstev mapy ${String(mine.length).padStart(2)}, plocha ${mpx.toFixed(0).padStart(3)} Mpx${extra.length ? '  NAVÍC: ' + extra.map((l) => `${l.who} ${l.w}×${l.h}`).join(', ') : ''}`);
  if (extra.length) bad++;
  await ctx.close();
}
await browser.close();
if (bad) {
  console.error(`\n${bad} stavů má skládané vrstvy navíc. Viz B29 v docs/mapa-pohledy-a-grafika.md.`);
  process.exit(1);
}
console.log('\nVšechny stavy v pořádku: mapa se skládá jen ze základu, vrchu, vlnek a pláten.');

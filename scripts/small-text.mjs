// Drobný text: projde stránky na třech šířkách a ohlásí viditelný text,
// který je na obrazovce menší, než dovoluje pravidlo webu
// (slova 12 px, čísla 11 px; text v SVG se počítá i s měřítkem kresby).
//
// Použití: node scripts/small-text.mjs [základní adresa] [--json]
// Výchozí adresa http://localhost:4329/Here-Be-Worlds (běžící `dist`).
// Chromium: HBW_OG_CHROMIUM nebo /usr/bin/google-chrome.

import { chromium } from 'playwright';

const BASE = (process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:4329/Here-Be-Worlds').replace(/\/$/, '');
const JSON_OUT = process.argv.includes('--json');

const PAGES = [
  '/',
  '/atlas/',
  '/svety/dark-souls/',
  '/svety/dark-souls/kronika/',
  '/svety/dark-souls/faktografie/',
  '/svety/dark-souls/anatomie-vypraveni/',
  '/srovnani/?w=dark-souls,elden-ring',
  '/srovnani/?w=dark-souls,elden-ring,hades',
  '/more-svetu/',
  '/putovani/',
  '/putovani/bohove-jako-bremeno/',
  '/archetypy/',
  '/archetypy/fantasy/',
  '/temata/',
  '/temata/smrt-a-nesmrtelnost/',
  '/hlubina-casu/',
  '/mapa-souradnic/',
  '/galerie-triad/',
  '/poetika-svetu/',
  '/poetika-svetu/cin-a-pravidla/',
  '/vysvetlivky/',
  '/o-atlasu/',
  '/teoreticke-zazemi/',
];

const WIDTHS = [
  { w: 390, h: 844, mobile: true },
  { w: 1024, h: 768, mobile: false },
  { w: 1440, h: 900, mobile: false },
];

const WORD_MIN = 12;
const NUM_MIN = 11;

function measure({ WORD_MIN, NUM_MIN }) {
  const out = [];
  const docW = document.documentElement.clientWidth;
  const isVisible = (el) => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (Number(cs.opacity) === 0) return false;
      if (n.hasAttribute('hidden') && n.tagName !== 'DETAILS') return false;
      if (n.classList.contains('sr-only') || n.classList.contains('visually-hidden')) return false;
      if (n.tagName === 'DETAILS' && !n.open && n !== el) {
        // obsah zavřeného details kromě summary není vidět
        const sum = n.querySelector(':scope > summary');
        if (!sum || !sum.contains(el)) return false;
      }
    }
    return true;
  };
  const selectorOf = (el) => {
    const pick = (n) => {
      const cls = [...(n.classList ?? [])].filter((c) => !/^(is|has)-/.test(c)).slice(0, 2).join('.');
      return n.tagName.toLowerCase() + (cls ? '.' + cls : '');
    };
    let n = el;
    // v SVG vezmi nejbližší prvek s třídou
    while (n && n.nodeType === 1 && !(n.classList && n.classList.length) && n.parentElement) n = n.parentElement;
    const p = n.parentElement;
    return (p ? pick(p) + ' > ' : '') + pick(n);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  let t;
  while ((t = walker.nextNode())) {
    const text = t.nodeValue.replace(/\s+/g, ' ').trim();
    if (!text) continue;
    const el = t.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TITLE', 'DESC'].includes(el.tagName)) continue;
    if (el.closest('title, desc, [aria-hidden="true"] title')) continue;
    if (!isVisible(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(t);
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (r.right < 0 || r.left > docW) continue; // mimo stránku do stran (posuvné lišty se počítají)
    let size = parseFloat(getComputedStyle(el).fontSize);
    if (el instanceof SVGElement) {
      const svgEl = el.closest('text') ?? el;
      const m = svgEl.getScreenCTM?.();
      if (m) size *= Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
    }
    // čísla a údaje stupnic (i s jednotkou: „1 000 let“, „před 4,5 mld. let“) a krajní slova časových os
    // („teď“, „dnes“, „mýtický čas“) mají mez čísel
    const numeric =
      (/\d/.test(text) && text.length <= 28) || /^(teď|dnes|now|today|mýtus|mýtický čas|mythic time|N)$/i.test(text);
    const min = numeric ? NUM_MIN : WORD_MIN;
    if (size < min - 0.05) {
      out.push({ sel: selectorOf(el), size: Math.round(size * 10) / 10, text: text.slice(0, 40), numeric });
    }
  }
  return out;
}

const browser = await chromium.launch({ executablePath: process.env.HBW_OG_CHROMIUM ?? '/usr/bin/google-chrome' });
const report = [];
for (const vp of WIDTHS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
  });
  const page = await ctx.newPage();
  for (const path of PAGES) {
    try {
      await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
    } catch {
      await page.waitForTimeout(1500);
    }
    // nech doběhnout vynoření a líné kresby
    await page.evaluate(async () => {
      const step = innerHeight * 0.9;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(600);
    const found = await page.evaluate(measure, { WORD_MIN, NUM_MIN });
    const groups = new Map();
    for (const f of found) {
      const key = f.sel;
      const g = groups.get(key) ?? { sel: key, min: f.size, count: 0, sample: f.text };
      g.count++;
      if (f.size < g.min) { g.min = f.size; g.sample = f.text; }
      groups.set(key, g);
    }
    for (const g of groups.values()) report.push({ width: vp.w, page: path, ...g });
  }
  await ctx.close();
}
await browser.close();

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 1));
} else {
  report.sort((a, b) => a.min - b.min);
  for (const r of report) {
    console.log(`${String(r.min).padStart(5)} px  ${String(r.width).padStart(4)}  ${r.page.padEnd(38)} ${r.sel}  ×${r.count}  „${r.sample}“`);
  }
  console.log(`\n${report.length} skupin pod hranicí (slova ${WORD_MIN} px, čísla ${NUM_MIN} px).`);
}

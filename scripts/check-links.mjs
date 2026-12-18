/**
 * Kontrola odkazů v hotovém webu (dávka 4, 2026-12-18): každý vnitřní odkaz v dist/ musí vést na existující
 * stránku nebo soubor; kotva se hlásí, když na cílové stránce v HTML chybí (kotvy, které vznikají až v prohlížeči,
 * vypíše zvlášť jako upozornění). Spuštění: node scripts/check-links.mjs [dist] [základ webu]
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const base = (process.argv[3] ?? process.env.HBW_BASE ?? '/Here-Be-Worlds/').replace(/\/$/, '');

const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) htmlFiles.push(p);
  }
})(dist);

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decodeURIComponent(m[1].replace(/&amp;/g, '&')))));
  }
  return idCache.get(file);
};
const isRedirect = (file) => /<meta name="robots" content="noindex"[^>]*>\s*<link rel="canonical"/.test(readFileSync(file, 'utf8').slice(0, 800));

const broken = [];
const missingAnchors = new Map();
let checked = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(/\shref="([^"]+)"/g)) {
    let href = m[1].replace(/&amp;/g, '&');
    if (!href.startsWith(`${base}/`) && href !== base) continue;
    checked += 1;
    const [pathAndQuery, hash = ''] = href.split('#');
    const path = decodeURIComponent(pathAndQuery.split('?')[0].slice(base.length) || '/');
    let target = join(dist, path);
    if (path.endsWith('/')) target = join(target, 'index.html');
    else if (!existsSync(target) && existsSync(join(target, 'index.html'))) target = join(target, 'index.html');
    if (!existsSync(target)) {
      broken.push(`${file.slice(dist.length)} → ${href}`);
      continue;
    }
    if (hash && target.endsWith('.html') && !isRedirect(target)) {
      const id = decodeURIComponent(hash);
      if (!idsOf(target).has(id)) {
        const key = `${path}#${id}`;
        missingAnchors.set(key, (missingAnchors.get(key) ?? 0) + 1);
      }
    }
  }
}

console.log(`Stránek ${htmlFiles.length}, vnitřních odkazů ${checked}.`);
if (missingAnchors.size) {
  console.log(`\nKotvy, které v HTML nejsou (mohou vznikat až v prohlížeči): ${missingAnchors.size}`);
  for (const [k, n] of [...missingAnchors].sort((a, b) => b[1] - a[1]).slice(0, 60)) console.log(`  ${n}× ${k}`);
}
if (broken.length) {
  console.log(`\nNeexistující cíle: ${broken.length}`);
  for (const b of [...new Set(broken)].slice(0, 80)) console.log(`  ${b}`);
  process.exit(1);
}
console.log('\nVšechny vnitřní odkazy vedou na existující stránky.');

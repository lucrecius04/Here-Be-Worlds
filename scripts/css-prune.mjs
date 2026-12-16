// Odstraní ze stylů pravidla, jejichž selektory míří jen na třídy, které se v kódu nikde nepoužívají.
// Spuštění: node scripts/css-prune.mjs [--write] [soubor.css …]
// Bez --write jen vypíše, co by odstranil. Třída je živá, když se její jméno objeví v src (tsx, ts, astro, md, json)
// nebo když kód skládá její jméno z předpony (`neco--${…}`, 'neco-' + …). Výsledek vždy ověřit snímky.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const write = process.argv.includes('--write');
const only = process.argv.slice(2).filter((a) => a.endsWith('.css'));

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|astro|mjs|json|md)$/.test(f)) out.push(p);
  }
  return out;
}
const src = [...walk(join(root, 'src')), ...walk(join(root, 'data')), ...walk(join(root, 'content')), ...walk(join(root, 'scripts'))].map((f) => readFileSync(f, 'utf8')).join('\n');
const tokens = new Set(src.match(/[A-Za-z][\w-]*/g));
// předpony skládaných tříd: `abc--${`, `abc-${`, 'abc--' + , "abc-" +
const prefixes = [...new Set([...src.matchAll(/([A-Za-z][\w-]{2,})(?:\$\{|['"]\s*\+)/g)].map((m) => m[1]))];
const alive = (c) => tokens.has(c) || prefixes.some((p) => c.startsWith(p));

// rozdělení CSS na pravidla s ohledem na komentáře, řetězce a vnořené bloky
function parse(css) {
  const items = [];
  let i = 0;
  while (i < css.length) {
    const ws = css.slice(i).match(/^\s+/);
    if (ws) { items.push({ type: 'raw', text: ws[0] }); i += ws[0].length; continue; }
    if (css.startsWith('/*', i)) { const e = css.indexOf('*/', i) + 2; items.push({ type: 'raw', text: css.slice(i, e) }); i = e; continue; }
    // prelude až po { nebo ;
    let j = i, q = null;
    while (j < css.length) {
      const ch = css[j];
      if (q) { if (ch === q && css[j - 1] !== '\\') q = null; }
      else if (ch === '"' || ch === "'") q = ch;
      else if (css.startsWith('/*', j)) { j = css.indexOf('*/', j) + 1; }
      else if (ch === '{' || ch === ';') break;
      j++;
    }
    const prelude = css.slice(i, j);
    if (css[j] === ';') { items.push({ type: 'raw', text: css.slice(i, j + 1) }); i = j + 1; continue; }
    // najít odpovídající }
    let depth = 0, k = j; q = null;
    for (; k < css.length; k++) {
      const ch = css[k];
      if (q) { if (ch === q && css[k - 1] !== '\\') q = null; continue; }
      if (ch === '"' || ch === "'") { q = ch; continue; }
      if (css.startsWith('/*', k)) { k = css.indexOf('*/', k) + 1; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) break; }
    }
    const body = css.slice(j + 1, k);
    if (prelude.trim().startsWith('@')) {
      const kw = prelude.trim().split(/\s/)[0];
      if (['@media', '@supports', '@layer', '@container'].includes(kw)) items.push({ type: 'at', prelude, children: parse(body) });
      else items.push({ type: 'raw', text: css.slice(i, k + 1) });
    } else items.push({ type: 'rule', prelude, body });
    i = k + 1;
  }
  return items;
}

// rozdělení seznamu selektorů podle čárek mimo závorky
function splitSelectors(s) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out;
}
// selektor je mrtvý, když obsahuje třídu, která v kódu není (třídy uvnitř :not() se nepočítají)
// obsah funkčních pseudotříd (:is, :where, :not, :has…) se nepočítá: stačí jedna živá varianta
function stripFunctional(sel) {
  let out = '', depth = 0;
  for (let i = 0; i < sel.length; i++) {
    const ch = sel[i];
    if (ch === '(') { depth++; continue; }
    if (ch === ')') { depth--; continue; }
    if (depth === 0) out += ch;
  }
  return out;
}
const deadSel = (sel) => {
  const s = stripFunctional(sel);
  const classes = [...s.matchAll(/\.([A-Za-z][\w-]*)/g)].map((m) => m[1]);
  return classes.some((c) => !alive(c));
};

let removed = 0;
const log = [];
function emit(items) {
  let out = '';
  for (const it of items) {
    if (it.type === 'raw') out += it.text;
    else if (it.type === 'at') {
      const inner = emit(it.children);
      if (inner.trim().replace(/\/\*[\s\S]*?\*\//g, '').trim() === '') { removed++; continue; }
      out += `${it.prelude}{${inner}}`;
    } else {
      const sels = splitSelectors(it.prelude);
      const keep = sels.filter((s) => !deadSel(s));
      if (!keep.length) { removed++; log.push(it.prelude.trim().replace(/\s+/g, ' ').slice(0, 100)); continue; }
      if (keep.length === sels.length) { out += it.prelude + '{' + it.body + '}'; continue; }
      log.push('  part: ' + sels.filter(deadSel).map((s) => s.trim()).join(' | ').slice(0, 100));
      const lead = it.prelude.match(/^\s*/)[0];
      out += lead + keep.map((s) => s.trim()).join(',\n') + ' {' + it.body + '}';
    }
  }
  return out;
}

const dir = join(root, 'src/styles');
const files = only.length ? only.map((f) => join(dir, f.replace(/^.*\//, ''))) : readdirSync(dir).filter((f) => f.endsWith('.css')).map((f) => join(dir, f));
let total = 0;
for (const f of files) {
  const css = readFileSync(f, 'utf8');
  removed = 0; log.length = 0;
  const next = emit(parse(css)).replace(/\n{3,}/g, '\n\n');
  const lines = css.split('\n').length - next.split('\n').length;
  total += lines;
  if (removed || lines) console.log(`${f.replace(root, '')}: ${removed} pravidel, ${lines} řádků`);
  if (process.argv.includes('-v')) for (const l of log) console.log('   ', l);
  if (write) writeFileSync(f, next);
}
console.log('celkem řádků', total);

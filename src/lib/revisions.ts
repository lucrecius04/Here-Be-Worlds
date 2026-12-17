import { execFileSync } from 'node:child_process';

/**
 * Datum poslední úpravy textu (2026-12-17, majitel: pod kronikou a esejí putování „Naposledy upraveno …“).
 * Bere se z historie gitu při sestavení (deploy.yml stahuje celou historii, `fetch-depth: 0`).
 * Bez gitu nebo bez historie vrátí null a řádek se neukáže. Jen při sestavení.
 */
const cache = new Map<string, string | null>();

export function lastEdited(path: string): string | null {
  if (cache.has(path)) return cache.get(path)!;
  let out: string | null = null;
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', path], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    out = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  } catch {
    out = null;
  }
  cache.set(path, out);
  return out;
}

const MONTHS_CS = ['ledna', 'února', 'března', 'dubna', 'května', 'června', 'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];

/** „17. prosince 2026“ */
export function formatEditedCs(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}. ${MONTHS_CS[m - 1]} ${y}`;
}

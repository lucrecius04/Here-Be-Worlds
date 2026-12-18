import { canonicalPath } from './paths';

/** Normalize site base path for link building (GitHub Pages subpath). */
export function normalizeBasePath(base: string): string {
  if (!base || base === '/') return '';
  return base.replace(/\/$/, '');
}

/**
 * Odkaz uvnitř webu se základem nasazení. Starou adresu (/worlds/…?view=…, /compare/, /notes/…) převede
 * na novou (`canonicalPath` v paths.ts), takže odkazy z textů kronik, esejí a dat vedou rovnou na cíl.
 */
export function withBase(base: string, path: string): string {
  const root = normalizeBasePath(base);
  const segment = path.startsWith('/') ? path : `/${path}`;
  return `${root}${canonicalPath(segment)}`;
}

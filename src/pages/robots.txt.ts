/* robots.txt (2026-12-14). Na GitHub Pages projektu leží pod základem webu, kde ho vyhledávače
   nečtou (čtou jen kořen domény); začne platit s vlastní doménou. Mapu webu jde do té doby
   ohlásit přímo v Google Search Console. */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const origin = (site ?? new URL('https://lucrecius04.github.io')).origin;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${origin}${base}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

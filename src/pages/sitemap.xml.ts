/* Mapa webu pro vyhledávače (dávka D rozboru „Stavba celého webu“, 2026-12-14): jen stránky,
   které se smí najít (bez přesměrování, náhledů a sdílecích adres ostrovů). Adresa je absolutní
   podle `site` (HBW_SITE) a základu webu (HBW_BASE). */
import type { APIRoute } from 'astro';
import { sitemapPaths } from '../lib/sitemap';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const origin = (site ?? new URL('https://lucrecius04.github.io')).origin;
  const urls = sitemapPaths()
    .map((path) => `  <url><loc>${origin}${base}${path}</loc></url>`)
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

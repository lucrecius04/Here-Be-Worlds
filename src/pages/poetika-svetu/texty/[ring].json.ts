import type { APIRoute, GetStaticPaths } from 'astro';
import { RING_IDS, ringTexts } from '../../../lib/narration-pages';

/** Celé texty nástrojů jednoho kruhu; stránka Poetika světů si je stáhne až při rozbalení nástroje. */
export const getStaticPaths: GetStaticPaths = () => RING_IDS.map((ring) => ({ params: { ring } }));

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(ringTexts(String(params.ring))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

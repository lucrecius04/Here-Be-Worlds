import type { APIRoute, GetStaticPaths } from 'astro';
import { scriptFiles } from '../../../lib/sea-voyages';
import type { VoyageScript } from '../../../lib/voyage-scenes';

/** Scénář plavby jako statický soubor; Moře světů si ho stáhne až po vyplutí (src/lib/sea-voyages.ts). */
export const getStaticPaths: GetStaticPaths = () => scriptFiles().map(({ file, script }) => ({ params: { slug: file }, props: { script } }));

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify((props as { script: VoyageScript }).script), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

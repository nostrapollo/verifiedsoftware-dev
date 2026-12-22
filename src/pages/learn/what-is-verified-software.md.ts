import type { APIRoute } from 'astro';
import { CORE_PAGES_MD } from '../../data/pages-md';

export const GET: APIRoute = () =>
  new Response(CORE_PAGES_MD['what-is-verified-software'].body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });

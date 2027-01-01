import type { APIRoute } from 'astro';
import { GET as readScores, POST as submitScore } from '../../server/wave/handlers';
export const prerender = false;
async function uncached(response: Promise<Response>) {
  const result=await response;
  result.headers.set('Cache-Control','no-store');
  return result;
}
export const GET: APIRoute = ({ request }) => uncached(readScores(request));
export const POST: APIRoute = ({ request }) => uncached(submitScore(request));

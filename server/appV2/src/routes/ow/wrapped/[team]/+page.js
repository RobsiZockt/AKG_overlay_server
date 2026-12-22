import sample from "./data.js";

// /api is routed to another container by the proxy, so fetch from the browser only
export const ssr = false;

const FAKE = true; // set to false once the API is live

export async function load({ params, fetch }) {
  if (FAKE) {
    return { wrapped: { ...sample, team: { ...sample.team, name: params.team } } };
  }

  const { error } = await import('@sveltejs/kit');
  const res = await fetch(`/api/wrapped/${encodeURIComponent(params.team)}`);
  if (!res.ok) error(res.status, res.status === 404 ? 'Team not found' : 'Could not load team');
  return { wrapped: await res.json() };
}
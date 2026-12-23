import sample from "./data.js";
import { redirect, error } from '@sveltejs/kit';
// /api is routed to another container by the proxy, so fetch from the browser only
export const ssr = false;

const FAKE = false; // set to false once the API is live

export async function load({ params, fetch }) {
  if (FAKE) {
    return { wrapped: { ...sample, team: { ...sample.team, name: params.team } } };
  }
    const token = localStorage.getItem('token');
    if (!token) throw error(500, 'Internal Error');;
    
  const res = await fetch(`/api/wrapped/${encodeURIComponent(params.team)}`,{                   // any admin-only GET works
      headers: { Authorization: `Bearer ${token}` }
    });
  if (!res.ok) error(res.status, res.status === 404 ? 'Team not found' : 'Could not load team');
  return { wrapped: await res.json() };
}
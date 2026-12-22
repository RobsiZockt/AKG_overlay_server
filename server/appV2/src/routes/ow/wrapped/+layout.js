import { redirect, error } from '@sveltejs/kit';

// the token lives in localStorage, so this has to run in the browser only
export const ssr = false;

export async function load({ fetch, url }) {
  const loginUrl = `/login?redirect=${encodeURIComponent(url.pathname)}`;

  const token = localStorage.getItem('token');
  if (!token) throw redirect(302, loginUrl);                 // not logged in

  let res;
  try {
    res = await fetch('/api/me/previs', {                   // any admin-only GET works
      headers: { Authorization: `Bearer ${token}` }
    });
  } catch {
    throw error(503, 'Server not reachable');
  }

  if (res.status === 401) {                                  // token expired or invalid
    localStorage.removeItem('token');
    throw redirect(302, loginUrl);
  }
  if (res.status === 403) throw error(403, 'You do not have permission to view this page');
  if (!res.ok) throw error(res.status, 'Something went wrong');

  return { token };                                          // available as data.token in admin pages
}
const sites = ["ow","cast"];

export function reroute({ url }) {
  const sub = url.hostname.split('.')[0];
  if (sites.includes(sub)) return `/${sub}${url.pathname}`;
}
#!/usr/bin/env node
// Finds product page URLs on a brand's site from its public sitemap (the file sites publish for search engines).
// Respects robots.txt. Prints at most --max URLs per site.
//
//   node scripts/vegan-check/discover.mjs https://brand.example [--max 8] [--match wallet]
import { fileURLToPath } from 'node:url';
import { USER_AGENT, parseRobots, pathAllowed } from './crawl.mjs';
import { ensureProxySupport } from './proxy.mjs';

const get = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': USER_AGENT, accept: 'application/xml,text/xml,text/plain,*/*' }, signal: AbortSignal.timeout(20000), redirect: 'follow' });
  return { status: res.status, text: res.status === 200 ? await res.text() : '' };
};
const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, '&'));

export async function discover(site, { max = 8, match = null, maxSitemaps = 4 } = {}) {
  const origin = new URL(site).origin;
  const robots = await get(`${origin}/robots.txt`).catch(() => ({ status: 0, text: '' }));
  const rules = robots.status === 200 ? parseRobots(robots.text) : [];
  const declared = [...robots.text.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  // Try the sitemaps the site declares, plus its own /sitemap.xml (declared ones may live on another domain).
  const queue = [...new Set([...declared.filter((d) => new URL(d).origin === origin), `${origin}/sitemap.xml`, ...declared])];
  const seen = new Set();
  const products = [];
  const looksLikeProduct = (u) => /\/(products?|shop|p|item)\//i.test(new URL(u).pathname) && !/\.(jpg|jpeg|png|webp|gif)$/i.test(u);

  while (queue.length && seen.size < maxSitemaps + 6 && products.length < 400) {
    const sm = queue.shift();
    if (seen.has(sm)) continue;
    seen.add(sm);
    const r = await get(sm).catch(() => ({ status: 0, text: '' }));
    if (r.status !== 200) continue;
    for (const u of locs(r.text)) {
      if (/\.xml(\?|$)/i.test(u)) {
        // Prefer sitemaps that look like product lists.
        if (/product|shop|catalog/i.test(u)) queue.unshift(u);
        else if (queue.length < maxSitemaps) queue.push(u);
      } else if (looksLikeProduct(u) && pathAllowed(rules, new URL(u).pathname)) {
        products.push(u);
      }
    }
  }
  let list = [...new Set(products)];
  if (match) list = list.filter((u) => new RegExp(match, 'i').test(u));
  return { origin, found: list.length, urls: list.slice(0, max) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  ensureProxySupport();
  const args = process.argv.slice(2);
  const site = args.find((a) => /^https?:/.test(a));
  const num = (flag, d) => (args.includes(flag) ? Number(args[args.indexOf(flag) + 1]) || d : d);
  const match = args.includes('--match') ? args[args.indexOf('--match') + 1] : null;
  if (!site) {
    console.error('Usage: node scripts/vegan-check/discover.mjs https://brand.example [--max 8] [--match word]');
    process.exit(1);
  }
  const r = await discover(site, { max: num('--max', 8), match });
  console.error(`${r.origin}: ${r.found} product URLs found, showing ${r.urls.length}`);
  for (const u of r.urls) console.log(u);
}

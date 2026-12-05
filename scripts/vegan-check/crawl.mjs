// Polite fetching: respects robots.txt, waits between requests to the same site,
// and gives up (never works around) logins, captchas or blocks.
export const USER_AGENT = 'VeganDuniyaVerifier/0.1 (catalog screening; respects robots.txt)';
const BOT_TOKEN = 'vegandunyaverifier';
const MAX_BYTES = 2_000_000;

const lastHit = new Map();
const robotsCache = new Map();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function isPrivateHost(hostname) {
  const h = hostname.toLowerCase();
  return (
    h === 'localhost' ||
    h.endsWith('.local') ||
    h === '::1' ||
    /^127\./.test(h) ||
    /^10\./.test(h) ||
    /^192\.168\./.test(h) ||
    /^169\.254\./.test(h) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(h)
  );
}

export function parseRobots(text) {
  // Returns the Disallow/Allow rules that apply to us (our own group, else "*").
  const groups = [];
  let current = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === 'user-agent') {
      if (!current || current.rules.length) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if ((key === 'disallow' || key === 'allow') && current) {
      current.rules.push({ allow: key === 'allow', path: value });
    }
  }
  const own = groups.find((g) => g.agents.includes(BOT_TOKEN));
  const star = groups.find((g) => g.agents.includes('*'));
  return (own ?? star)?.rules ?? [];
}

export function pathAllowed(rules, path) {
  // Longest matching rule wins; Allow beats Disallow on a tie. Empty Disallow = allow all.
  let best = null;
  for (const r of rules) {
    if (r.path === '') continue;
    const pattern = r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$');
    if (new RegExp('^' + pattern).test(path)) {
      if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
    }
  }
  return !best || best.allow;
}

async function politeWait(host, delayMs) {
  const wait = (lastHit.get(host) ?? 0) + delayMs - Date.now();
  if (wait > 0) await sleep(wait);
  lastHit.set(host, Date.now());
}

async function rawFetch(url, { timeoutMs = 15000, accept = 'text/html,application/xhtml+xml,application/json' } = {}) {
  const res = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, accept, 'accept-language': 'en-IN,en;q=0.8' },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
  });
  const buf = await res.arrayBuffer();
  const text = new TextDecoder('utf-8').decode(buf.byteLength > MAX_BYTES ? buf.slice(0, MAX_BYTES) : buf);
  return { status: res.status, finalUrl: res.url, contentType: res.headers.get('content-type') ?? '', text };
}

export async function robotsAllows(url, { delayMs = 2000 } = {}) {
  const u = new URL(url);
  let rules = robotsCache.get(u.origin);
  if (!rules) {
    try {
      await politeWait(u.host, delayMs);
      const r = await rawFetch(`${u.origin}/robots.txt`, { accept: 'text/plain' });
      rules = r.status === 200 ? parseRobots(r.text) : [];
    } catch {
      rules = [];
    }
    robotsCache.set(u.origin, rules);
  }
  return pathAllowed(rules, u.pathname + u.search);
}

const BLOCK_PAGE = /captcha|verify you are human|access denied|attention required|cf-browser-verification|enable javascript and cookies/i;

export async function fetchProductPage(url, { delayMs = 2000, allowLocal = false } = {}) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return { ok: false, status: null, state: 'bad_url', error: 'Not a valid URL' };
  }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, status: null, state: 'bad_url', error: 'Only http/https links are allowed' };
  if (!allowLocal && isPrivateHost(u.hostname)) return { ok: false, status: null, state: 'bad_url', error: 'Local/private addresses are not allowed' };

  if (!(await robotsAllows(url, { delayMs }))) {
    return { ok: false, status: null, state: 'skipped_robots', error: "The site's robots.txt does not allow this page. Skipped, not bypassed." };
  }

  try {
    await politeWait(u.host, delayMs);
    const r = await rawFetch(url);
    if ([401, 403, 429].includes(r.status) || (r.status === 503 && BLOCK_PAGE.test(r.text)) || (r.text.length < 30000 && BLOCK_PAGE.test(r.text) && r.status >= 400)) {
      return { ok: false, status: r.status, finalUrl: r.finalUrl, state: 'blocked', error: `Site blocked or asked for a login/captcha (HTTP ${r.status}). Skipped, not bypassed.` };
    }
    if (r.status === 404 || r.status === 410) return { ok: false, status: r.status, finalUrl: r.finalUrl, state: 'broken', error: `Page not found (HTTP ${r.status})` };
    if (r.status >= 400) return { ok: false, status: r.status, finalUrl: r.finalUrl, state: 'error', error: `HTTP ${r.status}` };
    if (!/html|xml/i.test(r.contentType)) return { ok: false, status: r.status, finalUrl: r.finalUrl, state: 'error', error: `Not a web page (${r.contentType || 'unknown type'})` };

    // Shopify stores expose a clean JSON for the product. Use it when present.
    let shopify = null;
    const m = new URL(r.finalUrl).pathname.match(/^(.*\/products\/[^/?#]+)/);
    if (m && /shopify/i.test(r.text.slice(0, 200000))) {
      try {
        await politeWait(u.host, delayMs);
        const js = await rawFetch(`${new URL(r.finalUrl).origin}${m[1]}.js`, { accept: 'application/json' });
        if (js.status === 200) shopify = JSON.parse(js.text);
      } catch {
        /* optional */
      }
    }
    return { ok: true, status: r.status, finalUrl: r.finalUrl, redirected: r.finalUrl.replace(/\/$/, '') !== url.replace(/\/$/, ''), html: r.text, shopify, state: 'fetched' };
  } catch (e) {
    return { ok: false, status: null, state: 'error', error: e?.name === 'TimeoutError' ? 'Timed out' : String(e?.cause?.code ?? e?.message ?? e) };
  }
}

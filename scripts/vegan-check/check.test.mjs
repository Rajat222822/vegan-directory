import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { analyzeHtml } from './analyze.mjs';
import { parseRobots, pathAllowed } from './crawl.mjs';
import { buildSql } from './report.mjs';
import { screenUrl } from './check.mjs';

const page = ({ ld, h1 = '', body = '', nav = '', desc = '' }) => `<!doctype html><html><head>
<title>x</title>${desc ? `<meta name="description" content="${desc}">` : ''}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head><body><nav>${nav}</nav><h1>${h1}</h1><main>${body}</main><footer>Wool, silk and leather in our other shop</footer></body></html>`;

const product = (name, description, extra = {}) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name,
  description,
  brand: { '@type': 'Brand', name: 'Test Brand' },
  offers: { '@type': 'Offer', price: '1499', priceCurrency: 'INR', availability: 'https://schema.org/InStock' },
  ...extra,
});

test('vegan claim + stated material + certifier -> likely_vegan (brand_declared, certifier flagged)', () => {
  const r = analyzeHtml(page({ ld: product('Cactus Wallet', 'Handcrafted from cactus leather (Desserto). 100% vegan, PETA-Approved Vegan.'), h1: 'Cactus Wallet' }));
  assert.equal(r.verdict, 'likely_vegan');
  assert.equal(r.proposed_level, 'brand_declared');
  assert.equal(r.price_inr, 1499);
  assert.ok(r.needs_owner.some((n) => /certifier/i.test(n)));
});

test('genuine leather -> not_vegan', () => {
  const r = analyzeHtml(page({ ld: product('Bifold Wallet', 'Classic bifold wallet in genuine leather with six card slots.'), h1: 'Bifold Wallet' }));
  assert.equal(r.verdict, 'not_vegan');
});

test('bare "leather wallet" with no vegan context -> not_vegan', () => {
  const r = analyzeHtml(page({ ld: product('Leather Wallet', 'A slim leather wallet.') }));
  assert.equal(r.verdict, 'not_vegan');
});

test('"vegan leather" with no material stated -> needs_review', () => {
  const r = analyzeHtml(page({ ld: product('Vegan Leather Tote', 'A roomy vegan leather tote for work.') }));
  assert.equal(r.verdict, 'needs_review');
  assert.match(r.reasons.join(' '), /not stated/i);
});

test('leather-free + negation lists do not trigger flags', () => {
  const r = analyzeHtml(page({ ld: product('Canvas Sneaker', 'Leather-free sneakers made from recycled PET canvas. No leather, wool or silk. Vegan.') }));
  assert.equal(r.verdict, 'likely_vegan');
  assert.equal(r.red_flags.length, 0);
});

test('beeswax in a product claiming vegan -> not_vegan', () => {
  const r = analyzeHtml(page({ ld: product('Lip Balm', 'Vegan lip balm. Ingredients: shea butter, beeswax, coconut oil.') }));
  assert.equal(r.verdict, 'not_vegan');
});

test('INCI animal names are caught (cera alba, adeps lanae)', () => {
  const r = analyzeHtml(page({ ld: product('Balm', 'Vegan balm. Ingredients: Cera Alba, Adeps Lanae, Aqua.') }));
  assert.equal(r.verdict, 'not_vegan');
});

test('faux fur and silk-like are fine', () => {
  const r = analyzeHtml(page({ ld: product('Jacket', 'Vegan jacket in polyester with faux fur trim and a silk-like satin lining.') }));
  assert.equal(r.verdict, 'likely_vegan');
});

test('"an alternative to (real) leather" is not a leather flag', () => {
  for (const d of [
    'An alternative to leather made of apple waste. 100% vegan. Material: apple fibre.',
    'Vegan bag, a substitute for real leather. Material: cork.',
    'Made from cork instead of genuine leather. Vegan.',
  ]) {
    const r = analyzeHtml(page({ ld: product('Bag', d) }));
    assert.equal(r.verdict, 'likely_vegan', d);
  }
});

test('cotton-silk blend and goose down are still caught', () => {
  assert.equal(analyzeHtml(page({ ld: product('Saree', 'Cotton silk blend saree. Vegan.') })).verdict, 'not_vegan');
  assert.equal(analyzeHtml(page({ ld: product('Jacket', 'Vegan-style jacket filled with goose down.') })).verdict, 'not_vegan');
});

test('design words and colours are not animal flags', () => {
  for (const d of [
    'Vegan wallet with a crocodile-inspired embossed texture. Material: PU.',
    'Faux leather sandal in crocodile-embossed tan. Vegan. PU upper.',
    'Vegan cork sandal. Wear it with an ivory or cream kurta. Material: cork.',
    'Vegan soap. Ingredients: olive oil, vegetable glycerin, clay.',
  ]) {
    const r = analyzeHtml(page({ ld: product('X', d) }));
    assert.equal(r.verdict, 'likely_vegan', d);
  }
});

test('"Is it real leather? No." is not a leather flag', () => {
  const r = analyzeHtml(page({ ld: product('Loafer', 'Vegan loafer. Material: microfibre upper.'), body: '<p>Before you buy. Is it real leather? No. The upper is a vegan material.</p>' }));
  assert.equal(r.verdict, 'likely_vegan');
});

test('leather in the menu/reviews becomes a note, not a verdict change', () => {
  const r = analyzeHtml(page({ ld: product('Tote', 'Vegan leather tote, PU upper.'), body: '<p>Review: the leather is too soft.</p>' }));
  assert.equal(r.verdict, 'likely_vegan');
  assert.ok(r.needs_owner.some((n) => /elsewhere on the page/i.test(n)));
});

test('suede plus a vegan claim goes to the owner, not an automatic "not vegan"', () => {
  assert.equal(analyzeHtml(page({ ld: product('Brogue', 'Vegan derby brogue. Finish: suede. Microfibre upper.') })).verdict, 'needs_review');
  assert.equal(analyzeHtml(page({ ld: product('Brogue', 'Derby brogue. Finish: suede.') })).verdict, 'not_vegan');
});

test('a price without a stated currency is never reported as INR', () => {
  const html = '<html><head><title>x</title></head><body><h1>Vegan cork wallet. Material: cork.</h1></body></html>';
  const r = analyzeHtml(html, { shopify: { title: 'Vegan cork wallet', description: 'Vegan. Made from cork.', price: 3200, available: true, vendor: 'V' } });
  assert.equal(r.price_inr, null);
  assert.equal(r.price_unconfirmed, 32);
  assert.ok(r.needs_owner.some((n) => /price/i.test(n)));
});

test('cruelty-free only is not vegan -> insufficient_evidence', () => {
  const r = analyzeHtml(page({ ld: product('Face Wash', 'A gentle cruelty-free face wash for daily use.') }));
  assert.equal(r.verdict, 'insufficient_evidence');
  assert.match(r.reasons.join(' '), /not the same as vegan/i);
});

test('navigation and footer text does not cause a false flag', () => {
  const r = analyzeHtml(page({ ld: product('Cork Wallet', 'Vegan wallet made from cork fabric.'), nav: '<a>Leather bags</a> <a>Wool scarves</a>' }));
  assert.equal(r.verdict, 'likely_vegan');
});

test('animal term only in page body (not product fields) -> needs_review, not not_vegan', () => {
  const r = analyzeHtml(page({ ld: product('Cork Wallet', 'Vegan wallet made from cork fabric.'), body: '<h2>You may also like</h2><p>Merino wool scarf</p>' }));
  assert.equal(r.verdict, 'needs_review');
});

test('partial range hint -> needs_review', () => {
  const r = analyzeHtml(page({ ld: product('Sandal', 'Some of our sandals are vegan. Made from canvas.') }));
  assert.equal(r.verdict, 'needs_review');
});

test('PU "vegan leather" gets a plastic note for the owner', () => {
  const r = analyzeHtml(page({ ld: product('Tote', 'Vegan leather tote, PU upper with cotton lining.') }));
  assert.equal(r.verdict, 'likely_vegan');
  assert.ok(r.needs_owner.some((n) => /plastic/i.test(n)));
});

test('quotes are short (no long copying of brand text)', () => {
  const long = 'This wallet is made with great care ' + 'word '.repeat(60) + 'genuine leather ' + 'word '.repeat(60);
  const r = analyzeHtml(page({ ld: product('W', long) }));
  for (const f of r.red_flags) assert.ok(f.quote.split(/\s+/).length <= 16);
});

test('robots.txt rules are respected', () => {
  const rules = parseRobots('User-agent: *\nDisallow: /cart\nDisallow: /admin\nAllow: /admin/public\n');
  assert.equal(pathAllowed(rules, '/products/a'), true);
  assert.equal(pathAllowed(rules, '/cart'), false);
  assert.equal(pathAllowed(rules, '/admin/x'), false);
  assert.equal(pathAllowed(rules, '/admin/public/x'), true);
  assert.equal(pathAllowed(parseRobots('User-agent: *\nDisallow: /'), '/products/a'), false);
});

test('generated SQL never approves or publishes anything', () => {
  const results = [
    { url: 'https://a.example/p/1', name: "Owner's Wallet", verdict: 'likely_vegan', reasons: ['ok'], certifications: [], vegan_claims: [{ quote: "100% vegan, it's cork" }], needs_owner: [] },
    { url: 'https://a.example/p/2', name: 'B', verdict: 'not_vegan', reasons: ['leather'], certifications: [], vegan_claims: [], needs_owner: [] },
    { url: 'https://a.example/p/3', name: 'C', verdict: 'needs_review', reasons: ['x'], certifications: [], vegan_claims: [], needs_owner: [] },
  ];
  const sql = buildSql(results, { date: '2026-01-01' });
  assert.doesNotMatch(sql, /'approved'/i);
  assert.doesNotMatch(sql, /'published'/i);
  assert.match(sql, /'pending'/);
  assert.match(sql, /Owner''s Wallet|it''s cork/); // quotes escaped
});

// ---- end to end against a local server (no internet needed) ----
test('end to end: fetches, respects robots, detects blocks', async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/robots.txt') return res.end('User-agent: *\nDisallow: /private\n');
    if (req.url === '/products/cork-wallet') {
      res.setHeader('content-type', 'text/html');
      return res.end(page({ ld: product('Cork Wallet', 'Vegan wallet made from cork fabric.'), h1: 'Cork Wallet' }));
    }
    if (req.url === '/products/leather-wallet') {
      res.setHeader('content-type', 'text/html');
      return res.end(page({ ld: product('Leather Wallet', 'Full grain leather.') }));
    }
    if (req.url === '/private/x') return res.end('secret');
    if (req.url === '/blocked') {
      res.statusCode = 403;
      res.setHeader('content-type', 'text/html');
      return res.end('<html>Access denied. Verify you are human (captcha)</html>');
    }
    res.statusCode = 404;
    res.end('nope');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const opts = { delayMs: 0, allowLocal: true };
  try {
    assert.equal((await screenUrl(`${base}/products/cork-wallet`, opts)).verdict, 'likely_vegan');
    assert.equal((await screenUrl(`${base}/products/leather-wallet`, opts)).verdict, 'not_vegan');
    assert.equal((await screenUrl(`${base}/private/x`, opts)).state, 'skipped_robots');
    assert.equal((await screenUrl(`${base}/blocked`, opts)).state, 'blocked');
    assert.equal((await screenUrl(`${base}/missing`, opts)).state, 'broken');
    // local addresses are refused unless explicitly allowed
    assert.equal((await screenUrl(`${base}/products/cork-wallet`, { delayMs: 0 })).state, 'bad_url');
  } finally {
    server.close();
  }
});

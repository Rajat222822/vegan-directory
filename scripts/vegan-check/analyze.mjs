// Pure functions: HTML in, screening result out. No network, no database.
import {
  SYNTHETIC_BEFORE,
  SYNTHETIC_AFTER,
  ALTERNATIVE_BEFORE,
  NEGATION_BEFORE,
  NEGATION_AFTER,
  HARD_TERMS,
  AMBIGUOUS_TERMS,
  CERTIFIERS,
  MATERIAL_WORDS,
  PARTIAL_RANGE,
} from './lexicon.mjs';

const MAX_BODY = 60000;

// ---------- small helpers ----------
export function decodeEntities(s) {
  return s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)));
}

export function htmlToText(html) {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<(br|p|div|li|tr|h[1-6]|section|article|ul|ol|table)\b[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t\f\v]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

function firstMatch(html, re) {
  const m = html.match(re);
  return m ? decodeEntities(m[1]).trim() : null;
}

function metaContent(html, key) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`,
    'i',
  );
  const m = html.match(re);
  return m ? decodeEntities(m[1] ?? m[2] ?? '').trim() : null;
}

// A short quote (max ~14 words) around a match, never a long copy of brand text.
export function snippet(text, index, length) {
  const start = Math.max(0, index - 60);
  const end = Math.min(text.length, index + length + 60);
  let s = text.slice(start, end).replace(/\s+/g, ' ').trim();
  const words = s.split(' ');
  if (words.length > 14) {
    const centre = text.slice(start, index).split(/\s+/).length - 1;
    const from = Math.max(0, centre - 6);
    s = words.slice(from, from + 14).join(' ');
  }
  return s;
}

// ---------- extraction ----------
function ldNodes(html) {
  const out = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    try {
      const data = JSON.parse(m[1].trim());
      const stack = Array.isArray(data) ? [...data] : [data];
      while (stack.length) {
        const n = stack.pop();
        if (!n || typeof n !== 'object') continue;
        out.push(n);
        if (Array.isArray(n['@graph'])) stack.push(...n['@graph']);
      }
    } catch {
      /* ignore broken JSON-LD */
    }
  }
  return out;
}

function typeIs(node, name) {
  const t = node['@type'];
  return Array.isArray(t) ? t.includes(name) : t === name;
}

export function extractProduct(html, { shopify = null } = {}) {
  const ld = ldNodes(html).find((n) => typeIs(n, 'Product') || typeIs(n, 'ProductGroup')) ?? null;

  let price = null;
  let currency = null;
  let availability = null;
  if (ld) {
    const offers = Array.isArray(ld.offers) ? ld.offers[0] : ld.offers;
    if (offers) {
      price = offers.price ?? offers.lowPrice ?? null;
      currency = offers.priceCurrency ?? null;
      availability = typeof offers.availability === 'string' ? offers.availability.split('/').pop() : null;
    }
  }
  if (shopify && price == null && typeof shopify.price === 'number') {
    price = shopify.price / 100; // Shopify .js prices are in the smallest unit; the currency is NOT given, so never assume INR
    availability = availability ?? (shopify.available ? 'InStock' : 'OutOfStock');
  }

  const brandNode = ld?.brand;
  const brand = (typeof brandNode === 'string' ? brandNode : brandNode?.name) ?? shopify?.vendor ?? null;

  const name = ld?.name ?? shopify?.title ?? metaContent(html, 'og:title') ?? firstMatch(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);

  const primaryParts = [
    ld?.name,
    ld?.description,
    ld?.material,
    ld?.category,
    shopify?.title,
    shopify?.description ? htmlToText(shopify.description) : null,
    Array.isArray(shopify?.tags) ? shopify.tags.join(', ') : shopify?.tags,
    shopify?.type,
    metaContent(html, 'og:title'),
    metaContent(html, 'og:description'),
    metaContent(html, 'description'),
    firstMatch(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i),
  ].filter(Boolean);
  const primaryText = decodeEntities(primaryParts.join('\n')).replace(/<[^>]+>/g, ' ');

  // Secondary: visible body text with navigation, header, footer and sidebars removed.
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const body = (bodyMatch ? bodyMatch[1] : html).replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, ' ');
  const secondaryText = htmlToText(body).slice(0, MAX_BODY);

  return {
    name: name ? String(name).trim() : null,
    brand: brand ? String(brand).trim() : null,
    price_inr: currency === 'INR' ? Number(price) || null : null,
    price_currency_seen: currency,
    price_unconfirmed: currency !== 'INR' && price != null ? Number(price) : null,
    availability,
    primaryText,
    secondaryText,
    canonical: firstMatch(html, /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i),
  };
}

// ---------- classification ----------
function contextOk(text, index, length, { qualifiable = false, plantBefore = null } = {}) {
  const before = text.slice(Math.max(0, index - 60), index);
  const after = text.slice(index + length, index + length + 20);
  if (NEGATION_BEFORE.test(before) || NEGATION_AFTER.test(after)) return 'negated';
  if (qualifiable && (SYNTHETIC_BEFORE.test(before.slice(-25)) || ALTERNATIVE_BEFORE.test(before.slice(-40)) || SYNTHETIC_AFTER.test(after))) return 'qualified';
  if (plantBefore && plantBefore.test(before.slice(-25))) return 'qualified';
  return 'plain';
}

function scan(text, source) {
  const hard = [];
  const ambiguous = [];
  const veganLeather = [];
  let bareLeather = 0;

  for (const rule of HARD_TERMS) {
    for (const m of text.matchAll(rule.re)) {
      const ctx = contextOk(text, m.index, m[0].length, { qualifiable: rule.qualifiable });
      if (ctx === 'plain') hard.push({ term: rule.term, severity: 'hard', soft: !!rule.soft, quote: snippet(text, m.index, m[0].length), source });
    }
  }

  for (const rule of AMBIGUOUS_TERMS) {
    for (const m of text.matchAll(rule.re)) {
      const ctx = contextOk(text, m.index, m[0].length, { plantBefore: rule.plantBefore });
      if (ctx === 'plain') {
        ambiguous.push({ term: rule.term, severity: 'ambiguous', quote: snippet(text, m.index, m[0].length), source, note: rule.note });
      }
    }
  }

  // "leather" on its own: fine when vegan/plant/synthetic or negated, a problem otherwise.
  for (const m of text.matchAll(/\bleather\b/gi)) {
    const ctx = contextOk(text, m.index, m[0].length, { qualifiable: true });
    if (ctx === 'qualified') veganLeather.push({ quote: snippet(text, m.index, m[0].length), source });
    else if (ctx === 'plain') {
      // "genuine leather" is already reported above
      const before = text.slice(Math.max(0, m.index - 20), m.index);
      if (!/(genuine|real|pure|natural|full[- ]grain|top[- ]grain)\s+$/i.test(before)) {
        bareLeather += 1;
        hard.push({ term: 'leather', severity: 'hard', quote: snippet(text, m.index, m[0].length), source, bare: true });
      }
    }
  }
  return { hard, ambiguous, veganLeather, bareLeather };
}

function findVeganClaims(text, source) {
  const claims = [];
  for (const m of text.matchAll(/\bvegan\b/gi)) {
    const before = text.slice(Math.max(0, m.index - 8), m.index);
    if (/(?:non|not|un)[\s-]*$/i.test(before)) continue;
    claims.push({ quote: snippet(text, m.index, m[0].length), source });
  }
  return claims;
}

function findCertifiers(text, source) {
  const out = [];
  for (const c of CERTIFIERS) {
    const m = text.match(c.re);
    if (m) out.push({ name: c.name, crueltyFreeOnly: !!c.crueltyFreeOnly, quote: snippet(text, m.index, m[0].length), source });
  }
  return out;
}

const VERDICT_HI = {
  likely_vegan: '✅ संभवतः vegan (brand का दावा, आपकी जाँच बाकी)',
  needs_review: '🟡 आपको देखना होगा',
  not_vegan: '❌ vegan नहीं लगता',
  insufficient_evidence: '⚪ सबूत काफ़ी नहीं',
};

export function classify(product) {
  const p = scan(product.primaryText, 'product_fields');
  const s = scan(product.secondaryText, 'page_body');

  const veganClaims = [...findVeganClaims(product.primaryText, 'product_fields'), ...findVeganClaims(product.secondaryText, 'page_body')];
  const certs = [...findCertifiers(product.primaryText, 'product_fields'), ...findCertifiers(product.secondaryText, 'page_body')];
  const veganCerts = certs.filter((c) => !c.crueltyFreeOnly);
  const allText = `${product.primaryText}\n${product.secondaryText}`;
  const crueltyFree = /cruelty[- ]free/i.test(allText);
  const partial = PARTIAL_RANGE.test(allText);

  const primaryClaims = veganClaims.filter((c) => c.source === 'product_fields');
  const materialStated = MATERIAL_WORDS.test(product.primaryText) || MATERIAL_WORDS.test(product.secondaryText.slice(0, 6000));
  const hasVeganLeather = p.veganLeather.length + s.veganLeather.length > 0 || /vegan leather|faux leather|pu leather/i.test(allText);
  const specificMaterial = /\b(?:pu|pvc|tpu|polyurethane|cork|cactus|apple|pineapple|pi[nñ]atex|desserto|mirum|mushroom|microfib(?:er|re)|coconut|banana|recycled|polyester|nylon|canvas|cotton|jute|hemp|rubber|tpr|eva)\b/i.test(allText);

  const reasons = [];
  const needsOwner = [];
  let verdict;

  const claimed = primaryClaims.length > 0 || veganCerts.length > 0;
  const primaryHardAll = p.hard.filter((h) => !(h.bare && p.veganLeather.length > 0));
  // "suede" with a vegan claim is probably microsuede: the owner decides instead of an automatic "not vegan".
  const softOnly = claimed && primaryHardAll.length > 0 && primaryHardAll.every((h) => h.soft);
  const primaryHard = softOnly ? [] : primaryHardAll;
  const softHits = softOnly ? primaryHardAll : [];
  const bareWithVeganLeather = p.hard.some((h) => h.bare) && p.veganLeather.length > 0;
  const secondaryAll = s.hard.filter((h) => !primaryHardAll.some((x) => x.term === h.term && x.quote === h.quote));
  // A bare word "leather" elsewhere on the page is usually the menu, reviews or other items. It becomes a note.
  // Other animal terms in the page body (wool, silk, "genuine leather") still need a human look.
  const secondaryLeatherNoise = secondaryAll.filter((h) => h.bare);
  const secondaryHard = secondaryAll.filter((h) => !h.bare);

  if (primaryHard.length) {
    verdict = 'not_vegan';
    reasons.push(`Animal-derived term in the product details: ${[...new Set(primaryHard.map((h) => h.term))].join(', ')}.`);
  } else if (softHits.length) {
    verdict = 'needs_review';
    reasons.push(`Product says vegan but also mentions ${[...new Set(softHits.map((h) => h.term))].join(', ')} (could be microsuede or a real material). Check which.`);
  } else if (bareWithVeganLeather) {
    verdict = 'needs_review';
    reasons.push('Product text mentions both "leather" and a vegan/plant leather. Check which part is which.');
  } else if (secondaryHard.length) {
    verdict = 'needs_review';
    reasons.push(`Animal-derived term somewhere on the page (not in the product fields): ${[...new Set(secondaryHard.map((h) => h.term))].join(', ')}. May be a "you may also like" item or the brand sells non-vegan items too.`);
  } else if (p.ambiguous.length || s.ambiguous.length) {
    verdict = 'needs_review';
    reasons.push(`Ingredient/material that may or may not be animal derived: ${[...new Set([...p.ambiguous, ...s.ambiguous].map((a) => a.term))].join(', ')}.`);
  } else if (partial) {
    verdict = 'needs_review';
    reasons.push('Page suggests only part of the range is vegan. Check that THIS product is the vegan one.');
  } else if (hasVeganLeather && !specificMaterial) {
    verdict = 'needs_review';
    reasons.push('Says "vegan/faux leather" but the actual material is not stated.');
  } else if ((primaryClaims.length || veganCerts.length) && materialStated) {
    verdict = 'likely_vegan';
    reasons.push('Brand says the product is vegan, a material/ingredient statement is present, and no animal-derived term was found.');
  } else if (primaryClaims.length || veganCerts.length) {
    verdict = 'needs_review';
    reasons.push('Brand says vegan, but no material or ingredient statement was found on the page.');
  } else {
    verdict = 'insufficient_evidence';
    reasons.push(
      crueltyFree
        ? 'Only "cruelty-free" is mentioned. That is not the same as vegan.'
        : 'No vegan claim and no material or ingredient details were found.',
    );
  }

  if (verdict === 'likely_vegan' && p.veganLeather.length + s.veganLeather.length > 0 && /\b(?:pu|pvc|tpu|polyurethane)\b/i.test(allText)) {
    needsOwner.push('Plastic-based (PU/PVC) "vegan leather": vegan, but not plant based. Say so on the product page.');
  }
  if (veganCerts.length) needsOwner.push(`Names a certifier (${veganCerts.map((c) => c.name).join(', ')}). Open the certifier's own listing and add the link before calling it "certified".`);
  if (primaryClaims.length && !veganCerts.length) needsOwner.push('Brand claim only. No certifier named.');
  if (crueltyFree && !primaryClaims.length && !veganCerts.length) needsOwner.push('Cruelty-free is not vegan.');
  if (secondaryLeatherNoise.length && verdict !== 'not_vegan') needsOwner.push('The word "leather" appears elsewhere on the page (menu, reviews or other items). This brand may also sell real leather, so check THIS product only.');
  if (!product.price_inr) needsOwner.push('INR price not found. Do not invent one.');

  return {
    verdict,
    verdict_hi: VERDICT_HI[verdict],
    proposed_level: verdict === 'likely_vegan' ? 'brand_declared' : null,
    reasons,
    needs_owner: needsOwner,
    vegan_claims: veganClaims.slice(0, 4),
    certifications: certs.slice(0, 4),
    red_flags: [...primaryHard, ...softHits, ...secondaryHard, ...secondaryLeatherNoise, ...p.ambiguous, ...s.ambiguous].slice(0, 12),
    material_stated: materialStated,
  };
}

export function analyzeHtml(html, opts = {}) {
  const product = extractProduct(html, opts);
  const result = classify(product);
  return {
    name: product.name,
    brand: product.brand,
    price_inr: product.price_inr,
    price_unconfirmed: product.price_unconfirmed,
    availability: product.availability,
    canonical: product.canonical,
    ...result,
  };
}

#!/usr/bin/env node
// Vegan screening agent (command line).
//
//   node scripts/vegan-check/check.mjs <product-url> [<product-url> ...]
//   node scripts/vegan-check/check.mjs --file urls.txt [--sql] [--delay 3000] [--out vegan-reports/my-run]
//
// Reads each brand's own product page, looks for animal-derived materials and for
// the brand's vegan claim, and writes a report. It never approves or publishes anything.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fetchProductPage } from './crawl.mjs';
import { analyzeHtml } from './analyze.mjs';
import { buildMarkdown, buildSql, summarize } from './report.mjs';
import { ensureProxySupport } from './proxy.mjs';

export async function screenUrl(url, opts = {}) {
  const page = await fetchProductPage(url, opts);
  const base = { url, checked_at: new Date().toISOString() };
  if (!page.ok) return { ...base, final_url: page.finalUrl ?? null, http_status: page.status, state: page.state, error: page.error, verdict: null };
  const analysis = analyzeHtml(page.html, { shopify: page.shopify });
  return { ...base, final_url: page.finalUrl, http_status: page.status, redirected: page.redirected, state: 'fetched', ...analysis };
}

function parseArgs(argv) {
  const args = { urls: [], file: null, sql: false, delay: 2000, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file') args.file = argv[++i];
    else if (a === '--sql') args.sql = true;
    else if (a === '--delay') args.delay = Number(argv[++i]) || 2000;
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--help' || a === '-h') args.help = true;
    else args.urls.push(a);
  }
  return args;
}

async function main() {
  ensureProxySupport();
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.urls.length && !args.file)) {
    console.log('Usage: node scripts/vegan-check/check.mjs <url> [<url>...] | --file urls.txt  [--sql] [--delay ms] [--out dir]');
    process.exit(args.help ? 0 : 1);
  }
  const urls = [...args.urls];
  if (args.file) {
    const text = await readFile(args.file, 'utf8');
    urls.push(...text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')));
  }
  const unique = [...new Set(urls)];
  const date = new Date().toISOString().slice(0, 10);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const outDir = args.out ?? join('vegan-reports', stamp);
  const allowLocal = process.env.VEGAN_CHECK_ALLOW_LOCAL === '1';

  const results = [];
  for (const [i, url] of unique.entries()) {
    process.stdout.write(`[${i + 1}/${unique.length}] ${url} ... `);
    const r = await screenUrl(url, { delayMs: args.delay, allowLocal });
    console.log(r.verdict ?? `skipped (${r.state})`);
    results.push(r);
  }

  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'report.json'), JSON.stringify(results, null, 2));
  await writeFile(join(outDir, 'report.md'), buildMarkdown(results, { date }));
  if (args.sql) await writeFile(join(outDir, 'drafts.sql'), buildSql(results, { date }));

  const c = summarize(results);
  console.log(`\nLikely vegan: ${c.likely_vegan} | Needs review: ${c.needs_review} | Not vegan: ${c.not_vegan} | Not enough evidence: ${c.insufficient_evidence} | Skipped: ${c.skipped}`);
  console.log(`Report: ${join(outDir, 'report.md')}`);
  if (args.sql) console.log(`Draft SQL (review first): ${join(outDir, 'drafts.sql')}`);
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

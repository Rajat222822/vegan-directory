// Turns screening results into (1) a readable report and (2) a DRAFT-only SQL file.
// Hard rule: nothing here ever approves a verification or publishes a product.

const q = (s) => `'${String(s ?? '').replace(/'/g, "''")}'`;

const ORDER = ['likely_vegan', 'needs_review', 'not_vegan', 'insufficient_evidence'];
const LABEL = {
  likely_vegan: 'Likely vegan (brand claim, owner must verify)',
  needs_review: 'Needs your review',
  not_vegan: 'Not vegan',
  insufficient_evidence: 'Not enough evidence',
};

export function summarize(results) {
  const counts = { likely_vegan: 0, needs_review: 0, not_vegan: 0, insufficient_evidence: 0, skipped: 0 };
  for (const r of results) {
    if (r.verdict) counts[r.verdict] += 1;
    else counts.skipped += 1;
  }
  return counts;
}

export function buildMarkdown(results, { date }) {
  const counts = summarize(results);
  const lines = [];
  lines.push(`# Vegan screening report — ${date}`);
  lines.push('');
  lines.push('> This is a screening aid. It reads what the brand wrote on its own product page. It cannot prove a product is vegan.');
  lines.push('> Nothing here is approved or published. You decide.');
  lines.push('');
  lines.push(`Checked: ${results.length} | Likely vegan: ${counts.likely_vegan} | Needs review: ${counts.needs_review} | Not vegan: ${counts.not_vegan} | Not enough evidence: ${counts.insufficient_evidence} | Skipped: ${counts.skipped}`);
  lines.push('');

  for (const v of ORDER) {
    const group = results.filter((r) => r.verdict === v);
    if (!group.length) continue;
    lines.push(`## ${LABEL[v]} (${group.length})`);
    lines.push('');
    for (const r of group) {
      lines.push(`### ${r.name ?? '(name not found)'}${r.brand ? ` — ${r.brand}` : ''}`);
      lines.push(`- ${r.verdict_hi}`);
      lines.push(`- Page: ${r.url}`);
      lines.push(`- Price (INR): ${r.price_inr ?? 'not found'} | Availability: ${r.availability ?? 'unknown'}`);
      for (const why of r.reasons) lines.push(`- Why: ${why}`);
      for (const c of r.certifications) lines.push(`- Certifier mentioned: ${c.name} — "${c.quote}"`);
      for (const c of r.vegan_claims.slice(0, 2)) lines.push(`- Vegan claim: "${c.quote}"`);
      for (const f of r.red_flags.slice(0, 5)) lines.push(`- Flag (${f.severity}, ${f.source}): ${f.term} — "${f.quote}"${f.note ? ` (${f.note})` : ''}`);
      for (const n of r.needs_owner) lines.push(`- For you: ${n}`);
      lines.push('');
    }
  }

  const skipped = results.filter((r) => !r.verdict);
  if (skipped.length) {
    lines.push(`## Skipped (${skipped.length})`);
    lines.push('');
    for (const r of skipped) lines.push(`- ${r.url} — ${r.state}: ${r.error}`);
    lines.push('');
  }
  return lines.join('\n');
}

// Draft SQL: only 'pending' verifications and review_queue items, only for products
// that already exist as drafts (matched by outbound_url). Never 'approved', never 'published'.
export function buildSql(results, { date }) {
  const out = [];
  out.push(`-- Vegan screening drafts — ${date}`);
  out.push('-- REVIEW BEFORE RUNNING. This file only proposes. It never approves a verification or publishes a product.');
  out.push('-- It only affects products that already exist (matched by outbound_url).');
  out.push('');
  for (const r of results.filter((x) => x.verdict)) {
    const url = r.canonical_outbound ?? r.url;
    out.push(`-- ${r.name ?? r.url}: ${r.verdict}`);
    if (r.verdict === 'likely_vegan') {
      const standard = r.certifications.find((c) => !c.crueltyFreeOnly)?.name ?? 'Brand statement';
      const claim = r.vegan_claims[0]?.quote ?? r.certifications[0]?.quote ?? '';
      const note = `Screened automatically on ${date}. Brand says: "${claim}". Owner must open the page and confirm before approving.`;
      out.push(
        `insert into verifications (product_id, level, standard, evidence_url, evidence_note, proposed_by, status)\n` +
          `select p.id, 'brand_declared', ${q(standard)}, ${q(r.url)}, ${q(note)}, 'catalog_agent', 'pending'\n` +
          `from products p where p.outbound_url = ${q(url)}\n` +
          `and not exists (select 1 from verifications v where v.product_id = p.id and v.proposed_by = 'catalog_agent' and v.status = 'pending');`,
      );
    } else {
      const reason = `${r.verdict}: ${r.reasons.join(' ')} (screened ${date})`;
      out.push(
        `insert into review_queue (item_type, item_id, reason, raised_by)\n` +
          `select 'product', p.id, ${q(reason)}, 'catalog_agent'\n` +
          `from products p where p.outbound_url = ${q(url)}\n` +
          `and not exists (select 1 from review_queue rq where rq.item_id = p.id and rq.raised_by = 'catalog_agent' and rq.resolved = false);`,
      );
    }
    out.push('');
  }
  const counts = summarize(results);
  out.push(
    `insert into agent_runs (agent, finished_at, summary, items_flagged, details)\n` +
      `values ('vegan_screen', now(), ${q(`Screened ${results.length} pages: ${counts.likely_vegan} likely vegan, ${counts.needs_review} needs review, ${counts.not_vegan} not vegan, ${counts.insufficient_evidence} not enough evidence, ${counts.skipped} skipped.`)}, ` +
      `${counts.needs_review + counts.not_vegan + counts.insufficient_evidence}, ${q(JSON.stringify(counts))}::jsonb);`,
  );
  return out.join('\n') + '\n';
}

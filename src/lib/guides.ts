import type { FaqItem } from "./types";

export type GuideBlock = { type: "md"; text: string } | { type: "product"; slug: string };

/**
 * Splits a guide's markdown into text blocks and embedded products.
 * To embed a product, put this on its own line in body_md:  [[product:the-product-slug]]
 */
export function splitGuide(md: string): GuideBlock[] {
  const blocks: GuideBlock[] = [];
  const re = /^\s*\[\[product:([a-z0-9-]+)\]\]\s*$/gm;
  let last = 0;
  for (const m of md.matchAll(re)) {
    const before = md.slice(last, m.index).trim();
    if (before) blocks.push({ type: "md", text: before });
    blocks.push({ type: "product", slug: m[1] });
    last = (m.index ?? 0) + m[0].length;
  }
  const rest = md.slice(last).trim();
  if (rest) blocks.push({ type: "md", text: rest });
  return blocks;
}

/** Reads a "## FAQ" section: every "### Question" heading under it, with the text below as the answer. */
export function extractFaq(md: string): FaqItem[] {
  const start = md.search(/^##\s+(FAQ|Frequently asked questions)\s*$/im);
  if (start < 0) return [];
  const after = md.slice(start).split("\n").slice(1).join("\n");
  const end = after.search(/^##\s+/m);
  const section = end >= 0 ? after.slice(0, end) : after;
  const items: FaqItem[] = [];
  for (const part of section.split(/^###\s+/m).slice(1)) {
    const [q, ...rest] = part.split("\n");
    const a = plainText(rest.join("\n"));
    if (q.trim() && a) items.push({ q: q.trim(), a });
  }
  return items;
}

/** Strips basic markdown so text can be used in meta descriptions and JSON-LD. */
export function plainText(md: string): string {
  return md
    .replace(/\[\[product:[^\]]+\]\]/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^[#>\-*\s]+/gm, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** First real paragraph of the guide (skips headings and quotes). */
export function guideSummary(md: string): string {
  const para = md
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith("#") && !p.startsWith(">") && !p.startsWith("[[") && !p.startsWith("-"));
  return plainText(para ?? md);
}

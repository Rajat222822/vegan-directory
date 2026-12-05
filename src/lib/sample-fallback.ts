/**
 * SAMPLE MODE — used only when Supabase environment variables are missing,
 * so you can preview the layout with `npm run dev` before connecting a database.
 *
 * It reads the same fake data as supabase/seed-sample.sql. When real data is in
 * Supabase and the env variables are set, this file is not used at all.
 * To remove samples completely: run supabase/delete-sample.sql, then delete
 * this file, supabase/sample/ and the import in src/lib/data.ts.
 */
import sampleData from "../../supabase/sample/sample-data.json";
import type { Brand, Category, Guide, Product, Verification, VerificationLevel } from "./types";

// Mirrors the category seed at the bottom of schema.sql.
const CATEGORY_TREE: { slug: string; name: string; children: [string, string][] }[] = [
  { slug: "fashion", name: "Fashion", children: [["clothing", "Clothing"], ["footwear", "Footwear"]] },
  { slug: "accessories", name: "Accessories", children: [["bags", "Bags"], ["wallets", "Wallets"], ["belts", "Belts"]] },
  {
    slug: "beauty-personal-care",
    name: "Beauty & Personal Care",
    children: [["skincare", "Skincare"], ["haircare", "Haircare"], ["makeup", "Makeup"]],
  },
  { slug: "home-living", name: "Home & Living", children: [] },
];

function plusYear(d: string) {
  return `${Number(d.slice(0, 4)) + 1}${d.slice(4)}`;
}

function standardFor(level: VerificationLevel) {
  if (level === "certified") return "SAMPLE - not a real certification";
  if (level === "brand_declared") return "SAMPLE - not a real brand statement";
  return "SAMPLE - not a real check";
}

export function getSampleRows() {
  const categories: Category[] = [];
  CATEGORY_TREE.forEach((top, i) => {
    categories.push({ id: `cat-${top.slug}`, parent_id: null, slug: top.slug, name: top.name, intro_copy: null, faq: [], sort_order: i + 1 });
    top.children.forEach(([slug, name], j) =>
      categories.push({ id: `cat-${slug}`, parent_id: `cat-${top.slug}`, slug, name, intro_copy: null, faq: [], sort_order: j + 1 })
    );
  });

  const brands: Brand[] = sampleData.brands.map((b) => ({
    id: `brand-${b.slug}`,
    slug: b.slug,
    name: b.name,
    website_url: b.website_url,
    about: b.about,
    country: "India",
    certifications: b.certifications,
    updated_at: "2026-11-01T00:00:00Z",
  }));

  const products: Product[] = sampleData.products.map((p) => ({
    id: `prod-${p.slug}`,
    slug: p.slug,
    name: p.name,
    brand_id: `brand-${p.brand}`,
    category_id: `cat-${p.category}`,
    description: "SAMPLE product used to preview the layout. Not a real product and not a real vegan claim.",
    material: p.material,
    price_inr: p.price_inr,
    price_checked_at: `${p.checked_at}T00:00:00Z`,
    image_url: null,
    outbound_url: `https://example.com/${p.slug}`,
    affiliate_url: null,
    availability: "in_stock",
    created_at: `${p.checked_at}T00:00:00Z`,
    updated_at: `${p.checked_at}T00:00:00Z`,
  }));

  const verifications: Verification[] = sampleData.products.map((p) => ({
    id: `ver-${p.slug}`,
    product_id: `prod-${p.slug}`,
    level: p.level as VerificationLevel,
    standard: standardFor(p.level as VerificationLevel),
    evidence_url: null,
    evidence_note: "SAMPLE DATA - no real evidence. Delete before launch.",
    checked_by: "Sample reviewer",
    checked_at: p.checked_at,
    expires_at: plusYear(p.checked_at),
  }));

  const guides: Guide[] = sampleData.guides.map((g) => ({
    id: `guide-${g.slug}`,
    slug: g.slug,
    title: g.title,
    body_md: g.body_md,
    product_ids: g.products.map((s) => `prod-${s}`),
    created_at: "2026-11-20T00:00:00Z",
    updated_at: "2026-11-20T00:00:00Z",
  }));

  return { categories, brands, products, verifications, guides };
}

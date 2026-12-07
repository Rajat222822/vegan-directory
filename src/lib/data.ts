import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import { getSampleRows } from "./sample-fallback";
import { REVALIDATE_SECONDS } from "./site";
import type { Brand, Catalog, Category, Guide, Product, ProductView, Verification, VerificationLevel } from "./types";

/*
 * All public data is loaded in one go and joined in memory. With 40-60 products
 * this is fast and simple. When the catalogue grows into the thousands, move
 * the filtering into Supabase queries.
 *
 * Rules enforced here (on top of Row Level Security in schema.sql):
 *  - only rows with status = 'published'
 *  - only verifications with status = 'approved' that have not expired
 *  - a product without such a verification, or whose brand is not published, is hidden
 */

const LEVEL_RANK: Record<VerificationLevel, number> = { certified: 2, brand_declared: 1 };

// Only the columns the site shows. Internal columns (contact email, affiliate terms, notes) are never requested.
const CATEGORY_COLS = "id, parent_id, slug, name, intro_copy, faq, sort_order";
const BRAND_COLS = "id, slug, name, website_url, about, country, certifications, updated_at";
const PRODUCT_COLS =
  "id, slug, name, brand_id, category_id, description, material, price_inr, price_checked_at, image_url, outbound_url, affiliate_url, availability, created_at, updated_at";
const VERIFICATION_COLS = "id, product_id, level, standard, evidence_url, evidence_note, checked_by, checked_at, expires_at";
const GUIDE_COLS = "id, slug, title, body_md, product_ids, created_at, updated_at";

interface RawRows {
  categories: Category[];
  brands: Brand[];
  products: Product[];
  verifications: Verification[];
  guides: Guide[];
}

async function fetchFromSupabase(): Promise<RawRows> {
  const sb = getSupabase();
  const [categories, brands, products, verifications, guides] = await Promise.all([
    sb.from("categories").select(CATEGORY_COLS).order("sort_order"),
    sb.from("brands").select(BRAND_COLS).eq("status", "published"),
    sb.from("products").select(PRODUCT_COLS).eq("status", "published"),
    sb.from("verifications").select(VERIFICATION_COLS).eq("status", "approved"),
    sb.from("guides").select(GUIDE_COLS).eq("status", "published"),
  ]);
  for (const r of [categories, brands, products, verifications, guides]) {
    if (r.error) throw new Error(`Supabase error: ${r.error.message}`);
  }
  return {
    categories: (categories.data ?? []) as Category[],
    brands: (brands.data ?? []) as Brand[],
    products: (products.data ?? []) as Product[],
    verifications: (verifications.data ?? []) as Verification[],
    guides: (guides.data ?? []) as Guide[],
  };
}

function buildCatalog(raw: RawRows, sampleMode: boolean): Catalog {
  const today = new Date().toISOString().slice(0, 10);
  const catById = new Map(raw.categories.map((c) => [c.id, c]));
  const brandById = new Map(raw.brands.map((b) => [b.id, b]));

  const versByProduct = new Map<string, Verification[]>();
  for (const v of raw.verifications) {
    if (v.expires_at && v.expires_at < today) continue; // expired
    if (!(v.level in LEVEL_RANK)) continue; // only "certified" and "brand_declared" count (older levels are ignored)
    const list = versByProduct.get(v.product_id) ?? [];
    list.push(v);
    versByProduct.set(v.product_id, list);
  }

  const products: ProductView[] = [];
  for (const p of raw.products) {
    const brand = brandById.get(p.brand_id);
    const category = catById.get(p.category_id);
    const vers = versByProduct.get(p.id);
    if (!brand || !category || !vers?.length) continue;
    vers.sort(
      (a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level] || (b.checked_at ?? "").localeCompare(a.checked_at ?? "")
    );
    products.push({
      ...p,
      price_inr: p.price_inr === null ? null : Number(p.price_inr),
      brand,
      category,
      parentCategory: category.parent_id ? (catById.get(category.parent_id) ?? null) : null,
      verification: vers[0],
      verifications: vers,
      isSample: p.slug.startsWith("sample-"),
    });
  }
  products.sort((a, b) => a.name.localeCompare(b.name));

  // Only show brands that have at least one visible product or are published on their own.
  return {
    categories: [...raw.categories].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    brands: raw.brands,
    products,
    guides: raw.guides,
    sampleMode,
  };
}

const getCachedRows = unstable_cache(fetchFromSupabase, ["catalog-v2"], {
  revalidate: REVALIDATE_SECONDS,
  tags: ["catalog"],
});

/** The whole public catalogue. Cached for REVALIDATE_SECONDS, deduplicated per request. */
export const getCatalog = cache(async (): Promise<Catalog> => {
  if (!isSupabaseConfigured()) {
    return buildCatalog(getSampleRows(), true);
  }
  return buildCatalog(await getCachedRows(), false);
});

// ---------- Small helpers used by pages ----------

export function topCategories(cat: Catalog) {
  return cat.categories.filter((c) => !c.parent_id);
}

export function childCategories(cat: Catalog, parent: Category) {
  return cat.categories.filter((c) => c.parent_id === parent.id);
}

export function productsInCategory(cat: Catalog, category: Category) {
  return cat.products.filter((p) => p.category.id === category.id || p.parentCategory?.id === category.id);
}

export function categoryPath(category: Category, parent: Category | null) {
  return parent ? `/c/${parent.slug}/${category.slug}` : `/c/${category.slug}`;
}

export function productCategoryPath(p: ProductView) {
  return categoryPath(p.category, p.parentCategory);
}

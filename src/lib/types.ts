// Types that mirror the public columns of schema.sql.

export type VerificationLevel = "certified" | "brand_declared" | "checked_by_us";

export interface FaqItem {
  q: string;
  a: string;
}

export interface Category {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
  intro_copy: string | null;
  faq: FaqItem[] | null;
  sort_order: number | null;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  website_url: string;
  about: string | null;
  country: string | null;
  certifications: string[] | null;
  updated_at: string | null;
}

export interface Verification {
  id: string;
  product_id: string;
  level: VerificationLevel;
  standard: string | null;
  evidence_url: string | null;
  evidence_note: string | null;
  checked_by: string | null;
  checked_at: string | null;
  expires_at: string | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand_id: string;
  category_id: string;
  description: string | null;
  material: string | null;
  price_inr: number | null;
  price_checked_at: string | null;
  image_url: string | null;
  outbound_url: string;
  affiliate_url: string | null;
  availability: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  body_md: string | null;
  product_ids: string[] | null;
  created_at: string | null;
  updated_at: string | null;
}

/** A published product joined with everything a page needs. */
export interface ProductView extends Product {
  brand: Brand;
  category: Category;
  parentCategory: Category | null;
  /** The strongest approved, unexpired verification (shown on the badge). */
  verification: Verification;
  verifications: Verification[];
  isSample: boolean;
}

export interface Catalog {
  categories: Category[];
  brands: Brand[];
  products: ProductView[];
  guides: Guide[];
  /** True when Supabase is not configured and built-in sample data is shown. */
  sampleMode: boolean;
}

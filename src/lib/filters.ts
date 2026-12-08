import type { ProductView, VerificationLevel } from "./types";
import { LEVEL_SHORT } from "./format";

/*
 * Category page filters. Each filter is one query parameter:
 *   ?brand=<brand-slug>&price=<bucket>&level=<level>&material=<material-slug>
 * Counts next to each option show how many products match if you pick it,
 * given the other filters that are already active.
 */

export const PRICE_BUCKETS = [
  { value: "under-1000", label: "Under ₹1,000", min: 0, max: 999.99 },
  { value: "1000-2500", label: "₹1,000 – ₹2,500", min: 1000, max: 2500 },
  { value: "2500-5000", label: "₹2,500 – ₹5,000", min: 2500.01, max: 5000 },
  { value: "over-5000", label: "Over ₹5,000", min: 5000.01, max: Infinity },
] as const;

const LEVELS: VerificationLevel[] = ["certified", "brand_declared"];

export type FilterKey = "brand" | "price" | "level" | "material";
export type ActiveFilters = Partial<Record<FilterKey, string>>;

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}
export interface Facet {
  key: FilterKey;
  label: string;
  options: FacetOption[];
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseFilters(sp: Record<string, string | string[] | undefined>): ActiveFilters {
  const out: ActiveFilters = {};
  for (const key of ["brand", "price", "level", "material"] as FilterKey[]) {
    const v = sp[key];
    const s = Array.isArray(v) ? v[0] : v;
    if (s && /^[a-z0-9-_]{1,80}$/.test(s)) out[key] = s;
  }
  return out;
}

function matches(p: ProductView, key: FilterKey, value: string): boolean {
  switch (key) {
    case "brand":
      return p.brand.slug === value;
    case "level":
      return p.verifications.some((v) => v.level === value);
    case "material":
      return !!p.material && slugify(p.material) === value;
    case "price": {
      const b = PRICE_BUCKETS.find((x) => x.value === value);
      return !!b && p.price_inr !== null && p.price_inr >= b.min && p.price_inr <= b.max;
    }
  }
}

export function applyFilters(products: ProductView[], active: ActiveFilters, skip?: FilterKey): ProductView[] {
  return products.filter((p) =>
    (Object.entries(active) as [FilterKey, string][]).every(([k, v]) => k === skip || matches(p, k, v))
  );
}

export function buildFacets(products: ProductView[], active: ActiveFilters): Facet[] {
  const count = (key: FilterKey, value: string) =>
    applyFilters(products, active, key).filter((p) => matches(p, key, value)).length;

  const brands = new Map<string, string>();
  const materials = new Map<string, string>();
  for (const p of products) {
    brands.set(p.brand.slug, p.brand.name);
    if (p.material) materials.set(slugify(p.material), p.material);
  }

  const facets: Facet[] = [
    {
      key: "brand",
      label: "Brand",
      options: [...brands].sort((a, b) => a[1].localeCompare(b[1])).map(([value, label]) => ({ value, label, count: count("brand", value) })),
    },
    {
      key: "price",
      label: "Price",
      options: PRICE_BUCKETS.map((b) => ({ value: b.value, label: b.label, count: count("price", b.value) })),
    },
    {
      key: "level",
      label: "Vegan verification",
      options: LEVELS.map((l) => ({ value: l, label: LEVEL_SHORT[l], count: count("level", l) })),
    },
  ];
  if (materials.size) {
    facets.push({
      key: "material",
      label: "Material",
      options: [...materials].sort((a, b) => a[1].localeCompare(b[1])).map(([value, label]) => ({ value, label, count: count("material", value) })),
    });
  }
  // Hide options with zero products overall (keeps the panel short), but keep the active one.
  return facets.map((f) => ({
    ...f,
    options: f.options.filter((o) => o.count > 0 || active[f.key] === o.value),
  })).filter((f) => f.options.length > 0);
}

/** URL for toggling one filter on or off while keeping the others. */
export function filterHref(basePath: string, active: ActiveFilters, key: FilterKey, value: string | null, sort?: string): string {
  const next: Record<string, string> = { ...active };
  if (value === null || next[key] === value) delete next[key];
  else next[key] = value;
  if (sort) next.sort = sort;
  const qs = new URLSearchParams(next).toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

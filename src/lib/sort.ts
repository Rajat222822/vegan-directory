import type { ProductView } from "./types";

export type SortKey = "new" | "price-asc" | "price-desc" | "name";

export const SORT_OPTIONS: { key: SortKey | null; label: string }[] = [
  { key: null, label: "Featured" },
  { key: "new", label: "Newest" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "name", label: "Name A–Z" },
];

export function parseSortKey(v: string | string[] | undefined): SortKey | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s === "new" || s === "price-asc" || s === "price-desc" || s === "name" ? s : undefined;
}

/** Returns a sorted copy. Products without a price go last when sorting by price. */
export function sortProducts(list: ProductView[], key?: SortKey): ProductView[] {
  if (!key) return list;
  const price = (p: ProductView, dir: 1 | -1) => (p.price_inr === null ? Infinity : p.price_inr * dir);
  const out = [...list];
  if (key === "new") out.sort((a, b) => (b.verification.checked_at ?? "").localeCompare(a.verification.checked_at ?? ""));
  else if (key === "price-asc") out.sort((a, b) => price(a, 1) - price(b, 1));
  else if (key === "price-desc") out.sort((a, b) => (a.price_inr === null ? 1 : b.price_inr === null ? -1 : b.price_inr - a.price_inr));
  else out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

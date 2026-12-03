import type { ProductView, VerificationLevel } from "./types";
import { slugify } from "./filters";

/*
 * Site search and "browse all" listing: /search?q=...&level=...&min=...&max=...&material=...&brand=...&sort=new
 * q understands plain words and "under 1500".
 */
export interface SearchParams {
  q?: string;
  level?: VerificationLevel;
  min?: number;
  max?: number;
  material?: string;
  brand?: string;
  sort?: "new";
}

const LEVELS = ["certified", "brand_declared", "checked_by_us"];
const STOP = new Set(["a", "an", "the", "for", "my", "of", "in", "and", "with", "me", "to", "vegan"]);

export function parseSearch(sp: Record<string, string | string[] | undefined>): SearchParams {
  const get = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.slice(0, 120);
  };
  const num = (k: string) => {
    const n = Number(get(k));
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  const out: SearchParams = {};
  const q = get("q")?.trim();
  if (q) out.q = q;
  const level = get("level");
  if (level && LEVELS.includes(level)) out.level = level as VerificationLevel;
  out.min = num("min");
  out.max = num("max");
  const material = get("material");
  if (material && /^[a-z0-9-]+$/.test(material)) out.material = material;
  const brand = get("brand");
  if (brand && /^[a-z0-9-]+$/.test(brand)) out.brand = brand;
  if (get("sort") === "new") out.sort = "new";
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as SearchParams;
}

export function searchHref(p: SearchParams): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(p)) if (v !== undefined && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `/search?${s}` : "/search";
}

export function runSearch(products: ProductView[], p: SearchParams): ProductView[] {
  let max = p.max;
  let words: string[] = [];
  if (p.q) {
    const m = p.q.toLowerCase().match(/under\s*(?:rs\.?|₹)?\s*(\d[\d,]*)/);
    if (m) max = max ?? Number(m[1].replace(/,/g, ""));
    words = p.q
      .toLowerCase()
      .replace(/under\s*(?:rs\.?|₹)?\s*\d[\d,]*/, " ")
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 1 && !STOP.has(w))
      .map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w));
  }
  let list = products.filter((x) => {
    if (p.level && !x.verifications.some((v) => v.level === p.level)) return false;
    if (p.min !== undefined && !(x.price_inr !== null && x.price_inr >= p.min)) return false;
    if (max !== undefined && !(x.price_inr !== null && x.price_inr <= max)) return false;
    if (p.material && !(x.material && slugify(x.material) === p.material)) return false;
    if (p.brand && x.brand.slug !== p.brand) return false;
    if (words.length) {
      const hay = [x.name, x.brand.name, x.material, x.category.name, x.parentCategory?.name, x.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  if (p.sort === "new") {
    list = [...list].sort((a, b) => (b.verification.checked_at ?? "").localeCompare(a.verification.checked_at ?? ""));
  }
  return list;
}

import type { MetadataRoute } from "next";
import { categoryPath, getCatalog } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

const STATIC_PATHS = ["/how-we-verify", "/about", "/guides", "/affiliate-disclosure", "/privacy", "/terms", "/list-your-brand"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  const catById = new Map(catalog.categories.map((c) => [c.id, c]));
  const brandIdsWithProducts = new Set(catalog.products.map((p) => p.brand.id));
  const lastMod = (d: string | null) => (d ? new Date(d) : undefined);

  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    ...catalog.categories.map((c) => ({
      url: absoluteUrl(categoryPath(c, c.parent_id ? (catById.get(c.parent_id) ?? null) : null)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...catalog.products.map((p) => ({
      url: absoluteUrl(`/p/${p.slug}`),
      lastModified: lastMod(p.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...catalog.brands
      .filter((b) => brandIdsWithProducts.has(b.id))
      .map((b) => ({ url: absoluteUrl(`/brand/${b.slug}`), lastModified: lastMod(b.updated_at), priority: 0.5 })),
    ...catalog.guides.map((g) => ({
      url: absoluteUrl(`/guides/${g.slug}`),
      lastModified: lastMod(g.updated_at),
      priority: 0.6,
    })),
    ...STATIC_PATHS.map((p) => ({ url: absoluteUrl(p), priority: 0.3 })),
  ];
}

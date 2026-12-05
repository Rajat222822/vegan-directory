import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data";
import { absoluteUrl, site } from "@/lib/site";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { sampleMode } = await getCatalog();
  if (sampleMode || site.noindex) {
    // Supabase not connected, or NEXT_PUBLIC_NOINDEX=true: keep the whole site out of search engines.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/search" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

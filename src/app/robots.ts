import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { sampleMode } = await getCatalog();
  if (sampleMode) {
    // Supabase not connected: the site shows sample data, so keep it out of search engines.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/search" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { SavedView } from "@/components/SavedView";

export const metadata: Metadata = pageMeta({
  title: "Saved products",
  description: "Products you saved on this device.",
  path: "/saved",
  noindex: true,
});

export const revalidate = 3600;

export default async function SavedPage() {
  const catalog = await getCatalog();
  return (
    <Container className="pt-6 pb-section">
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: "Saved", path: "/saved" }]} />
      <h1 className="mt-4 text-4xl font-normal sm:text-5xl">Saved products</h1>
      <SavedView products={catalog.products} />
    </Container>
  );
}

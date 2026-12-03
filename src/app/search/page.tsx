import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { LEVEL_SHORT } from "@/lib/format";
import { parseSearch, runSearch, searchHref, type SearchParams } from "@/lib/search";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { ProductGrid } from "@/components/ProductCard";
import { SearchBox } from "@/components/SearchBox";

export const metadata: Metadata = pageMeta({
  title: "Search Vegan Products",
  description: "Search verified vegan products from Indian brands by name, material, price or verification level.",
  path: "/search",
  noindex: true,
});

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const params = parseSearch(await searchParams);
  const catalog = await getCatalog();
  const results = runSearch(catalog.products, params);
  const brandName = params.brand ? catalog.brands.find((b) => b.slug === params.brand)?.name : undefined;

  const chips: { label: string; without: SearchParams }[] = [];
  const drop = (k: keyof SearchParams) => {
    const c = { ...params };
    delete c[k];
    return c;
  };
  if (params.level) chips.push({ label: LEVEL_SHORT[params.level], without: drop("level") });
  if (params.max) chips.push({ label: `Under ₹${params.max.toLocaleString("en-IN")}`, without: drop("max") });
  if (params.min) chips.push({ label: `₹${params.min.toLocaleString("en-IN")} and above`, without: drop("min") });
  if (params.material) chips.push({ label: `Material: ${params.material.replace(/-/g, " ")}`, without: drop("material") });
  if (brandName) chips.push({ label: brandName, without: drop("brand") });
  if (params.sort) chips.push({ label: "Newest first", without: drop("sort") });

  return (
    <Container className="pt-6">
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: "Search", path: "/search" }]} />
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{params.q ? `Results for “${params.q}”` : "All vegan products"}</h1>
      <div className="mt-6 max-w-2xl">
        <SearchBox defaultValue={params.q ?? ""} />
      </div>
      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c.label}>
              <Link href={searchHref(c.without)} className="inline-flex items-center gap-2 rounded-pill bg-brand-100 px-3 py-1 text-sm text-brand-800">
                {c.label}
                <span aria-hidden="true">×</span>
                <span className="sr-only">remove filter</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-sm text-ink-muted" aria-live="polite">
        {results.length} {results.length === 1 ? "product" : "products"}
      </p>
      <div className="mt-4">
        {results.length ? (
          <ProductGrid products={results} headingLevel="h2" />
        ) : (
          <p className="rounded-card bg-surface-muted p-6 text-ink-muted">
            Nothing matched. Try fewer words, or <Link href="/search" className="underline">browse everything</Link>.
          </p>
        )}
      </div>
    </Container>
  );
}

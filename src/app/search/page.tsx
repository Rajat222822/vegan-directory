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
import { SortBar } from "@/components/SortBar";
import { SORT_OPTIONS } from "@/lib/sort";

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
  if (params.sort) chips.push({ label: `Sorted: ${SORT_OPTIONS.find((o) => o.key === params.sort)?.label ?? params.sort}`, without: drop("sort") });

  return (
    <Container className="pt-6">
      <Breadcrumbs crumbs={[{ name: "Home", path: "/" }, { name: "Search", path: "/search" }]} />
      <h1 className="mt-4 text-4xl font-normal sm:text-5xl">{params.q ? `Results for “${params.q}”` : "All vegan products"}</h1>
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
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-sm text-ink-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "product" : "products"}
        </p>
        {results.length > 1 && (
          <SortBar
            current={params.sort}
            hrefFor={(k) => {
              const c = { ...params };
              delete c.sort;
              return searchHref(k ? { ...c, sort: k } : c);
            }}
          />
        )}
      </div>
      <div className="mt-4">
        {results.length ? (
          <ProductGrid products={results} headingLevel="h2" />
        ) : (
          <div className="rounded-card bg-surface-muted p-8 text-center">
            <p className="font-display text-2xl">Nothing matched{params.q ? ` “${params.q}”` : ""}</p>
            <p className="mx-auto mt-2 max-w-md text-ink-muted">Try fewer or simpler words, check the spelling, or start from a category.</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {catalog.categories
                .filter((c) => !c.parent_id && catalog.products.some((p) => p.category.id === c.id || p.parentCategory?.id === c.id))
                .map((c) => (
                  <li key={c.id}>
                    <Link href={`/c/${c.slug}`} className="inline-block rounded-pill border border-line bg-surface px-4 py-1.5 text-sm text-ink-muted no-underline transition hover:border-ink/30 hover:text-ink">
                      {c.name}
                    </Link>
                  </li>
                ))}
            </ul>
            <Link href="/search" className="mt-5 inline-block text-sm font-medium text-brand-700 underline">
              Browse everything
            </Link>
          </div>
        )}
      </div>
    </Container>
  );
}

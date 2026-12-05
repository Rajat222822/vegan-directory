import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { categoryPath, childCategories, getCatalog, productsInCategory } from "@/lib/data";
import { applyFilters, buildFacets, parseFilters } from "@/lib/filters";
import { collectionPageJsonLd, pageMeta } from "@/lib/seo";
import type { Catalog, Category, FaqItem } from "@/lib/types";
import { Breadcrumbs } from "./Breadcrumbs";
import { Container } from "./Container";
import { Faq } from "./Faq";
import { FilterPanel } from "./FilterPanel";
import { JsonLd } from "./JsonLd";
import { ComingSoon } from "./ComingSoon";
import { ProductGrid } from "./ProductCard";

const VERIFY_FAQ: FaqItem = {
  q: "How do you verify products are vegan?",
  a: "Every product has a vegan badge showing one of three levels: Certified (third-party certification such as PETA-Approved Vegan or The Vegan Society), Brand-declared (the brand states it is vegan and we saved the source) or Checked by us (we reviewed the materials or ingredients). The badge shows the standard and the date it was checked, and we re-check every year. Products without evidence are not listed.",
};

function defaultIntro(name: string) {
  return `Browse vegan ${name.toLowerCase()} from brands that sell in India. Every product here has a vegan badge that tells you how it was verified: certified by a third party, declared vegan by the brand, or checked by us. We list the material, the price as of our last check and the date the vegan status was confirmed, so you can compare options quickly. When you find something you like, the buy button takes you straight to the brand's own website. We do not sell anything ourselves, and paid placements are always labelled.`;
}

function defaultFaq(name: string): FaqItem[] {
  const n = name.toLowerCase();
  return [
    VERIFY_FAQ,
    {
      q: `Do you sell these ${n}?`,
      a: "No. We are a directory. The buy button opens the brand's own product page, where you pay and the brand handles delivery and returns.",
    },
    {
      q: "Are the prices up to date?",
      a: "Each product shows the price on the date we last checked it. Prices can change, so the brand's website always has the final price.",
    },
    {
      q: "How are products chosen?",
      a: "We only list a product when we have evidence that it is vegan. Sponsored placements, if any, are clearly labelled and never change the verification.",
    },
  ];
}

/** Category FAQ from Supabase, always including the "how do you verify" question. */
function categoryFaq(c: Category): FaqItem[] {
  const fromDb = Array.isArray(c.faq) ? c.faq.filter((f) => f && f.q && f.a) : [];
  const faq = fromDb.length ? fromDb : defaultFaq(c.name);
  return faq.some((f) => /verif/i.test(f.q)) ? faq : [VERIFY_FAQ, ...faq];
}

export function resolveCategory(catalog: Catalog, slug: string, subSlug?: string) {
  const top = catalog.categories.find((c) => c.slug === slug && !c.parent_id);
  if (!top) return null;
  if (!subSlug) return { category: top, parent: null };
  const sub = catalog.categories.find((c) => c.slug === subSlug && c.parent_id === top.id);
  return sub ? { category: sub, parent: top } : null;
}

export async function categoryMetadata(slug: string, subSlug?: string): Promise<Metadata> {
  const catalog = await getCatalog();
  const r = resolveCategory(catalog, slug, subSlug);
  if (!r) return {};
  const { category, parent } = r;
  const count = productsInCategory(catalog, category).length;
  const title = parent ? `Vegan ${category.name} – ${parent.name}` : `Vegan ${category.name} in India`;
  return pageMeta({
    title,
    description: `${count} verified vegan ${category.name.toLowerCase()} from Indian brands. See each product's vegan badge, material and price, then buy from the brand.`,
    path: categoryPath(category, parent),
    noindex: catalog.sampleMode,
  });
}

export async function CategoryView({
  slug,
  subSlug,
  searchParams,
}: {
  slug: string;
  subSlug?: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const catalog = await getCatalog();
  const r = resolveCategory(catalog, slug, subSlug);
  if (!r) notFound();
  const { category, parent } = r;
  const path = categoryPath(category, parent);
  const all = productsInCategory(catalog, category);
  const active = parseFilters(searchParams);
  const shown = applyFilters(all, active);
  const facets = buildFacets(all, active);
  const subs = parent ? [] : childCategories(catalog, category);
  const intro = category.intro_copy?.trim() || defaultIntro(category.name);
  const faq = categoryFaq(category);
  const title = `Vegan ${category.name}`;

  const crumbs = [{ name: "Home", path: "/" }];
  if (parent) crumbs.push({ name: parent.name, path: `/c/${parent.slug}` });
  crumbs.push({ name: category.name, path });

  return (
    <Container className="pt-6">
      <Breadcrumbs crumbs={crumbs} />
      <header className="mt-4 max-w-prose">
        <h1 className="text-4xl font-normal sm:text-5xl">{title}</h1>
        <p className="mt-3 text-ink-muted">{intro}</p>
      </header>

      {subs.length > 0 && (
        <nav aria-label={`${category.name} types`} className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {subs.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/c/${category.slug}/${s.slug}`}
                  className="inline-block rounded-pill border border-line px-4 py-1.5 text-sm hover:border-brand-300 hover:bg-brand-50"
                >
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[15rem_1fr] lg:gap-10">
        <FilterPanel facets={facets} active={active} basePath={path} />
        <section aria-labelledby="results-heading">
          <h2 id="results-heading" className="text-sm text-ink-muted" aria-live="polite">
            {shown.length} {shown.length === 1 ? "product" : "products"}
          </h2>
          <div className="mt-4">
            {shown.length ? (
              <ProductGrid products={shown} />
            ) : all.length ? (
              <p className="rounded-card bg-surface-muted p-6 text-ink-muted">
                No products match these filters. Try removing one.
              </p>
            ) : (
              <ComingSoon category={category.name} />
            )}
          </div>
        </section>
      </div>

      <Faq items={faq} />
      <JsonLd data={collectionPageJsonLd({ name: title, description: intro, path, products: shown })} />
    </Container>
  );
}

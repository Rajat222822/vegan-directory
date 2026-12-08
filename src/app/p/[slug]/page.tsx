import Link from "next/link";
import { SaveButton } from "@/components/SaveButton";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCatalog, productCategoryPath } from "@/lib/data";
import { availabilityLabel, formatDate, formatPrice } from "@/lib/format";
import { pageMeta, productJsonLd } from "@/lib/seo";
import type { Catalog, ProductView } from "@/lib/types";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { JsonLd } from "@/components/JsonLd";
import { ProductGrid } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { VeganBadgeDetailed } from "@/components/VeganBadge";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

function findProduct(catalog: Catalog, slug: string) {
  return catalog.products.find((p) => p.slug === slug);
}

function related(catalog: Catalog, p: ProductView, n = 4): ProductView[] {
  const others = catalog.products.filter((x) => x.id !== p.id);
  const same = others.filter((x) => x.category.id === p.category.id);
  const sibling = others.filter(
    (x) => x.category.id !== p.category.id && p.parentCategory && x.parentCategory?.id === p.parentCategory.id
  );
  return [...same, ...sibling].slice(0, n);
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const p = findProduct(catalog, slug);
  if (!p) return {};
  const price = formatPrice(p.price_inr);
  return pageMeta({
    title: `${p.name} by ${p.brand.name}`,
    description: `${p.name} by ${p.brand.name}${p.material ? `, made from ${p.material}` : ""}${price ? `, ${price}` : ""}. Vegan status shown with its source and date. Buy from the brand.`,
    path: `/p/${p.slug}`,
    image: p.image_url,
    noindex: catalog.sampleMode,
  });
}

export default async function ProductPage({ params }: PageProps<"/p/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const p = findProduct(catalog, slug);
  if (!p) notFound();

  const price = formatPrice(p.price_inr);
  const priceDate = formatDate(p.price_checked_at);
  const buyUrl = p.outbound_url;
  const crumbs = [{ name: "Home", path: "/" }];
  if (p.parentCategory) crumbs.push({ name: p.parentCategory.name, path: `/c/${p.parentCategory.slug}` });
  crumbs.push({ name: p.category.name, path: productCategoryPath(p) });
  crumbs.push({ name: p.name, path: `/p/${p.slug}` });
  const rel = related(catalog, p);

  return (
    <Container className="pt-6">
      <Breadcrumbs crumbs={crumbs} />

      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="self-start overflow-hidden rounded-card border border-line">
          <ProductImage src={p.image_url} alt={`${p.name} by ${p.brand.name}`} priority />
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              <Link href={`/brand/${p.brand.slug}`} className="hover:text-brand-700">
                {p.brand.name}
              </Link>
            </p>
            <h1 className="mt-2 text-4xl sm:text-5xl">{p.name}</h1>
            {p.isSample && (
              <p className="mt-2 inline-block rounded-pill bg-notice-bg px-3 py-1 text-xs font-semibold text-notice">
                SAMPLE PRODUCT, not real
              </p>
            )}
          </div>

          {price && (
            <p>
              <span className="font-display text-3xl">{price}</span>
              {priceDate && <span className="ml-2 text-sm text-ink-subtle">as of {priceDate}</span>}
            </p>
          )}

          <VeganBadgeDetailed verification={p.verification} />

          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {p.material && (
              <>
                <dt className="text-ink-subtle">Material</dt>
                <dd>{p.material}</dd>
              </>
            )}
            <dt className="text-ink-subtle">Category</dt>
            <dd>
              <Link href={productCategoryPath(p)} className="hover:text-brand-700">
                {p.category.name}
              </Link>
            </dd>
            <dt className="text-ink-subtle">Availability</dt>
            <dd>{availabilityLabel(p.availability)}</dd>
          </dl>

          {p.description && <p className="text-ink-muted">{p.description}</p>}

          <div className="flex flex-col gap-2">
            <SaveButton slug={p.slug} name={p.name} variant="full" />
            <a
              href={buyUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center justify-center gap-2 rounded-pill bg-ink-dark px-6 py-4 text-center font-medium text-surface transition hover:bg-brand-800"
            >
              Buy at {p.brand.name}
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>

      {rel.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-section">
          <h2 id="related-heading" className="text-xl font-normal">
            Related products
          </h2>
          <div className="mt-4">
            <ProductGrid products={rel} />
          </div>
        </section>
      )}

      <JsonLd data={productJsonLd(p)} />
    </Container>
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { collectionPageJsonLd, pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { JsonLd } from "@/components/JsonLd";
import { ProductGrid } from "@/components/ProductCard";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { brands } = await getCatalog();
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/brand/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const brand = catalog.brands.find((b) => b.slug === slug);
  if (!brand) return {};
  const count = catalog.products.filter((p) => p.brand.id === brand.id).length;
  return pageMeta({
    title: `${brand.name}: Vegan Products`,
    description: `${count} verified vegan ${count === 1 ? "product" : "products"} from ${brand.name}. See certifications, how each product was verified, and where to buy.`,
    path: `/brand/${brand.slug}`,
    noindex: catalog.sampleMode,
  });
}

export default async function BrandPage({ params }: PageProps<"/brand/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const brand = catalog.brands.find((b) => b.slug === slug);
  if (!brand) notFound();
  const products = catalog.products.filter((p) => p.brand.id === brand.id);
  const path = `/brand/${brand.slug}`;
  const certs = brand.certifications ?? [];

  return (
    <Container className="pt-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: brand.name, path },
        ]}
      />
      <div className="mt-4 grid gap-8 md:grid-cols-[1fr_18rem]">
        <header className="max-w-prose">
          <h1 className="text-3xl font-semibold sm:text-4xl">{brand.name}</h1>
          {brand.about && <p className="mt-3 text-ink-muted">{brand.about}</p>}
        </header>
        <aside className="h-fit rounded-card border border-line p-5 text-sm">
          <h2 className="font-semibold">Certifications</h2>
          {certs.length ? (
            <ul className="mt-2 list-disc pl-5 text-ink-muted">
              {certs.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-ink-muted">No brand-wide certification on record. See each product&rsquo;s badge.</p>
          )}
          <a
            href={brand.website_url}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-block font-medium text-brand-700 underline"
          >
            Visit brand website<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </aside>
      </div>

      <section aria-labelledby="brand-products" className="mt-section">
        <h2 id="brand-products" className="text-xl font-semibold">
          Products from {brand.name} ({products.length})
        </h2>
        <div className="mt-4">
          {products.length ? (
            <ProductGrid products={products} />
          ) : (
            <p className="text-ink-muted">No verified products listed yet.</p>
          )}
        </div>
      </section>
      <JsonLd
        data={collectionPageJsonLd({
          name: `${brand.name} vegan products`,
          description: brand.about ?? `Vegan products from ${brand.name}`,
          path,
          products,
        })}
      />
    </Container>
  );
}

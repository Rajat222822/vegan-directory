import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Markdown from "react-markdown";
import { getCatalog } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { extractFaq, guideSummary, splitGuide } from "@/lib/guides";
import { faqJsonLd, itemListJsonLd, pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { AffiliateNote } from "@/components/AffiliateNote";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard, ProductGrid } from "@/components/ProductCard";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { guides } = await getCatalog();
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalog();
  const g = catalog.guides.find((x) => x.slug === slug);
  if (!g) return {};
  return pageMeta({
    title: g.title,
    description: guideSummary(g.body_md ?? "") || g.title,
    path: `/guides/${g.slug}`,
    noindex: catalog.sampleMode,
  });
}

// Guide markdown must not add a second H1: "#" headings are shown as H2.
const mdComponents = {
  h1: (props: React.ComponentProps<"h2">) => <h2 {...props} />,
  img: ({ alt, ...props }: React.ComponentProps<"img">) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ""} loading="lazy" {...props} />
  ),
};

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const g = catalog.guides.find((x) => x.slug === slug);
  if (!g) notFound();

  const md = g.body_md ?? "";
  const bySlug = new Map(catalog.products.map((p) => [p.slug, p]));
  const blocks = splitGuide(md);
  const embedded = new Set(blocks.filter((b) => b.type === "product").map((b) => b.slug));
  const listed = (g.product_ids ?? [])
    .map((id) => catalog.products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => !!p);
  const allProducts = [...new Map([...blocks.flatMap((b) => (b.type === "product" && bySlug.get(b.slug) ? [bySlug.get(b.slug)!] : [])), ...listed].map((p) => [p.id, p])).values()];
  const moreProducts = listed.filter((p) => !embedded.has(p.slug));
  const faq = extractFaq(md);

  return (
    <Container className="pt-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: g.title, path: `/guides/${g.slug}` },
        ]}
      />
      <article className="mx-auto mt-6 max-w-prose">
        <h1 className="text-3xl font-semibold sm:text-4xl">{g.title}</h1>
        {g.updated_at && (
          <p className="mt-2 text-sm text-ink-subtle">
            Updated <time dateTime={g.updated_at}>{formatDate(g.updated_at)}</time>
          </p>
        )}
        {allProducts.length > 0 && (
          <div className="mt-4">
            <AffiliateNote />
          </div>
        )}
        <div className="prose-body mt-8">
          {blocks.map((b, i) => {
            if (b.type === "md") {
              return (
                <Markdown key={i} components={mdComponents}>
                  {b.text}
                </Markdown>
              );
            }
            const p = bySlug.get(b.slug);
            return p ? (
              <div key={i} className="my-6 max-w-xs">
                <ProductCard product={p} />
              </div>
            ) : null;
          })}
        </div>
      </article>

      {moreProducts.length > 0 && (
        <section aria-labelledby="guide-products" className="mt-section">
          <h2 id="guide-products" className="text-xl font-semibold">
            Products in this guide
          </h2>
          <div className="mt-4">
            <ProductGrid products={moreProducts} />
          </div>
        </section>
      )}

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: g.title,
            url: absoluteUrl(`/guides/${g.slug}`),
            ...(g.created_at ? { datePublished: g.created_at } : {}),
            ...(g.updated_at ? { dateModified: g.updated_at } : {}),
            ...(allProducts.length ? { mentions: itemListJsonLd(allProducts) } : {}),
          },
          ...(faq.length ? [faqJsonLd(faq)] : []),
        ]}
      />
    </Container>
  );
}

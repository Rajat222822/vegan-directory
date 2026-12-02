import Link from "next/link";
import type { Metadata } from "next";
import { childCategories, getCatalog, productsInCategory, topCategories } from "@/lib/data";
import { LEVEL_EXPLAINER, LEVEL_LABEL } from "@/lib/format";
import { organizationJsonLd, pageMeta, websiteJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import type { VerificationLevel } from "@/lib/types";
import { Container, Section } from "@/components/Container";
import { JsonLd } from "@/components/JsonLd";
import { ProductGrid } from "@/components/ProductCard";

export const revalidate = 3600; // seconds; keep in sync with REVALIDATE_SECONDS in src/lib/site.ts

export async function generateMetadata(): Promise<Metadata> {
  const { sampleMode } = await getCatalog();
  return pageMeta({
    title: "Vegan Fashion, Accessories & Beauty in India",
    description: site.description,
    path: "/",
    withSiteName: false,
    noindex: sampleMode,
  });
}

export default async function HomePage() {
  const catalog = await getCatalog();
  const tops = topCategories(catalog);

  const newlyVerified = [...catalog.products]
    .sort((a, b) => (b.verification.checked_at ?? "").localeCompare(a.verification.checked_at ?? ""))
    .slice(0, 4);
  // TODO: "Trending" needs real popularity data (e.g. outbound click counts). Until then it shows
  // recently updated products that are not already in "Newly verified".
  const newIds = new Set(newlyVerified.map((p) => p.id));
  const trending = [...catalog.products]
    .filter((p) => !newIds.has(p.id))
    .sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? ""))
    .slice(0, 4);

  return (
    <>
      <section className="bg-brand-50">
        <Container className="py-14 sm:py-20">
          <h1 className="max-w-2xl text-3xl font-semibold sm:text-5xl">{site.tagline}</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-muted">
            Find vegan fashion, accessories and beauty products from brands that sell in India. Every product shows how
            we know it is vegan, and when we last checked.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={tops[0] ? `/c/${tops[0].slug}` : "/guides"}
              className="rounded-pill bg-brand-600 px-6 py-3 font-medium text-white hover:bg-brand-700"
            >
              Start browsing
            </Link>
            <Link
              href="/how-we-verify"
              className="rounded-pill border border-brand-300 bg-surface px-6 py-3 font-medium text-brand-800 hover:bg-brand-100"
            >
              How we verify
            </Link>
          </div>
        </Container>
      </section>

      <Section aria-labelledby="cat-heading">
        <h2 id="cat-heading" className="text-2xl font-semibold">
          Browse by category
        </h2>
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tops.map((c) => {
            const subs = childCategories(catalog, c);
            const count = productsInCategory(catalog, c).length;
            return (
              <li key={c.id} className="relative rounded-card border border-line p-5 shadow-card hover:border-brand-300">
                <h3 className="text-lg font-semibold">
                  <Link href={`/c/${c.slug}`} className="after:absolute after:inset-0 hover:text-brand-700">
                    {c.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-ink-subtle">
                  {count} {count === 1 ? "product" : "products"}
                </p>
                {subs.length > 0 && <p className="mt-3 text-sm text-ink-muted">{subs.map((s) => s.name).join(" · ")}</p>}
              </li>
            );
          })}
        </ul>
      </Section>

      {newlyVerified.length > 0 && (
        <Section aria-labelledby="new-heading" className="pt-0">
          <h2 id="new-heading" className="text-2xl font-semibold">
            Newly verified
          </h2>
          <div className="mt-6">
            <ProductGrid products={newlyVerified} />
          </div>
        </Section>
      )}

      {trending.length > 0 && (
        <Section aria-labelledby="trending-heading" className="pt-0">
          <h2 id="trending-heading" className="text-2xl font-semibold">
            Trending
          </h2>
          <div className="mt-6">
            <ProductGrid products={trending} />
          </div>
        </Section>
      )}

      <section aria-labelledby="verify-heading" className="bg-surface-muted py-section">
        <Container>
          <h2 id="verify-heading" className="text-2xl font-semibold">
            How we verify
          </h2>
          <p className="mt-2 max-w-prose text-ink-muted">
            Other sites say &ldquo;vegan&rdquo; once for a whole brand. We check each product and show you the evidence.
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {(Object.keys(LEVEL_LABEL) as VerificationLevel[]).map((l) => (
              <li key={l} className="rounded-card bg-surface p-5 shadow-card">
                <h3 className="font-semibold">{LEVEL_LABEL[l]}</h3>
                <p className="mt-2 text-sm text-ink-muted">{LEVEL_EXPLAINER[l]}</p>
              </li>
            ))}
          </ul>
          <Link href="/how-we-verify" className="mt-6 inline-block font-medium text-brand-700 underline">
            Read the full process
          </Link>
        </Container>
      </section>

      <Section aria-labelledby="newsletter-heading">
        <div className="rounded-card border border-line p-6 sm:p-10">
          <h2 id="newsletter-heading" className="text-2xl font-semibold">
            Get newly verified products by email
          </h2>
          <p className="mt-2 text-ink-muted">One short email when new products are verified. No spam.</p>
          {/* TODO: connect to a newsletter provider. The form is disabled until then. */}
          <form className="mt-5 flex flex-col gap-3 sm:flex-row" aria-describedby="newsletter-note">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="you@example.com"
              disabled
              className="w-full rounded-pill border border-line px-5 py-3 sm:max-w-sm"
            />
            <button type="submit" disabled className="rounded-pill bg-brand-600 px-6 py-3 font-medium text-white opacity-60">
              Subscribe
            </button>
          </form>
          <p id="newsletter-note" className="mt-2 text-xs text-ink-subtle">
            Newsletter sign-up opens soon.
          </p>
        </div>
      </Section>

      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
    </>
  );
}

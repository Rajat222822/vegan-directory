import Link from "next/link";
import type { Metadata } from "next";
import { childCategories, getCatalog, productsInCategory, topCategories } from "@/lib/data";
import { formatPrice, LEVEL_EXPLAINER, LEVEL_LABEL } from "@/lib/format";
import { slugify } from "@/lib/filters";
import { searchHref } from "@/lib/search";
import { organizationJsonLd, pageMeta, websiteJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import type { ProductView, VerificationLevel } from "@/lib/types";
import { Container, Section } from "@/components/Container";
import { ExploreAll } from "@/components/ExploreAll";
import { LeafMark } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { ScrollSection } from "@/components/ScrollSection";
import { SearchBox } from "@/components/SearchBox";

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

const LEVELS: VerificationLevel[] = ["certified", "brand_declared", "checked_by_us"];
const EXAMPLE_SEARCHES = ["a cork wallet", "bag under 3000", "certified sneakers", "organic cotton", "belts", "skincare"];

const BUDGETS = [
  { label: "Under ₹500", href: searchHref({ max: 500 }), test: (n: number) => n <= 500 },
  { label: "Under ₹1,000", href: searchHref({ max: 1000 }), test: (n: number) => n <= 1000 },
  { label: "Under ₹2,500", href: searchHref({ max: 2500 }), test: (n: number) => n <= 2500 },
  { label: "Under ₹5,000", href: searchHref({ max: 5000 }), test: (n: number) => n <= 5000 },
  { label: "₹5,000 and above", href: searchHref({ min: 5000 }), test: (n: number) => n >= 5000 },
];

function Row({ id, title, href, items }: { id: string; title: string; href: string; items: ProductView[] }) {
  if (!items.length) return null;
  return (
    <ScrollSection id={id} title={title} seeAllHref={href}>
      {items.slice(0, 10).map((p) => (
        <li key={p.id} className="w-44 shrink-0 snap-start sm:w-56">
          <ProductCard product={p} />
        </li>
      ))}
    </ScrollSection>
  );
}

function FeatureTile({ href, title, note, tone }: { href: string; title: string; note: string; tone: string }) {
  return (
    <Link href={href} className={`group relative flex min-h-48 flex-col justify-end overflow-hidden rounded-card p-6 text-white no-underline shadow-card ${tone}`}>
      <LeafMark className="absolute right-5 top-5 h-12 w-12 !text-white/30" />
      <h3 className="text-2xl font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-white/85">{note}</p>
      <span className="mt-3 text-sm font-medium underline-offset-4 group-hover:underline">Browse →</span>
    </Link>
  );
}

export default async function HomePage() {
  const catalog = await getCatalog();
  const tops = topCategories(catalog);
  const products = catalog.products;

  const newest = [...products].sort((a, b) => (b.verification.checked_at ?? "").localeCompare(a.verification.checked_at ?? ""));
  const certified = products.filter((p) => p.verifications.some((v) => v.level === "certified"));
  const under1000 = products.filter((p) => p.price_inr !== null && p.price_inr <= 1000);
  const priced = products.filter((p) => p.price_inr !== null).map((p) => p.price_inr as number);
  const cheapest = priced.length ? formatPrice(Math.min(...priced)) : null;

  const materials = new Map<string, string>();
  for (const p of products) if (p.material) materials.set(slugify(p.material), p.material);
  const brandsWithProducts = catalog.brands.filter((b) => products.some((p) => p.brand.id === b.id));

  const exploreRows = [
    {
      label: "By category",
      links: catalog.categories.map((c) => {
        const parent = c.parent_id ? catalog.categories.find((x) => x.id === c.parent_id) : null;
        return { href: parent ? `/c/${parent.slug}/${c.slug}` : `/c/${c.slug}`, label: c.name };
      }),
    },
    { label: "By verification level", links: LEVELS.map((l) => ({ href: searchHref({ level: l }), label: LEVEL_LABEL[l] })) },
    { label: "By budget", links: BUDGETS.map((b) => ({ href: b.href, label: b.label })) },
    { label: "By material", links: [...materials].map(([slug, label]) => ({ href: searchHref({ material: slug }), label })) },
    { label: "By brand", links: brandsWithProducts.map((b) => ({ href: `/brand/${b.slug}`, label: b.name })) },
  ].filter((r) => r.links.length > 0);

  const quick = [
    { href: "/guides", label: "Buying guides" },
    { href: "/how-we-verify", label: "How we verify" },
    { href: "/search", label: "All products" },
    { href: "/list-your-brand", label: "For brands" },
    { href: "/about", label: "About" },
  ];

  return (
    <>
      {/* 1. Hero with search */}
      <section className="bg-gradient-to-b from-brand-50 to-surface">
        <Container className="flex flex-col items-center py-12 text-center sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-pill border border-brand-200 bg-surface px-4 py-1.5 text-sm font-medium text-brand-700">
            <LeafMark className="h-4 w-4" /> Verified vegan finder
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold sm:text-6xl">What are you looking for today?</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-muted">
            Search vegan fashion, accessories and beauty from Indian brands. Every product shows how we know it is vegan.
          </p>
          <div className="mt-8 w-full max-w-2xl">
            <SearchBox large />
          </div>
          <p className="mt-4 text-sm text-ink-muted">
            Prefer to browse?{" "}
            <Link href="/search" className="font-medium text-brand-700 underline">
              See all products →
            </Link>
          </p>
          <ul className="mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
            {EXAMPLE_SEARCHES.map((q) => (
              <li key={q}>
                <Link href={searchHref({ q })} className="inline-block rounded-pill border border-line bg-surface px-4 py-2 text-sm text-ink-muted hover:border-brand-300">
                  <span aria-hidden="true" className="mr-1.5 text-brand-600">✦</span>
                  {q}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 2. Three feature tiles */}
      <Container>
        <ul className="grid gap-4 md:grid-cols-3">
          <li>
            <FeatureTile href={searchHref({ sort: "new" })} title="Newly verified" note={`${products.length} products, latest checks first`} tone="bg-brand-700" />
          </li>
          <li>
            <FeatureTile href={searchHref({ level: "certified" })} title="Certified vegan" note={`${certified.length} products with third-party certification`} tone="bg-brand-800" />
          </li>
          <li>
            <FeatureTile
              href={searchHref({ max: 1000 })}
              title="Under ₹1,000"
              note={`${under1000.length} products${cheapest ? ` from ${cheapest}` : ""}`}
              tone="bg-brand-600"
            />
          </li>
        </ul>
        <ul className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <li className="mr-1 text-brand-700">quick links</li>
          {quick.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-block rounded-lg border border-line px-3 py-1.5 hover:border-brand-300 hover:bg-brand-50">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* 3. Shop by category (arch tiles) */}
      <Container>
        <ScrollSection id="cat-heading" title="Shop by category">
          {catalog.categories
            .filter((c) => c.parent_id)
            .concat(tops.filter((t) => childCategories(catalog, t).length === 0))
            .map((c) => {
              const parent = c.parent_id ? catalog.categories.find((x) => x.id === c.parent_id) : null;
              const items = productsInCategory(catalog, c);
              const img = items.find((p) => p.image_url)?.image_url;
              return (
                <li key={c.id} className="w-36 shrink-0 snap-start sm:w-44">
                  <Link href={parent ? `/c/${parent.slug}/${c.slug}` : `/c/${c.slug}`} className="group block text-center no-underline">
                    <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-t-[999px] rounded-b-2xl bg-brand-100 group-hover:bg-brand-200">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt={`${c.name} products`} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <LeafMark className="h-10 w-10 opacity-60" />
                      )}
                    </div>
                    <p className="mt-3 font-medium text-ink">{c.name}</p>
                    <p className="text-xs text-ink-subtle">
                      {items.length} {items.length === 1 ? "product" : "products"}
                    </p>
                  </Link>
                </li>
              );
            })}
        </ScrollSection>
      </Container>

      {/* 4. By budget */}
      <Section aria-labelledby="budget-heading" className="!py-8">
        <h2 id="budget-heading" className="text-2xl font-semibold sm:text-3xl">
          By budget
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
          {BUDGETS.map((b) => {
            const n = products.filter((p) => p.price_inr !== null && b.test(p.price_inr)).length;
            return (
              <li key={b.label}>
                <Link href={b.href} className="block rounded-card border border-line p-4 no-underline shadow-card hover:border-brand-500 sm:p-5">
                  <p className="font-display text-lg font-semibold text-ink">{b.label}</p>
                  <p className="mt-1 text-sm text-ink-subtle">
                    {n} {n === 1 ? "product" : "products"}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* 5. By verification level (like "for every occasion") */}
      <Section aria-labelledby="level-heading" className="!py-8">
        <h2 id="level-heading" className="text-2xl font-semibold sm:text-3xl">
          By how we verified it
        </h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {LEVELS.map((l) => {
            const n = products.filter((p) => p.verifications.some((v) => v.level === l)).length;
            return (
              <li key={l}>
                <Link href={searchHref({ level: l })} className="block h-full rounded-card bg-brand-50 p-6 no-underline hover:bg-brand-100">
                  <h3 className="text-xl font-semibold">{LEVEL_LABEL[l]}</h3>
                  <p className="mt-1 text-sm text-ink-subtle">
                    {n} {n === 1 ? "product" : "products"}
                  </p>
                  <p className="mt-3 text-sm text-ink-muted">{LEVEL_EXPLAINER[l]}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* 6. Product rows */}
      <Container>
        <Row id="row-new" title="Newly verified" href={searchHref({ sort: "new" })} items={newest} />
        <Row id="row-certified" title="Certified vegan" href={searchHref({ level: "certified" })} items={certified} />
        <Row id="row-1000" title="Under ₹1,000" href={searchHref({ max: 1000 })} items={under1000} />
        {tops.map((c) => (
          <Row key={c.id} id={`row-${c.slug}`} title={c.name} href={`/c/${c.slug}`} items={productsInCategory(catalog, c)} />
        ))}
      </Container>

      {/* 7. Search and email prompts */}
      <Container className="space-y-4 py-8">
        <div className="flex flex-col gap-5 rounded-card bg-brand-50 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <h2 className="text-2xl font-semibold">Not sure what to look for?</h2>
            <p className="mt-2 max-w-xl text-ink-muted">Type what you want in your own words, like a material, a type of product and your budget. We show matching verified products.</p>
          </div>
          <Link href="/search" className="shrink-0 rounded-pill bg-brand-600 px-6 py-3 text-center font-medium text-white no-underline hover:bg-brand-700">
            Open search →
          </Link>
        </div>
      </Container>

      {/* 8. How we pick brands */}
      <Section aria-labelledby="pick-heading">
        <p className="text-xs font-medium uppercase tracking-widest text-ink-subtle">Trust, not guesswork</p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="pick-heading" className="text-2xl font-semibold sm:text-3xl">
            How we pick products
          </h2>
          <Link href="/list-your-brand" className="text-sm font-medium text-brand-700 hover:underline">
            For brands: get listed or fix a detail →
          </Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Checked one by one", "Every product has its own vegan verification, not a blanket claim for a whole brand."],
            ["Evidence saved", "Each badge links to a certificate, a brand statement or our review notes, with the date."],
            ["You buy from the brand", "Buy buttons go to the brand's own shop. We do not sell anything or take orders."],
            ["Re-checked every year", "Verifications expire after a year and are hidden until we check them again."],
          ].map(([t, d]) => (
            <li key={t} className="rounded-card border border-line p-5 shadow-card">
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-ink-muted">{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 9. Explore everything + email banner */}
      <ExploreAll rows={exploreRows} />

      <Container>
        <div className="flex flex-col gap-5 rounded-card bg-ink-dark p-6 text-white md:flex-row md:items-center md:justify-between md:p-8">
          <div>
            <h2 className="text-2xl font-semibold text-white">Never miss a new verification.</h2>
            <p className="mt-2 max-w-xl text-white/80">One email a week with newly verified products. Sign-up opens soon.</p>
          </div>
          {/* TODO: connect a newsletter provider, then turn this into a real form. */}
          <span aria-disabled="true" className="shrink-0 rounded-pill bg-white/15 px-6 py-3 text-center font-medium text-white/70">
            Coming soon
          </span>
        </div>
      </Container>

      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
    </>
  );
}

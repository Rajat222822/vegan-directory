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
import { WhyVeganHero } from "@/components/WhyVeganHero";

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

const BUDGETS = [
  { label: "Under ₹500", href: searchHref({ max: 500 }), test: (n: number) => n <= 500 },
  { label: "Under ₹1,000", href: searchHref({ max: 1000 }), test: (n: number) => n <= 1000 },
  { label: "Under ₹2,500", href: searchHref({ max: 2500 }), test: (n: number) => n <= 2500 },
  { label: "Under ₹5,000", href: searchHref({ max: 5000 }), test: (n: number) => n <= 5000 },
  { label: "₹5,000+", href: searchHref({ min: 5000 }), test: (n: number) => n >= 5000 },
];

const plural = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-ink-subtle">{children}</p>;
}

function Row({ id, title, eyebrow, href, items }: { id: string; title: string; eyebrow?: string; href: string; items: ProductView[] }) {
  if (!items.length) return null;
  return (
    <ScrollSection id={id} title={title} eyebrow={eyebrow} seeAllHref={href}>
      {items.slice(0, 10).map((p) => (
        <li key={p.id} className="w-[44vw] max-w-60 shrink-0 snap-start sm:w-60">
          <ProductCard product={p} />
        </li>
      ))}
    </ScrollSection>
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
  const browseCategories = catalog.categories
    .filter((c) => c.parent_id)
    .concat(tops.filter((t) => childCategories(catalog, t).length === 0));
  const pathOf = (c: (typeof catalog.categories)[number]) => {
    const parent = c.parent_id ? catalog.categories.find((x) => x.id === c.parent_id) : null;
    return parent ? `/c/${parent.slug}/${c.slug}` : `/c/${c.slug}`;
  };

  // "Popular" shows only categories that really have products, busiest first.
  const popular = browseCategories
    .map((c) => ({ c, n: productsInCategory(catalog, c).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 6);

  const exploreRows = [
    { label: "Category", links: catalog.categories.map((c) => ({ href: pathOf(c), label: c.name })) },
    { label: "Verification", links: LEVELS.map((l) => ({ href: searchHref({ level: l }), label: LEVEL_LABEL[l] })) },
    { label: "Budget", links: BUDGETS.map((b) => ({ href: b.href, label: b.label })) },
    { label: "Material", links: [...materials].map(([slug, label]) => ({ href: searchHref({ material: slug }), label })) },
    { label: "Brand", links: brandsWithProducts.map((b) => ({ href: `/brand/${b.slug}`, label: b.name })) },
  ].filter((r) => r.links.length > 0);

  const features = [
    { href: searchHref({ sort: "new" }), kicker: "Just in", title: "Newly verified", note: plural(products.length), tone: "from-surface-tint to-brand-100" },
    { href: searchHref({ level: "certified" }), kicker: "Highest trust", title: "Certified vegan", note: plural(certified.length), tone: "from-brand-100 to-brand-200" },
    {
      href: searchHref({ max: 1000 }),
      kicker: "Small budgets",
      title: "Under ₹1,000",
      note: `${plural(under1000.length)}${cheapest ? ` · from ${cheapest}` : ""}`,
      tone: "from-surface-muted to-surface-tint",
    },
  ];

  return (
    <>
      {/* Hero: the "Why vegan?" story teaser */}
      <WhyVeganHero />

      {/* Find a product */}
      <section id="find" className="scroll-mt-20">
        <Container className="flex flex-col items-center pb-12 pt-8 text-center sm:pb-16 sm:pt-12">
          <Eyebrow>Vegan directory · India</Eyebrow>
          <h2 className="max-w-3xl text-[1.75rem] leading-[1.1] sm:text-4xl">
            Find <em className="text-brand-700">vegan</em> products from Indian brands
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
            Bags, shoes, wallets, clothes and beauty made without animals, all in one place. Search, compare and buy straight from the brand.
          </p>
          <div className="mt-6 w-full max-w-xl">
            <SearchBox large />
          </div>
          {popular.length > 0 && (
            <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-ink-muted">
              <li className="text-ink-subtle">Popular:</li>
              {popular.map(({ c }) => (
                <li key={c.id}>
                  <Link href={pathOf(c)} className="underline-offset-4 transition hover:text-ink hover:underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </section>

      {/* Featured collections */}
      <Container>
        <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
          {features.map((f) => (
            <li key={f.title}>
              <Link
                href={f.href}
                className={`group relative flex h-56 flex-col justify-between overflow-hidden rounded-card bg-gradient-to-br p-7 no-underline sm:h-72 ${f.tone}`}
              >
                <LeafMark className="absolute -bottom-6 -right-6 h-40 w-40 opacity-[0.08] transition duration-500 group-hover:rotate-6" />
                <span className="text-[11px] uppercase tracking-[0.18em] text-ink-muted">{f.kicker}</span>
                <span>
                  <span className="block font-display text-3xl text-ink sm:text-4xl">{f.title}</span>
                  <span className="mt-2 flex items-center justify-between text-sm text-ink-muted">
                    {f.note}
                    <span aria-hidden="true" className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      {/* Categories */}
      <Container className="pt-10">
        <ScrollSection id="cat-heading" eyebrow="Browse" title="Shop by category">
          {browseCategories.map((c) => {
            const items = productsInCategory(catalog, c);
            const img = items.find((p) => p.image_url)?.image_url;
            return (
              <li key={c.id} className="w-32 shrink-0 snap-start sm:w-40">
                <Link href={pathOf(c)} className="group block text-center no-underline">
                  <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-t-[999px] rounded-b-card bg-gradient-to-b from-surface-tint to-brand-100 transition group-hover:to-brand-200">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt={`${c.name} products`} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <LeafMark className="h-8 w-8 opacity-30" />
                    )}
                  </div>
                  <p className="mt-4 font-display text-lg text-ink">{c.name}</p>
                  <p className="text-xs text-ink-subtle">{plural(items.length)}</p>
                </Link>
              </li>
            );
          })}
        </ScrollSection>
      </Container>

      <Container>
        <Row id="row-new" eyebrow="Fresh checks" title="Newly verified" href={searchHref({ sort: "new" })} items={newest} />
      </Container>

      {/* Budget */}
      <Section aria-labelledby="budget-heading" className="!py-12">
        <Eyebrow>Shop by price</Eyebrow>
        <h2 id="budget-heading" className="text-3xl sm:text-4xl">
          Find your budget
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line md:grid-cols-5">
          {BUDGETS.map((b) => {
            const n = products.filter((p) => p.price_inr !== null && b.test(p.price_inr)).length;
            return (
              <li key={b.label} className="bg-surface last:col-span-2 md:last:col-span-1">
                <Link href={b.href} className="group block h-full px-5 py-6 no-underline transition hover:bg-surface-muted md:py-8">
                  <span className="block whitespace-nowrap font-display text-xl text-ink transition group-hover:text-brand-700 sm:text-2xl xl:text-[1.75rem]">{b.label}</span>
                  <span className="mt-1 block text-sm text-ink-subtle">{plural(n)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Container>
        <Row id="row-certified" eyebrow="Third-party certified" title="Certified vegan" href={searchHref({ level: "certified" })} items={certified} />
      </Container>

      {/* Verification levels */}
      <section aria-labelledby="level-heading" className="my-12 bg-surface-muted py-section">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Our standard</Eyebrow>
              <h2 id="level-heading" className="max-w-xl text-3xl sm:text-4xl">
                Three ways a product earns its badge
              </h2>
            </div>
            <Link href="/how-we-verify" className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline">
              How we verify →
            </Link>
          </div>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {LEVELS.map((l, i) => {
              const n = products.filter((p) => p.verifications.some((v) => v.level === l)).length;
              return (
                <li key={l} className="border-t border-ink/15 pt-6">
                  <span className="font-display text-sm text-ink-subtle">0{i + 1}</span>
                  <h3 className="mt-3 text-2xl">
                    <Link href={searchHref({ level: l })} className="hover:text-brand-700">
                      {LEVEL_LABEL[l]}
                    </Link>
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{LEVEL_EXPLAINER[l]}</p>
                  <p className="mt-4 text-sm text-ink-subtle">{plural(n)}</p>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      <Container>
        <Row id="row-1000" eyebrow="Thoughtful and affordable" title="Under ₹1,000" href={searchHref({ max: 1000 })} items={under1000} />
        {tops.map((c) => (
          <Row key={c.id} id={`row-${c.slug}`} eyebrow="Category" title={c.name} href={`/c/${c.slug}`} items={productsInCategory(catalog, c)} />
        ))}
      </Container>

      {/* Principles */}
      <Section aria-labelledby="pick-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Trust, not guesswork</Eyebrow>
            <h2 id="pick-heading" className="text-3xl sm:text-4xl">
              How we pick products
            </h2>
          </div>
          <Link href="/list-your-brand" className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline">
            For brands: get listed →
          </Link>
        </div>
        <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {[
            ["Checked one by one", "Every product has its own vegan verification, not a blanket claim for a whole brand."],
            ["Evidence saved", "Each badge points to a certificate, a brand statement or our review notes, with the date."],
            ["Buy from the brand", "Buy buttons go to the brand's own shop. We never sell, take orders or hold stock."],
            ["Re-checked yearly", "Verifications expire after a year and are hidden until we check them again."],
          ].map(([t, d]) => (
            <li key={t} className="border-t border-line pt-6">
              <h3 className="text-xl">{t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <ExploreAll rows={exploreRows} />

      {/* Newsletter */}
      <Container>
        <div className="relative overflow-hidden rounded-card bg-ink-dark px-7 py-12 text-center sm:px-12 sm:py-16">
          <LeafMark className="absolute -left-8 -top-8 h-48 w-48 !text-white opacity-[0.05]" />
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/50">The weekly letter</p>
          <h2 className="mx-auto mt-3 max-w-xl text-3xl text-white sm:text-4xl">Never miss a new verification.</h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] text-white/70">One quiet email a week with newly verified products. Sign-up opens soon.</p>
          {/* TODO: connect a newsletter provider, then turn this into a real form. */}
          <span aria-disabled="true" className="mt-8 inline-block rounded-pill border border-white/20 px-6 py-3 text-sm text-white/60">
            Coming soon
          </span>
        </div>
      </Container>

      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
    </>
  );
}

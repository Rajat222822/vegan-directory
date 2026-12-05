import type { Metadata } from "next";
import { absoluteUrl, site } from "./site";
import { clamp } from "./format";
import type { FaqItem, ProductView } from "./types";

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  /** Add the site name after the title if it still fits in 60 characters. */
  withSiteName?: boolean;
  noindex?: boolean;
  image?: string | null;
}

/** Unique title (max 60 chars), meta description (max 160), canonical URL and Open Graph. */
export function pageMeta({ title, description, path, withSiteName = true, noindex, image }: PageMetaInput): Metadata {
  const suffix = ` | ${site.shortName}`;
  const full = withSiteName && title.length + suffix.length <= 60 ? `${title}${suffix}` : clamp(title, 60);
  const desc = clamp(description, 160);
  const url = absoluteUrl(path);
  return {
    title: { absolute: full },
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title: full,
      description: desc,
      url,
      siteName: site.name,
      locale: site.locale,
      type: "website",
      ...(image ? { images: [{ url: image }] } : {}),
    },
    ...(noindex || site.noindex ? { robots: { index: false, follow: site.noindex ? false : true } } : {}),
  };
}

// ---------- JSON-LD builders ----------

export type Crumb = { name: string; path: string };

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: absoluteUrl("/"),
    description: site.description,
    ...(site.contactEmail ? { email: site.contactEmail } : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: absoluteUrl("/"),
  };
}

export function faqJsonLd(faq: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function itemListJsonLd(products: ProductView[]) {
  return {
    "@type": "ItemList",
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(`/p/${p.slug}`),
      name: p.name,
    })),
  };
}

export function collectionPageJsonLd(opts: { name: string; description: string; path: string; products: ProductView[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    mainEntity: itemListJsonLd(opts.products),
  };
}

export function productJsonLd(p: ProductView) {
  const availability =
    p.availability === "in_stock"
      ? "https://schema.org/InStock"
      : p.availability === "out_of_stock"
        ? "https://schema.org/OutOfStock"
        : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url: absoluteUrl(`/p/${p.slug}`),
    ...(p.image_url ? { image: [p.image_url] } : {}),
    ...(p.description ? { description: p.description } : {}),
    ...(p.material ? { material: p.material } : {}),
    category: p.parentCategory ? `${p.parentCategory.name} > ${p.category.name}` : p.category.name,
    brand: { "@type": "Brand", name: p.brand.name },
    ...(p.price_inr !== null
      ? {
          offers: {
            "@type": "Offer",
            price: p.price_inr.toFixed(2),
            priceCurrency: "INR",
            url: p.outbound_url,
            ...(availability ? { availability } : {}),
            seller: { "@type": "Organization", name: p.brand.name },
          },
        }
      : {}),
  };
}

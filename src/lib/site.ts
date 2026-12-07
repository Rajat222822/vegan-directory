/**
 * Site-wide settings. The brand name and domain are not decided yet
 * (see site-blueprint.md section 11), so change them here when they are.
 */
export const site = {
  name: "Vegan India Directory",
  shortName: "Vegan India",
  tagline: "Vegan products from Indian brands, with the source shown.",
  description:
    "A curated directory of vegan fashion, accessories, beauty and home products in India. Every product shows how its vegan status was verified.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  /** Set NEXT_PUBLIC_NOINDEX=true to hide the whole site from search engines (use until launch). */
  noindex: process.env.NEXT_PUBLIC_NOINDEX === "true",
  locale: "en_IN",
  currency: "INR",
};

/** Build an absolute URL for a path like "/p/sample-wallet-1". */
export function absoluteUrl(path = "/"): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const footerLinks = [
  { href: "/how-we-verify", label: "How we verify" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/list-your-brand", label: "List your brand" },
  { href: "/affiliate-disclosure", label: "Affiliate disclosure" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

/** How long (seconds) pages and data are cached before being refreshed from Supabase. */
export const REVALIDATE_SECONDS = 3600;

import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { StaticPage } from "@/components/StaticPage";

export const metadata = pageMeta({
  title: "About Us",
  description: `${site.name} is a curated directory of vegan products from brands that sell in India, with per-product vegan verification.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <StaticPage title={`About ${site.name}`} path="/about" lead={site.tagline}>
      <p>
        We are building a calm, trustworthy place to discover vegan fashion, accessories, beauty and home products in
        India. We start with fashion and accessories, then beauty and personal care. Food comes later.
      </p>
      <h2>What makes us different</h2>
      <ul>
        <li>
          <strong>Every product has its own badge.</strong> Many sites label a whole brand as vegan. We show the
          evidence for each product. <Link href="/how-we-verify">See how we verify</Link>.
        </li>
        <li>
          <strong>Easy to compare.</strong> Filter by brand, price, verification level and material.
        </li>
        <li>
          <strong>Our own words.</strong> We write our own short descriptions and never copy brand marketing.
        </li>
      </ul>
    </StaticPage>
  );
}

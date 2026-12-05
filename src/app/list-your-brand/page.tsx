import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { StaticPage } from "@/components/StaticPage";

export const metadata = pageMeta({
  title: "List Your Vegan Brand",
  description: `Sell vegan products in India? Learn how to get your products listed on ${site.name} and what evidence we need.`,
  path: "/list-your-brand",
});

export default function ListYourBrandPage() {
  return (
    <StaticPage
      title="List your brand"
      path="/list-your-brand"
      lead="Do you make vegan fashion, accessories, beauty or home products and sell in India? We would like to hear from you."
    >
      <h2>Listing is free</h2>
      <p>
        We list products on merit. There is no fee to be listed. Optional sponsored placements may be offered later and
        will always be labelled.
      </p>
      <h2>What we need from you</h2>
      <ul>
        <li>Your brand name, website and a short note about the brand.</li>
        <li>
          Vegan evidence for each product: a certificate, or a public statement on your website, or a list of materials or
          ingredients we can check. <Link href="/how-we-verify">See our verification levels</Link>.
        </li>
        <li>Permission to use your product images, or a link to your media kit.</li>
        <li>Whether you run an affiliate programme.</li>
      </ul>
      <h2>Get in touch</h2>
      {site.contactEmail ? (
        <p>
          Email us at <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
        </p>
      ) : (
        <p>A contact form is coming soon.</p>
      )}
    </StaticPage>
  );
}

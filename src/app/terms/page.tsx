import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { StaticPage } from "@/components/StaticPage";

export const metadata = pageMeta({
  title: "Terms of Use",
  description: `The terms for using ${site.name}, including how product information, prices and vegan verification should be read.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <StaticPage title="Terms of use" path="/terms">
      <p>By using {site.name} you agree to these terms.</p>
      <h2>We are a directory</h2>
      <p>
        We do not sell products, take payments or handle delivery. Purchases are made on brand websites and are covered
        by each brand&rsquo;s own terms.
      </p>
      <h2>Product information</h2>
      <p>
        Prices and availability are shown as of the date we last checked and may have changed. Vegan verification is
        based on the evidence described on our How we verify page, as of the date shown on each badge. Always check the
        brand&rsquo;s website before buying, especially if you have allergies.
      </p>
      <h2>Content</h2>
      <p>
        Our descriptions are our own work. Product images belong to their brands.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms? Write to us at{" "}
        {site.contactEmail ? <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> : "our contact email"}.
      </p>
    </StaticPage>
  );
}

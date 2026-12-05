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
    <StaticPage title="Terms of use" path="/terms" draftNotice>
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
        Our descriptions and guides are our own work. Product images are used with permission from the brand or under an
        affiliate media kit.
      </p>
      <h2>Contact</h2>
      <p>[Add contact details and governing law.]</p>
    </StaticPage>
  );
}

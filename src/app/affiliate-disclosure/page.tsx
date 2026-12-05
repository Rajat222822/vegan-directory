import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { StaticPage } from "@/components/StaticPage";

export const metadata = pageMeta({
  title: "Affiliate Disclosure",
  description: `How ${site.name} earns money through affiliate links and sponsored placements, and why it never affects our vegan verification.`,
  path: "/affiliate-disclosure",
});

export default function AffiliateDisclosurePage() {
  return (
    <StaticPage title="Affiliate disclosure" path="/affiliate-disclosure" draftNotice>
      <p>
        Some links on {site.name} are affiliate links. If you click one and buy something, we may earn a commission from
        the brand or from an affiliate network. You pay the same price.
      </p>
      <h2>Which links are affiliate links</h2>
      <p>
        &ldquo;Buy at&rdquo; buttons on product pages may be affiliate links. They are marked in the page code as
        sponsored links, and a short note appears next to every buy button.
      </p>
      <h2>Sponsored placements</h2>
      <p>Brands may pay to be featured. Any paid placement is clearly labelled &ldquo;Sponsored&rdquo;.</p>
      <h2>Our promise</h2>
      <p>
        Commissions and payments never change whether a product is listed or how its vegan status is verified. A product
        without evidence is never published, whoever asks.
      </p>
    </StaticPage>
  );
}

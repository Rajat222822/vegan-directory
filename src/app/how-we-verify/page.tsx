import { pageMeta } from "@/lib/seo";
import { StaticPage } from "@/components/StaticPage";

export const metadata = pageMeta({
  title: "How We Verify Vegan Products",
  description:
    "Every product gets its own vegan check: certified, brand-declared or checked by us. See what evidence we need and how often we re-check.",
  path: "/how-we-verify",
});

export default function HowWeVerifyPage() {
  return (
    <StaticPage
      title="How we verify vegan products"
      path="/how-we-verify"
      lead="We check each product on its own, not just the brand. Every badge shows how we know, who checked and when."
    >
      <h2>Three levels of verification</h2>
      <table>
        <thead>
          <tr>
            <th>Level</th>
            <th>What it means</th>
            <th>Evidence we need</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>Certified</strong>
            </td>
            <td>
              The product has a third-party vegan certification, for example PETA-Approved Vegan, The Vegan Society, or
              the FSSAI vegan logo for food.
            </td>
            <td>A link to the certificate or the certifier&rsquo;s listing.</td>
          </tr>
          <tr>
            <td>
              <strong>Brand-declared</strong>
            </td>
            <td>The brand states that this product is vegan.</td>
            <td>A link to the brand&rsquo;s own statement or product page, and the date we saved it.</td>
          </tr>
          <tr>
            <td>
              <strong>Checked by us</strong>
            </td>
            <td>We reviewed the materials or ingredients ourselves.</td>
            <td>Notes on what we checked and where the information came from.</td>
          </tr>
        </tbody>
      </table>

      <h2>What every badge shows</h2>
      <ul>
        <li>The verification level</li>
        <li>The standard or source used</li>
        <li>Who checked it</li>
        <li>The date it was checked</li>
      </ul>

      <h2>Our rules</h2>
      <ul>
        <li>No evidence, no listing. A product without evidence is not published.</li>
        <li>We re-check every product at least once a year. Expired checks are hidden until re-checked.</li>
        <li>The final verification decision is always made by a person, never automatically.</li>
        <li>Affiliate commissions and paid placements never change a verification. Paid placements are labelled.</li>
      </ul>

      <h2>Found a mistake?</h2>
      <p>
        If you think a product is not vegan, or a badge is out of date, please tell us. We will re-check it and update or
        remove the listing.
      </p>
    </StaticPage>
  );
}

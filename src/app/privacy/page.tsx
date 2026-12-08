import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { StaticPage } from "@/components/StaticPage";

export const metadata = pageMeta({
  title: "Privacy Policy",
  description: `How ${site.name} handles your data: what we collect, why, and the choices you have.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <StaticPage title="Privacy policy" path="/privacy">
      <p>
        This page explains what information {site.name} collects and how it is used. We aim to collect as little as
        possible.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Basic usage data</strong> such as pages visited, the country you visit from and your device and browser type. We use Vercel Web Analytics for this. It does not use cookies and does not follow you across other websites.
        </li>
        <li>
          <strong>Your email address</strong>, only if you sign up for our newsletter or contact us.
        </li>
      </ul>
      <h2>Links to brand websites</h2>
      <p>
        When you click a buy link, you leave our site. The brand&rsquo;s website has its own privacy policy
        and may use cookies.
      </p>
      <h2>Your choices</h2>
      <p>
        You can ask us to delete your email address at any time. Write to us at{" "}
        {site.contactEmail ? <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> : "our contact email"}.
      </p>
      <h2>Changes</h2>
      <p>We will update this page if our practices change. Last updated: 8 December 2026.</p>
    </StaticPage>
  );
}

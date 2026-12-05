import { pageMeta } from "@/lib/seo";
import { WhyVeganStory } from "@/components/why-vegan/WhyVeganStory";

// Hidden from search engines until the owner has checked every source on the page.
export const metadata = pageMeta({
  title: "Why Vegan? Two Worlds",
  description:
    "See how dairy, meat and leather are linked, what it costs animals and the planet, and what a vegan world could look like.",
  path: "/why-vegan",
  noindex: true,
});

export default function WhyVeganPage() {
  return <WhyVeganStory />;
}

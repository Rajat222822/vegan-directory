import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { guideSummary } from "@/lib/guides";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { PageIntro } from "@/components/PageIntro";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { sampleMode } = await getCatalog();
  return pageMeta({
    title: "Vegan Buying Guides",
    description: "Practical buying guides for vegan fashion, accessories and beauty in India, with verified products from each category.",
    path: "/guides",
    noindex: sampleMode,
  });
}

export default async function GuidesIndex() {
  const { guides } = await getCatalog();
  const sorted = [...guides].sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? ""));
  return (
    <Container className="pt-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
        ]}
      />
      <div className="mt-4">
        <PageIntro title="Buying guides">
          <p>Short, practical guides to help you choose. Every product we mention has a vegan badge.</p>
        </PageIntro>
      </div>
      {sorted.length ? (
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {sorted.map((g) => (
            <li key={g.id} className="relative rounded-card border border-line p-6 shadow-card hover:border-brand-300">
              <h2 className="text-lg font-semibold">
                <Link href={`/guides/${g.slug}`} className="after:absolute after:inset-0 hover:text-brand-700">
                  {g.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{guideSummary(g.body_md ?? "")}</p>
              {g.updated_at && <p className="mt-3 text-xs text-ink-subtle">Updated {formatDate(g.updated_at)}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 text-ink-muted">Our first guides are being written. Check back soon.</p>
      )}
    </Container>
  );
}

import type { Metadata } from "next";
import { blogPosts } from "@/content/blogs";
import { pageMeta } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BlogCard } from "@/components/BlogCard";
import { Container } from "@/components/Container";

export const metadata: Metadata = pageMeta({
  title: "Vegan Blog: Health, Climate and Everyday Life",
  description: "Plain-spoken stories on why people go vegan: the climate, health, animals, Indian kitchens and fashion, with sources.",
  path: "/blog",
});

export default function BlogIndex() {
  const [first, ...rest] = blogPosts;
  return (
    <Container className="pt-6 pb-section">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Blogs", path: "/blog" },
        ]}
      />
      <header className="mt-8 max-w-2xl">
        <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-ink-subtle">Read</p>
        <h1 className="text-4xl font-normal sm:text-5xl">
          Why <em className="text-brand-700">vegan</em>, in plain words
        </h1>
        <p className="mt-4 text-lg text-ink-muted">
          Short, sourced stories about the climate, health, animals and everyday life. No lectures, just the facts and a few easy ways to start.
        </p>
      </header>
      <div className="mt-12">
        <BlogCard post={first} featured />
      </div>
      <ul className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => (
          <li key={p.slug}>
            <BlogCard post={p} />
          </li>
        ))}
      </ul>
    </Container>
  );
}

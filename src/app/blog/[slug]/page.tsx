import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { blogPosts, blogSources, getPost, type BlogBlock } from "@/content/blogs";
import { formatDate } from "@/lib/format";
import { pageMeta } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";
import { BlogCard } from "@/components/BlogCard";
import { BlogCover } from "@/components/BlogCover";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { JsonLd } from "@/components/JsonLd";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return pageMeta({ title: p.title, description: p.excerpt, path: `/blog/${p.slug}` });
}

/** **bold** inside text */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

function Block({ b }: { b: BlogBlock }) {
  switch (b.t) {
    case "h2":
      return <h2 className="!mt-10 font-display !text-2xl !font-normal text-ink">{b.text}</h2>;
    case "p":
      return <p className="!text-[17px] leading-relaxed"><Rich text={b.text} /></p>;
    case "ul":
      return (
        <ul className="!text-[17px] leading-relaxed">
          {b.items.map((i) => (
            <li key={i}><Rich text={i} /></li>
          ))}
        </ul>
      );
    case "stats":
      return (
        <div className="not-prose my-8 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
          {b.items.map((s) => (
            <div key={s.label} className="rounded-card border border-line bg-surface-muted p-5">
              <p className="font-display text-4xl leading-none text-brand-700">{s.value}</p>
              <p className="mt-2 text-sm leading-snug text-ink-muted">{s.label}</p>
            </div>
          ))}
        </div>
      );
    case "callout":
      return (
        <aside className="my-8 rounded-card border-l-4 border-brand-500 bg-surface-tint p-5">
          {b.title && <p className="mb-1 font-semibold text-ink">{b.title}</p>}
          <p className="!mb-0 !text-ink-muted">{b.text}</p>
        </aside>
      );
  }
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const sources = post.sourceIds.map((id) => blogSources[id]).filter(Boolean);
  const more = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <Container className="pt-6 pb-section">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Blogs", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      <header className="mx-auto mt-8 max-w-3xl text-center">
        <p className="inline-block rounded-pill bg-surface-tint px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-brand-800">{post.category}</p>
        <h1 className="mt-4 text-4xl font-normal leading-[1.1] sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-ink-muted">{post.excerpt}</p>
        <p className="mt-4 text-sm text-ink-subtle">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readMins} min read
        </p>
      </header>
      <div className="mt-10">
        <BlogCover post={post} size="hero" />
      </div>

      <article className="mx-auto mt-12 max-w-prose">
        <div className="prose-body">
          {post.blocks.map((b, i) => (
            <Block key={i} b={b} />
          ))}
        </div>

        <section aria-labelledby="sources-heading" className="mt-14 border-t border-line pt-6">
          <h2 id="sources-heading" className="font-display text-xl">Sources</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-muted">
            {sources.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-ink">
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-12 rounded-card bg-ink-dark p-7 text-center sm:p-9">
          <p className="font-display text-2xl text-white sm:text-3xl">Ready to try it?</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/70">Find vegan bags, shoes, wallets and beauty from Indian brands, each with its source shown.</p>
          <Link href="/search" className="mt-5 inline-block rounded-pill bg-white px-6 py-3 text-sm font-medium text-ink-dark no-underline transition hover:bg-brand-100">
            Browse vegan products
          </Link>
        </div>
      </article>

      <section aria-labelledby="more-heading" className="mt-section">
        <h2 id="more-heading" className="font-display text-3xl">Keep reading</h2>
        <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((p) => (
            <li key={p.slug}>
              <BlogCard post={p} />
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.date,
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          author: { "@type": "Organization", name: site.name },
          publisher: { "@type": "Organization", name: site.name },
        }}
      />
    </Container>
  );
}

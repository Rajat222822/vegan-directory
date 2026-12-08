import Link from "next/link";
import type { BlogPost } from "@/content/blogs";
import { BlogCover } from "./BlogCover";

export function BlogCard({ post, featured = false }: { post: BlogPost; featured?: boolean }) {
  return (
    <article className={`reveal group relative flex ${featured ? "flex-col gap-6 md:flex-row md:items-center md:gap-10" : "flex-col"}`}>
      <div className={`overflow-hidden rounded-card ${featured ? "md:w-3/5" : ""}`}>
        <div className="transition duration-500 group-hover:scale-[1.02]">
          <BlogCover post={post} size={featured ? "hero" : "card"} />
        </div>
      </div>
      <div className={featured ? "md:w-2/5" : "mt-4"}>
        <p className="text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
          {post.category} <span aria-hidden="true">·</span> {post.readMins} min read
        </p>
        <h2 className={`mt-2 font-display font-normal leading-tight text-ink ${featured ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
          <Link href={`/blog/${post.slug}`} className="no-underline after:absolute after:inset-0 hover:text-brand-700">
            {post.title}
          </Link>
        </h2>
        <p className={`mt-3 text-ink-muted ${featured ? "text-base" : "text-sm"}`}>{post.excerpt}</p>
        <p className="mt-4 text-sm font-medium text-brand-700">
          Read the story <span aria-hidden="true" className="inline-block transition group-hover:translate-x-1">→</span>
        </p>
      </div>
    </article>
  );
}

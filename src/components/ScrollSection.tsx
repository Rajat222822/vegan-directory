"use client";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

/** A titled row that scrolls sideways (swipe on phones, arrow buttons on larger screens). Children must be <li> items. */
export function ScrollSection({
  id,
  title,
  eyebrow,
  seeAllHref,
  children,
}: {
  id: string;
  title: string;
  eyebrow?: string;
  seeAllHref?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow =
    "hidden h-9 w-9 items-center justify-center rounded-full border border-line text-sm text-ink-muted transition hover:border-ink hover:text-ink sm:flex";
  return (
    <section aria-labelledby={id} className="py-10 sm:py-12">
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-ink-subtle">{eyebrow}</p>}
          <h2 id={id} className="text-3xl sm:text-4xl">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {seeAllHref && (
            <Link href={seeAllHref} className="mr-2 whitespace-nowrap text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline">
              View all
            </Link>
          )}
          <button type="button" onClick={() => move(-1)} className={arrow} aria-label={`Scroll ${title} left`}>
            ←
          </button>
          <button type="button" onClick={() => move(1)} className={arrow} aria-label={`Scroll ${title} right`}>
            →
          </button>
        </div>
      </div>
      <ul ref={ref} className="-mx-gutter flex snap-x snap-mandatory gap-5 overflow-x-auto px-gutter pb-2 sm:mx-0 sm:gap-6 sm:px-0 [scrollbar-width:none]">
        {children}
      </ul>
    </section>
  );
}

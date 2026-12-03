"use client";
import Link from "next/link";
import { useRef, type ReactNode } from "react";

/** A titled row that scrolls sideways (swipe on phones, arrow buttons on larger screens). Children must be <li> items. */
export function ScrollSection({
  id,
  title,
  seeAllHref,
  children,
}: {
  id: string;
  title: string;
  seeAllHref?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow = "hidden h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-lg hover:border-brand-300 sm:flex";
  return (
    <section aria-labelledby={id} className="py-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id={id} className="text-2xl font-semibold sm:text-3xl">
          {title}
        </h2>
        <div className="flex items-center gap-3">
          {seeAllHref && (
            <Link href={seeAllHref} className="text-sm font-medium text-brand-700 hover:underline">
              See all <span aria-hidden="true">→</span>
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
      <ul ref={ref} className="-mx-gutter flex snap-x snap-mandatory gap-4 overflow-x-auto px-gutter pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none]">
        {children}
      </ul>
    </section>
  );
}

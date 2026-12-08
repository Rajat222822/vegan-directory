import Link from "next/link";
import { SORT_OPTIONS, type SortKey } from "@/lib/sort";

/** "Sort by" pills. Plain links, so it works without JavaScript. `hrefFor(null)` must give the URL with no sort. */
export function SortBar({ current, hrefFor }: { current?: SortKey; hrefFor: (key: SortKey | null) => string }) {
  return (
    <nav aria-label="Sort products" className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      <span className="shrink-0 text-sm text-ink-subtle">Sort:</span>
      {SORT_OPTIONS.map((o) => {
        const on = (o.key ?? undefined) === current;
        return (
          <Link
            key={o.label}
            href={hrefFor(o.key)}
            rel="nofollow"
            scroll={false}
            aria-current={on ? "true" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-pill border px-3.5 py-1.5 text-[13px] no-underline transition-colors ${
              on ? "border-ink-dark bg-ink-dark font-medium text-surface" : "border-line text-ink-muted hover:border-ink/30 hover:bg-surface-muted hover:text-ink"
            }`}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}

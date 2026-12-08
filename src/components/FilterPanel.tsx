import Link from "next/link";
import { filterHref, type ActiveFilters, type Facet } from "@/lib/filters";

function FacetList({ facets, active, basePath, sort }: { facets: Facet[]; active: ActiveFilters; basePath: string; sort?: string }) {
  const anyActive = Object.keys(active).length > 0;
  return (
    <div className="space-y-6">
      {anyActive && (
        <Link href={sort ? `${basePath}?sort=${sort}` : basePath} className="text-sm font-medium text-brand-700 underline">
          Clear all filters
        </Link>
      )}
      {facets.map((f) => (
        <fieldset key={f.key}>
          <legend className="mb-2 text-sm font-semibold text-ink">{f.label}</legend>
          <ul className="space-y-1">
            {f.options.map((o) => {
              const on = active[f.key] === o.value;
              const disabled = !on && o.count === 0;
              const inner = (
                <>
                  <span
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 rounded-full border ${on ? "border-brand-600 bg-brand-600 shadow-[inset_0_0_0_3px_white]" : "border-line"}`}
                  />
                  <span className="flex-1">{o.label}</span>
                  <span className="text-xs text-ink-subtle">{o.count}</span>
                </>
              );
              return (
                <li key={o.value}>
                  {disabled ? (
                    <span className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-subtle opacity-60">
                      {inner}
                    </span>
                  ) : (
                    <Link
                      href={filterHref(basePath, active, f.key, o.value, sort)}
                      rel="nofollow"
                      scroll={false}
                      aria-current={on ? "true" : undefined}
                      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-brand-50 ${on ? "font-medium text-brand-800" : "text-ink-muted"}`}
                    >
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );
}

/**
 * Filters. On phones they sit in a collapsible panel above the grid;
 * on large screens they are a sidebar.
 */
export function FilterPanel(props: { facets: Facet[]; active: ActiveFilters; basePath: string; sort?: string }) {
  const activeCount = Object.keys(props.active).length;
  return (
    <>
      <details className="group rounded-card border border-line lg:hidden" open={activeCount > 0}>
        <summary className="flex cursor-pointer list-none items-center justify-between p-4 font-medium">
          <span className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true" fill="none">
              <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            Filters{activeCount > 0 ? ` (${activeCount} active)` : ""}
          </span>
          <span aria-hidden="true" className="text-ink-subtle transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="border-t border-line p-4">
          <FacetList {...props} />
        </div>
      </details>
      <aside aria-label="Filters" className="hidden lg:block">
        <FacetList {...props} />
      </aside>
    </>
  );
}

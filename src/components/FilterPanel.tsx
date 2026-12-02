import Link from "next/link";
import { filterHref, type ActiveFilters, type Facet } from "@/lib/filters";

function FacetList({ facets, active, basePath }: { facets: Facet[]; active: ActiveFilters; basePath: string }) {
  const anyActive = Object.keys(active).length > 0;
  return (
    <div className="space-y-6">
      {anyActive && (
        <Link href={basePath} className="text-sm font-medium text-brand-700 underline">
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
                      href={filterHref(basePath, active, f.key, o.value)}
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
export function FilterPanel(props: { facets: Facet[]; active: ActiveFilters; basePath: string }) {
  const activeCount = Object.keys(props.active).length;
  return (
    <>
      <details className="rounded-card border border-line lg:hidden" open={activeCount > 0}>
        <summary className="cursor-pointer list-none p-4 font-medium">
          Filters{activeCount > 0 ? ` (${activeCount} active)` : ""}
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

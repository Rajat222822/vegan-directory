/** Plain GET form to /search, so it works without JavaScript. */
export function SearchBox({ defaultValue = "", large = false }: { defaultValue?: string; large?: boolean }) {
  return (
    <form action="/search" method="get" role="search" className="w-full">
      <div
        className={`flex items-center gap-2 rounded-pill border border-brand-300 bg-surface shadow-card ${large ? "p-2 pl-5" : "p-1.5 pl-4"}`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" fill="none">
          <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <label htmlFor={large ? "hero-search" : "page-search"} className="sr-only">
          Search vegan products
        </label>
        <input
          id={large ? "hero-search" : "page-search"}
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="e.g. cork wallet"
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-subtle ${large ? "py-3 text-lg" : "py-2"}`}
        />
        <button type="submit" className={`shrink-0 rounded-pill bg-ink-dark font-medium text-white hover:bg-brand-800 ${large ? "px-4 py-3 sm:px-6" : "px-4 py-2 sm:px-5"}`}>
          Find products
        </button>
      </div>
    </form>
  );
}

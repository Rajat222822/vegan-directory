/** Plain GET form to /search, so it works without JavaScript. */
export function SearchBox({ defaultValue = "", large = false }: { defaultValue?: string; large?: boolean }) {
  const id = large ? "hero-search" : "page-search";
  return (
    <form action="/search" method="get" role="search" className="w-full">
      <div className={`flex items-center gap-3 rounded-pill border border-line bg-surface transition focus-within:border-brand-500 ${large ? "p-1.5 pl-6" : "p-1 pl-5"}`}>
        <label htmlFor={id} className="sr-only">
          Search vegan products
        </label>
        <input
          id={id}
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="Search wallets, bags, skincare…"
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-subtle ${large ? "py-3 text-base sm:text-lg" : "py-2 text-sm"}`}
        />
        <button
          type="submit"
          className={`flex shrink-0 items-center gap-2 rounded-pill bg-ink-dark font-medium text-surface transition hover:bg-brand-800 ${large ? "px-5 py-3 text-sm sm:px-7" : "px-4 py-2 text-sm"}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="none">
            <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Search
        </button>
      </div>
    </form>
  );
}

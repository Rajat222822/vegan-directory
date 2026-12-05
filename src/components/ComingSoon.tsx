/** Friendly empty state for a category that has no listed products yet. */
export function ComingSoon({ category }: { category: string }) {
  return (
    <div className="flex flex-col items-center rounded-card bg-gradient-to-br from-surface-tint via-surface-muted to-brand-100 px-6 py-12 text-center">
      <svg
        viewBox="0 0 120 120"
        className="h-28 w-28"
        role="img"
        aria-label="A seedling growing from the soil"
      >
        <circle cx="60" cy="60" r="56" fill="currentColor" className="text-brand-100" />
        <path d="M60 92V54" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="text-brand-700" />
        <path d="M60 62c0-14-10-22-26-22 0 14 10 22 26 22Z" fill="currentColor" className="text-brand-500" />
        <path d="M60 52c0-16 10-26 28-26 0 16-10 26-28 26Z" fill="currentColor" className="text-brand-600" />
        <path d="M36 94h48" stroke="currentColor" strokeWidth="5" strokeLinecap="round" className="text-brand-800" />
      </svg>
      <h3 className="mt-5 text-2xl font-normal">Coming soon</h3>
      <p className="mt-2 max-w-md text-ink-muted">
        We are checking vegan {category.toLowerCase()} from Indian brands right now. Verified products will appear here
        soon. We only list a product once we have evidence that it is vegan.
      </p>
    </div>
  );
}

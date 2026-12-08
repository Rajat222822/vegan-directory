/** Grey placeholder cards shown while a page loads. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse">
          <div className="aspect-[4/5] rounded-card bg-surface-tint" />
          <div className="mt-3 h-3 w-1/3 rounded bg-surface-tint" />
          <div className="mt-2 h-4 w-4/5 rounded bg-surface-tint" />
          <div className="mt-2 h-4 w-1/4 rounded bg-surface-tint" />
        </li>
      ))}
    </ul>
  );
}

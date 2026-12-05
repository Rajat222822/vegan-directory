import { LeafMark } from "./Header";

/**
 * Product image with alt text. Plain <img> is used because brand images can come
 * from any domain. Shows a quiet placeholder when there is no image
 * (we only show images we have permission for).
 */
export function ProductImage({
  src,
  alt,
  priority = false,
  className = "",
}: {
  src: string | null;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={`${alt} (image coming soon)`}
        className={`flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-surface-tint via-surface-muted to-brand-100 ${className}`}
      >
        <LeafMark className="h-10 w-10 opacity-30" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={`aspect-[4/5] w-full bg-surface-muted object-cover ${className}`}
    />
  );
}

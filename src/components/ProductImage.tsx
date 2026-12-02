import { LeafMark } from "./Header";

/**
 * Product image with alt text. Plain <img> is used because brand images can come
 * from any domain. Shows a neutral placeholder when there is no image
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
        className={`flex aspect-square w-full flex-col items-center justify-center gap-2 bg-surface-muted text-ink-subtle ${className}`}
      >
        <LeafMark className="h-10 w-10 opacity-60" />
        <span className="text-xs">Image coming soon</span>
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
      className={`aspect-square w-full bg-surface-muted object-cover ${className}`}
    />
  );
}

import { Container } from "@/components/Container";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton";

export default function Loading() {
  return (
    <Container className="pt-6 pb-section">
      <div className="h-4 w-40 animate-pulse rounded bg-surface-tint" />
      <div className="mt-6 h-10 w-2/3 max-w-md animate-pulse rounded bg-surface-tint" />
      <div className="mt-10">
        <ProductGridSkeleton />
      </div>
      <span className="sr-only" role="status">Loading products…</span>
    </Container>
  );
}

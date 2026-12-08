"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/types";
import { useSaved } from "@/lib/saved";
import { ProductGrid } from "./ProductCard";

export function SavedView({ products }: { products: ProductView[] }) {
  const saved = useSaved();
  const items = saved.map((s) => products.find((p) => p.slug === s)).filter((p): p is ProductView => !!p);
  if (!items.length) {
    return (
      <div className="mt-8 rounded-card bg-surface-muted p-8 text-center">
        <p className="font-display text-2xl">Nothing saved yet</p>
        <p className="mx-auto mt-2 max-w-md text-ink-muted">Tap the heart on any product to keep it here. Saved items stay in this browser only.</p>
        <Link href="/search" className="mt-5 inline-block rounded-pill bg-ink-dark px-6 py-3 text-sm font-medium text-surface no-underline transition hover:bg-brand-800">
          Browse vegan products
        </Link>
      </div>
    );
  }
  return (
    <>
      <p className="mt-6 text-sm text-ink-muted" aria-live="polite">
        {items.length} saved {items.length === 1 ? "product" : "products"}
      </p>
      <div className="mt-4">
        <ProductGrid products={items} headingLevel="h2" />
      </div>
    </>
  );
}

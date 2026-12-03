import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { ProductView } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { VeganBadge } from "./VeganBadge";

export function ProductCard({ product, headingLevel = "h3" }: { product: ProductView; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const price = formatPrice(product.price_inr);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition hover:border-brand-300">
      <ProductImage src={product.image_url} alt={`${product.name} by ${product.brand.name}`} />
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        <div className="mb-1">
          <VeganBadge verification={product.verification} />
        </div>
        <p className="text-xs uppercase tracking-wide text-ink-subtle">{product.brand.name}</p>
        <H className="font-sans text-base font-semibold">
          <Link href={`/p/${product.slug}`} className="after:absolute after:inset-0 group-hover:text-brand-700">
            {product.name}
          </Link>
        </H>
        {product.material && <p className="text-sm text-ink-muted">{product.material}</p>}
        {price && <p className="mt-auto pt-2 font-semibold text-ink">{price}</p>}
      </div>
    </article>
  );
}

export function ProductGrid({ products, headingLevel }: { products: ProductView[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

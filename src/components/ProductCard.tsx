import Link from "next/link";
import { formatPrice, LEVEL_SHORT } from "@/lib/format";
import type { ProductView } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { SaveButton } from "./SaveButton";

/** Editorial product card: image first, quiet text, small vegan badge on the image. */
export function ProductCard({ product, headingLevel = "h3" }: { product: ProductView; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const price = formatPrice(product.price_inr);
  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-card shadow-card transition duration-300 group-hover:shadow-[0_10px_30px_rgba(27,29,25,.10)]">
        <SaveButton slug={product.slug} name={product.name} className="absolute right-3 top-3 z-10" />
        <ProductImage
          src={product.image_url}
          alt={`${product.name} by ${product.brand.name}`}
          className="transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-brand-800 backdrop-blur">
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden="true" fill="currentColor">
            <path d="M10 1.5 3.5 4v5.2c0 4.1 2.8 7.8 6.5 9.3 3.7-1.5 6.5-5.2 6.5-9.3V4L10 1.5Zm-1.1 11.6L5.9 10l1.2-1.2 1.8 1.9 4-4 1.2 1.2-5.2 5.2Z" />
          </svg>
          <span>
            Vegan<span className="text-ink-subtle"> · </span>
            {LEVEL_SHORT[product.verification.level]}
          </span>
        </span>
      </div>
      <div className="mt-3 flex flex-1 flex-col gap-0.5">
        <p className="text-[11px] uppercase tracking-[0.14em] text-ink-subtle">{product.brand.name}</p>
        <H className="font-sans text-[15px] font-medium leading-snug text-ink">
          <Link href={`/p/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </H>
        {product.material && <p className="text-sm text-ink-muted">{product.material}</p>}
        {price && <p className="mt-1.5 text-[17px] font-semibold leading-none tracking-tight text-ink">{price}</p>}
      </div>
    </article>
  );
}

export function ProductGrid({ products, headingLevel }: { products: ProductView[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

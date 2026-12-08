import { getCatalog } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { slugify } from "@/lib/filters";
import { searchHref } from "@/lib/search";
import { SearchBoxClient, type SearchIndex } from "./SearchBoxClient";

/** Search form with live suggestions. Still a plain GET form to /search, so it works without JavaScript. */
export async function SearchBox({ defaultValue = "", large = false }: { defaultValue?: string; large?: boolean }) {
  const catalog = await getCatalog();
  const materials = new Map<string, string>();
  for (const p of catalog.products) if (p.material) materials.set(slugify(p.material), p.material);
  const used = new Set(catalog.products.map((p) => p.brand.id));

  const index: SearchIndex = {
    terms: [
      ...catalog.categories
        .filter((c) => catalog.products.some((p) => p.category.id === c.id || p.parentCategory?.id === c.id))
        .map((c) => {
          const parent = c.parent_id ? catalog.categories.find((x) => x.id === c.parent_id) : null;
          return { label: c.name, kind: "Category", href: parent ? `/c/${parent.slug}/${c.slug}` : `/c/${c.slug}` };
        }),
      ...catalog.brands.filter((b) => used.has(b.id)).map((b) => ({ label: b.name, kind: "Brand", href: `/brand/${b.slug}` })),
      ...[...materials].map(([slug, label]) => ({ label, kind: "Material", href: searchHref({ material: slug }) })),
    ],
    products: catalog.products.map((p) => ({
      name: p.name,
      brand: p.brand.name,
      category: p.category.name,
      slug: p.slug,
      price: formatPrice(p.price_inr),
      image: p.image_url,
      text: [p.name, p.brand.name, p.category.name, p.material].filter(Boolean).join(" ").toLowerCase(),
    })),
  };
  return <SearchBoxClient index={index} defaultValue={defaultValue} large={large} />;
}

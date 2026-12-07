import Image from "next/image";
import Link from "next/link";
import { footerLinks, site } from "@/lib/site";
import { Container } from "./Container";
import { getCatalog } from "@/lib/data";
import { BrandsDrawer } from "./BrandsDrawer";

export async function Footer() {
  const catalog = await getCatalog();
  const brands = catalog.brands
    .filter((b) => catalog.products.some((p) => p.brand.id === b.id))
    .map((b) => ({ slug: b.slug, name: b.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <footer className="mt-section border-t border-line">
      <Container className="py-14 text-sm text-ink-muted">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Link href="/" aria-label={`${site.name} home`} className="inline-block">
              <Image src="/logo.png" alt={site.name} width={720} height={292} className="h-12 w-auto" />
            </Link>
            <p className="mt-3 font-display text-lg italic text-ink-muted">Vegan, with the source shown.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-12 gap-y-3">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <BrandsDrawer brands={brands} />
              </li>
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}

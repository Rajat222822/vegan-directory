import Link from "next/link";
import { getCatalog, topCategories } from "@/lib/data";
import { site } from "@/lib/site";
import { Container } from "./Container";

export async function Header() {
  const catalog = await getCatalog();
  const tops = topCategories(catalog);
  const links = [
    ...tops.map((c) => ({ href: `/c/${c.slug}`, label: c.name })),
    { href: "/guides", label: "Guides" },
    { href: "/how-we-verify", label: "How we verify" },
  ];
  const navLink = "whitespace-nowrap text-sm text-ink-muted hover:text-brand-700";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink no-underline">
          <LeafMark />
          <span className="whitespace-nowrap sm:hidden">{site.shortName}</span>
          <span className="hidden whitespace-nowrap sm:inline">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={navLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/list-your-brand" className="whitespace-nowrap rounded-pill border border-line px-3 py-2 text-sm font-medium hover:border-brand-300 hover:bg-brand-50 sm:px-4">
            List your brand
          </Link>
          <Link href="/search" aria-label="Search products" className="flex h-10 w-10 items-center justify-center rounded-full border border-line hover:border-brand-300 hover:bg-brand-50">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none">
              <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </Container>
      <nav aria-label="Main (mobile)" className="border-t border-line md:hidden">
        <ul className="flex gap-5 overflow-x-auto px-gutter py-2.5 [scrollbar-width:none]">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={navLink}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export function LeafMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} text-brand-600`} aria-hidden="true" fill="none">
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

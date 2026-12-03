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
  const navLink = "whitespace-nowrap text-[13px] tracking-wide text-ink-muted transition hover:text-ink";
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl text-ink no-underline">
          <LeafMark className="h-5 w-5" />
          <span className="whitespace-nowrap sm:hidden">{site.shortName}</span>
          <span className="hidden whitespace-nowrap sm:inline">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={navLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/list-your-brand" className="hidden whitespace-nowrap text-[13px] tracking-wide text-ink-muted hover:text-ink sm:inline">
            List your brand
          </Link>
          <Link href="/search" aria-label="Search products" className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:bg-surface-muted">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true" fill="none">
              <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </Container>
      <nav aria-label="Main (mobile)" className="lg:hidden">
        <ul className="flex gap-6 overflow-x-auto px-gutter pb-3 [scrollbar-width:none]">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={navLink}>
                {l.label}
              </Link>
            </li>
          ))}
          <li className="sm:hidden">
            <Link href="/list-your-brand" className={navLink}>
              List your brand
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export function LeafMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} text-brand-600`} aria-hidden="true" fill="none">
      <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

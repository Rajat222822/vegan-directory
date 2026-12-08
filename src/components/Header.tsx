import { SavedLink } from "./SavedLink";
import Image from "next/image";
import Link from "next/link";
import { getCatalog, topCategories } from "@/lib/data";
import { site } from "@/lib/site";
import { Container } from "./Container";
import { NavPills } from "./NavPills";

export async function Header() {
  const catalog = await getCatalog();
  const tops = topCategories(catalog);
  const links = tops.map((c) => ({ href: `/c/${c.slug}`, label: c.name }));
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name} home`} className="flex shrink-0 items-center no-underline">
          <Image src="/logo.png" alt={site.name} width={720} height={292} priority className="h-10 w-auto sm:h-12" />
        </Link>
        <NavPills links={links} label="Main" className="hidden lg:block" />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/search" aria-label="Search products" className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/25 bg-surface text-ink transition hover:border-ink hover:bg-surface-muted active:scale-95 sm:h-10 sm:w-10">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true" fill="none">
              <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </Link>
          <SavedLink />
          <Link
            href="/list-your-brand"
            className="whitespace-nowrap rounded-pill bg-ink-dark px-3.5 py-2 text-[12px] font-medium tracking-wide text-surface no-underline transition hover:bg-brand-800 sm:px-5 sm:text-[13px]"
          >
            List your brand
          </Link>
        </div>
      </Container>
      <NavPills links={links} label="Main (mobile)" className="overflow-x-auto px-gutter pb-3 lg:hidden [scrollbar-width:none]" />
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

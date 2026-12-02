import Link from "next/link";
import { getCatalog, topCategories } from "@/lib/data";
import { site } from "@/lib/site";
import { Container } from "./Container";

export async function Header() {
  const catalog = await getCatalog();
  const tops = topCategories(catalog);
  return (
    <header className="border-b border-line bg-surface">
      <Container className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold text-ink no-underline">
          <LeafMark />
          {site.name}
        </Link>
        <nav aria-label="Main" className="-mx-gutter overflow-x-auto px-gutter md:mx-0 md:px-0">
          <ul className="flex gap-5 whitespace-nowrap text-sm text-ink-muted">
            {tops.map((c) => (
              <li key={c.id}>
                <Link href={`/c/${c.slug}`} className="hover:text-brand-700">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/guides" className="hover:text-brand-700">
                Guides
              </Link>
            </li>
            <li>
              <Link href="/how-we-verify" className="hover:text-brand-700">
                How we verify
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}

export function LeafMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} text-brand-600`} aria-hidden="true" fill="none">
      <path
        d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

import Link from "next/link";
import { footerLinks, site } from "@/lib/site";
import { Container } from "./Container";

export function Footer() {
  return (
    <footer className="mt-section border-t border-line bg-surface-muted">
      <Container className="py-10 text-sm text-ink-muted">
        <div className="flex flex-col gap-6 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <p className="font-display text-lg font-semibold text-ink">{site.name}</p>
            <p className="mt-2 font-display italic">made with care, checked one by one</p>
            <p className="mt-2">{site.tagline}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-brand-700">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-line pt-6 text-xs text-ink-subtle">
          Some links on this site are affiliate links. If you buy through them we may earn a commission, at no extra cost
          to you. This never changes how we verify products.{" "}
          <Link href="/affiliate-disclosure" className="underline">
            Read our affiliate disclosure
          </Link>
          .
        </p>
      </Container>
    </footer>
  );
}

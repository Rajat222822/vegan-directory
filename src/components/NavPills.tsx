"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string };

/**
 * Category tabs shown as pills.
 * Default: outlined, muted text. Hover: light fill. Pressed: darker fill, slightly smaller.
 * Selected (current section): solid dark pill with light text.
 */
export function NavPills({ links, label, className = "" }: { links: NavItem[]; label: string; className?: string }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center gap-2">
        {links.map((l) => {
          const selected = pathname === l.href || pathname.startsWith(`${l.href}/`);
          return (
            <li key={l.href} className="shrink-0">
              <Link
                href={l.href}
                aria-current={selected ? "page" : undefined}
                className={[
                  "inline-block whitespace-nowrap rounded-pill border px-4 py-1.5 text-[13px] tracking-wide no-underline transition",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                  selected
                    ? "border-ink-dark bg-ink-dark font-medium text-surface active:scale-95 active:bg-brand-800"
                    : "border-line bg-transparent text-ink-muted hover:border-ink/30 hover:bg-surface-muted hover:text-ink active:scale-95 active:border-ink/40 active:bg-line",
                ].join(" ")}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

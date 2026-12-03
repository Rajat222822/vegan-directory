import Link from "next/link";
import { Section } from "./Container";

export interface ExploreRow {
  label: string;
  links: { href: string; label: string }[];
}

/** Big, crawlable directory of links to every browse path. */
export function ExploreAll({ rows }: { rows: ExploreRow[] }) {
  return (
    <Section aria-labelledby="explore-heading">
      <h2 id="explore-heading" className="text-2xl font-semibold sm:text-3xl">
        Explore everything
      </h2>
      <div className="mt-4 divide-y divide-line border-t border-line">
        {rows.map((r) => (
          <div key={r.label} className="grid gap-3 py-5 md:grid-cols-[11rem_1fr] md:gap-6">
            <h3 className="text-base text-ink-muted">{r.label}</h3>
            <ul className="flex flex-wrap gap-2">
              {r.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="inline-block rounded-pill border border-line px-4 py-1.5 text-sm hover:border-brand-300 hover:bg-brand-50">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

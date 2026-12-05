import Link from "next/link";
import { Section } from "./Container";

export interface ExploreRow {
  label: string;
  links: { href: string; label: string }[];
}

/** Quiet, crawlable directory of links to every browse path. */
export function ExploreAll({ rows }: { rows: ExploreRow[] }) {
  return (
    <Section aria-labelledby="explore-heading">
      <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-ink-subtle">Directory</p>
      <h2 id="explore-heading" className="text-3xl sm:text-4xl">
        Explore everything
      </h2>
      <div className="mt-8 divide-y divide-line border-y border-line">
        {rows.map((r) => (
          <div key={r.label} className="grid gap-3 py-6 md:grid-cols-[13rem_1fr] md:gap-8">
            <h3 className="font-display text-lg text-ink">{r.label}</h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {r.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-[15px] text-ink-muted underline-offset-4 transition hover:text-ink hover:underline">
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

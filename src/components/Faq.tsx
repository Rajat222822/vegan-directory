import type { FaqItem } from "@/lib/types";
import { faqJsonLd } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

export function Faq({ items, title = "Frequently asked questions" }: { items: FaqItem[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq-heading" className="mt-section">
      <h2 id="faq-heading" className="text-xl font-semibold">
        {title}
      </h2>
      <div className="mt-4 divide-y divide-line rounded-card border border-line">
        {items.map((f) => (
          <details key={f.q} className="group p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <span aria-hidden="true" className="text-brand-600 transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2 text-ink-muted">{f.a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={faqJsonLd(items)} />
    </section>
  );
}

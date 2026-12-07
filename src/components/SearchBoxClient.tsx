"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";

export interface SearchIndex {
  terms: { label: string; kind: string; href: string }[];
  products: { name: string; brand: string; category: string; slug: string; price: string | null; image: string | null; text: string }[];
}

type Item = { key: string; href: string; label: string; sub?: string; image?: string | null; price?: string | null; product?: boolean };

function dist(a: string, b: string): number {
  // Levenshtein distance, small strings only
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

/** 0 = best. Prefix of a word, then contains, then typo-tolerant (close to a word). null = no match. */
function score(text: string, q: string): number | null {
  const words = text.split(/[^a-z0-9]+/).filter(Boolean);
  if (text.startsWith(q)) return 0;
  if (words.some((w) => w.startsWith(q))) return 1;
  if (text.includes(q)) return 2;
  if (q.length >= 4) {
    const tol = q.length >= 7 ? 2 : 1;
    let best = Infinity;
    for (const w of words) best = Math.min(best, dist(q, w.slice(0, q.length)), dist(q, w));
    if (best <= tol) return 3 + best;
  }
  return null;
}

export function SearchBoxClient({ index, defaultValue = "", large = false }: { index: SearchIndex; defaultValue?: string; large?: boolean }) {
  const id = useId();
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const q = value.trim().toLowerCase();

  const { searches, products } = useMemo(() => {
    if (q.length < 2) return { searches: [] as Item[], products: [] as Item[] };
    const rank = <T,>(rows: T[], text: (r: T) => string) =>
      rows
        .map((r) => ({ r, s: score(text(r).toLowerCase(), q) }))
        .filter((x): x is { r: T; s: number } => x.s !== null)
        .sort((a, b) => a.s - b.s);

    const searches: Item[] = rank(index.terms, (t) => t.label)
      .slice(0, 5)
      .map(({ r }) => ({ key: `t-${r.kind}-${r.label}`, href: r.href, label: r.label, sub: r.kind }));
    const full = { key: "q", href: `/search?q=${encodeURIComponent(value.trim())}`, label: value.trim(), sub: "Search all" };
    if (!searches.some((s) => s.label.toLowerCase() === q)) searches.unshift(full);

    const products: Item[] = rank(index.products, (p) => p.text)
      .slice(0, 4)
      .map(({ r }) => ({ key: `p-${r.slug}`, href: `/p/${r.slug}`, label: r.name, sub: r.brand, image: r.image, price: r.price, product: true }));
    return { searches: searches.slice(0, 5), products };
  }, [q, value, index]);

  const items = [...searches, ...products];
  const show = open && items.length > 0;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") return setOpen(false);
    if (!show) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      setActive((a) => ((a + 1 + d + items.length + 1) % (items.length + 1)) - 1);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      setOpen(false);
      router.push(items[active].href);
    }
  }

  const listId = `${id}-list`;
  const optId = (i: number) => `${id}-opt-${i}`;
  const row = (it: Item, i: number) => (
    <li key={it.key} role="presentation">
      <Link
        id={optId(i)}
        role="option"
        aria-selected={active === i}
        href={it.href}
        onClick={() => setOpen(false)}
        onMouseEnter={() => setActive(i)}
        className={`flex items-center gap-3 px-4 py-2 text-left no-underline ${active === i ? "bg-surface-muted" : ""}`}
      >
        {it.product ? (
          it.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.image} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-md bg-surface-muted object-cover" />
          ) : (
            <span className="h-11 w-11 shrink-0 rounded-md bg-surface-muted" />
          )
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-ink-subtle" aria-hidden="true" fill="none">
            <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-ink">{it.label}</span>
          {it.sub && <span className="block truncate text-xs text-ink-subtle">{it.sub}</span>}
        </span>
        {it.price && <span className="shrink-0 text-sm text-ink-muted">{it.price}</span>}
      </Link>
    </li>
  );

  return (
    <form
      action="/search"
      method="get"
      role="search"
      className="relative w-full"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div className={`flex items-center gap-3 rounded-pill border border-line bg-surface transition focus-within:border-brand-500 ${large ? "p-1.5 pl-6" : "p-1 pl-5"}`}>
        <label htmlFor={id} className="sr-only">
          Search vegan products
        </label>
        <input
          id={id}
          name="q"
          type="search"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && active >= 0 ? optId(active) : undefined}
          placeholder="Search wallets, bags, skincare…"
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-subtle ${large ? "py-3 text-base sm:text-lg" : "py-2 text-sm"}`}
        />
        <button
          type="submit"
          className={`flex shrink-0 items-center gap-2 rounded-pill bg-ink-dark font-medium text-surface transition hover:bg-brand-800 ${large ? "px-5 py-3 text-sm sm:px-7" : "px-4 py-2 text-sm"}`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="none">
            <path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Search
        </button>
      </div>

      {show && (
        <div onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-card border border-line bg-surface text-left shadow-[0_12px_40px_rgba(0,0,0,.12)]">
          <ul id={listId} role="listbox" aria-label="Suggestions" className="max-h-[70vh] overflow-y-auto py-2">
            {searches.length > 0 && (
              <li role="presentation" className="px-4 pb-1 pt-1 text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                Suggested searches
              </li>
            )}
            {searches.map((it, i) => row(it, i))}
            {products.length > 0 && (
              <li role="presentation" className="mt-1 border-t border-line px-4 pb-1 pt-3 text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                Suggested products
              </li>
            )}
            {products.map((it, i) => row(it, searches.length + i))}
          </ul>
        </div>
      )}
    </form>
  );
}

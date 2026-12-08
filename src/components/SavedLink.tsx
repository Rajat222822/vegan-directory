"use client";

import Link from "next/link";
import { useSaved } from "@/lib/saved";

/** Heart icon in the header with a count of saved products. */
export function SavedLink() {
  const n = useSaved().length;
  return (
    <Link
      href="/saved"
      aria-label={n ? `Saved products (${n})` : "Saved products"}
      className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/25 bg-surface text-ink transition hover:border-ink hover:bg-surface-muted sm:h-10 sm:w-10"
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true" fill="none">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      {n > 0 && (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold leading-none text-white">{n}</span>
      )}
    </Link>
  );
}

"use client";

import { toggleSaved, useSaved } from "@/lib/saved";

/** Heart button to save a product in this browser. */
export function SaveButton({ slug, name, className = "", variant = "icon" }: { slug: string; name: string; className?: string; variant?: "icon" | "full" }) {
  const saved = useSaved().includes(slug);
  const heart = (
    <svg viewBox="0 0 24 24" className={`h-[18px] w-[18px] transition ${saved ? "scale-110 text-rose-600" : ""}`} aria-hidden="true" fill={saved ? "currentColor" : "none"}>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={() => toggleSaved(slug)}
        aria-pressed={saved}
        className="inline-flex items-center justify-center gap-2 rounded-pill border border-line px-6 py-3 text-sm font-medium text-ink transition hover:border-ink/30 hover:bg-surface-muted active:bg-line"
      >
        {heart}
        {saved ? "Saved" : "Save for later"}
        <span className="sr-only"> {name}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => toggleSaved(slug)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-ink shadow-sm backdrop-blur transition hover:bg-surface hover:scale-105 active:scale-95 ${className}`}
    >
      {heart}
    </button>
  );
}

"use client";

import Link from "next/link";
import { useRef } from "react";

/** Footer "Brands" button: opens a bottom drawer listing every brand that has products. */
export function BrandsDrawer({ brands }: { brands: { slug: string; name: string }[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  if (brands.length === 0) return null;
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="text-left transition hover:text-ink">
        Brands
      </button>
      <dialog
        ref={ref}
        aria-labelledby="brands-drawer-title"
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
        className="brands-drawer fixed inset-x-0 bottom-0 top-auto m-0 max-h-[80vh] w-full max-w-none overflow-hidden rounded-t-card border border-b-0 border-line bg-surface p-0 text-ink shadow-[0_-12px_40px_rgba(0,0,0,.15)] backdrop:bg-black/40"
      >
        <style>{`
          @keyframes brands-up { from { transform: translateY(100%); } to { transform: none; } }
          .brands-drawer[open] { animation: brands-up .28s cubic-bezier(.2,.8,.2,1); }
          @media (prefers-reduced-motion: reduce) { .brands-drawer[open] { animation: none; } }
        `}</style>
        <div className="mx-auto flex max-h-[80vh] max-w-page flex-col px-gutter pb-8 pt-3">
          <div className="mx-auto h-1 w-10 rounded-full bg-line" aria-hidden="true" />
          <div className="mt-4 flex items-center justify-between gap-4">
            <h2 id="brands-drawer-title" className="text-2xl sm:text-3xl">
              Brands <span className="text-base text-ink-subtle">({brands.length})</span>
            </h2>
            <button type="button" onClick={close} aria-label="Close brands" className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-muted transition hover:bg-surface-muted hover:text-ink">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="none">
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
            {brands.map((b) => (
              <li key={b.slug}>
                <Link href={`/brand/${b.slug}`} onClick={close} className="block py-1 text-[15px] text-ink-muted underline-offset-4 transition hover:text-ink hover:underline">
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}

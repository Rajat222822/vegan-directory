import Link from "next/link";
import { formatDate, LEVEL_LABEL, LEVEL_SHORT } from "@/lib/format";
import type { Verification, VerificationLevel } from "@/lib/types";

const STYLES: Record<VerificationLevel, string> = {
  certified: "bg-badge-certified-bg text-badge-certified",
  brand_declared: "bg-badge-declared-bg text-badge-declared",
  checked_by_us: "bg-badge-checked-bg text-badge-checked",
};

function Check() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true" fill="currentColor">
      <path d="M10 1.5 3.5 4v5.2c0 4.1 2.8 7.8 6.5 9.3 3.7-1.5 6.5-5.2 6.5-9.3V4L10 1.5Zm-1.1 11.6L5.9 10l1.2-1.2 1.8 1.9 4-4 1.2 1.2-5.2 5.2Z" />
    </svg>
  );
}

/** Compact badge for product cards. */
export function VeganBadge({ verification }: { verification: Verification }) {
  return (
    <span
      className={`inline-flex max-w-full items-start gap-1.5 rounded-lg px-2 py-1 text-xs leading-snug ${STYLES[verification.level]}`}
    >
      <Check />
      <span>
        <span className="font-semibold">Vegan</span> · {LEVEL_SHORT[verification.level]}
      </span>
    </span>
  );
}

/** Full badge for the product page: level, standard, who checked, date. */
export function VeganBadgeDetailed({ verification }: { verification: Verification }) {
  const checked = formatDate(verification.checked_at);
  return (
    <div className={`rounded-card p-4 ${STYLES[verification.level]}`}>
      <p className="flex items-center gap-2 font-semibold">
        <Check />
        {LEVEL_LABEL[verification.level]}
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {verification.standard && (
          <>
            <dt className="opacity-75">Standard</dt>
            <dd>{verification.standard}</dd>
          </>
        )}
        {verification.checked_by && (
          <>
            <dt className="opacity-75">Checked by</dt>
            <dd>{verification.checked_by}</dd>
          </>
        )}
        {checked && (
          <>
            <dt className="opacity-75">Date checked</dt>
            <dd>
              <time dateTime={verification.checked_at ?? undefined}>{checked}</time>
            </dd>
          </>
        )}
        {verification.evidence_url && (
          <>
            <dt className="opacity-75">Evidence</dt>
            <dd>
              <a href={verification.evidence_url} target="_blank" rel="noopener" className="underline">
                View source
              </a>
            </dd>
          </>
        )}
      </dl>
      <p className="mt-3 text-xs opacity-80">
        <Link href="/how-we-verify" className="underline">
          How we verify
        </Link>
      </p>
    </div>
  );
}

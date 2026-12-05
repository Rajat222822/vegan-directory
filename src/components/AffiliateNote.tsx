import Link from "next/link";

export function AffiliateNote() {
  return (
    <p className="text-xs text-ink-subtle">
      We may earn a commission if you buy through this link, at no extra cost to you. It does not affect our vegan
      verification.{" "}
      <Link href="/affiliate-disclosure" className="underline">
        Affiliate disclosure
      </Link>
    </p>
  );
}

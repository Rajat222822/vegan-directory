import type { VerificationLevel } from "./types";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatPrice(value: number | null): string | null {
  return value === null || Number.isNaN(value) ? null : inr.format(value);
}

export function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export const LEVEL_LABEL: Record<VerificationLevel, string> = {
  certified: "Certified vegan",
  brand_declared: "Brand-declared vegan",
  checked_by_us: "Checked by us",
};

export const LEVEL_SHORT: Record<VerificationLevel, string> = {
  certified: "Certified",
  brand_declared: "Brand-declared",
  checked_by_us: "Checked by us",
};

export const LEVEL_EXPLAINER: Record<VerificationLevel, string> = {
  certified: "Third-party vegan certification, with a link to the certificate or certifier listing.",
  brand_declared: "The brand states this product is vegan. We saved a link to that statement and the date.",
  checked_by_us: "We reviewed the materials or ingredients ourselves and noted the source.",
};

export function availabilityLabel(a: string | null): string {
  if (a === "in_stock") return "In stock";
  if (a === "out_of_stock") return "Out of stock";
  return "Availability not checked";
}

/** Trim text to a maximum length at a word boundary. */
export function clamp(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).trimEnd()}…`;
}

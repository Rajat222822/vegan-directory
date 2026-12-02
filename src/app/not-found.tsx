import Link from "next/link";
import { Container } from "@/components/Container";

export default function NotFound() {
  return (
    <Container className="py-section">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-ink-muted">This page does not exist, or the product is no longer listed.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-brand-700 underline">
        Go to the home page
      </Link>
    </Container>
  );
}

import Link from "next/link";
import { Container } from "@/components/Container";
import { SearchBox } from "@/components/SearchBox";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-section text-center">
      <p className="font-display text-7xl text-brand-300 sm:text-8xl">404</p>
      <h1 className="mt-4 text-3xl font-normal sm:text-4xl">We could not find that page</h1>
      <p className="mt-3 max-w-md text-ink-muted">It may have moved, or the product is no longer listed. Try a search, or head back home.</p>
      <div className="mt-8 w-full max-w-xl">
        <SearchBox />
      </div>
      <Link href="/" className="mt-6 inline-block rounded-pill bg-ink-dark px-6 py-3 text-sm font-medium text-surface no-underline transition hover:bg-brand-800">
        Go to the home page
      </Link>
    </Container>
  );
}

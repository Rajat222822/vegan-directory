import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-page px-gutter sm:px-6 ${className}`}>{children}</div>;
}

export function Section({ children, className = "", ...rest }: { children: ReactNode; className?: string; id?: string; "aria-labelledby"?: string }) {
  return (
    <section className={`py-section ${className}`} {...rest}>
      <Container>{children}</Container>
    </section>
  );
}

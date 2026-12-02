import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";
import { Container } from "./Container";

/** Layout for text pages: breadcrumbs, one H1, readable column. */
export function StaticPage({
  title,
  path,
  lead,
  draftNotice,
  children,
}: {
  title: string;
  path: string;
  lead?: string;
  draftNotice?: boolean;
  children: ReactNode;
}) {
  return (
    <Container className="pt-6">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: title, path },
        ]}
      />
      <article className="mx-auto mt-6 max-w-prose">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {lead && <p className="mt-3 text-lg text-ink-muted">{lead}</p>}
        {draftNotice && (
          <p role="note" className="mt-4 rounded-card bg-notice-bg p-3 text-sm text-notice">
            Draft text. Have this page reviewed by a lawyer before launch.
          </p>
        )}
        <div className="prose-body mt-8">{children}</div>
      </article>
    </Container>
  );
}

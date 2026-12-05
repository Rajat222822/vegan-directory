# Vegan India Directory (first draft)

Next.js (App Router, TypeScript) + Tailwind CSS + Supabase. Deploy target: Vercel.
See `site-blueprint.md` for the plan and `schema.sql` for the database.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase keys the site runs in **sample mode**: it shows built-in
SAMPLE data, a yellow banner, and tells search engines not to index it.

To use real data, copy `.env.example` to `.env.local` and fill in your values (never commit `.env.local`).

## Where things are

| What | Where |
|---|---|
| Colours, fonts, spacing (design tokens) | `src/styles/tokens.css` |
| Site name, URL, footer links | `src/lib/site.ts` |
| Loading data from Supabase | `src/lib/data.ts` |
| Category filters | `src/lib/filters.ts` |
| Titles, meta, JSON-LD | `src/lib/seo.ts` |
| Pages | `src/app/` |

Only `published` products, brands and guides are shown, and only products with an approved, unexpired
verification. Data is cached for 1 hour.

Guides: write markdown in `guides.body_md`. Put `[[product:some-slug]]` on its own line to embed a product.
A `## FAQ` section with `### Question` headings becomes FAQ structured data.

## Sample data

- `supabase/sample/sample-data.json` is the single source of the 12 fake products.
- `supabase/seed-sample.sql` loads them into Supabase (run after `schema.sql`). Regenerate with `npm run seed:sql`.
- `supabase/delete-sample.sql` removes them. All sample rows have slugs starting with `sample-`.
- To remove sample mode from the code too: delete `src/lib/sample-fallback.ts`, `supabase/sample/`
  and its use in `src/lib/data.ts`.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Vegan screening agent

Before any product is added, screen its brand page. The tool reads the brand's own product page,
looks for animal-derived materials (leather, wool, silk, beeswax, lanolin, carmine, gelatin and more)
and for the brand's own vegan claim, then writes a report. It never approves or publishes anything.

```bash
npm run vegan:check -- https://brand.example/products/some-wallet
npm run vegan:check -- --file urls.txt --sql      # many pages, plus a draft SQL file
npm run vegan:test                                 # self-tests, no internet needed
```

- Results: `likely_vegan` (brand claim + material stated + no red flag), `needs_review`, `not_vegan`, `insufficient_evidence`.
- It respects `robots.txt`, waits 2 seconds between requests, and skips (never bypasses) logins, captchas and blocks.
- `--sql` writes `drafts.sql` with only `pending` verifications and review-queue items for products that already exist as drafts. Read it before running it.
- A "likely vegan" is a brand claim, not proof. The owner approves each verification by hand, and the database refuses to publish a product without an approved one.
- In Claude Code, the `vegan-verifier` agent (`.claude/agents/vegan-verifier.md`) runs the tool and then reads the doubtful pages itself.


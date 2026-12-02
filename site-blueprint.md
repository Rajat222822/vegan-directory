# Vegan India Directory — Site Blueprint (v1)

Decisions approved on 2026-12-03. Source: competitor research (reports/_summary.md).

## 1. What we are building
A curated directory of vegan products in India. Users browse by category, open a product, and are redirected to the brand's own product page to buy. We do not handle payments, stock or delivery. Revenue: affiliate commissions first, then brand listings and sponsored placements.

Our edge over competitors: **per-product vegan verification** (they only make blanket claims), **faceted discovery**, **clean SEO/structured data from day one**, **India-wide fashion/accessories/beauty coverage** (Vegan Dukan is food-led).

## 2. Launch scope
- Start: vegan **fashion and accessories**, then beauty and personal care. Food comes later.
- Categories at launch:
  - Fashion: Clothing, Footwear
  - Accessories: Bags, Wallets, Belts
  - Beauty & Personal Care: Skincare, Haircare, Makeup
  - Home & Living
- First content: 15-20 products per category (about 40-60 total), with 5-8 brands per category.

## 3. URL structure
- `/` home
- `/c/<category>` and `/c/<category>/<sub-type>` category pages
- `/p/<product-slug>` product page (one canonical URL per product)
- `/brand/<brand-slug>` brand page
- `/guides/<slug>` buying guides
- `/how-we-verify`, `/about`, `/affiliate-disclosure`, `/privacy`, `/terms`, `/list-your-brand`
- Rules: lowercase, hyphens, no tracking parameters in links, no duplicate "copy" collections.

## 4. Pages and what each shows
**Home:** one-line value promise, category tiles, "Newly verified", "Trending", how-we-verify teaser, newsletter signup.

**Category page:** intro copy (80-150 words), filters, product grid, FAQ block (3-5 questions, incl. "How do you verify products are vegan?"), breadcrumbs.

**Product page:** images, name, brand, price (as of last check), material, vegan badge with level and date, short description (our own words), "Buy at <brand>" button (opens new tab, `rel="sponsored noopener"`), related products, affiliate disclosure line.

**Brand page:** about, products, certifications, website link.

**Guide page:** article with products embedded and linked.

## 5. Filters (category pages)
Brand, price range, vegan verification level, certification (PETA, Vegan Society, other), material (for fashion), diet and allergen tags (for beauty/food), delivery region, availability. Show counts next to each option.

## 6. Vegan verification levels
| Level | Meaning | Evidence needed |
|---|---|---|
| Certified | Third-party certification (PETA-Approved Vegan, Vegan Society, FSSAI vegan logo for food) | Link to certificate or certifier listing |
| Brand-declared | The brand states the product is vegan | Link to the brand's own statement or product page, saved date |
| Checked by us | We reviewed ingredients/materials ourselves | Notes on what was checked and the source |

Every badge shows: level, standard, who checked, date. Re-check yearly. A product with no evidence is not published.

## 7. SEO template (every page)
- Unique title (under 60 characters) and meta description (under 160), one H1, logical H2s.
- Schema: Product + Offer (product), ItemList + CollectionPage (category), BreadcrumbList (all), FAQPage (category/guide), Organization (home).
- Every image has alt text. Canonical URL on every page. XML sitemap. robots.txt.

## 8. Tech
Next.js on Vercel, Supabase (Postgres) for data, schema in `schema.sql`. Agents write to the database as `draft` or `pending_review` only. Only the owner publishes.

## 9. Trust and legal
- Affiliate disclosure on every page that has outbound buy links.
- "Sponsored" label on any paid placement.
- Use brand images only with permission or from an affiliate media kit (tracked in `image_permission`).
- Do not copy brand descriptions. Write our own.
- Final vegan verification decision stays with the owner.

## 10. Next 30 days
1. Week 1: write the "How we verify" page; set up Supabase using `schema.sql`; design home, category and product page in Figma.
2. Week 2: build the site shell and category/product templates with 5 sample products.
3. Week 3: run the Catalog agent to fill 40-60 draft products; owner reviews and verifies.
4. Week 4: write 3 category intros and 3 guides; add schema; launch; apply to affiliate programmes.
5. In parallel: re-crawl Urban Platter, VeganMall and Vvegano; double-check Vegan Dukan's filters (the summary says availability only, an earlier single-page check also showed price and brand).

## 11. Not decided yet
Domain name, brand name, logo, affiliate network choice, which brands to approach first.

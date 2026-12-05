-- Vegan India Directory: database schema (PostgreSQL / Supabase)
-- Run in the Supabase SQL editor. Review before running on a live project.

create extension if not exists "pgcrypto";

-- ---------- Enums ----------
create type publish_status as enum ('draft', 'pending_review', 'published', 'archived');
create type verification_level as enum ('certified', 'brand_declared', 'checked_by_us');
create type verification_status as enum ('pending', 'approved', 'rejected', 'expired');
create type link_status as enum ('unchecked', 'ok', 'broken', 'redirected', 'out_of_stock');
create type image_permission as enum ('none', 'requested', 'granted', 'affiliate_media_kit');

-- ---------- Categories ----------
create table categories (
  id           uuid primary key default gen_random_uuid(),
  parent_id    uuid references categories(id) on delete set null,
  slug         text not null unique,
  name         text not null,
  intro_copy   text,
  faq          jsonb default '[]'::jsonb,      -- [{"q": "...", "a": "..."}]
  sort_order   int default 0,
  created_at   timestamptz default now()
);

-- ---------- Brands ----------
create table brands (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  name               text not null,
  website_url        text not null,
  about              text,
  country            text default 'India',
  certifications     text[] default '{}',
  affiliate_network  text,                     -- e.g. Cuelinks, EarnKaro, direct
  affiliate_terms    text,
  contact_email      text,
  outreach_status    text default 'not_contacted',  -- not_contacted | contacted | in_talks | partner | declined
  status             publish_status default 'draft',
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

-- ---------- Products ----------
create table products (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique,
  name               text not null,
  brand_id           uuid not null references brands(id),
  category_id        uuid not null references categories(id),
  description        text,                     -- our own words, never copied
  material           text,                     -- fashion: e.g. cork, apple leather, cotton
  price_inr          numeric(10,2),
  price_checked_at   timestamptz,
  image_url          text,
  image_permission   image_permission default 'none',
  outbound_url       text not null,            -- brand's own product page
  affiliate_url      text,                     -- if an affiliate link exists
  diet_tags          text[] default '{}',
  allergen_tags      text[] default '{}',
  delivery_regions   text[] default '{India}',
  availability       text default 'unknown',   -- in_stock | out_of_stock | unknown
  link_health        link_status default 'unchecked',
  link_checked_at    timestamptz,
  status             publish_status default 'draft',
  created_by         text default 'owner',     -- owner | catalog_agent | site_health_agent
  created_at         timestamptz default now(),
  updated_at         timestamptz default now(),
  constraint publish_needs_image_permission
    check (status <> 'published' or image_url is null or image_permission in ('granted','affiliate_media_kit'))
);

create index products_category_idx on products(category_id);
create index products_brand_idx on products(brand_id);
create index products_status_idx on products(status);

-- ---------- Vegan verification (one product can have several records) ----------
create table verifications (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid not null references products(id) on delete cascade,
  level          verification_level not null,
  standard       text,                         -- e.g. PETA-Approved Vegan, Vegan Society, FSSAI vegan logo, brand statement
  evidence_url   text,                         -- certificate, certifier listing, or brand statement
  evidence_note  text,                         -- what was checked
  proposed_by    text default 'owner',         -- owner | catalog_agent
  checked_by     text,                         -- set only by the owner on approval
  checked_at     date,
  expires_at     date,
  status         verification_status default 'pending',
  created_at     timestamptz default now()
);

create index verifications_product_idx on verifications(product_id);

-- A product may be published only with an approved verification
create or replace function enforce_verified_before_publish() returns trigger as $$
begin
  if new.status = 'published' and not exists (
    select 1 from verifications v
    where v.product_id = new.id and v.status = 'approved'
      and (v.expires_at is null or v.expires_at >= current_date)
  ) then
    raise exception 'Cannot publish product % without an approved, unexpired verification', new.id;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger products_publish_guard
  before insert or update on products
  for each row execute function enforce_verified_before_publish();

-- ---------- Guides ----------
create table guides (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  body_md      text,
  product_ids  uuid[] default '{}',
  status       publish_status default 'draft',
  created_by   text default 'owner',
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

-- ---------- Agent activity log ----------
create table agent_runs (
  id            uuid primary key default gen_random_uuid(),
  agent         text not null,                 -- catalog_agent | site_health_agent | ...
  started_at    timestamptz default now(),
  finished_at   timestamptz,
  summary       text,
  items_created int default 0,
  items_flagged int default 0,
  details       jsonb default '{}'::jsonb
);

-- ---------- Owner review queue ----------
create table review_queue (
  id           uuid primary key default gen_random_uuid(),
  item_type    text not null,                  -- product | verification | brand | guide
  item_id      uuid not null,
  reason       text,
  raised_by    text,
  resolved     boolean default false,
  resolution   text,
  created_at   timestamptz default now(),
  resolved_at  timestamptz
);

-- ---------- Row Level Security: public can read published content only ----------
alter table categories    enable row level security;
alter table brands        enable row level security;
alter table products      enable row level security;
alter table verifications enable row level security;
alter table guides        enable row level security;
alter table agent_runs    enable row level security;
alter table review_queue  enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "public read published brands" on brands for select using (status = 'published');
create policy "public read published products" on products for select using (status = 'published');
create policy "public read approved verifications" on verifications for select
  using (status = 'approved' and exists (select 1 from products p where p.id = product_id and p.status = 'published'));
create policy "public read published guides" on guides for select using (status = 'published');
-- No public policies on agent_runs or review_queue. Agents and the owner use the service role key.
-- Agents must never be given permission to set products.status = 'published' or verifications.status = 'approved'.

-- ---------- Seed categories ----------
insert into categories (slug, name, sort_order) values
  ('fashion', 'Fashion', 1),
  ('accessories', 'Accessories', 2),
  ('beauty-personal-care', 'Beauty & Personal Care', 3),
  ('home-living', 'Home & Living', 4);

insert into categories (parent_id, slug, name, sort_order)
select c.id, s.slug, s.name, s.ord from categories c
join (values
  ('fashion','clothing','Clothing',1),
  ('fashion','footwear','Footwear',2),
  ('accessories','bags','Bags',1),
  ('accessories','wallets','Wallets',2),
  ('accessories','belts','Belts',3),
  ('beauty-personal-care','skincare','Skincare',1),
  ('beauty-personal-care','haircare','Haircare',2),
  ('beauty-personal-care','makeup','Makeup',3)
) as s(parent_slug, slug, name, ord) on c.slug = s.parent_slug;

-- ---------- Lock down private columns ----------
-- Row Level Security decides which ROWS the public can read, but not which COLUMNS.
-- Brands hold private business columns (contact_email, affiliate_terms, affiliate_network,
-- outreach_status). Without this block anyone with the public anon key could read them.
-- We remove the broad read permission and grant read access only to columns the website shows.
-- The service role key (used by agents and the owner) is not affected.
revoke select on brands, products, verifications, guides, categories from anon, authenticated;

grant select (id, parent_id, slug, name, intro_copy, faq, sort_order, created_at) on categories to anon, authenticated;
grant select (id, slug, name, website_url, about, country, certifications, status, created_at, updated_at) on brands to anon, authenticated;
grant select (id, slug, name, brand_id, category_id, description, material, price_inr, price_checked_at, image_url,
              outbound_url, affiliate_url, availability, status, created_at, updated_at) on products to anon, authenticated;
grant select (id, product_id, level, standard, evidence_url, evidence_note, checked_by, checked_at, expires_at, status, created_at) on verifications to anon, authenticated;
grant select (id, slug, title, body_md, product_ids, status, created_at, updated_at) on guides to anon, authenticated;

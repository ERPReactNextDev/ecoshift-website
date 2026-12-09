-- =============================================================
-- Product SEO overrides — editable SEO metadata per product,
-- managed from the admin Products page. These override the
-- values from the Jaries product catalog.
-- =============================================================

create table if not exists public.product_seo_overrides (
  slug text primary key,
  seo_title text,
  seo_description text,
  seo_canonical text,
  seo_robots text,
  og_title text,
  og_description text,
  og_image text,
  twitter_title text,
  twitter_description text,
  twitter_image text,
  updated_at timestamptz default now(),
  updated_by uuid references auth.users(id)
);

alter table public.product_seo_overrides enable row level security;

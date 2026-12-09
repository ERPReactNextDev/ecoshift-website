-- =============================================================
-- Cornerstone content — mark the site's most important pages.
-- Used by the SEO checker (stricter analysis) and site audit.
-- =============================================================

create table if not exists public.cornerstone_pages (
  id uuid primary key default gen_random_uuid(),
  page_path text unique not null,          -- e.g. /products/ergonomic-chairs
  page_title text,                         -- display title shown in admin
  page_type text,                          -- 'page' | 'product' | 'blog'
  marked_at timestamptz default now()
);

-- No RLS policies needed: this table is only accessed server-side
-- via the service role (admin API + audit), never from the browser.
alter table public.cornerstone_pages enable row level security;

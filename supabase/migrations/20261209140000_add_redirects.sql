-- =============================================================
-- Redirect manager — 301/302 redirects for moved/deleted content.
-- Managed from the admin SEO page; applied by the middleware via
-- /api/redirects-map. Static legacy redirects live in
-- lib/redirects.ts and are merged with these.
-- =============================================================

create table if not exists public.redirects (
  id uuid primary key default gen_random_uuid(),
  source text unique not null,          -- e.g. /old-products
  destination text not null,            -- e.g. /products
  status_code integer not null default 301 check (status_code in (301, 302)),
  note text,
  created_at timestamptz default now()
);

alter table public.redirects enable row level security;

-- =============================================================
-- Site connections — search engine / platform verification codes.
-- Managed from the admin SEO page; rendered as meta tags in the
-- site layout. Env vars are also supported as a fallback source.
-- =============================================================

create table if not exists public.site_connections (
  platform text primary key,               -- 'ahrefs' | 'baidu' | 'bing' | 'google' | 'pinterest' | 'yandex'
  code text not null,
  updated_at timestamptz default now()
);

alter table public.site_connections enable row level security;

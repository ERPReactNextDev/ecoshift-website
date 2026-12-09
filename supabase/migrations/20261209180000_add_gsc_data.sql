-- Google Search Console integration
-- Stores GSC OAuth app credentials and tokens, plus cached analytics data

-- GSC OAuth app credentials (Client ID/Secret from Google Cloud Console)
create table if not exists public.gsc_config (
  id uuid primary key default gen_random_uuid(),
  client_id text not null,
  client_secret text not null,
  site_url text not null default 'sc-domain:ecoshift-corporation.vercel.app',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.gsc_config enable row level security;

-- GSC OAuth tokens (access/refresh tokens from OAuth flow)
create table if not exists public.gsc_credentials (
  id uuid primary key default gen_random_uuid(),
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  scope text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.gsc_credentials enable row level security;

-- GSC cached analytics data (to avoid hitting API limits)
create table if not exists public.gsc_analytics (
  id uuid primary key default gen_random_uuid(),
  date_range_start date not null,
  date_range_end date not null,
  impressions integer default 0,
  clicks integer default 0,
  ctr numeric default 0,
  avg_position numeric default 0,
  top_pages jsonb default '[]'::jsonb,
  top_queries jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);
alter table public.gsc_analytics enable row level security;

-- RLS policies - only staff/admin can read/write
create policy "staff read gsc_config" on public.gsc_config for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);
create policy "staff write gsc_config" on public.gsc_config for insert with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);
create policy "staff update gsc_config" on public.gsc_config for update using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);
create policy "staff read gsc_credentials" on public.gsc_credentials for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);
create policy "staff read gsc_analytics" on public.gsc_analytics for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);

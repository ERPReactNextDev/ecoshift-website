-- Website analytics tracking
-- Tracks page visits, clicks, and general site visits

-- Page visits - tracks individual page views
create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  page_path text not null,                   -- e.g. /products/ergonomic-chairs
  page_title text,                           -- optional page title
  referrer text,                             -- where the user came from
  user_agent text,                           -- browser info
  ip_address text,                           -- anonymized IP
  session_id text,                           -- to group visits by session
  created_at timestamptz default now()
);
create index on public.page_visits (page_path, created_at);
create index on public.page_visits (created_at);

-- Clicks - tracks button/link clicks
create table if not exists public.clicks (
  id uuid primary key default gen_random_uuid(),
  click_type text not null,                  -- e.g. 'quote', 'contact', 'product', 'navigation'
  element_id text,                           -- optional: ID of the clicked element
  page_path text not null,                   -- page where the click occurred
  page_title text,                           -- optional page title
  user_agent text,
  ip_address text,
  session_id text,
  created_at timestamptz default now()
);
create index on public.clicks (click_type, created_at);
create index on public.clicks (page_path, created_at);
create index on public.clicks (created_at);

-- General visits - tracks overall site visits (unique sessions)
create table if not exists public.general_visits (
  id uuid primary key default gen_random_uuid(),
  session_id text unique not null,           -- unique session identifier
  user_agent text,
  ip_address text,
  referrer text,
  landing_page text,                         -- first page visited
  created_at timestamptz default now(),
  last_seen timestamptz default now()
);
create index on public.general_visits (created_at);
create index on public.general_visits (last_seen);

-- Enable RLS
alter table public.page_visits enable row level security;
alter table public.clicks enable row level security;
alter table public.general_visits enable row level security;

-- Public can INSERT analytics data (for tracking)
create policy "public can insert page_visits" on public.page_visits for insert with check (true);
create policy "public can insert clicks" on public.clicks for insert with check (true);
create policy "public can insert general_visits" on public.general_visits for insert with check (true);

-- Only staff/admin can read analytics data
create policy "staff read page_visits" on public.page_visits for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);
create policy "staff read clicks" on public.clicks for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);
create policy "staff read general_visits" on public.general_visits for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff','admin'))
);

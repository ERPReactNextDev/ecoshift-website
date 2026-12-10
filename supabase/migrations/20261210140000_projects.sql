-- Projects table for Ecoshift website (managed from admin panel)
-- Stores project portfolio entries displayed on the projects page.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  client text not null,
  category text,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_sort_order on public.projects(sort_order asc, created_at desc);
create index if not exists idx_projects_featured on public.projects(is_featured desc);

alter table public.projects enable row level security;

-- No public policies: access via service role key only.

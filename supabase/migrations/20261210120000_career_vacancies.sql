-- Career vacancies table for Ecoshift website (managed from admin panel)
-- Public careers page and application validation read via service role.

create table if not exists public.career_vacancies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text,
  job_type text,
  location text,
  description text,
  qualifications text[] not null default '{}',
  status text not null default 'Open' check (status in ('Open', 'Closed', 'Draft')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_career_vacancies_status on public.career_vacancies(status);
create index if not exists idx_career_vacancies_created_at on public.career_vacancies(created_at desc);

alter table public.career_vacancies enable row level security;

-- No public policies: all access goes through API routes using the service role key.

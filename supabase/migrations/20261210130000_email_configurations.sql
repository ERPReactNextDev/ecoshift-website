-- Email configuration for job application notifications
-- Stores HR email(s) where new career applications are forwarded.

create table if not exists public.email_configurations (
  id uuid primary key default gen_random_uuid(),
  hr_email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Only one row expected (singleton pattern), but table allows multiple if needed
create index if not exists idx_email_configurations_updated_at on public.email_configurations(updated_at desc);

alter table public.email_configurations enable row level security;

-- No public policies: admin access via service role key only.

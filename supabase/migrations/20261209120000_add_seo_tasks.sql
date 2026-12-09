-- =============================================================
-- SEO task list — guides you through important SEO tasks and
-- tracks their completion. Task definitions live in code
-- (lib/seo-tasks.ts); this table only stores the done state.
-- =============================================================

create table if not exists public.seo_tasks (
  task_key text primary key,
  done boolean not null default false,
  updated_at timestamptz default now()
);

-- Server-side access only (service role); no browser policies needed.
alter table public.seo_tasks enable row level security;

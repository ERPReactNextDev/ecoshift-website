-- =============================================================
-- Bot blocker — AI training directives. Set which AI systems can
-- use your content for training, without code. Rendered into
-- robots.txt. Default: everything allowed until you block a bot.
-- =============================================================

create table if not exists public.bot_rules (
  user_agent text primary key,        -- e.g. 'GPTBot', 'Google-Extended'
  allowed boolean not null default true,
  updated_at timestamptz default now()
);

alter table public.bot_rules enable row level security;

-- Website chat auto-reply settings (singleton row, id = true)
-- Managed from the Ecodesk message inbox settings; consumed by the
-- Ecoshift /api/chat route when a visitor sends their first message.

create table if not exists public.website_chat_settings (
  id boolean primary key default true,
  auto_reply_enabled boolean not null default false,
  auto_reply_message text not null default 'Hi! Thanks for reaching out to Ecoshift. Our team will get back to you shortly.',
  auto_reply_name text not null default 'Ecoshift Team',
  updated_at timestamptz not null default now(),
  updated_by text
);
alter table public.website_chat_settings enable row level security;

insert into public.website_chat_settings (id)
values (true)
on conflict (id) do nothing;

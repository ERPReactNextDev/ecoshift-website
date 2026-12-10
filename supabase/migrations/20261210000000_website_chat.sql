-- Website live-chat: visitor conversations + messages
-- Mirrors the structure of the internal `conversations` / `messages` tables
-- used by the Ecodesk message inbox, but for anonymous website visitors.
-- All access goes through server-side API routes using the service role,
-- so RLS stays enabled with no public policies.

create table if not exists public.website_conversations (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null unique,
  visitor_name text,
  visitor_email text,
  status text not null default 'open',
  agent_last_read_at timestamptz,
  visitor_last_read_at timestamptz,
  last_message_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.website_conversations enable row level security;

create table if not exists public.website_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.website_conversations(id) on delete cascade,
  sender_type text not null check (sender_type in ('visitor','agent')),
  sender_id text not null,
  sender_name text,
  content text not null default '',
  message_type text not null default 'text',
  meta jsonb,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.website_messages enable row level security;

create index if not exists idx_website_messages_conversation
  on public.website_messages (conversation_id, created_at);

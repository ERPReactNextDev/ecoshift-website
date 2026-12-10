-- Blogs table for Ecoshift website (managed from admin panel)
-- Stores blog posts with sections, SEO, and publishing status.

create table if not exists public.blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text,
  author text default 'Ecoshift Team',
  status text not null default 'Draft' check (status in ('Published', 'Draft', 'Scheduled')),
  is_published boolean not null default false,
  scheduled_for timestamptz,
  published_at timestamptz,
  cover_image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- SEO fields
  seo_title text,
  seo_slug text,
  seo_description text
);

-- Indexes for common queries
create index if not exists idx_blogs_slug on public.blogs(slug);
create index if not exists idx_blogs_status on public.blogs(status);
create index if not exists idx_blogs_published_at on public.blogs(published_at desc nulls last);
create index if not exists idx_blogs_created_at on public.blogs(created_at desc);

-- Sections table (one-to-many)
create table if not exists public.blog_sections (
  id uuid primary key default gen_random_uuid(),
  blog_id uuid not null references public.blogs(id) on delete cascade,
  section_id text not null, -- stable identifier for ordering
  type text not null check (type in ('paragraph', 'image-detail')),
  title text,
  description text,
  image_url text,
  sort_order integer not null,
  created_at timestamptz not null default now(),
  unique(blog_id, section_id)
);

create index if not exists idx_blog_sections_blog_id on public.blog_sections(blog_id);
create index if not exists idx_blog_sections_sort on public.blog_sections(blog_id, sort_order);

-- Enable RLS
alter table public.blogs enable row level security;
alter table public.blog_sections enable row level security;

-- Allow staff/admin full access via service role in API routes
-- (RLS policies will rely on the service role key in server-side code)
-- No public read access needed — the website will fetch via API route

-- Comment for clarity: these tables are managed server-side via
-- /api/admin/blogs using the service role key. Public-facing
-- read is provided by /api/admin/blogs (staff-gated) and by
-- a future public API route if needed.

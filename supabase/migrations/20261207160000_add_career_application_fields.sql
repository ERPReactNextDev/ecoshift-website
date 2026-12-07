alter table public.ecoshift_website_careers
  add column if not exists email text,
  add column if not exists position text;

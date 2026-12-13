-- Run this SQL once in Supabase Dashboard -> SQL Editor
-- Adds optional English (_en) columns for bilingual portfolio content

alter table public.profile
  add column if not exists role_en text,
  add column if not exists bio_en text,
  add column if not exists location_en text;

alter table public.skills
  add column if not exists name_en text;

alter table public.services
  add column if not exists title_en text,
  add column if not exists description_en text;

alter table public.projects
  add column if not exists title_en text,
  add column if not exists category_en text,
  add column if not exists description_en text;

alter table public.testimonials
  add column if not exists role_en text,
  add column if not exists content_en text;

alter table public.blogs
  add column if not exists title_en text,
  add column if not exists excerpt_en text,
  add column if not exists content_en text;

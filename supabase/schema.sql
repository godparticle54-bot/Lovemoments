-- ============================================================================
-- LoveMoments — Supabase schema
-- Run this file in the Supabase Dashboard → SQL Editor (paste + Run),
-- or with the Supabase CLI:  supabase db push
--
-- Free tier is enough for this app. No service-role key is ever used by the
-- frontend; everything below is enforced by Row Level Security (RLS).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One row per auth user. Created automatically by the trigger below.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);

-- One birthday surprise per row. `public_code` is the 8-char code in the
-- share link: https://<your-site>/b/<public_code>
create table if not exists public.birthday_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  public_code text not null unique,
  recipient_name text not null default '',
  sender_name text not null default '',
  birthday_date date,
  anniversary_date date,
  welcome_message text not null default 'You have a surprise waiting for you…',
  letter text not null default '',
  final_message text not null default 'Happy birthday — I love you, today and always.',
  background_music text not null default '',
  theme text not null default 'romantic-pink'
    check (theme in ('romantic-pink', 'luxury-black-gold', 'cute-anime-love', 'vintage-scrapbook')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists birthday_projects_user_id_idx
  on public.birthday_projects (user_id, updated_at desc);
create index if not exists birthday_projects_public_code_idx
  on public.birthday_projects (public_code);

-- Photos belonging to a project. Files live in the `photos` Storage bucket;
-- this table stores the public URL + caption + ordering.
create table if not exists public.birthday_photos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.birthday_projects (id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists birthday_photos_project_id_idx
  on public.birthday_photos (project_id, sort_order);

-- Balloon surprise messages belonging to a project (max 8, enforced in app).
create table if not exists public.birthday_messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.birthday_projects (id) on delete cascade,
  text text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists birthday_messages_project_id_idx
  on public.birthday_messages (project_id, sort_order);

-- Keep updated_at fresh on every edit.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists birthday_projects_touch_updated_at on public.birthday_projects;
create trigger birthday_projects_touch_updated_at
  before update on public.birthday_projects
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Auto-create a profile row when a user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.birthday_projects enable row level security;
alter table public.birthday_photos enable row level security;
alter table public.birthday_messages enable row level security;

-- profiles: a user sees/edits only their own row.
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select using (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- birthday_projects: owners have full access to their own rows.
drop policy if exists "Owners can manage their own projects" on public.birthday_projects;
create policy "Owners can manage their own projects"
  on public.birthday_projects for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Public read: anyone (even logged out) may read a project ONLY if published.
drop policy if exists "Anyone can read published projects" on public.birthday_projects;
create policy "Anyone can read published projects"
  on public.birthday_projects for select
  using (published = true);

-- birthday_photos / birthday_messages: owners manage their own rows;
-- anyone may read rows that belong to a published project.
drop policy if exists "Owners can manage their own photos" on public.birthday_photos;
create policy "Owners can manage their own photos"
  on public.birthday_photos for all
  using (
    exists (
      select 1 from public.birthday_projects p
      where p.id = birthday_photos.project_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.birthday_projects p
      where p.id = birthday_photos.project_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Anyone can read photos of published projects" on public.birthday_photos;
create policy "Anyone can read photos of published projects"
  on public.birthday_photos for select
  using (
    exists (
      select 1 from public.birthday_projects p
      where p.id = birthday_photos.project_id and p.published = true
    )
  );

drop policy if exists "Owners can manage their own messages" on public.birthday_messages;
create policy "Owners can manage their own messages"
  on public.birthday_messages for all
  using (
    exists (
      select 1 from public.birthday_projects p
      where p.id = birthday_messages.project_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.birthday_projects p
      where p.id = birthday_messages.project_id and p.user_id = auth.uid()
    )
  );

drop policy if exists "Anyone can read messages of published projects" on public.birthday_messages;
create policy "Anyone can read messages of published projects"
  on public.birthday_messages for select
  using (
    exists (
      select 1 from public.birthday_projects p
      where p.id = birthday_messages.project_id and p.published = true
    )
  );

-- ---------------------------------------------------------------------------
-- Public project lookup (used by the /b/:code page)
-- Returns a published project + its photos/messages, or nothing.
-- Using a SECURITY DEFINER function keeps the public read path explicit and
-- lets the frontend do one call instead of three.
-- ---------------------------------------------------------------------------
create or replace function public.get_public_project(p_code text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', p.id,
    'user_id', p.user_id,
    'public_code', p.public_code,
    'recipient_name', p.recipient_name,
    'sender_name', p.sender_name,
    'birthday_date', p.birthday_date,
    'anniversary_date', p.anniversary_date,
    'welcome_message', p.welcome_message,
    'letter', p.letter,
    'final_message', p.final_message,
    'background_music', p.background_music,
    'theme', p.theme,
    'published', p.published,
    'created_at', p.created_at,
    'updated_at', p.updated_at,
    'birthday_photos', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', ph.id,
          'project_id', ph.project_id,
          'storage_path', ph.storage_path,
          'public_url', ph.public_url,
          'caption', ph.caption,
          'sort_order', ph.sort_order,
          'created_at', ph.created_at
        ) order by ph.sort_order
      )
      from public.birthday_photos ph
      where ph.project_id = p.id
    ), '[]'::jsonb),
    'birthday_messages', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'project_id', m.project_id,
          'text', m.text,
          'sort_order', m.sort_order,
          'created_at', m.created_at
        ) order by m.sort_order
      )
      from public.birthday_messages m
      where m.project_id = p.id
    ), '[]'::jsonb)
  )
  from public.birthday_projects p
  where p.public_code = p_code
    and p.published = true;
$$;

-- ---------------------------------------------------------------------------
-- Storage bucket for photos
-- Create the bucket in the Dashboard (Storage → New bucket → name: photos,
-- Public bucket: ON) or run the insert below. Then apply the policies.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

-- Owners upload into their own folder: photos/<user-id>/<project-id>/...
drop policy if exists "Owners can upload their own photos" on storage.objects;
create policy "Owners can upload their own photos"
  on storage.objects for insert
  with check (
    bucket_id = 'photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Owners can delete their own photos" on storage.objects;
create policy "Owners can delete their own photos"
  on storage.objects for delete
  using (
    bucket_id = 'photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Anyone can view photos (the bucket is public; URLs are only reachable
-- from a published project's page, and drafts are never shared).
drop policy if exists "Anyone can view photos" on storage.objects;
create policy "Anyone can view photos"
  on storage.objects for select
  using (bucket_id = 'photos');

-- ---------------------------------------------------------------------------
-- Abuse guards (free-tier friendly)
-- ---------------------------------------------------------------------------
-- Photo count per project: at most 12.
create or replace function public.check_photo_limit()
returns trigger
language plpgsql
as $$
declare
  n integer;
begin
  select count(*) into n
  from public.birthday_photos
  where project_id = new.project_id;
  if n >= 12 then
    raise exception 'A surprise can have at most 12 photos.';
  end if;
  return new;
end;
$$;

drop trigger if exists birthday_photos_limit on public.birthday_photos;
create trigger birthday_photos_limit
  before insert on public.birthday_photos
  for each row execute function public.check_photo_limit();

-- Balloon message count per project: at most 8.
create or replace function public.check_message_limit()
returns trigger
language plpgsql
as $$
declare
  n integer;
begin
  select count(*) into n
  from public.birthday_messages
  where project_id = new.project_id;
  if n >= 8 then
    raise exception 'A surprise can have at most 8 balloon messages.';
  end if;
  return new;
end;
$$;

drop trigger if exists birthday_messages_limit on public.birthday_messages;
create trigger birthday_messages_limit
  before insert on public.birthday_messages
  for each row execute function public.check_message_limit();

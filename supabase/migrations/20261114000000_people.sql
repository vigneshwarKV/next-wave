-- NextWave people: profiles, tiers and badges.
-- Admins manage tier and badges directly in Supabase (Table editor / SQL).
-- The app only reads these tables.

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.tier as enum ('member', 'contributor', 'elite');

-- ---------------------------------------------------------------------------
-- Profiles
-- One row per KeyValue person. Created automatically on first sign-in, or
-- ahead of time by an admin (user_id is linked by email when they sign in).
-- ---------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid unique references auth.users (id) on delete set null,
  email       text not null unique check (email = lower(email)),
  handle      text not null unique check (handle ~ '^[a-z0-9][a-z0-9.-]*$'),
  full_name   text,
  avatar_url  text,
  title       text,          -- e.g. "Staff Engineer"
  team        text,          -- e.g. "Engineering"
  bio         text,
  links       jsonb not null default '{}'::jsonb,  -- { "linkedin": "...", "github": "..." }
  tier        public.tier not null default 'member',
  tier_since  timestamptz,
  created_at  timestamptz not null default now(),  -- "Member since"
  updated_at  timestamptz not null default now()
);

comment on column public.profiles.handle is 'URL slug and author key used in content/ (email local part).';
comment on column public.profiles.tier is 'member by default; contributor / elite set by admins.';

-- ---------------------------------------------------------------------------
-- Badges
-- ---------------------------------------------------------------------------
create table public.badges (
  slug        text primary key check (slug ~ '^[a-z0-9-]+$'),
  name        text not null,
  description text not null,
  sort        int not null default 0
);

create table public.profile_badges (
  profile_id  uuid not null references public.profiles (id) on delete cascade,
  badge_slug  text not null references public.badges (slug) on update cascade on delete cascade,
  note        text,          -- e.g. "3 talks"
  awarded_at  timestamptz not null default now(),
  primary key (profile_id, badge_slug)
);

create index profile_badges_badge_idx on public.profile_badges (badge_slug);

insert into public.badges (slug, name, description, sort) values
  ('builder',   'Builder',   'Built a product with a squad',   1),
  ('speaker',   'Speaker',   'Gave a talk or demo',            2),
  ('organizer', 'Organizer', 'Organised a NextWave event',     3),
  ('moderator', 'Moderator', 'Moderated a discussion',         4);

-- ---------------------------------------------------------------------------
-- updated_at + tier_since bookkeeping
-- ---------------------------------------------------------------------------
create or replace function public.profiles_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' and new.tier is distinct from old.tier then
    new.tier_since := now();
  end if;
  return new;
end;
$$;

create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.profiles_touch();

-- ---------------------------------------------------------------------------
-- Create / link a profile when someone signs in for the first time
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email  text := lower(new.email);
  v_handle text := regexp_replace(split_part(lower(new.email), '@', 1), '[^a-z0-9.-]+', '-', 'g');
begin
  if v_email is null then
    return new;
  end if;

  insert into public.profiles (user_id, email, handle, full_name, avatar_url)
  values (
    new.id,
    v_email,
    v_handle,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (email) do update
    set user_id    = excluded.user_id,
        full_name  = coalesce(public.profiles.full_name, excluded.full_name),
        avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row level security: signed-in KeyValue users can read; nobody writes via API.
-- Admins write through the dashboard / SQL editor (service role bypasses RLS).
-- ---------------------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.badges         enable row level security;
alter table public.profile_badges enable row level security;

create or replace function public.is_keyvalue_user()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(lower(auth.jwt() ->> 'email') like '%@keyvalue.systems', false);
$$;

create policy "KeyValue users can read profiles"
  on public.profiles for select to authenticated
  using (public.is_keyvalue_user());

create policy "KeyValue users can read badges"
  on public.badges for select to authenticated
  using (public.is_keyvalue_user());

create policy "KeyValue users can read profile badges"
  on public.profile_badges for select to authenticated
  using (public.is_keyvalue_user());

-- ---------------------------------------------------------------------------
-- Auth hook: reject sign-ups from outside @keyvalue.systems.
-- Enable it in Dashboard → Authentication → Hooks → "Before User Created"
-- and pick public.hook_restrict_signup_domain.
-- ---------------------------------------------------------------------------
create or replace function public.hook_restrict_signup_domain(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_email text := lower(event -> 'user' ->> 'email');
begin
  if v_email is null or v_email not like '%@keyvalue.systems' then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'NextWave is only open to @keyvalue.systems accounts.'
      )
    );
  end if;
  return '{}'::jsonb;
end;
$$;

grant execute on function public.hook_restrict_signup_domain(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_restrict_signup_domain(jsonb) from authenticated, anon, public;

-- Phase 1 launch: joining NextWave and raising a hand to contribute.
--
-- Signing in creates a profile (handle_new_user). Joining is a separate, explicit
-- step: joined_at is null until the person presses "Join NextWave". Only joined
-- people appear on Home and in the People directory.
--
-- Contributor interest is one row per person who pressed "I want to contribute".
-- The NextWave team works through them in the Table editor (status column).

-- ---------------------------------------------------------------------------
-- Joining
-- ---------------------------------------------------------------------------
alter table public.profiles add column joined_at timestamptz;

comment on column public.profiles.joined_at is 'When the person pressed Join NextWave; null = signed in but not joined.';

create index profiles_joined_at_idx on public.profiles (joined_at desc) where joined_at is not null;

-- Joins the signed-in user. Idempotent: a second call keeps the first date.
-- security definer because profiles has no update policy (admins own every
-- other column); it only ever touches the caller's own row.
create or replace function public.join_nextwave()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_joined timestamptz;
begin
  if auth.uid() is null or not public.is_keyvalue_user() then
    raise exception 'Only signed-in KeyValue people can join NextWave' using errcode = '42501';
  end if;

  update public.profiles
     set joined_at = coalesce(joined_at, now())
   where user_id = auth.uid()
  returning joined_at into v_joined;

  if v_joined is null then
    raise exception 'No profile for this account' using errcode = 'P0002';
  end if;
  return v_joined;
end;
$$;

revoke execute on function public.join_nextwave() from public, anon;
grant execute on function public.join_nextwave() to authenticated;

-- ---------------------------------------------------------------------------
-- Contributor interest
-- ---------------------------------------------------------------------------
create table public.contributor_interests (
  profile_id  uuid primary key references public.profiles (id) on delete cascade,
  status      text not null default 'new' check (status in ('new', 'contacted', 'done')),
  note        text,          -- for the NextWave team, e.g. "talk on CI caching in Jan"
  created_at  timestamptz not null default now()
);

comment on table public.contributor_interests is 'People who pressed "I want to contribute". Team updates status in the Table editor.';

alter table public.contributor_interests enable row level security;

-- People can see their own row (so the button shows "You're on the list").
create policy "People can read their own contributor interest"
  on public.contributor_interests for select to authenticated
  using (profile_id in (select id from public.profiles where user_id = auth.uid()));

-- Registers the signed-in user's interest. Joins them first if they haven't yet.
create or replace function public.express_contributor_interest()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile uuid;
  v_created timestamptz;
begin
  if auth.uid() is null or not public.is_keyvalue_user() then
    raise exception 'Only signed-in KeyValue people can contribute' using errcode = '42501';
  end if;

  update public.profiles
     set joined_at = coalesce(joined_at, now())
   where user_id = auth.uid()
  returning id into v_profile;

  if v_profile is null then
    raise exception 'No profile for this account' using errcode = 'P0002';
  end if;

  insert into public.contributor_interests (profile_id)
  values (v_profile)
  on conflict (profile_id) do nothing;

  select created_at into v_created from public.contributor_interests where profile_id = v_profile;
  return v_created;
end;
$$;

revoke execute on function public.express_contributor_interest() from public, anon;
grant execute on function public.express_contributor_interest() to authenticated;

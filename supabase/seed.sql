-- SAMPLE DATA for local development / previews. Replace before launch.
-- These profiles have no user_id; they link automatically if someone with the
-- same email signs in.

-- Divya has not joined yet: sign in as her locally to try the Join NextWave flow.
insert into public.profiles (email, handle, full_name, title, team, tier, tier_since, joined_at) values
  ('karthik.raman@keyvalue.systems',  'karthik.raman',  'Karthik Raman',  'Staff Engineer',      'Engineering', 'elite',       '2026-10-01', '2026-11-10'),
  ('ananya.krishnan@keyvalue.systems','ananya.krishnan','Ananya Krishnan','Product Designer',    'Design',      'contributor', '2026-09-01', '2026-11-12'),
  ('divya.suresh@keyvalue.systems',   'divya.suresh',   'Divya Suresh',   'Backend Engineer',    'Engineering', 'member',      null,         null)
on conflict (email) do nothing;

insert into public.profile_badges (profile_id, badge_slug, note)
select p.id, b.badge_slug, b.note
from public.profiles p
join (values
  ('karthik.raman',   'builder',   '1 product'),
  ('karthik.raman',   'speaker',   '3 talks'),
  ('karthik.raman',   'organizer', '3 events'),
  ('ananya.krishnan', 'builder',   '1 product'),
  ('ananya.krishnan', 'speaker',   '1 talk')
) as b(handle, badge_slug, note) on b.handle = p.handle
on conflict do nothing;

-- Runs once when the database volume is first created.
-- Gives the Supabase service roles the local password (only roles this image has).
\set pgpass `echo "$POSTGRES_PASSWORD"`

select format('alter role %I with password %L', r, :'pgpass')
from unnest(array[
  'postgres', 'authenticator', 'pgbouncer',
  'supabase_auth_admin', 'supabase_functions_admin', 'supabase_storage_admin'
]) as r
where exists (select 1 from pg_roles where rolname = r)
\gexec

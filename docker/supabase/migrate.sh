#!/bin/sh
# Applies supabase/migrations/*.sql (once each) and supabase/seed.sql (first run only).
# Runs after GoTrue has created/upgraded the auth schema.
set -eu
export PGPASSWORD="$POSTGRES_PASSWORD"
PSQL="psql -h db -U postgres -d postgres -v ON_ERROR_STOP=1 -q"

$PSQL <<'SQL'
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key, name text, applied_at timestamptz not null default now()
);
create table if not exists supabase_migrations.seed_files (
  path text primary key, applied_at timestamptz not null default now()
);
SQL

for f in /supabase/migrations/*.sql; do
  [ -e "$f" ] || continue
  name=$(basename "$f" .sql)
  version=${name%%_*}
  if [ -z "$($PSQL -tAc "select 1 from supabase_migrations.schema_migrations where version = '$version'")" ]; then
    echo "→ applying migration $name"
    $PSQL -1 -f "$f"
    $PSQL -c "insert into supabase_migrations.schema_migrations (version, name) values ('$version', '$name')"
  fi
done

if [ -f /supabase/seed.sql ] && [ -z "$($PSQL -tAc "select 1 from supabase_migrations.seed_files where path = 'seed.sql'")" ]; then
  echo "→ seeding from seed.sql"
  $PSQL -1 -f /supabase/seed.sql
  $PSQL -c "insert into supabase_migrations.seed_files (path) values ('seed.sql')"
fi

# Make PostgREST pick up new tables right away.
$PSQL -c "notify pgrst, 'reload schema'"
echo "✓ database ready"
